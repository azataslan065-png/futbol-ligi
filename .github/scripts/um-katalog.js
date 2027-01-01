/* Uygulama Merkezi kataloğu (um/catalog ve um/beta): oku ya da .github/um-katalog/ekle.json'daki uygulamayı ekle/güncelle.
   ISLEM=oku  → KIMLIK verilen uygulamanın kaydını yazdırır (verilmezse kimlik listesi)
   ISLEM=ekle → ekle.json'daki { katalog: {...}, beta: {...}? } kaydını id'sine göre ekler (varsa üstüne yazar) */
const admin = require('firebase-admin'), fs = require('fs');
const sa = JSON.parse(fs.readFileSync(process.env.SA_DOSYA, 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(sa), databaseURL: 'https://superlig-208e3-default-rtdb.europe-west1.firebasedatabase.app' });
const db = admin.database();
(async () => {
  const kat = (await db.ref('um/catalog').once('value')).val() || {};
  const apps = Array.isArray(kat.apps) ? kat.apps : Object.values(kat.apps || {});
  const K = process.env.KIMLIK || '';
  if (process.env.ISLEM === 'testacik') {   // yayındaki test sürümlerinden (beta + yönetici uygulamaları) herkese açık testAcik listesi
    const beta = (await db.ref('um/beta').once('value')).val() || {}, ozel = (await db.ref('um/ozel').once('value')).val() || [];
    const acik = {}; Object.keys(beta).forEach((k) => { if (beta[k] && beta[k].webUrl) acik[k] = true; });
    (Array.isArray(ozel) ? ozel : Object.values(ozel)).forEach((a) => { if (a && a.beta && a.beta.webUrl) acik[a.id] = true; });
    await db.ref('um/testAcik').set(Object.keys(acik).length ? acik : null);
    console.log('TESTACIK', Object.keys(acik).join(', ')); process.exit(0);
  }
  if (process.env.ISLEM === 'betaurl') {   // KIMLIK=uygulama, ADRES=yeni test sitesi adresi (yalnızca test kaydı varsa)
    const r = db.ref('um/beta/' + K); const v = (await r.once('value')).val();
    if (!v) { console.log('BETA YOK', K); process.exit(0); }
    await r.child('webUrl').set(process.env.ADRES); console.log('BETAURL', K, process.env.ADRES);
    console.log('TESTACIK_SIMDI', JSON.stringify((await db.ref('um/testAcik').once('value')).val())); process.exit(0);
  }
  /* (2027-01-01, kullanıcı: "ben senin doldurmanı istemiştim") ISLEM=aciklama-dene → ne değişeceğini yazar, hiçbir şey yazmaz.
     ISLEM=aciklama → um-katalog/aciklamalar.json'daki kısa/uzun açıklama, özellik ve yenilikleri yayındaki kataloğa yazar. Yalnızca bu dört
     alan değişir (sürüm, geçmiş, dosyalar, zamanlama aynı kalır); eski hâlleri önce um/yedek/aciklama/<zaman> altına alınır. */
  if (/^aciklama(-dene)?$/.test(process.env.ISLEM || '')) {
    const yaz = process.env.ISLEM === 'aciklama', H = JSON.parse(fs.readFileSync(process.env.ACIKLAMA, 'utf8')).uygulamalar, AL = ['short', 'description', 'features', 'whatsNew'];
    const sade = (v) => String(v || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]/g, '');
    const bul = (x) => H[x.id] || Object.values(H).find((h) => (h.paket && h.paket === x.paket) || sade(h.ad) === sade(x.name));
    const is = [], yok = [];
    for (const dal of ['catalog/apps', 'ozel']) {
      const v = (await db.ref('um/' + dal).once('value')).val() || {};
      for (const k of Object.keys(v)) { const x = v[k]; if (!x || !x.id) continue; const h = bul(x); if (h) is.push({ yol: `um/${dal}/${k}`, x, h }); else yok.push(x.id); }
    }
    for (const { yol, x, h } of is) console.log(yaz ? 'YAZILACAK' : 'DENEME', yol, x.id, '| sürüm', x.version, x.bekleyen ? '| bekleyen güncelleme var' : '', '| değişen:', AL.filter((f) => JSON.stringify(x[f] || '') !== JSON.stringify(h[f])).map((f) => `${f} (${Array.isArray(x[f]) ? x[f].length + ' madde' : String(x[f] || '').length + ' harf'} → ${Array.isArray(h[f]) ? h[f].length + ' madde' : h[f].length + ' harf'})`).join(', ') || 'yok');
    console.log('METNI YOK:', yok.join(', ') || '-');
    const g = (await db.ref('um/gapps').once('value')).val() || {}; console.log('GELISTIRICI UYGULAMASI:', Object.values(g).reduce((t, y) => t + Object.keys(y || {}).length, 0));
    if (yaz) {
      const ts = Date.now(), yd = {}; is.forEach(({ x }) => { yd[x.id] = {}; AL.forEach((f) => { yd[x.id][f] = x[f] === undefined ? '' : x[f]; }); });
      await db.ref('um/yedek/aciklama/' + ts).set(yd); console.log('YEDEK um/yedek/aciklama/' + ts);
      for (const { yol, x, h } of is) {
        // aynı sırada hâlâ aynı uygulama mı? (o arada yayın yapılmışsa yanlış uygulamaya yazılmaz)
        if ((await db.ref(yol + '/id').once('value')).val() !== x.id) { console.log('ATLANDI (katalog değişti)', x.id); continue; }
        await db.ref(yol).update(Object.fromEntries(AL.map((f) => [f, h[f]])));
        const s = (await db.ref(yol).once('value')).val();
        const diger = (o) => JSON.stringify(Object.keys(o).filter((k) => !AL.includes(k)).sort().map((k) => [k, o[k]]));
        console.log(AL.every((f) => JSON.stringify(s[f]) === JSON.stringify(h[f])) && diger(s) === diger(x) ? 'TAMAM' : 'UYUSMADI', x.id, '| sürüm', s.version);
      }
    }
    process.exit(0);
  }
  if (process.env.ISLEM === 'ekle') {
    const y = JSON.parse(fs.readFileSync(process.env.EKLE, 'utf8')).katalog;
    const i = apps.findIndex((a) => a && a.id === y.id);
    if (i >= 0) apps[i] = Object.assign({}, apps[i], y); else apps.push(y);
    await db.ref('um/catalog/apps').set(apps);
    console.log('EKLENDI', y.id, i >= 0 ? '(guncellendi)' : '(yeni)', 'toplam', apps.length);
  } else {
    console.log('KIMLIKLER', apps.map((a) => a && a.id).join(', '));
    console.log('UST_ALANLAR', Object.keys(kat).join(', '));
    const oz = (await db.ref('um/ozel').once('value')).val() || []; console.log('OZEL_KIMLIK', (Array.isArray(oz) ? oz : Object.values(oz)).map((x) => x && x.id + '=' + (x.beta && x.beta.webUrl || '')).join(', '));
    console.log('TESTACIK_SIMDI', JSON.stringify((await db.ref('um/testAcik').once('value')).val()));
    console.log('ADRESLER', apps.map((x) => x && x.id + '=' + (x.webUrl || x.kaynak || '')).join(' | '));
    if (K) console.log('KAYIT', JSON.stringify(apps.find((a) => a && a.id === K), null, 1));
    const b = (await db.ref('um/beta').once('value')).val() || {};
    if (K === '*') Object.keys(b).forEach((k) => console.log('BETA_HEPSI', k, JSON.stringify(b[k]).slice(0, 400)));
    if (K) console.log('BETA', JSON.stringify(b[K] || (Array.isArray(b.apps) ? b.apps.find((a) => a && a.id === K) : null) || Object.keys(b)).slice(0, 3000));
  }
  process.exit(0);
})().catch((e) => { console.error('HATA', e.message); process.exit(1); });
