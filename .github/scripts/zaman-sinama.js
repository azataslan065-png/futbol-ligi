// (2026-12-05) Zamanlı test ve zamanlanmış yayın uçtan uca sınaması (test mağazası "umtest"): kapı sayfası aralık başlamadan
// "Test henüz başlamadı", aralıkta açık, bitince dokunmadan "Test sona erdi" der; sunucu görevi bekleyen sürümü ve biten testi işler.
const admin = require('firebase-admin'), fs = require('fs'); const { chromium } = require('playwright');
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(fs.readFileSync(process.env.SA_DOSYA, 'utf8'))), databaseURL: 'https://superlig-208e3-default-rtdb.europe-west1.firebasedatabase.app' });
const db = admin.database(), U = 'https://azataslan065-png.github.io/uygulama-merkezi/test/kapi-ornek.html', A = 'ornek-kapi';
const tok = () => Array.from({ length: 32 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'[Math.random() * 57 | 0]).join('');
const bekle = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
(async () => {
  fs.mkdirSync('/tmp/out', { recursive: true });
  const b = await chromium.launch(); let n = 0;
  const durum = (p) => p.evaluate(() => { const g = document.getElementById('gizli'), h = document.querySelector('h1'), s = document.getElementById('umkSayac');
    return (g && getComputedStyle(document.body).visibility !== 'hidden' ? 'ACIK' : 'KILIT: ' + (h ? h.textContent : '')) + (s ? ' | sayaç: ' + s.textContent : ''); });
  const foto = (p, ad) => p.screenshot({ path: `/tmp/out/zaman-${++n}-${ad}.png` });
  const T0 = Date.now(), BAS = T0 + 45e3, BIT = T0 + 105e3;
  await db.ref('umtest/testAcik/' + A).set({ bas: BAS, bit: BIT });
  await db.ref('umtest/gapps/zmdeneme/uyg').set({ name: 'Zaman deneme', engel: true, version: '1.0', bekleyen: { t: T0 + 30e3, version: '2.0' } });
  const p1 = await (await b.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 2 })).newPage();
  await p1.goto(U + '?t=' + Date.now()); await bekle(4000);
  console.log('1 BASLAMADAN ONCE:', await durum(p1)); await foto(p1, 'baslamadan-once');
  await bekle(T0 + 38e3 - Date.now());
  const g = (await db.ref('umtest/gapps/zmdeneme/uyg').once('value')).val() || {};
  console.log('2 ZAMANLANMIS GUNCELLEME (sunucu):', g.version === '2.0' && !g.bekleyen ? 'İŞLENDİ v' + g.version : 'İŞLENMEDİ ' + JSON.stringify(g));
  await bekle(BAS + 2e3 - Date.now());
  const t = tok(); await db.ref('umtest/testGiris/' + t).set({ app: A, t: admin.database.ServerValue.TIMESTAMP });
  const p2 = await (await b.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 2 })).newPage();
  await p2.goto(U + '#umgiris=' + t); await bekle(4000);
  console.log('3 ARALIKTA MAGAZADAN GIRIS:', await durum(p2)); await foto(p2, 'aralikta-acik');
  console.log('3b ESKI SEKME (baslamadan acilmisti):', await durum(p1));
  await bekle(BIT + 2500 - Date.now());
  console.log('4 BITIS ANINDA (dokunmadan):', await durum(p2)); await foto(p2, 'bitince');
  await bekle(12e3);
  const kalan = (await db.ref('umtest/testAcik/' + A).once('value')).val();
  console.log('5 SUNUCU BITEN TESTI KALDIRDI:', kalan === null ? 'EVET' : 'HAYIR ' + JSON.stringify(kalan));
  await db.ref('umtest/testGiris/' + t).remove(); await db.ref('umtest/gapps/zmdeneme').remove(); await db.ref('umtest/testAcik/' + A).remove();
  await b.close(); process.exit(0);
})().catch((e) => { console.log('HATA', e.message); process.exit(1); });
