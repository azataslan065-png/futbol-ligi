// SUPABASE → KALICI DEPO TAŞIMASI (2026-12-05, kullanıcı: "Fotoğraflar Supabase gereği kalkmıştı, bir el atsan").
// Supabase projesi durduruldu (adresi artık yok); kullanıcı panelden "Depolama nesneleri" yedeğini indirip taslak sürüme yükledi.
// Bu betik: yedeği açar → veritabanında Supabase'i gösteren her adresi bulur → dosyayı medya kapısıyla (B2 + ImageKit yedeği) yeniden
// yükler → adresi yenisiyle değiştirir. Aynı dosya bir kez yüklenir; eşleme "medya-harita" dalına yazılır (kök geçişinde yeniden kullanılır).
// Ortam: KAPSAM = test | kok, DENEME = 1 (yalnızca rapor; hiçbir şey yazılmaz/yüklenmez), ZIP = yedek dosyası, HARITA = önceki eşleme.
const admin = require('firebase-admin'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const SA = JSON.parse(fs.readFileSync(process.env.SA_DOSYA, 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(SA), databaseURL: 'https://superlig-208e3-default-rtdb.europe-west1.firebasedatabase.app' });
const db = admin.database(), KAPSAM = process.env.KAPSAM === 'kok' ? 'kok' : 'test', DENEME = process.env.DENEME !== '0';
const KAPI = 'https://lig-medya.azataslan065.workers.dev', API_KEY = process.env.API_KEY, KOK_DIZIN = process.env.ACIK_DIZIN;
const SB = /^https:\/\/oasyhelzshbehnpyrssw\.supabase\.co\/storage\/v1\/(?:object|render\/image)\/(?:public|sign)\/([^?#]+)/;
const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml', avif: 'image/avif', bmp: 'image/bmp', ico: 'image/x-icon',
  mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', m4v: 'video/mp4', '3gp': 'video/3gpp', mkv: 'video/x-matroska',
  mp3: 'audio/mpeg', mpeg: 'audio/mpeg', mpga: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', wav: 'audio/wav', weba: 'audio/webm', flac: 'audio/flac' };
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  // 1) yedekteki dosyalar: tam yol ve "kova/yol" ile eşlenir (yedek kökünde fazladan klasör olabilir)
  const dosyalar = new Map();
  (function gez(d) { for (const a of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, a.name); if (a.isDirectory()) gez(p); else dosyalar.set(path.relative(KOK_DIZIN, p).split(path.sep).join('/'), p); } })(KOK_DIZIN);
  console.log('Yedekte', dosyalar.size, 'dosya. Örnek:', [...dosyalar.keys()].slice(0, 5).join(' | '));
  const bul = (yol) => { yol = decodeURIComponent(yol); if (dosyalar.has(yol)) return dosyalar.get(yol); for (const [k, v] of dosyalar) if (k.endsWith('/' + yol)) return v; return null; };
  // 2) veritabanındaki Supabase adresleri
  const ust = Object.keys((await (await fetch(`https://superlig-208e3-default-rtdb.europe-west1.firebasedatabase.app/.json?shallow=true&access_token=${(await admin.app().options.credential.getAccessToken()).access_token}`)).json()) || {});
  const kokler = KAPSAM === 'test' ? ['test', 'umtest'] : ust.filter((k) => !/^(test|umtest|diagnostics)$/.test(k));
  const yerler = [];   // { yol, url }
  for (const k of kokler) {
    const v = (await db.ref(k).once('value')).val();
    (function yuru(o, y) { if (typeof o === 'string') { if (SB.test(o)) yerler.push({ yol: y, url: o }); } else if (o && typeof o === 'object') for (const [a, b] of Object.entries(o)) yuru(b, y + '/' + a); })(v, k);
  }
  const tekil = [...new Set(yerler.map((x) => x.url.split('#')[0]))];
  console.log(KAPSAM, '·', yerler.length, 'adres,', tekil.length, 'farklı dosya');
  // 3) eşleme: önceki taşımadan kalan eşleşmeler yeniden yüklenmez
  const harita = fs.existsSync(process.env.HARITA || '') ? JSON.parse(fs.readFileSync(process.env.HARITA, 'utf8')) : {};
  let yok = 0, buyuk = 0, tursuz = 0, var_ = 0; const eksikler = [];
  const isler = tekil.filter((u) => !harita[u]).map((u) => {
    const ic = u.match(SB)[1], p = bul(ic), uz = (ic.split('.').pop() || '').toLowerCase(), tur = MIME[uz];
    if (!p) { yok++; if (eksikler.length < 25) eksikler.push(ic); return null; }
    if (!tur) { tursuz++; console.log('  türü bilinmiyor:', ic); return null; }
    if (fs.statSync(p).size > 94e6) { buyuk++; console.log('  95 MB üstü:', ic); return null; }
    var_++; return { u, ic, p, tur };
  }).filter(Boolean);
  console.log(`Yedekte bulunan ${var_} · yedekte olmayan ${yok} · türü bilinmeyen ${tursuz} · 95 MB üstü ${buyuk} · önceden taşınmış ${tekil.length - tekil.filter((u) => !harita[u]).length}`);
  if (eksikler.length) console.log('Yedekte olmayan örnekler:\n  ' + eksikler.join('\n  '));
  if (DENEME) { console.log('DENEME: hiçbir şey yüklenmedi ya da yazılmadı.'); process.exit(0); }
  // 4) kapı oturumu: taşıma hesabı (paylaşım sınırından muaf; iş bitince muafiyet silinir)
  const UID = 'medya-tasima', OZ = crypto.createHash('sha256').update(UID).digest('hex');
  await db.ref('medyaAyar/_sinir/muaf/' + OZ).set(true);
  let idTok = null, tokZaman = 0;
  const oturum = async () => {
    if (idTok && Date.now() - tokZaman < 45 * 60e3) return idTok;
    const ct = await admin.auth().createCustomToken(UID);
    const r = await (await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=' + API_KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: ct, returnSecureToken: true }) })).json();
    if (!r.idToken) throw new Error('kapı oturumu açılamadı: ' + JSON.stringify(r).slice(0, 200));
    idTok = r.idToken; tokZaman = Date.now(); return idTok;
  };
  let tamam = 0, hata = 0;
  const yukle = async (j) => {
    for (let dene = 1; dene <= 4; dene++) {
      try {
        const govde = fs.readFileSync(j.p);
        const r = await fetch(KAPI + '/yukle', { method: 'POST', headers: { Authorization: 'Bearer ' + (await oturum()), 'Content-Type': j.tur, 'X-Yol': 'supabase/' + j.ic.replace(/[^A-Za-z0-9._\-\/]/g, '_') }, body: govde });
        const x = await r.json().catch(() => ({}));
        if (r.ok && x.ok && x.url) { harita[j.u] = x.url; tamam++; return; }
        throw new Error((x.hata || r.status) + '');
      } catch (e) { if (dene === 4) { hata++; console.log('  YÜKLENEMEDİ', j.ic, e.message); return; } await bekle(3000 * dene); }
    }
  };
  for (let i = 0; i < isler.length; i += 4) {
    await Promise.all(isler.slice(i, i + 4).map(yukle));
    if ((i / 4) % 25 === 0) { console.log(`  ${Math.min(i + 4, isler.length)}/${isler.length} yüklendi`); fs.writeFileSync('/tmp/harita/harita.json', JSON.stringify(harita, null, 1)); }
  }
  fs.writeFileSync('/tmp/harita/harita.json', JSON.stringify(harita, null, 1));
  // 5) veritabanında adresler değiştirilir (yalnızca hâlâ aynı eski adresi tutan yerler)
  let yazildi = 0, kalan = 0;
  for (const y of yerler) {
    const yeni = harita[y.url.split('#')[0]];
    if (!yeni) { kalan++; continue; }
    // (transaction ilk çağrıda null görür ve iptal eder; bu yüzden oku-karşılaştır-yaz)
    const ref = db.ref(y.yol), simdi = (await ref.once('value')).val();
    if (simdi === y.url) { await ref.set(yeni); yazildi++; }
  }
  await db.ref('medyaAyar/_sinir/muaf/' + OZ).remove();
  console.log(`SONUÇ ${KAPSAM}: ${tamam} dosya yüklendi, ${hata} yüklenemedi · ${yazildi} adres değişti, ${kalan} adres eski kaldı`);
  process.exit(0);
})().catch((e) => { console.log('HATA', e.stack || e.message); process.exit(1); });
