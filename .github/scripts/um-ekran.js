// (2026-12-05) Uygulama Merkezi test mağazası ekran görüntüleri: yönetici paneli (takvim, test süresi, yayın zamanı) ve mağaza.
// Geçici bir "yalnızca yönetici" örnek uygulama eklenir, görüntüler alınır, sonra ozel dalı ilk hâline döndürülür.
const admin = require('firebase-admin'), fs = require('fs'); const { chromium } = require('playwright');
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(fs.readFileSync(process.env.SA_DOSYA, 'utf8'))), databaseURL: 'https://superlig-208e3-default-rtdb.europe-west1.firebasedatabase.app' });
const db = admin.database(), S = 'https://azataslan065-png.github.io/uygulama-merkezi/test/', K = 'umtest';
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  fs.mkdirSync('/tmp/out', { recursive: true });
  const owner = (await db.ref(K + '/owner').once('value')).val(); if (!owner) throw new Error('sahip yok');
  const eski = (await db.ref(K + '/ozel').once('value')).val();
  const now = Date.now(), ornek = { id: 'zaman-ornek', name: 'Zaman Örneği', short: 'Zamanlı yayın ve test denemesi', description: 'Geçici örnek', kind: 'web', webUrl: S + 'kapi-ornek.html', version: '1.0', category: 'Araçlar', adminOnly: true, accent: '#7c5cff',
    yayin: now + 2 * 3600e3, yakinda: true, beta: { version: '1.1-test', webUrl: S + 'kapi-ornek.html', notes: ['Zamanlı test denemesi'], bas: now + 3600e3, bit: now + 3 * 864e5, updated: new Date().toISOString().slice(0, 10) } };
  const liste = Array.isArray(eski) ? eski.slice() : eski ? Object.values(eski) : [];
  await db.ref(K + '/ozel').set(liste.concat([ornek]));
  const b = await chromium.launch(); let n = 0;
  try {
    const c = await b.newContext({ viewport: { width: 412, height: 900 }, deviceScaleFactor: 2, locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
    const p = await c.newPage(); p.on('pageerror', (e) => console.log('SAYFA HATASI', e.message));
    const foto = async (ad, tam) => p.screenshot({ path: `/tmp/out/um-${++n}-${ad}.png`, fullPage: !!tam });
    await p.goto(S + 'admin.html'); await bekle(5000);
    const ct = await admin.auth().createCustomToken(owner);
    await p.evaluate(async (t) => { await firebase.auth().signInWithCustomToken(t); }, ct);
    await p.reload(); await bekle(7000);
    await p.evaluate(() => { location.hash = '#/'; }); await bekle(3000);
    const takvim = await p.$('text=Takvim'); if (takvim) await takvim.scrollIntoViewIfNeeded();
    console.log('PANEL takvim:', !!takvim); await foto('panel-takvim');
    await p.evaluate(() => { location.hash = '#/duzenle/zaman-ornek'; }); await bekle(3500);
    const ts = await p.$('select[name=t_sure]'); if (ts) await ts.scrollIntoViewIfNeeded();
    console.log('FORM test süresi:', ts ? await ts.inputValue() : 'YOK', '| durum:', await p.evaluate(() => (document.getElementById('testDurum') || {}).innerText || ''));
    await foto('form-test-suresi');
    const yz = await p.$('select[name=y_ne]'); if (yz) await yz.scrollIntoViewIfNeeded();
    console.log('FORM yayın zamanı:', yz ? await yz.inputValue() : 'YOK', await p.evaluate(() => (document.querySelector('[name=y_t]') || {}).value || ''));
    await foto('form-yayin-zamani');
    if (ts) { await ts.selectOption('7'); await bekle(500); }
    await p.goto(S + '#/app/zaman-ornek'); await bekle(7000);
    console.log('MAGAZA:', await p.evaluate(() => (document.querySelector('.view') || {}).innerText.slice(0, 300).replace(/\n+/g, ' | ')));
    await foto('magaza-detay');
  } finally {
    await db.ref(K + '/ozel').set(eski === undefined ? null : eski);
    console.log('ozel ilk hâline döndü');
    await b.close();
  }
  process.exit(0);
})().catch((e) => { console.log('HATA', e.message); process.exit(1); });
