// Firebase kural testleri (Realtime Database öykünücüsü). Kurallar yayınlanmadan ÖNCE çalışır; biri başarısızsa yayın yapılmaz.
// Kapsam: V1.4.0 2. hafta sahiplik kuralları (test/ alt ağacı) + kökün eski davranışının bozulmadığı.
const fs = require('fs');
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { ref, set, update, get, remove, runTransaction, serverTimestamp, increment } = require('firebase/database');

(async () => {
  const env = await initializeTestEnvironment({
    projectId: 'demo-saha',
    database: { rules: fs.readFileSync('database.rules.json', 'utf8'), host: '127.0.0.1', port: 9000 }
  });
  const gecmis = Date.now() - 60000, gelecek = Date.now() + 3600000;
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.database();
    await set(ref(db, 'admins/ADMIN'), true);
  });
  const k = (uid, email) => env.authenticatedContext(uid, email ? { email } : { firebase: { sign_in_provider: 'anonymous' } }).database();
  const ali = k('UA', 'ali@saha-lig.app'), veli = k('UV', 'veli@saha-lig.app'), kotu = k('UX', 'x@saha-lig.app'), anon = k('ANON1'), admin = k('ADMIN', 'admin@ornek.com');
  const TOHUM = {
    userProfiles: {
      v_ali: { name: 'Ali', authEposta: 'ali@saha-lig.app', authUid: 'UA' },
      v_veli: { name: 'Veli', authEposta: 'veli@saha-lig.app', authUid: 'UV' },
      v_eski: { name: 'Eski', password: '1234' }
    },
    kimlik: { UA: { p: 'v_ali' }, UV: { p: 'v_veli' } },
    kullanicilar: { v_ali: { para: 100, durum: 'onayli' }, v_veli: { para: 50, durum: 'onayli' } },
    takimSahipleri: { T1: 'v_ali', T2: 'v_veli' },
    oyuncuHavuzu: {
      o1: { ad: 'Bir', guc: 50, sahip: 'v_ali', satista: false },
      o2: { ad: 'Iki', guc: 60, satista: true, fiyat: 10 },
      o3: { ad: 'Uc', guc: 70, satista: true, artirma: { bas: 5, adim: 1, bitis: gecmis, eskiSahip: 'v_veli', teklif: { u: 'v_ali', tutar: 20 } } },
      o4: { ad: 'Dort', guc: 70, satista: true, artirma: { bas: 5, adim: 1, bitis: gelecek } }
    },
    sahaVeri: { leagues: { L1: { matches: {
      m1: { homeId: 'T1', awayId: 'T2', sahaOnayli: true },
      m2: { homeId: 'T3', awayId: 'T4', sahaOnayli: true },
      m3: { homeId: 'T1', awayId: 'T2', sahaOnayli: false }
    } } } }
  };
  const sonuc = []; let hata = 0, ETIKET = '';
  async function bek(ad, beklenen, fn){ ad = ETIKET + ad;
    try{ await (beklenen ? assertSucceeds(fn()) : assertFails(fn())); sonuc.push('✓ ' + ad); }
    catch(e){ hata++; sonuc.push('✗ ' + ad + ' — ' + String(e && e.message || e).split('\n')[0].slice(0, 160)); }
  }
  // (2026-12-05) Sahiplik ve para kuralları köke de uygulandı: aynı senaryolar hem test/ alt ağacında hem kökte çalışır.
  for (const T of ['test/', '']) {
    ETIKET = T ? '' : '[kök] ';
    await env.withSecurityRulesDisabled(async (c) => { const db = c.database(); for (const [d, v] of Object.entries(TOHUM)) await set(ref(db, T + d), v); });
    // 1) SAHA kullanıcı kaydı
    await bek('Kendi parasına yazabilir', true, () => set(ref(ali, T + 'kullanicilar/v_ali/para'), 90));
    await bek('Başkasının parasına yazamaz', false, () => set(ref(veli, T + 'kullanicilar/v_ali/para'), 999999));
    await bek('Kimliksiz hesap kimsenin parasına yazamaz', false, () => set(ref(kotu, T + 'kullanicilar/v_ali/para'), 0));
    await bek('Anonim oturum başkasının parasına yazamaz', false, () => set(ref(anon, T + 'kullanicilar/v_veli/para'), 0));
    await bek('Arkadaşlık kabulü: karşı tarafa yalnızca kendi satırını yazar', true, () => set(ref(veli, T + 'kullanicilar/v_ali/arkadaslar/v_veli'), true));
    await bek('Karşı tarafa başkası adına arkadaş satırı yazamaz', false, () => set(ref(veli, T + 'kullanicilar/v_ali/arkadaslar/v_baska'), true));
    await bek('Kullanıcı kendi askı kaydını silemez', false, () => remove(ref(ali, T + 'kullanicilar/v_ali/askida')));
    await bek('Kullanıcı kendine onay veremez', false, () => set(ref(ali, T + 'kullanicilar/v_ali/onaylandi'), true));
    await bek('Yönetici her kullanıcıya para yazabilir', true, () => set(ref(admin, T + 'kullanicilar/v_veli/para'), 75));
    // 2) Profiller ve kimlik bağı
    await bek('Başkasının profilini değiştiremez', false, () => set(ref(veli, T + 'userProfiles/v_ali/name'), 'Hack'));
    await bek('Kendi profilini değiştirebilir', true, () => set(ref(ali, T + 'userProfiles/v_ali/avatar'), 'x'));
    await bek('Kimse düz şifre yazamaz', false, () => set(ref(ali, T + 'userProfiles/v_ali/password'), '1111'));
    await bek('Kullanıcı geçici şifre yazamaz', false, () => set(ref(ali, T + 'userProfiles/v_ali/tempPassword'), 'ABC'));
    await bek('Yönetici geçici şifre yazabilir', true, () => set(ref(admin, T + 'userProfiles/v_ali/tempPassword'), 'ABC'));
    await bek('Kullanıcı kendi geçici şifresini silebilir', true, () => remove(ref(ali, T + 'userProfiles/v_ali/tempPassword')));
    await bek('Kendi e-postası yazılı olmayan profile bağ kuramaz', false, () => set(ref(kotu, T + 'kimlik/UX'), { p: 'v_ali' }));
    await bek('Kendi bağını yazabilir', true, () => set(ref(ali, T + 'kimlik/UA'), { p: 'v_ali', ts: 1 }));
    await bek('Başkasının bağını yazamaz', false, () => set(ref(ali, T + 'kimlik/UV'), { p: 'v_ali' }));
    await bek('Yeni profil açılabilir (ilk kayıt)', true, () => set(ref(kotu, T + 'userProfiles/v_yeni'), { name: 'Yeni', authEposta: 'x@saha-lig.app', authUid: 'UX' }));
    await bek('Yeni profile kendi bağını kurar', true, () => set(ref(kotu, T + 'kimlik/UX'), { p: 'v_yeni' }));
    await bek('Profilde başka hesabın uid\'sini yazamaz', false, () => set(ref(kotu, T + 'userProfiles/v_eski/authUid'), 'UA'));
    // 3) Oyuncu havuzu
    await bek('Başkasının oyuncusunu serbest bırakamaz', false, () => remove(ref(veli, T + 'oyuncuHavuzu/o1/sahip')));
    await bek('Başkasının oyuncusunu satışa koyamaz', false, () => set(ref(veli, T + 'oyuncuHavuzu/o1/satisIlan'), { fiyat: 1 }));
    await bek('Satıştaki oyuncuyu kendi adına alır', true, () => update(ref(veli), { [T + 'oyuncuHavuzu/o2/sahip']: 'v_veli', [T + 'oyuncuHavuzu/o2/satista']: false, [T + 'oyuncuHavuzu/o2/alisTs']: 1, [T + 'kullanicilar/v_veli/para']: 40 }));
    await bek('Satıştaki oyuncuyu başkası adına alamaz', false, () => set(ref(kotu, T + 'oyuncuHavuzu/o4/sahip'), 'v_ali'));
    await bek('Kendi oyuncusunu serbest bırakır', true, () => remove(ref(ali, T + 'oyuncuHavuzu/o1/sahip')));
    // 4) Açık artırma
    await bek('Üçüncü kişi artırmayı "satıldı" yapamaz', false, () => set(ref(kotu, T + 'oyuncuHavuzu/o3/artirma/durum'), 'satildi'));
    await bek('Üçüncü kişi kendine ödeme kaydı açamaz', false, () => set(ref(kotu, T + 'oyuncuHavuzu/o3/artirma/odeme'), { u: 'v_yeni', tutar: 20, durum: 'bekliyor' }));
    await bek('Kazanan sonuçlandırır, satıcıya ödeme kaydı bırakır', true, () => update(ref(ali), {
      [T + 'oyuncuHavuzu/o3/sahip']: 'v_ali', [T + 'oyuncuHavuzu/o3/satista']: false, [T + 'oyuncuHavuzu/o3/alisTs']: 1,
      [T + 'oyuncuHavuzu/o3/artirma/durum']: 'satildi', [T + 'oyuncuHavuzu/o3/artirma/odeme']: { u: 'v_veli', tutar: 20, durum: 'bekliyor', ts: 1 },
      [T + 'kullanicilar/v_ali/para']: 70 }));
    await bek('Başkası satıcının ödemesini alamaz', false, () => set(ref(kotu, T + 'oyuncuHavuzu/o3/artirma/odeme/durum'), 'odendi'));
    await bek('Satıcı ödemesini tahsil eder', true, () => runTransaction(ref(veli, T + 'oyuncuHavuzu/o3/artirma/odeme/durum'), d => d === 'bekliyor' ? 'odendi' : undefined));
    await bek('Teklif başkası adına verilemez', false, () => set(ref(veli, T + 'oyuncuHavuzu/o4/artirma/teklif'), { u: 'v_ali', tutar: 6 }));
    await bek('Kendi adına geçerli teklif verir', true, () => set(ref(veli, T + 'oyuncuHavuzu/o4/artirma/teklif'), { u: 'v_veli', tutar: 6 }));
    // 5) Takım sahipliği ve maç sonuçları
    await bek('Kimliksiz hesap takım sahiplenemez', false, () => set(ref(anon, T + 'takimSahipleri/T3'), 'v_ali'));
    await bek('Başkasının takımını devralamaz', false, () => set(ref(veli, T + 'takimSahipleri/T1'), 'v_veli'));
    await bek('Boş takımı kendi adına alır', true, () => set(ref(ali, T + 'takimSahipleri/T5'), 'v_ali'));
    await bek('Maçın takım sahibi skor yazar', true, () => set(ref(ali, T + 'sahaVeri/leagues/L1/matches/m1/homeGoals'), 2));
    await bek('Maçla ilgisi olmayan skor yazamaz', false, () => set(ref(kotu, T + 'sahaVeri/leagues/L1/matches/m1/homeGoals'), 9));
    await bek('Sahipsiz takımlı maçı onaylı kullanıcı oynar', true, () => set(ref(veli, T + 'sahaVeri/leagues/L1/matches/m2/awayGoals'), 1));
    await bek('Onaysız maça kimse skor yazamaz', false, () => set(ref(ali, T + 'sahaVeri/leagues/L1/matches/m3/homeGoals'), 3));
    await bek('Herkes maça yorum yazabilir', true, () => set(ref(anon, T + 'sahaVeri/leagues/L1/matches/m1/comments/c1'), { text: 'x' }));
    // 6) Zorunlu güncelleme ve SAHA sorun bildirimi (2026-10-30-A)
    await bek('Kullanıcı zorunlu sürümü değiştiremez', false, () => set(ref(ali, T + 'globalConfig/minSurum'), { build: '2020-01-01-A' }));
    await bek('Anonim bakım ayarını değiştiremez', false, () => set(ref(anon, T + 'globalConfig/maintenanceSaha'), { active: false }));
    await bek('Yönetici zorunlu sürümü ayarlar', true, () => set(ref(admin, T + 'globalConfig/minSurum'), { build: '2026-10-30-A', ts: 1 }));
    await bek('Herkes zorunlu sürümü okur', true, () => get(ref(anon, T + 'globalConfig/minSurum')));
    await bek('SAHA kullanıcısı sorun bildirir', true, () => set(ref(ali, T + 'sahaVeri/leagues/L1/feedback/fb1'), { user: 'Ali', text: 'x', ts: 1, status: 'pending' }));
    // 7) Yönetici dalları ve lig ayrıntıları kökle aynı sıkılıkta (2026-10-30-B)
    await bek('Kullanıcı kendini yönetici yapamaz', false, () => set(ref(kotu, T + 'admins/UX'), true));
    await bek('Kullanıcı sezon listesini değiştiremez', false, () => set(ref(kotu, T + 'sahaVeri/leaguesMeta/L9'), { name: 'x' }));
    await bek('Kullanıcı aktif ligi değiştiremez', false, () => set(ref(ali, T + 'sahaVeri/activeDisplayLeague'), 'L9'));
    await bek('Kullanıcı teşhis bayrağını açamaz', false, () => set(ref(anon, T + 'diagnostics/flags/saha_oyun'), true));
    await bek('Teşhis kaydı yazılır', true, () => set(ref(anon, T + 'diagnostics/logs/d1'), { m: 'x' }));
    await bek('Kullanıcı marka ayarını değiştiremez', false, () => set(ref(anon, T + 'appBranding/name'), 'x'));
    await bek('Yönetici marka ayarını değiştirir', true, () => set(ref(admin, T + 'appBranding/name'), 'SAHA'));
    await bek('Kullanıcı takım adını değiştiremez', false, () => set(ref(kotu, T + 'sahaVeri/leagues/L1/teams/T1/name'), 'x'));
    await bek('Kullanıcı yönetici hesap listesine yazamaz', false, () => set(ref(kotu, T + 'sahaVeri/leagues/L1/adminAccounts'), ['x']));
    await bek('Kadro (squad) yazılır', true, () => set(ref(ali, T + 'sahaVeri/leagues/L1/teams/T1/squad'), { starting: ['a'] }));
    await bek('Ziyaretçi kaydı yazılır', true, () => set(ref(anon, T + 'leagues/L1/visitors/v_ali'), { ts: 1 }));
    await bek('Arşiv maçına yorum yazılır', true, () => set(ref(anon, T + 'leagues/L1/archives/0/matches/m1/comments/c1'), { text: 'x' }));
    await bek('Takım sahibi formasını kaydeder', true, () => set(ref(ali, T + 'sahaFormalar/T1'), { ic: 'x', ts: 1 }));
    await bek('Başkasının formasını değiştiremez', false, () => set(ref(veli, T + 'sahaFormalar/T1'), { ic: 'y', ts: 2 }));
    await bek('Transfer akışına yeni kayıt', true, () => set(ref(ali, T + 'sahaTransferAkis/t1'), { tur: 'al', oyuncu: 'x', tutar: 5, ts: 1 }));
    await bek('Transfer akışı kaydı değiştirilemez', false, () => set(ref(kotu, T + 'sahaTransferAkis/t1'), { tur: 'sat', oyuncu: 'y', tutar: 9, ts: 2 }));
    await bek('Genel sohbete yazılır', true, () => set(ref(anon, T + 'paylasilan/genelSohbet/g1'), { text: 'x' }));
    await bek('Kullanıcı TV kanallarını değiştiremez', false, () => set(ref(anon, T + 'paylasilan/tvKanallari/k1'), { ad: 'x' }));
    await bek('Dal kaydı yazılır', true, () => set(ref(anon, T + '_dalKaydi/leagues'), 1));
    // 8) SAHA sürüm notları ve geri bildirim eki (2026-10-30-B)
    await bek('Kullanıcı SAHA sürüm notlarını değiştiremez', false, () => set(ref(ali, T + 'sahaSurumNotlari'), { versions: [] }));
    await bek('Yönetici SAHA sürüm notlarını yazar', true, () => set(ref(admin, T + 'sahaSurumNotlari'), { versions: [{ v: '1.4.0', date: '2026', notes: ['x'] }], seeded: true }));
    await bek('Herkes SAHA sürüm notlarını okur', true, () => get(ref(anon, T + 'sahaSurumNotlari')));
    await bek('Kök: yönetici SAHA sürüm notlarını yazar', true, () => set(ref(admin, 'sahaSurumNotlari'), { versions: [], seeded: true }));
    await bek('Kök: kullanıcı SAHA sürüm notlarını yazamaz', false, () => set(ref(anon, 'sahaSurumNotlari'), { versions: [] }));
    await bek('Fotoğraflı geri bildirim yazılır', true, () => set(ref(ali, T + 'sahaVeri/leagues/L1/feedback/fb2'), { user: 'Ali', uid: 'v_ali', text: 'x', photo: 'https://x/y.jpg', ts: 1, status: 'pending' }));
    // 9) SES KAYDI BAĞLANTISI (2026-12-10-A): bağlantıyla yalnızca seçilen kategoriye, yalnızca YENİ kayıt yazılır; mevcut kayıt değişmez/silinmez.
    const U = 'https://lig-medya.azataslan065.workers.dev/b2/saha-ses/uzak/test/spiker/x.wav#yedek=https%3A%2F%2Fik.imagekit.io%2Fab12%2Fsaha-ses%2Fuzak%2Fx.wav';
    const U2 = 'https://ik.imagekit.io/ab12/saha-ses/uzak/kok/anons/y.webm';
    await env.withSecurityRulesDisabled(async (c) => { const db = c.database();
      await set(ref(db, T + 'sesDavet'), { DS: { kat: 'spiker', aktif: true }, DA: { kat: 'anons', aktif: true }, DK: { kat: 'spiker', aktif: false } });
      await set(ref(db, T + 'sahaGorunum/ses/uzak/spiker/var1'), { m: 'x', url: U, d: 'DS' });
      await set(ref(db, T + 'sahaGorunum/anonsSes/_gol'), { m: 'x', url: U }); });
    await bek('Spiker bağlantısıyla yeni spiker kaydı yazılır', true, () => set(ref(anon, T + 'sahaGorunum/ses/uzak/spiker/c1'), { m: 'x', url: U, d: 'DS', t: 1 }));
    await bek('Spiker bağlantısıyla yorumcu kaydı yazılamaz', false, () => set(ref(anon, T + 'sahaGorunum/ses/uzak/yorumcu/c1'), { m: 'x', url: U, d: 'DS' }));
    await bek('Spiker bağlantısıyla anons yazılamaz', false, () => set(ref(anon, T + 'sahaGorunum/anonsSes/_yeni'), { m: 'x', url: U, d: 'DS' }));
    await bek('Bağlantıyla mevcut kayıt değiştirilemez', false, () => set(ref(anon, T + 'sahaGorunum/ses/uzak/spiker/var1'), { m: 'y', url: U, d: 'DS' }));
    await bek('Bağlantıyla mevcut kayıt silinemez', false, () => remove(ref(anon, T + 'sahaGorunum/ses/uzak/spiker/var1')));
    await bek('Kapatılmış bağlantıyla kayıt yazılamaz', false, () => set(ref(anon, T + 'sahaGorunum/ses/uzak/spiker/c2'), { m: 'x', url: U, d: 'DK' }));
    await bek('Bağlantısız kayıt yazılamaz', false, () => set(ref(anon, T + 'sahaGorunum/ses/uzak/spiker/c3'), { m: 'x', url: U }));
    await bek('Başka adresteki dosya yazılamaz', false, () => set(ref(anon, T + 'sahaGorunum/ses/uzak/spiker/c4'), { m: 'x', url: 'https://kotu.example/x.wav', d: 'DS' }));
    await bek('Eski Supabase adresi yazılamaz', false, () => set(ref(anon, T + 'sahaGorunum/ses/uzak/spiker/c6'), { m: 'x', url: 'https://oasyhelzshbehnpyrssw.supabase.co/storage/v1/object/public/videos/saha-ses/uzak/x.wav', d: 'DS' }));
    await bek('Kapıda saha-ses/uzak dışındaki dosya yazılamaz', false, () => set(ref(anon, T + 'sahaGorunum/ses/uzak/spiker/c7'), { m: 'x', url: 'https://lig-medya.azataslan065.workers.dev/b2/lig-medya/x.jpg', d: 'DS' }));
    await bek('Benzer adla sahte alan adı yazılamaz', false, () => set(ref(anon, T + 'sahaGorunum/ses/uzak/spiker/c8'), { m: 'x', url: 'https://lig-medya.azataslan065.workers.dev.kotu.com/b2/saha-ses/uzak/x.wav', d: 'DS' }));
    await bek('ImageKit adresiyle anons yazılır', true, () => set(ref(anon, T + 'sahaGorunum/anonsSes/_kirmizi'), { m: 'x', url: U2, d: 'DA' }));
    await bek('Anons bağlantısıyla yeni anons yazılır', true, () => set(ref(anon, T + 'sahaGorunum/anonsSes/_sari'), { m: 'x', url: U, d: 'DA' }));
    await bek('Anons bağlantısıyla mevcut anons değiştirilemez', false, () => set(ref(anon, T + 'sahaGorunum/anonsSes/_gol'), { m: 'y', url: U, d: 'DA' }));
    await bek('Anons bağlantısıyla spiker kaydı yazılamaz', false, () => set(ref(anon, T + 'sahaGorunum/ses/uzak/spiker/c5'), { m: 'x', url: U, d: 'DA' }));
    await bek('Bağlantıyla sahaGorunum başka yerine yazılamaz', false, () => set(ref(anon, T + 'sahaGorunum/girisArkaplan'), 'x'));
    await bek('Kullanıcı bağlantı oluşturamaz', false, () => set(ref(anon, T + 'sesDavet/YENI'), { kat: 'spiker', aktif: true }));
    await bek('Kullanıcı bağlantıyı açamaz', false, () => set(ref(anon, T + 'sesDavet/DK/aktif'), true));
    await bek('Yönetici bağlantı oluşturur', true, () => set(ref(admin, T + 'sesDavet/YENI'), { kat: 'yorumcu', aktif: true, t: 1 }));
    await bek('Bağlantı okunur', true, () => get(ref(anon, T + 'sesDavet/DS')));
    await bek('Yönetici bağlantıyla gelen kaydı silebilir', true, () => remove(ref(admin, T + 'sahaGorunum/ses/uzak/spiker/c1')));
  }
  ETIKET = '';
  // 10) Uygulama Merkezi (um/) — davetle girilen özel mağaza (2026-11-21)
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.database();
    await set(ref(db, 'admins/KISITLI'), true);
    await set(ref(db, 'adminPerms/KISITLI'), { role: 'custom' });
    await set(ref(db, 'um/invites'), { kodaktif1: { name: 'Ali', active: true, beta: false }, kodbeta01: { name: 'Veli', active: true, beta: true }, kodkapali: { name: 'Eski', active: false } });
    await set(ref(db, 'um/catalog'), { store: { name: 'UM' }, apps: [{ id: 'a1', name: 'A1' }] });
    await set(ref(db, 'um/beta/a1'), { version: '2.0-test' });
  });
  const umA = k('UM_A'), umB = k('UM_B'), umX = k('UM_X'), kisitli = k('KISITLI', 'k@ornek.com');
  await bek('UM: kısıtlı yönetici sahipliği alamaz', false, () => set(ref(kisitli, 'um/owner'), 'KISITLI'));
  await bek('UM: anonim sahipliği alamaz', false, () => set(ref(anon, 'um/owner'), 'ANON1'));
  await bek('UM: tam yönetici sahipliği alır', true, () => set(ref(admin, 'um/owner'), 'ADMIN'));
  await bek('UM: sahiplik sonradan değiştirilemez', false, () => set(ref(admin, 'um/owner'), 'BASKA'));
  await bek('UM: davetsiz katalog okuyamaz', false, () => get(ref(umX, 'um/catalog')));
  await bek('UM: davetsiz davet listesini okuyamaz', false, () => get(ref(umX, 'um/invites')));
  await bek('UM: geçersiz kodla giriş yapılamaz', false, () => set(ref(umX, 'um/claims/UM_X'), 'uydurmakod'));
  await bek('UM: iptal edilmiş kodla giriş yapılamaz', false, () => set(ref(umX, 'um/claims/UM_X'), 'kodkapali'));
  await bek('UM: geçerli kodla giriş yapılır', true, () => set(ref(umA, 'um/claims/UM_A'), 'kodaktif1'));
  await bek('UM: başkası adına giriş yazılamaz', false, () => set(ref(umA, 'um/claims/UM_X'), 'kodaktif1'));
  await bek('UM: davetli katalog okur', true, () => get(ref(umA, 'um/catalog')));
  await bek('UM: davetli kendi davetini okur', true, () => get(ref(umA, 'um/invites/kodaktif1')));
  await bek('UM: davetli başkasının davetini okuyamaz', false, () => get(ref(umA, 'um/invites/kodbeta01')));
  await bek('UM: davetli kataloğu değiştiremez', false, () => set(ref(umA, 'um/catalog/store/name'), 'X'));
  await bek('UM: testçi olmayan test sürümünü okuyamaz', false, () => get(ref(umA, 'um/beta')));
  await bek('UM: testçi test sürümünü okur', true, async () => { await set(ref(umB, 'um/claims/UM_B'), 'kodbeta01'); return get(ref(umB, 'um/beta')); });
  await bek('UM: davetli indirme kaydı yazar', true, () => set(ref(umA, 'um/events/dl/e1'), { uid: 'UM_A', app: 'a1', v: '1', t: 1 }));
  await bek('UM: başkası adına indirme yazılamaz', false, () => set(ref(umA, 'um/events/dl/e2'), { uid: 'UM_B', app: 'a1', v: '1', t: 1 }));
  await bek('UM: davetli indirme kayıtlarını okuyamaz', false, () => get(ref(umA, 'um/events')));
  await bek('UM: davetli puan verir', true, () => set(ref(umA, 'um/reviews/a1/UM_A'), { stars: 5, text: 'Güzel', name: 'Ali', t: 1 }));
  await bek('UM: 6 yıldız verilemez', false, () => set(ref(umA, 'um/reviews/a1/UM_A'), { stars: 6, t: 1 }));
  await bek('UM: başkasının yorumunu değiştiremez', false, () => set(ref(umA, 'um/reviews/a1/UM_B'), { stars: 1, t: 1 }));
  await bek('UM: davetli hata bildirir', true, () => set(ref(umA, 'um/reports/r1'), { uid: 'UM_A', app: 'a1', text: 'Çöküyor', t: 1 }));
  await bek('UM: davetli hata bildirimlerini okuyamaz', false, () => get(ref(umA, 'um/reports')));
  await bek('UM: davetli bildirim jetonunu kaydeder', true, () => set(ref(umA, 'um/push/UM_A'), { token: 'tok', t: 1 }));
  await bek('UM: davetsiz hata bildiremez', false, () => set(ref(umX, 'um/reports/r2'), { uid: 'UM_X', app: 'a1', text: 'x', t: 1 }));
  await bek('UM: sahip davet oluşturur', true, () => set(ref(admin, 'um/invites/yenikod01'), { name: 'Yeni', active: true }));
  await bek('UM: sahip bildirimleri ve istatistikleri okur', true, async () => { await get(ref(admin, 'um/reports')); await get(ref(admin, 'um/members')); return get(ref(admin, 'um/events')); });
  // (2026-11-27) uygulama bazında test erişimi, yalnızca yönetici uygulamaları, geliştirici başvuruları
  await bek('UM: sahip bir kişiye tek uygulamanın testini açar', true, () => set(ref(admin, 'um/invites/kodaktif1/test/a1'), true));
  await bek('UM: testi açılan kişi o uygulamanın testini okur', true, () => get(ref(umA, 'um/beta/a1')));
  await bek('UM: testi açılmayan uygulamanın testini okuyamaz', false, () => get(ref(umA, 'um/beta/a2')));
  await bek('UM: tek test açılan kişi tüm test listesini okuyamaz', false, () => get(ref(umA, 'um/beta')));
  // (2026-12-05) Test erişim kapısı: açık/kapalı herkese açık, giriş jetonunu yalnızca o testi açılmış davetli (ya da sahip) üretir
  await bek('UM: testAcik herkese açık okunur', true, () => get(ref(anon, 'um/testAcik')));
  await bek('UM: davetli testAcik yazamaz', false, () => set(ref(umA, 'um/testAcik/a1'), true));
  await bek('UM: sahip testi açar', true, () => set(ref(admin, 'um/testAcik/a1'), true));
  await bek('UM: testi açılan kişi giriş jetonu üretir', true, () => set(ref(umA, 'um/testGiris/abcdefghijklmnopqrstuvwx1'), { app: 'a1', t: serverTimestamp() }));
  await bek('UM: giriş jetonu herkesçe (anahtarıyla) okunur', true, () => get(ref(anon, 'um/testGiris/abcdefghijklmnopqrstuvwx1')));
  await bek('UM: jeton listesi okunamaz', false, () => get(ref(anon, 'um/testGiris')));
  // (2026-12-05) tek girişlik anahtar: test sayfası (oturumsuz) anahtarı bir kez kendi sekmesine bağlar; ikinci bağlama reddedilir
  const kimse = env.unauthenticatedContext().database();
  await bek('UM: anahtar oturumsuz bir kez bağlanır', true, () => set(ref(kimse, 'um/testGiris/abcdefghijklmnopqrstuvwx1/oturum'), 'SEKME0123456789AB'));
  await bek('UM: bağlanmış anahtar ikinci kez bağlanamaz', false, () => set(ref(kimse, 'um/testGiris/abcdefghijklmnopqrstuvwx1/oturum'), 'BASKASEKME0123456'));
  await bek('UM: olmayan anahtara oturum yazılamaz', false, () => set(ref(kimse, 'um/testGiris/yokyokyokyokyokyokyokyok9/oturum'), 'SEKME0123456789AB'));
  await bek('UM: anahtarın uygulaması değiştirilemez', false, () => set(ref(kimse, 'um/testGiris/abcdefghijklmnopqrstuvwx1/app'), 'a2'));
  await bek('UM: jeton üzerine yazılamaz', false, () => set(ref(umA, 'um/testGiris/abcdefghijklmnopqrstuvwx1'), { app: 'a1', t: serverTimestamp() }));
  await bek('UM: testi açılmayan uygulama için jeton üretilemez', false, () => set(ref(umA, 'um/testGiris/abcdefghijklmnopqrstuvwx2'), { app: 'a2', t: serverTimestamp() }));
  await bek('UM: kapalı test için jeton üretilemez', false, async () => { await set(ref(admin, 'um/testAcik/a1'), false); return set(ref(umA, 'um/testGiris/abcdefghijklmnopqrstuvwx3'), { app: 'a1', t: serverTimestamp() }); });
  await bek('UM: davetsiz jeton üretemez', false, () => set(ref(umX, 'um/testGiris/abcdefghijklmnopqrstuvwx4'), { app: 'a1', t: serverTimestamp() }));
  // (2026-12-05) Zamanlı test: anahtar yalnızca sunucu saatine göre aralığın içinde üretilir
  const SA = Date.now();
  await bek('UM: zamanlı test aralığı yazılır', true, () => set(ref(admin, 'um/testAcik/a1'), { bas: SA + 3600e3, bit: 0 }));
  await bek('UM: testAcik bozuk biçim reddedilir', false, () => set(ref(admin, 'um/testAcik/a1'), { bas: 'yarin', bit: 0 }));
  await bek('UM: başlamamış test için jeton üretilemez', false, () => set(ref(umA, 'um/testGiris/zamanlizamanlizamanli0001'), { app: 'a1', t: serverTimestamp() }));
  await bek('UM: bitmiş test için jeton üretilemez', false, async () => { await set(ref(admin, 'um/testAcik/a1'), { bas: 0, bit: SA - 60e3 }); return set(ref(umA, 'um/testGiris/zamanlizamanlizamanli0002'), { app: 'a1', t: serverTimestamp() }); });
  await bek('UM: aralıktaki test için jeton üretilir', true, async () => { await set(ref(admin, 'um/testAcik/a1'), { bas: SA - 60e3, bit: SA + 3600e3 }); return set(ref(umA, 'um/testGiris/zamanlizamanlizamanli0003'), { app: 'a1', t: serverTimestamp() }); });
  await bek('UM: aralıktaki testte anahtar sekmeye bağlanır', true, () => set(ref(kimse, 'um/testGiris/zamanlizamanlizamanli0003/oturum'), 'SEKMEZAMAN0123456'));
  await bek('UM: bitmiş testte anahtar sekmeye bağlanamaz', false, async () => { await set(ref(admin, 'um/testGiris/zamanlizamanlizamanli0005'), { app: 'a1', t: serverTimestamp() }).catch(() => {}); await set(ref(admin, 'um/testAcik/a1'), { bas: 0, bit: SA - 60e3 }); return set(ref(kimse, 'um/testGiris/zamanlizamanlizamanli0005/oturum'), 'SEKMEZAMAN0123456'); });
  await bek('UM: süresiz aralık (bit 0) açıktır', true, async () => { await set(ref(admin, 'um/testAcik/a1'), { bas: 0, bit: 0 }); return set(ref(umA, 'um/testGiris/zamanlizamanlizamanli0004'), { app: 'a1', t: serverTimestamp() }); });
  await bek('UM: davetli başka uygulamanın test aralığını değiştiremez', false, () => set(ref(umA, 'um/testAcik/a1'), true));
  await bek('UM: sahip yönetici uygulamalarını yazar', true, () => set(ref(admin, 'um/ozel'), [{ id: 'yon', name: 'Yönetici' }]));
  await bek('UM: davetli yönetici uygulamalarını okuyamaz', false, () => get(ref(umA, 'um/ozel')));
  // (2026-11-28) yönetici uygulamaları yalnızca sahibin belirlediği mağaza (davet) kodunda görünür
  // (2026-11-30) Ortak oyuncu bağlantısı: çevrim içi ve oyun kaydı yalnız kendi hesabına yazılır, yalnız yönetici okur
  await bek('OY: oyuncu kendi çevrim içi kaydını yazar', true, () => set(ref(ali, 'test/cevrimici/haykir/UA'), { ad: 'Ali', ekran: 'oyun', surum: '1.0', t: 1 }));
  await bek('OY: başkası adına çevrim içi yazılamaz', false, () => set(ref(ali, 'test/cevrimici/haykir/UV'), { ad: 'Veli', t: 1 }));
  // test/ dalının tamamı oturum açan herkese okunur (test ortamı); gerçek dalda liste yalnız yöneticiye açık
  await bek('OY: oyuncu (gerçek dal) çevrim içi listesini okuyamaz', false, () => get(ref(ali, 'cevrimici/haykir')));
  await bek('OY: yönetici çevrim içi listesini okur', true, () => get(ref(admin, 'test/cevrimici/haykir')));
  await bek('OY: misafir (anonim) kendi kaydını yazar', true, () => set(ref(anon, 'cevrimici/haykir/ANON1'), { ad: 'Misafir', misafir: true, t: 1 }));
  await bek('OY: bilinmeyen alan yazılamaz', false, () => set(ref(ali, 'test/oyunKayit/haykir/UA'), { t: 1, para: 999 }));
  await bek('OY: oyun kaydı yazılır', true, () => set(ref(ali, 'test/oyunKayit/haykir/UA'), { ad: 'Ali', ilk: 1, son: 2, oturum: 1, sure: 30, t: 2 }));
  await bek('OY: geçersiz uygulama adı', false, () => set(ref(ali, 'test/oyunKayit/HAY KIR/UA'), { t: 1 }));
  // (2026-11-30) Merkez: uygulama ayarları, engel ve oyuncu mesajları
  await bek('MZ: ayarlar oturumsuz okunur', true, () => get(ref(env.unauthenticatedContext().database(), 'uygulamaAyar/haykir')));
  await bek('MZ: yönetici ayar yazar', true, () => set(ref(admin, 'uygulamaAyar/haykir'), { bakim: false, duyuruAcik: true, duyuru: 'Selam', tamEkran: { acik: true, id: 'a1', baslik: 'Yeni', metin: 'x' }, t: 1 }));
  await bek('MZ: oyuncu ayar yazamaz', false, () => set(ref(ali, 'uygulamaAyar/haykir'), { bakim: true, t: 2 }));
  await bek('MZ: yönetici engeller', true, () => set(ref(admin, 'oyunEngel/haykir/UA'), { t: 1, neden: 'Hile', ad: 'Ali' }));
  await bek('MZ: oyuncu kendi engelini okur', true, () => get(ref(ali, 'oyunEngel/haykir/UA')));
  await bek('MZ: oyuncu başkasının engelini okuyamaz', false, () => get(ref(ali, 'oyunEngel/haykir/UV')));
  await bek('MZ: oyuncu engelini kaldıramaz', false, () => remove(ref(ali, 'oyunEngel/haykir/UA')));
  await bek('MZ: yönetici mesaj gönderir', true, () => set(ref(admin, 'oyuncuMesaj/haykir/UA/m1'), { tur: 'uyari', metin: 'Dikkat', t: 1 }));
  await bek('MZ: oyuncu kendi mesajını okur', true, () => get(ref(ali, 'oyuncuMesaj/haykir/UA')));
  await bek('MZ: oyuncu okundu işaretler', true, () => set(ref(ali, 'oyuncuMesaj/haykir/UA/m1/okundu'), 5));
  await bek('MZ: oyuncu mesaj metnini değiştiremez', false, () => set(ref(ali, 'oyuncuMesaj/haykir/UA/m1/metin'), 'x'));
  await bek('MZ: oyuncu kendine mesaj yazamaz', false, () => set(ref(ali, 'oyuncuMesaj/haykir/UA/m2'), { tur: 'mesaj', metin: 'x', t: 1 }));
  const sim = Date.now();
  await bek('SK: oyuncu kendi skorunu yazar', true, () => set(ref(ali, 'skor/haykir/tum/UA'), { puan: 50, ad: 'Ali', seviye: 3, t: serverTimestamp() }));
  await bek('SK: skor düşürülemez', false, () => set(ref(ali, 'skor/haykir/tum/UA'), { puan: 10, ad: 'Ali', t: serverTimestamp() }));
  await bek('SK: skor yükselir', true, () => (async () => { await new Promise(r => setTimeout(r, 2100)); return set(ref(ali, 'skor/haykir/tum/UA'), { puan: 80, ad: 'Ali', t: serverTimestamp() }); })());
  await bek('SK: başkası adına skor yazılamaz', false, () => set(ref(ali, 'skor/haykir/tum/UV'), { puan: 1, t: serverTimestamp() }));
  await bek('SK: oyuncu skorunu silemez', false, () => remove(ref(ali, 'skor/haykir/tum/UA')));
  await bek('SK: geçersiz tablo adı', false, () => set(ref(ali, 'skor/haykir/yillik/UA'), { puan: 1, t: serverTimestamp() }));
  await bek('SK: haftalık tablo', true, () => set(ref(ali, 'skor/haykir/h-2026-48/UA'), { puan: 5, t: serverTimestamp() }));
  await bek('SK: skor tablosu oturumsuz okunur', true, () => get(ref(env.unauthenticatedContext().database(), 'skor/haykir/tum')));
  await bek('SK: olmayan etkinliğe skor yazılamaz', false, () => set(ref(ali, 'skor/haykir/e-yok/UA'), { puan: 1, t: serverTimestamp() }));
  await bek('ET: yönetici etkinlik ekler', true, () => set(ref(admin, 'etkinlik/haykir/e1'), { baslik: 'Hafta sonu', metin: '2 kat puan', bas: sim - 1000, bit: sim + 3600000, kural: { tip: 'carpan', deger: 2, alan: 'puan' }, odul: 'Rozet', acik: true, t: 1 }));
  await bek('ET: oyuncu etkinlik ekleyemez', false, () => set(ref(ali, 'etkinlik/haykir/e2'), { baslik: 'x', bas: 1, bit: 2, t: 1 }));
  await bek('ET: etkinlik skoru (süre içinde)', true, () => set(ref(ali, 'skor/haykir/e-e1/UA'), { puan: 9, t: serverTimestamp() }));
  await bek('ET: geçersiz kural tipi', false, () => set(ref(admin, 'etkinlik/haykir/e3'), { baslik: 'x', bas: 1, bit: 2, t: 1, kural: { tip: 'hile' } }));
  await bek('ET: biten etkinliğe skor yazılamaz', false, async () => { await set(ref(admin, 'etkinlik/haykir/e4'), { baslik: 'Eski', bas: 1, bit: 2, t: 1 }); return set(ref(ali, 'skor/haykir/e-e4/UA'), { puan: 1, t: 1 }); });
  await bek('SK: yönetici skor siler', true, () => remove(ref(admin, 'skor/haykir/tum/UA')));
  await bek('SK: yönetici sezonu arşivler', true, () => set(ref(admin, 'skorArsiv/haykir/s1'), { tablo: 'tum', t: 1, liste: { UA: { puan: 80, ad: 'Ali' } } }));
  await bek('SK: oyuncu arşive yazamaz', false, () => set(ref(ali, 'skorArsiv/haykir/s2'), { t: 1 }));
  await bek('HT: oyuncu hata kaydı gönderir', true, () => set(ref(ali, 'hatalar/haykir/h1'), { mesaj: 'TypeError: x', yer: 'index.html:10', imza: 'abc', surum: '1', uid: 'UA', t: 1 }));
  await bek('HT: başkası adına hata gönderilemez', false, () => set(ref(ali, 'hatalar/haykir/h2'), { mesaj: 'x', uid: 'UV', t: 1 }));
  await bek('HT: hata kaydı değiştirilemez', false, () => set(ref(ali, 'hatalar/haykir/h1/mesaj'), 'y'));
  await bek('HT: oyuncu (gerçek dal) hataları okuyamaz', false, () => get(ref(ali, 'hatalar/haykir')));
  await bek('HT: yönetici çözüldü işaretler', true, () => set(ref(admin, 'hatalar/haykir/h1/cozuldu'), 5));
  await bek('HT: misafir hata gönderir', true, () => set(ref(anon, 'hatalar/haykir/h3'), { mesaj: 'x', uid: 'ANON1', t: 1 }));
  await bek('GB: oyuncu geri bildirim gönderir', true, () => set(ref(ali, 'geriBildirim/haykir/g1'), { tur: 'oneri', metin: 'Daha çok bölüm', ad: 'Ali', uid: 'UA', t: 1 }));
  await bek('GB: oyuncu yanıt yazamaz', false, () => set(ref(ali, 'geriBildirim/haykir/g1/yanit'), 'tamam'));
  await bek('GB: yönetici yanıtlar', true, () => update(ref(admin, 'geriBildirim/haykir/g1'), { yanit: 'Teşekkürler', cozuldu: 2 }));
  await bek('BL: yönetici zamanlı bildirim ekler', true, () => set(ref(admin, 'uygulamaBildirim/haykir/b1'), { baslik: 'Yeni bölüm', metin: 'Geldi', zaman: sim + 60000, telefon: true, t: 1 }));
  await bek('BL: oyuncu bildirim ekleyemez', false, () => set(ref(ali, 'uygulamaBildirim/haykir/b2'), { baslik: 'x', zaman: 1, t: 1 }));
  await bek('BL: bildirimler okunur', true, () => get(ref(ali, 'uygulamaBildirim/haykir')));
  await bek('YT: yönetici oyun ayarı yazar', true, () => set(ref(admin, 'uygulamaOzel/hayal-motoru'), { geminiModel: 'gemini-3.8-flash', yzAcik: true, t: 1 }));
  await bek('YT: oyun ayarı oturumsuz okunur', true, () => get(ref(env.unauthenticatedContext().database(), 'uygulamaOzel/hayal-motoru')));
  await bek('YT: oyuncu oyun ayarı yazamaz', false, () => set(ref(ali, 'uygulamaOzel/hayal-motoru/yzAcik'), false));
  await bek('YT: geçersiz ayar adı', false, () => set(ref(admin, 'uygulamaOzel/hayal-motoru/a b'), 1));
  await bek('YT: yönetici gizli anahtar yazar', true, () => set(ref(admin, 'uygulamaGizli/hayal-motoru/geminiAnahtar'), 'AIzaDENEME'));
  await bek('YT: oyuncu gizli anahtarı okur', true, () => get(ref(ali, 'uygulamaGizli/hayal-motoru/geminiAnahtar')));
  await bek('YT: misafir gizli anahtarı okur', true, () => get(ref(anon, 'uygulamaGizli/hayal-motoru/geminiAnahtar')));
  await bek('YT: oturumsuz gizli anahtar okunamaz', false, () => get(ref(env.unauthenticatedContext().database(), 'uygulamaGizli/hayal-motoru/geminiAnahtar')));
  await bek('YT: gizli liste toplu okunamaz', false, () => get(ref(ali, 'uygulamaGizli/hayal-motoru')));
  await bek('YT: oyuncu gizli anahtar yazamaz', false, () => set(ref(ali, 'uygulamaGizli/hayal-motoru/geminiAnahtar'), 'x'));
  await bek('YT: test oyun ayarı oturumsuz okunur', true, () => get(ref(env.unauthenticatedContext().database(), 'test/uygulamaOzel/hayal-motoru')));
  // (2026-12-19) liste alanları (müzik, LED medyası): test ayarlarında nesne/dizi değer kabul edilir
  await bek('YT: test oyun ayarına liste yazılır', true, () => set(ref(admin, 'test/uygulamaOzel/saha-futbol'), { muzikler: [{ ad: 'A', dosya: 'https://x/a.mp3', yer: 'menu', acik: true }], t: 1 }));
  await bek('YT: kök oyun ayarına liste yazılır', true, () => set(ref(admin, 'uygulamaOzel/saha-futbol'), { muzikler: [{ ad: 'A', dosya: 'https://x/a.mp3', yer: 'menu', acik: true }], t: 1 }));
  await bek('YT: oyuncu kök liste ayarı yazamaz', false, () => set(ref(ali, 'uygulamaOzel/saha-futbol/muzikler'), [{ ad: 'x' }]));
  await bek('BL: telefona özel bildirim (uygulama içinde gösterilmez)', true, () => set(ref(admin, 'test/uygulamaBildirim/saha-futbol/b3'), { baslik: 'Maç günü', metin: 'Hadi', zaman: 1, telefon: true, icte: false, t: 1 }));
  await bek('BL: icte metin olamaz', false, () => set(ref(admin, 'test/uygulamaBildirim/saha-futbol/b4'), { baslik: 'x', zaman: 1, icte: 'hayir', t: 1 }));
  await bek('OA: oyuncu kendi oyun anahtarını yazar', true, () => set(ref(ali, 'oyunAnahtar/UA/saha-futbol'), 'abcdefghijklmnopqrstuvwxyz123456'));
  await bek('OA: oyuncu kendi anahtarını okur', true, () => get(ref(ali, 'oyunAnahtar/UA/saha-futbol')));
  await bek('OA: başkasının anahtarı okunamaz', false, () => get(ref(veli, 'oyunAnahtar/UA/saha-futbol')));
  await bek('OA: başkasının anahtarı yazılamaz', false, () => set(ref(veli, 'oyunAnahtar/UA/saha-futbol'), 'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz'));
  await bek('GD: Google dönüşü kökte bırakılır', true, () => set(ref(ali, 'googleDonus/abcdefghijklmnopqrstuvwxyz123456'), { t: 'x', h: '', m: 'giris', z: 1 }));
  await bek('GD: kısa kodla yazılamaz', false, () => set(ref(ali, 'googleDonus/kisa'), { t: 'x', h: '', m: 'giris', z: 1 }));
  await bek('GD: Google dönüşü silinir', true, () => set(ref(ali, 'googleDonus/abcdefghijklmnopqrstuvwxyz123456'), null));
  await bek('YT: oyuncu test liste ayarı yazamaz', false, () => set(ref(ali, 'test/uygulamaOzel/saha-futbol/muzikler'), [{ ad: 'x' }]));
  await bek('YT: yönetici ayar geçmişi yazar', true, () => set(ref(admin, 'uygulamaOzelGecmis/haykir/x1'), { t: 1, degisen: { canSayisi: [3, 5] } }));
  await bek('YT: oyuncu ayar geçmişini okuyamaz', false, () => get(ref(ali, 'uygulamaOzelGecmis/haykir')));
  // KÖK ORTAK HESAP (oyunlar köke alınırken): kimlik bağı yalnızca kendi e-postasıyla
  await env.withSecurityRulesDisabled(c => set(ref(c.database(), 'userProfiles/v_kokali'), { name: 'KökAli', authEposta: 'kokali@saha-lig.app' }));
  await bek('KK: kök kimlik bağı kendi e-postasıyla', true, () => set(ref(k('UK', 'kokali@saha-lig.app'), 'kimlik/UK'), { p: 'v_kokali', ts: 1 }));
  await bek('KK: kök kimlik başkasının profiline bağlanamaz', false, () => set(ref(k('UZ', 'z@saha-lig.app'), 'kimlik/UZ'), { p: 'v_kokali', ts: 1 }));
  // İZLEME LİSTEM eşitlemesi (koddan türetilen gizli adres)
  const IZ = 'izleme/0123456789abcdef0123456789abcdef', acik = env.unauthenticatedContext().database();
  await bek('IZ: oturumsuz kayıt yazılır', true, () => set(ref(acik, IZ + '/kayit/abc1'), { title: 'Dune', u: 1 }));
  await bek('IZ: kendi adresi okunur', true, () => get(ref(acik, IZ + '/kayit')));
  await bek('IZ: bütün listeler okunamaz', false, () => get(ref(acik, 'izleme')));
  await bek('IZ: zamansız kayıt reddedilir', false, () => set(ref(acik, IZ + '/kayit/abc2'), { title: 'x' }));
  await bek('IZ: geçersiz adres reddedilir', false, () => set(ref(acik, 'izleme/kisa/kayit/a'), { u: 1 }));
  await bek('IZ: ayar (TMDB anahtarı) yazılır', true, () => set(ref(acik, IZ + '/ayar/tmdb'), { v: 'abc', u: 5 }));
  await bek('IZ: ayar kendi adresinden okunur', true, () => get(ref(acik, IZ + '/ayar')));
  await bek('IZ: bilinmeyen ayar reddedilir', false, () => set(ref(acik, IZ + '/ayar/adminPw'), { v: 'x', u: 5 }));
  await bek('IZ: zamansız ayar reddedilir', false, () => set(ref(acik, IZ + '/ayar/theme'), { v: 'dark' }));
  await bek('IZ: test ayarı da yazılır', true, () => set(ref(acik, 'izleme_test/0123456789abcdef0123456789abcdef/ayar/cfg'), { v: '{}', u: 5 }));
  // EV ENVANTERİ eşitlemesi (ev kodundan türetilen gizli adres)
  const EV = 'envanter/0123456789abcdef0123456789abcdef';
  await bek('EV: eşya kaydı yazılır', true, () => set(ref(acik, EV + '/kayit/e_abc123'), { u: 1, v: '{"ad":"Matkap"}' }));
  await bek('EV: silme kaydı yazılır', true, () => set(ref(acik, EV + '/kayit/o_abc123'), { u: 2, sil: true }));
  await bek('EV: ayar yazılır', true, () => set(ref(acik, EV + '/kayit/ayar'), { u: 3, v: '{}' }));
  await bek('EV: kendi adresi okunur', true, () => get(ref(acik, EV + '/kayit')));
  await bek('EV: bütün envanterler okunamaz', false, () => get(ref(acik, 'envanter')));
  await bek('EV: zamansız kayıt reddedilir', false, () => set(ref(acik, EV + '/kayit/e_abc124'), { v: '{}' }));
  await bek('EV: bilinmeyen anahtar reddedilir', false, () => set(ref(acik, EV + '/kayit/x_abc'), { u: 1, v: '{}' }));
  await bek('EV: geçersiz adres reddedilir', false, () => set(ref(acik, 'envanter/kisa/kayit/e_abc123'), { u: 1, v: '{}' }));
  await bek('EV: test adresine yazılır', true, () => set(ref(acik, 'envanter_test/0123456789abcdef0123456789abcdef/kayit/e_abc123'), { u: 1, v: '{}' }));
  // ÇİZİM ATÖLYESİ (2026-12-26): hesaba yedek ve arkadaş galerisi
  for (const CZ of ['cizim', 'cizim_test']) {
    const gn = Math.floor((Date.now() + 10800000) / 86400000), KD = 'abcde23456', kay = { id: 'c1', ad: 'Ev', t: 1, w: 10, h: 10, k: '', n: 1, b: 5 }, rs = (o) => Object.assign({ ad: 'Ali', k: 'data:image/jpeg;base64,AAAA', g: gn, t: serverTimestamp() }, o || {});
    await bek(CZ + ': yedek kendi dalına yazılır', true, () => update(ref(ali, CZ + '/yedek/UA'), { 'liste/s00': kay, 'veri/s00': { p0: 'x' } }));
    await bek(CZ + ': yedeği sahibi okur', true, () => get(ref(ali, CZ + '/yedek/UA/liste')));
    await bek(CZ + ': yedeği başkası okuyamaz', false, () => get(ref(veli, CZ + '/yedek/UA/liste')));
    await bek(CZ + ': başkasının yedeğine yazılamaz', false, () => set(ref(veli, CZ + '/yedek/UA/veri/s00'), { p0: 'y' }));
    await bek(CZ + ': misafir yedekleyemez', false, () => set(ref(anon, CZ + '/yedek/ANON1/veri/s00'), { p0: 'y' }));
    await bek(CZ + ': geçersiz yer reddedilir', false, () => set(ref(ali, CZ + '/yedek/UA/veri/s99'), { p0: 'y' }));
    await bek(CZ + ': büyük parça reddedilir', false, () => set(ref(ali, CZ + '/yedek/UA/veri/s01'), { p0: 'y'.repeat(1000001) }));
    await bek(CZ + ': yedek silinir', true, () => update(ref(ali, CZ + '/yedek/UA'), { 'liste/s00': null, 'veri/s00': null }));
    await bek(CZ + ': kurulmamış galeriye çizim konmaz', false, () => set(ref(ali, CZ + '/galeri/' + KD + '/resim/' + gn + '/UA'), rs()));
    await bek(CZ + ': misafir galeri kuramaz', false, () => set(ref(anon, CZ + '/galeri/' + KD + '/bilgi'), { ad: 'G', uid: 'ANON1', t: serverTimestamp() }));
    await bek(CZ + ': galeri kurulur', true, () => set(ref(ali, CZ + '/galeri/' + KD + '/bilgi'), { ad: 'G', uid: 'UA', t: serverTimestamp() }));
    await bek(CZ + ': galeri başkasınca ele geçirilemez', false, () => set(ref(veli, CZ + '/galeri/' + KD + '/bilgi'), { ad: 'H', uid: 'UV', t: serverTimestamp() }));
    await bek(CZ + ': üyelik yazılır', true, () => set(ref(veli, CZ + '/uye/UV/' + KD), 'G'));
    await bek(CZ + ': çizim paylaşılır', true, () => set(ref(veli, CZ + '/galeri/' + KD + '/resim/' + gn + '/UV'), rs()));
    await bek(CZ + ': eski güne çizim konmaz', false, () => set(ref(veli, CZ + '/galeri/' + KD + '/resim/' + (gn - 3) + '/UV'), rs({ g: gn - 3 })));
    await bek(CZ + ': gün anahtarı uyuşmalı', false, () => set(ref(veli, CZ + '/galeri/' + KD + '/resim/' + (gn - 1) + '/UV'), rs()));
    await bek(CZ + ': başkası adına paylaşılamaz', false, () => set(ref(kotu, CZ + '/galeri/' + KD + '/resim/' + gn + '/UV'), rs()));
    await bek(CZ + ': resim olmayan veri reddedilir', false, () => set(ref(ali, CZ + '/galeri/' + KD + '/resim/' + gn + '/UA'), rs({ k: 'javascript:1' })));
    await bek(CZ + ': kodu bilen günü okur', true, () => get(ref(ali, CZ + '/galeri/' + KD + '/resim/' + gn)));
    await bek(CZ + ': galeriler listelenemez', false, () => get(ref(ali, CZ + '/galeri')));
    await bek(CZ + ': misafir galeriyi okuyamaz', false, () => get(ref(anon, CZ + '/galeri/' + KD + '/resim/' + gn)));
    await bek(CZ + ': beğeni', true, () => set(ref(ali, CZ + '/galeri/' + KD + '/begeni/' + gn + '/UV/UA'), true));
    await bek(CZ + ': başkası adına beğeni olmaz', false, () => set(ref(ali, CZ + '/galeri/' + KD + '/begeni/' + gn + '/UV/UX'), true));
    await bek(CZ + ': beğeni geri alınır', true, () => remove(ref(ali, CZ + '/galeri/' + KD + '/begeni/' + gn + '/UV/UA')));
    await bek(CZ + ': yabancı çizimi silemez', false, () => remove(ref(kotu, CZ + '/galeri/' + KD + '/resim/' + gn + '/UV')));
    await bek(CZ + ': kurucu çizimi kaldırır', true, () => remove(ref(ali, CZ + '/galeri/' + KD + '/resim/' + gn + '/UV')));
  }
  // PARA KANITI (2026-11-30-G): para yalnızca geçerli kanıtla artar
  await env.withSecurityRulesDisabled(async (c) => { const db = c.database();
    await set(ref(db, 'test/kimlik/UC'), { p: 'v_can' }); await set(ref(db, 'test/userProfiles/v_can'), { name: 'Can', authUid: 'UC', authEposta: 'can@saha-lig.app' });
    await set(ref(db, 'test/kullanicilar/v_can'), { para: 0, durum: 'onayli' });
    await set(ref(db, 'test/globalAdminSettings/ekonomi'), { ai: { galibiyet: 30, beraberlik: 10, maglubiyet: 5 } });
    await set(ref(db, 'test/oyuncuHavuzu/o9'), { ad: 'Dokuz', guc: 50, sahip: 'v_ali', satista: false, satisIlan: { fiyat: 40, bitis: Date.now() - 1000 } }); });
  const can = k('UC', 'can@saha-lig.app'), gNo = Math.floor((Date.now() + 10800000) / 86400000);
  await bek('PK: oyuncu parasını doğrudan artıramaz', false, () => set(ref(can, 'test/kullanicilar/v_can/para'), 100000));
  await bek('PK: başkasının parasına yazılamaz', false, () => set(ref(ali, 'test/kullanicilar/v_can/para'), 0));
  await bek('PK: kanıtsız artış reddedilir', false, () => update(ref(can, 'test/kullanicilar/v_can'), { para: increment(500), paraKanit: { tur: 'gunluk', ref: 'x', tutar: 500, ts: serverTimestamp() } }));
  await bek('PK: günlük ödül (kayıt + para + kanıt)', true, () => update(ref(can, 'test/kullanicilar/v_can'), { gunluk: { son: 'b', gun: gNo, seri: 1, tutar: 50, ts: serverTimestamp() }, 'kazancKayit/gunluk_b': { tur: 'gunluk', tutar: 50, ts: 1 }, para: increment(50), paraKanit: { tur: 'gunluk', ref: 'gunluk_b', tutar: 50, ts: serverTimestamp() } }));
  await bek('PK: harcama (azaltma) serbest', true, () => set(ref(can, 'test/kullanicilar/v_can/para'), 40));
  await bek('PK: maç kaydı', true, () => update(ref(can, 'test/kullanicilar/v_can'), { 'macGecmisi/ai_1': { tur: 'ai', ben: 2, rak: 0, ts: Date.now() }, sonMac: serverTimestamp() }));
  await bek('PK: maç ödülü ekonomi tutarıyla', true, () => update(ref(can, 'test/kullanicilar/v_can'), { 'kazancKayit/ai_1': { tur: 'ai', tutar: 30, ts: 1 }, para: increment(30), paraKanit: { tur: 'ai', ref: 'ai_1', tutar: 30, ts: serverTimestamp() } }));
  await bek('PK: aynı maç ikinci kez ödenmez', false, () => update(ref(can, 'test/kullanicilar/v_can'), { 'kazancKayit/ai_1': { tur: 'ai', tutar: 30, ts: 2 }, para: increment(30), paraKanit: { tur: 'ai', ref: 'ai_1', tutar: 30, ts: serverTimestamp() } }));
  await bek('PK: maç ödülü fazla tutarla reddedilir', false, async () => { await env.withSecurityRulesDisabled(c => set(ref(c.database(), 'test/kullanicilar/v_can/macGecmisi/ai_2'), { tur: 'ai', ben: 3, rak: 0, ts: Date.now() }));
    return update(ref(can, 'test/kullanicilar/v_can'), { 'kazancKayit/ai_2': { tur: 'ai', tutar: 999, ts: 1 }, para: increment(999), paraKanit: { tur: 'ai', ref: 'ai_2', tutar: 999, ts: serverTimestamp() } }); });
  await bek('PK: yenilgide galibiyet tutarı alınamaz', false, async () => { await env.withSecurityRulesDisabled(c => set(ref(c.database(), 'test/kullanicilar/v_can/macGecmisi/ai_3'), { tur: 'ai', ben: 0, rak: 2, ts: Date.now() }));
    return update(ref(can, 'test/kullanicilar/v_can'), { 'kazancKayit/ai_3': { tur: 'ai', tutar: 30, ts: 1 }, para: increment(30), paraKanit: { tur: 'ai', ref: 'ai_3', tutar: 30, ts: serverTimestamp() } }); });
  await bek('PK: olmayan maç için ödül alınamaz', false, () => update(ref(can, 'test/kullanicilar/v_can'), { 'kazancKayit/yok': { tur: 'ai', tutar: 30, ts: 1 }, para: increment(30), paraKanit: { tur: 'ai', ref: 'yok', tutar: 30, ts: serverTimestamp() } }));
  await bek('PK: günlük görev ödülü', true, () => update(ref(can, 'test/kullanicilar/v_can'), { 'gorev/d1_g_oyna2': { ts: serverTimestamp(), odul: 60 }, 'gorevSon/g_oyna2': { gun: gNo, hafta: Math.floor((gNo + 3) / 7) }, para: increment(60), paraKanit: { tur: 'gorev', ref: 'g_oyna2', d: 'gun', tutar: 60, ts: serverTimestamp() } }));
  await bek('PK: aynı görev aynı gün ikinci kez alınamaz', false, () => update(ref(can, 'test/kullanicilar/v_can'), { 'gorev/d2_g_oyna2': { ts: serverTimestamp(), odul: 60 }, 'gorevSon/g_oyna2': { gun: gNo, hafta: Math.floor((gNo + 3) / 7) }, para: increment(60), paraKanit: { tur: 'gorev', ref: 'g_oyna2', d: 'gun', tutar: 60, ts: serverTimestamp() } }));
  await bek('PK: görev ödülü sınır üstü reddedilir', false, () => update(ref(can, 'test/kullanicilar/v_can'), { 'gorevSon/g_kazan1': { gun: gNo, hafta: Math.floor((gNo + 3) / 7) }, para: increment(5000), paraKanit: { tur: 'gorev', ref: 'g_kazan1', d: 'gun', tutar: 5000, ts: serverTimestamp() } }));
  await bek('PK: başarım bir kez', true, () => update(ref(can, 'test/kullanicilar/v_can'), { 'basarim/ilkGalibiyet': { ts: serverTimestamp(), odul: 100 }, 'gorevSon/ilkGalibiyet': { gun: gNo, hafta: Math.floor((gNo + 3) / 7) }, para: increment(100), paraKanit: { tur: 'basarim', ref: 'ilkGalibiyet', d: 'kalici', tutar: 100, ts: serverTimestamp() } }));
  await bek('PK: başarım ikinci kez alınamaz', false, () => update(ref(can, 'test/kullanicilar/v_can'), { 'gorevSon/ilkGalibiyet': { gun: gNo, hafta: Math.floor((gNo + 3) / 7) }, para: increment(100), paraKanit: { tur: 'basarim', ref: 'ilkGalibiyet', d: 'kalici', tutar: 100, ts: serverTimestamp() } }));
  await bek('PK: satış parası (oyuncu elden çıkar)', true, () => update(ref(ali, 'test'), { 'oyuncuHavuzu/o9/sahip': null, 'oyuncuHavuzu/o9/satisIlan': null, 'oyuncuHavuzu/o9/satista': false, 'kullanicilar/v_ali/para': increment(40), 'kullanicilar/v_ali/paraKanit': { tur: 'satis', ref: 'o9', tutar: 40, ts: serverTimestamp() } }));
  await bek('PK: satılmamış oyuncu için para alınamaz', false, () => update(ref(veli, 'test/kullanicilar/v_veli'), { para: increment(40), paraKanit: { tur: 'satis', ref: 'o2', tutar: 40, ts: serverTimestamp() } }));
  await bek('PK: yönetici para verebilir', true, () => set(ref(admin, 'test/kullanicilar/v_can/para'), 5000));
  // SAAT HİLESİ (2026-11-30-E): sunucu günü denetimi
  const bugunNo = Math.floor((Date.now() + 10800000) / 86400000);
  await bek('SH: günlük ödül bugünün sunucu günüyle yazılır', true, () => set(ref(ali, 'test/kullanicilar/v_ali/gunluk'), { son: 'x', gun: bugunNo, seri: 1, tutar: 50, ts: serverTimestamp() }));
  await bek('SH: aynı gün ikinci kez alınamaz', false, () => set(ref(ali, 'test/kullanicilar/v_ali/gunluk'), { son: 'x', gun: bugunNo, seri: 1, tutar: 50, ts: serverTimestamp() }));
  await bek('SH: ileri tarihli gün (saat ileri alınmış) reddedilir', false, () => set(ref(ali, 'test/kullanicilar/v_ali/gunluk'), { son: 'y', gun: bugunNo + 1, seri: 2, tutar: 60, ts: serverTimestamp() }));
  await bek('SH: cihaz saatiyle yazılan ts reddedilir', false, () => set(ref(veli, 'test/kullanicilar/v_veli/gunluk'), { son: 'x', gun: bugunNo, seri: 1, tutar: 50, ts: Date.now() + 86400000 }));
  await bek('SH: sahte seri reddedilir', false, () => set(ref(veli, 'test/kullanicilar/v_veli/gunluk'), { son: 'x', gun: bugunNo, seri: 7, tutar: 110, ts: serverTimestamp() }));
  await bek('SH: dünden devam eden seri kabul', true, async () => { await env.withSecurityRulesDisabled(c => set(ref(c.database(), 'test/kullanicilar/v_veli/gunluk'), { son: 'd', gun: bugunNo - 1, seri: 3, tutar: 70, ts: 1 })); return set(ref(veli, 'test/kullanicilar/v_veli/gunluk'), { son: 'x', gun: bugunNo, seri: 4, tutar: 80, ts: serverTimestamp() }); });
  await bek('SH: ileri tarihli maç kaydı reddedilir', false, () => set(ref(ali, 'test/kullanicilar/v_ali/macGecmisi/m1'), { tur: 'ai', ben: 1, rak: 0, ts: Date.now() + 86400000 }));
  await bek('SH: şimdiki maç kaydı kabul (sonMac ile)', true, () => update(ref(ali, 'test/kullanicilar/v_ali'), { 'macGecmisi/m2': { tur: 'ai', ben: 1, rak: 0, ts: Date.now() }, sonMac: serverTimestamp() }));
  await bek('SH: sonMac olmadan maç kaydı reddedilir', false, () => set(ref(ali, 'test/kullanicilar/v_ali/macGecmisi/m3'), { tur: 'ai', ben: 1, rak: 0, ts: Date.now() }));
  await bek('SH: 60 sn dolmadan ikinci maç kaydı reddedilir', false, () => update(ref(ali, 'test/kullanicilar/v_ali'), { 'macGecmisi/m4': { tur: 'ai', ben: 1, rak: 0, ts: Date.now() }, sonMac: serverTimestamp() }));
  await bek('SH: başkasının günlük ödülü yazılamaz', false, () => set(ref(ali, 'test/kullanicilar/v_veli/gunluk'), { son: 'x', gun: bugunNo, seri: 1, ts: serverTimestamp() }));
  await bek('SH: skor bir seferde 5000 üstü artamaz', false, () => set(ref(veli, 'skor/haykir/tum/UV'), { puan: 999999, t: serverTimestamp() }));
  await bek('SH: skor cihaz saatiyle yazılamaz', false, () => set(ref(veli, 'skor/haykir/tum/UV'), { puan: 10, t: Date.now() + 86400000 }));
  await bek('SH: kullanım sayacı bugün 1', true, () => set(ref(ali, 'kullanim/hayal-motoru/UA'), { gun: bugunNo, n: 1 }));
  await bek('SH: kullanım sayacı +1', true, () => set(ref(ali, 'kullanim/hayal-motoru/UA'), { gun: bugunNo, n: 2 }));
  await bek('SH: kullanım sayacı sıfırlanamaz', false, () => set(ref(ali, 'kullanim/hayal-motoru/UA'), { gun: bugunNo, n: 1 }));
  await bek('SH: kullanım sayacı ileri güne atlanamaz', false, () => set(ref(ali, 'kullanim/hayal-motoru/UA'), { gun: bugunNo + 1, n: 1 }));
  await bek('SH: kullanım sayacı silinemez', false, () => remove(ref(ali, 'kullanim/hayal-motoru/UA')));
  await bek('UM: davetli yönetici kodunu yazamaz', false, () => set(ref(umA, 'um/ozelKod'), 'kodaktif1'));
  await bek('UM: davetli yönetici kodunu okuyamaz', false, () => get(ref(umA, 'um/ozelKod')));
  await bek('UM: sahip yönetici kodunu belirler', true, () => set(ref(admin, 'um/ozelKod'), 'kodbeta01'));
  await bek('UM: yönetici kodundaki kişi yönetici uygulamalarını okur', true, () => get(ref(umB, 'um/ozel')));
  await bek('UM: başka koddaki davetli yine okuyamaz', false, () => get(ref(umA, 'um/ozel')));
  await bek('UM: davetsiz yönetici uygulamalarını okuyamaz', false, () => get(ref(umX, 'um/ozel')));
  // (2026-12-13) yönetici davet kodu bütün test sürümlerini okur (sahip modu kalkınca yöneticinin testleri görmesi için)
  await bek('UM: yönetici kodu olmadan testsiz davetli tüm testleri okuyamaz', false, () => get(ref(umA, 'um/beta')));
  await bek('UM: sahip yönetici kodunu testsiz davete taşır', true, () => set(ref(admin, 'um/ozelKod'), 'kodaktif1'));
  await bek('UM: yönetici kodundaki kişi tüm testleri okur', true, () => get(ref(umA, 'um/beta')));
  await bek('UM: yönetici kodundaki kişi açılmamış uygulamanın testini de okur', true, () => get(ref(umA, 'um/beta/a2')));
  await bek('UM: yönetici kodundaki kişi açılmamış uygulamanın testine giriş anahtarı üretir', true, async () => { await set(ref(admin, 'um/testAcik/a2'), true); return set(ref(umA, 'um/testGiris/yoneticitestanahtari12345'), { app: 'a2', t: serverTimestamp() }); });
  await bek('UM: davetsiz test giriş anahtarı üretemez', false, () => set(ref(umX, 'um/testGiris/davetsiztestanahtari12345'), { app: 'a2', t: serverTimestamp() }));
  await bek('UM: davetsiz yine tüm testleri okuyamaz', false, () => get(ref(umX, 'um/beta')));
  await bek('UM: sahip yönetici kodunu geri alır', true, () => set(ref(admin, 'um/ozelKod'), 'kodbeta01'));
  await bek('UM: sahip geliştirici kodu oluşturur', true, () => set(ref(admin, 'um/gelistirici/gelkod01'), { name: 'Dev', active: true }));
  await bek('UM: geçersiz geliştirici koduyla bağlanılamaz', false, () => set(ref(umX, 'um/gclaims/UM_X'), 'uydurma'));
  await bek('UM: geliştirici koduyla bağlanılır', true, () => set(ref(umX, 'um/gclaims/UM_X'), 'gelkod01'));
  await bek('UM: geliştirici kendi uygulamasının testini açar', true, () => set(ref(umX, 'um/testAcik/g-gelkod01-oyunum'), { bas: 0, bit: Date.now() + 864e5 }));
  await bek('UM: geliştirici başkasının testini açamaz', false, () => set(ref(umX, 'um/testAcik/g-baskakod-oyun'), true));
  await bek('UM: geliştirici yönetici uygulamasının testini açamaz', false, () => set(ref(umX, 'um/testAcik/a1'), true));
  await bek('UM: geliştirici kendi testine giriş anahtarı üretir', true, () => set(ref(umX, 'um/testGiris/gelistiricitestanahtari1'), { app: 'g-gelkod01-oyunum', t: serverTimestamp() }));
  await bek('UM: davetli geliştirici testine anahtar üretir', true, () => set(ref(umB, 'um/testGiris/gelistiricitestanahtari2'), { app: 'g-gelkod01-oyunum', t: serverTimestamp() }));
  await bek('UM: geliştirici kendi uygulamasını onaysız yayınlar', true, () => set(ref(umX, 'um/gapps/gelkod01/oyunum'), { name: 'Oyunum', apkUrl: 'yukleniyor:0123456789abcdef' }));
  await bek('UM: geliştirici dosya parçası yükler', true, () => set(ref(umX, 'um/parca/gelkod01/0123456789abcdef/0'), 'QUJD'));
  await bek('UM: geliştirici dosya künyesi yazar', true, () => set(ref(umX, 'um/yukleme/gelkod01/0123456789abcdef'), { app: 'oyunum', alan: 'apk', boyut: 3, parca: 1, t: 1, durum: 'hazir' }));
  await bek('UM: geliştirici başkasının parça alanına yazamaz', false, () => set(ref(umX, 'um/parca/baskakod/0123456789abcdef/0'), 'QUJD'));
  await bek('UM: geliştirici görsel yerine büyük veri yazamaz', false, () => set(ref(umX, 'um/gapps/gelkod01/oyunum'), { name: 'Oyunum', icon: 'x'.repeat(5000) }));
  await bek('UM: geliştirici başkasının alanına yazamaz', false, () => set(ref(umX, 'um/gapps/baskakod/x1'), { name: 'X' }));
  await bek('UM: geliştirici kataloğa yazamaz', false, () => set(ref(umX, 'um/catalog/store/name'), 'X'));
  await bek('UM: davetli geliştirici alanına yazamaz', false, () => set(ref(umA, 'um/gapps/gelkod01/y1'), { name: 'Y' }));
  await bek('UM: davetli geliştirici uygulamalarını okur', true, () => get(ref(umA, 'um/gapps')));
  await bek('UM: davetli yükleme parçalarını okuyamaz', false, () => get(ref(umA, 'um/parca')));
  await bek('UM: geliştirici kendi uygulaması için sürüm sabitleme ister', true, () => set(ref(umX, 'um/sabitle/gelkod01/oyunum'), { kaynak: 'https://github.com/x/y/releases/download/apk/a.apk', t: 1, durum: 'bekliyor' }));
  await bek('UM: geliştirici sabitleme sonucunu kendisi yazamaz', false, () => set(ref(umX, 'um/sabitle/gelkod01/oyunum'), { kaynak: 'https://x/a.apk', durum: 'tamam', url: 'https://x' }));
  await bek('UM: geliştirici yönetici uygulamasını sabitleyemez', false, () => set(ref(umX, 'um/sabitle/y/futbol'), { kaynak: 'https://x/a.apk', t: 1, durum: 'bekliyor' }));
  await bek('UM: sahip yönetici uygulaması için sabitleme ister', true, () => set(ref(admin, 'um/sabitle/y/futbol'), { kaynak: 'https://x/a.apk', t: 1, durum: 'bekliyor' }));
  await bek('UM: davetli sabitleme kayıtlarını okuyamaz', false, () => get(ref(umA, 'um/sabitle')));
  await bek('UM: davetli indirmesini tekil sayaca yazar', true, () => set(ref(umA, 'um/sayac/a1/kodaktif1'), true));
  await bek('UM: davetli başkası adına sayaca yazamaz', false, () => set(ref(umA, 'um/sayac/a1/kodbeta01'), true));
  await bek('UM: davetli sayacı okur', true, () => get(ref(umA, 'um/sayac')));
  await bek('UM: davetsiz sayaca yazamaz', false, () => set(ref(umX, 'um/sayac/a1/kodaktif1'), true));
  await bek('UM: sahip uygulamayı yayından kaldırır', true, () => set(ref(admin, 'um/gapps/gelkod01/oyunum/engel'), true));
  await bek('UM: geliştirici yöneticinin kaldırmasını geri alamaz', false, () => set(ref(umX, 'um/gapps/gelkod01/oyunum'), { name: 'Oyunum' }));
  await bek('UM: kapatılan geliştirici artık yazamaz', false, async () => { await set(ref(admin, 'um/gelistirici/gelkod01/active'), false); return set(ref(umX, 'um/gapps/gelkod01/oyunum'), { name: 'Oyunum', engel: true }); });
  await bek('UM: davet iptal edilince katalog kapanır', false, async () => { await set(ref(admin, 'um/invites/kodaktif1/active'), false); return get(ref(umA, 'um/catalog')); });
  // (2026-11-28) Skorbord Test'in ayrı düğümü
  await bek('Test Skorbord düğümünü herkes okur', true, () => get(ref(k('HERHANGI'), 'test/skorbord')));
  await bek('Test Skorbord düğümüne yönetici yazar', true, () => set(ref(admin, 'test/skorbord/ayar'), 1));
  await bek('Test Skorbord düğümüne kullanıcı yazamaz', false, () => set(ref(anon, 'test/skorbord/ayar'), 2));
  // (2026-11-28) Uygulama Merkezi test mağazasının ayrı kökü (umtest): kökteki davet testte geçmez
  await bek('UM test: kök mağaza davetiyle test kataloğu okunamaz', false, () => get(ref(umB, 'umtest/catalog')));
  await bek('UM test: tam yönetici test mağazasının sahipliğini alır', true, () => set(ref(admin, 'umtest/owner'), 'ADMIN'));
  await bek('UM test: sahip test kataloğunu yazar', true, () => set(ref(admin, 'umtest/catalog'), { store: { name: 'UM test' }, apps: [] }));
  const satir = sonuc.join('\n');
  console.log(satir);
  fs.writeFileSync(process.env.RUNNER_TEMP ? process.env.RUNNER_TEMP + '/kural-sonuc.txt' : 'kural-sonuc.txt', satir);
  console.log((hata ? '::error::' : '::notice::') + 'Kural testleri: ' + (sonuc.length - hata) + '/' + sonuc.length + ' geçti');
  await env.cleanup();
  process.exit(hata ? 1 : 0);
})().catch(e => { console.log('::error::Kural testi çalışmadı: ' + (e && e.message)); process.exit(1); });
