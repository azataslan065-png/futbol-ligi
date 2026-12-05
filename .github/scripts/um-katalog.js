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
