// (2026-12-12) SAHA ses ayarları testten köke (kullanıcı onayı: "Uygula ve köke yükle"). Bkz. .github/workflows/ses-koke.yml
// Kopyalanan: sahaGorunum/anonsSes, sahaGorunum/isimSes (birleştirme; kökte olan kayıt silinmez), sahaGorunum/ses/kayitSilinen (birleşim).
// Kökteki müzik, tuş sesi ve seviye ayarlarına dokunulmaz.
const admin = require('firebase-admin');
function anahtar(){
  let t = process.env.SA || '';
  try{ return JSON.parse(t); }catch(e){}
  const govde = (t.match(/-----BEGIN PRIVATE KEY-----([\s\S]*?)-----END PRIVATE KEY-----/) || [])[1];
  let duz = t.replace(/\r\n|\r|\n/g, '');
  if(govde != null){
    const b64 = govde.replace(/\\n/g, '').replace(/[^A-Za-z0-9+\/=]/g, '');
    const pem = '-----BEGIN PRIVATE KEY-----\\n' + b64.match(/.{1,64}/g).join('\\n') + '\\n-----END PRIVATE KEY-----\\n';
    duz = duz.replace(/-----BEGIN PRIVATE KEY-----[\s\S]*?-----END PRIVATE KEY-----(\\n)*/, pem);
  }
  return JSON.parse(duz);
}
admin.initializeApp({ credential: admin.credential.cert(anahtar()), databaseURL: 'https://superlig-208e3-default-rtdb.europe-west1.firebasedatabase.app' });
const db = admin.database();
const host = (o) => { const h = {}; (function g(x){ if(x && typeof x === 'object'){ if(typeof x.url === 'string'){ const k = (x.url.match(/^https?:\/\/([^\/]+)/) || [,'?'])[1]; h[k] = (h[k] || 0) + 1; } else Object.values(x).forEach(g); } })(o); return JSON.stringify(h); };
(async () => {
  const oku = async (y) => (await db.ref(y).once('value')).val() || {};
  const u = {};
  for (const d of ['anonsSes', 'isimSes']) {
    const t = await oku('test/sahaGorunum/' + d), k = await oku('sahaGorunum/' + d);
    console.log(d, '| test:', Object.keys(t).length, host(t), '| kök önce:', Object.keys(k).length);
    if (d === 'anonsSes') Object.keys(t).forEach((a) => { u['sahaGorunum/anonsSes/' + a] = t[a]; });
    else Object.keys(t).forEach((rol) => Object.keys(t[rol] || {}).forEach((a) => { u['sahaGorunum/isimSes/' + rol + '/' + a] = t[rol][a]; }));
  }
  const ts = await oku('test/sahaGorunum/ses/kayitSilinen'), ks = await oku('sahaGorunum/ses/kayitSilinen');
  Object.keys(ts).forEach((a) => { if (ks[a] == null) u['sahaGorunum/ses/kayitSilinen/' + a] = ts[a]; });
  console.log('kayitSilinen | test:', Object.keys(ts).length, '| kök önce:', Object.keys(ks).length, '| eklenecek:', Object.keys(ts).filter((a) => ks[a] == null).length);
  await db.ref().update(u);
  console.log('Yazıldı:', Object.keys(u).length, 'alan');
  for (const d of ['sahaGorunum/anonsSes', 'sahaGorunum/isimSes', 'sahaGorunum/ses/kayitSilinen']) { const v = await oku(d); console.log('kök sonra', d, Object.keys(v).length); }
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
