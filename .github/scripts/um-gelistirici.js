// Uygulama Merkezi — geliştirici dosyalarını GitHub'a aktarır (2026-11-27).
// Geliştiricinin GitHub anahtarı yoktur: telefonundan seçtiği dosya parça parça Firebase'e yazılır
//   um/parca/<kod>/<dosya>/<n>  (base64)   ve   um/yukleme/<kod>/<dosya> = { app, alan, ad, tur, boyut, parca, t, durum }
// Bu görev "hazir" dosyaları alır:
//   - APK  → bu deponun "um-gelistirici" sürümüne (release) eklenir; paket adı ve sürüm APK'dan okunur
//   - görsel/video → bu depoda um-gelistirici/<kod>/<uygulama>/ klasörüne yazılır (GitHub Pages'ten yayınlanır)
// Sonra uygulama kaydındaki (um/gapps/<kod>/<uygulama>) "yukleniyor:<dosya>" yer tutucusunu gerçek adresle değiştirir,
// parçaları siler ve artık kullanılmayan eski dosyaları kaldırır. Görev birkaç dakika boyunca 15 sn'de bir bakar.
const admin = require('firebase-admin');
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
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
const REPO = process.env.GITHUB_REPOSITORY, TOKEN = process.env.GH_TOKEN;
const [OWNER, NAME] = REPO.split('/');
const PAGES = `https://${OWNER}.github.io/${NAME}/`, TAG = 'um-gelistirici';
/* (2026-11-28) İki ayrı veritabanı kökü işlenir: "um" (kök mağaza) ve "umtest" (test mağazası, …/uygulama-merkezi/test/).
   Test kökünün dosyaları ayrı klasöre (um-gelistirici-test/) ve "t-" önekli APK adlarıyla yazılır; ikisi hiç karışmaz. */
const KOKLER = ['um', 'umtest'];
let K = 'um', DIR = 'um-gelistirici', AP = '';
function kokSec(k){ K = k; DIR = k === 'um' ? 'um-gelistirici' : 'um-gelistirici-test'; AP = k === 'um' ? '' : 't-'; }
const SURE = +(process.env.SURE || 270) * 1000, BASLA = Date.now();
const PH = 'yukleniyor:';
const SINAMA_ = process.env.SINAMA === '1';
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
async function gh(p, opt = {}){
  const r = await fetch(p.startsWith('http') ? p : `https://api.github.com/repos/${REPO}${p}`, Object.assign({}, opt, { headers: Object.assign({ Authorization: 'Bearer ' + TOKEN, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, opt.headers || {}) }));
  if(r.status === 204) return null;
  const j = await r.json().catch(() => ({}));
  if(!r.ok){ const e = new Error(`GitHub ${r.status}: ${j.message || p}`); e.status = r.status; throw e; }
  return j;
}
const guvenli = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 48);
function uzanti(m){
  if(m.alan === 'apk') return 'apk';
  if(m.alan === 'icon') return 'png';
  if(/^shot/.test(m.alan)) return 'jpg';
  const e = (String(m.ad || '').match(/\.(mp4|webm|mov|m4v)$/i) || [])[1];
  return e ? e.toLowerCase() : (/webm/.test(m.tur) ? 'webm' : 'mp4');
}
function apkBilgi(buf){
  const bt = path.join(process.env.ANDROID_HOME || '/usr/local/lib/android/sdk', 'build-tools');
  const surumler = fs.readdirSync(bt).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const aapt = path.join(bt, surumler[surumler.length - 1], 'aapt');
  const dosya = path.join(os.tmpdir(), 'um-' + Date.now() + '.apk'); fs.writeFileSync(dosya, buf);
  try{
    const o = execFileSync(aapt, ['dump', 'badging', dosya], { encoding: 'utf8', maxBuffer: 1 << 24 });
    const pk = (o.match(/package: name='([^']+)'/) || [])[1], vn = (o.match(/versionName='([^']*)'/) || [])[1];
    const sdk = (o.match(/sdkVersion:'(\d+)'/) || [])[1];
    return { paket: pk || '', surum: vn || '', minSdk: +sdk || 0 };
  } finally { fs.unlinkSync(dosya); }
}
/* GÜNCELLEME KURALI DENETİMİ (2026-11-29, kullanıcı: "başka bir sohbetten ya da başka bir yapay zekâdan yeni bir uygulama
   geliştirildiğinde de bu sistemle çalışacak"). Kural: uygulama GitHub'daki (ya da başka sunucudaki) yeni derlemeye bakıp güncelleme
   İSTEMEZ; yalnızca Uygulama Merkezi'nde onaylanan sürüme bakar (uygulama-merkezi/guncelleme/surumler.json ya da guncelle.js).
   APK'nın kodunda (classes*.dex) ve sayfalarında (assets/) bu bağlantı yoksa sürüm YAYINLANMAZ; sebebi yönetim paneline ve
   geliştirici ekranına düşer. Bkz. uygulama-merkezi/KURALLAR.md ve sablon/. Uygulama Merkezi'nin kendi uygulamaları muaftır. */
function uyumDenetle(buf, paket){
  if(/^com\.azat\.uygulamamerkezi/.test(paket || '')) return null;
  const dosya = path.join(os.tmpdir(), 'uyum-' + Date.now() + '.apk'); fs.writeFileSync(dosya, buf);
  try{
    let icerik = Buffer.alloc(0);
    try{ icerik = execFileSync('unzip', ['-p', dosya, 'classes*.dex', 'assets/*'], { maxBuffer: 1 << 30 }); }catch(e){ icerik = Buffer.from(e.stdout || ''); }
    const metin = icerik.toString('latin1');
    if(/guncelleme\/surumler\.json|uygulama-merkezi\/guncelle\.js/.test(metin)) return null;
    return 'Güncelleme kuralına uymuyor: uygulama yeni sürümü Uygulama Merkezi\'nin onayından (guncelleme/surumler.json) okumuyor. ' +
      'Bu yüzden yayınlanmadı. Uygulamaya Uygulama Merkezi deposundaki sablon/android/Magaza.java eklenmeli (bkz. KURALLAR.md).';
  } finally { try{ fs.unlinkSync(dosya); }catch(e){} }
}
const SDK_ANDROID = { 21: '5.0', 22: '5.1', 23: '6.0', 24: '7.0', 25: '7.1', 26: '8.0', 27: '8.1', 28: '9', 29: '10', 30: '11', 31: '12', 32: '12L', 33: '13', 34: '14', 35: '15', 36: '16' };
const mb = (n) => (n / 1048576).toFixed(1).replace('.', ',') + ' MB';

let surum = null;
async function surumAl(){
  if(surum) return surum;
  try{ surum = await gh('/releases/tags/' + TAG); }
  catch(e){
    if(e.status !== 404) throw e;
    surum = await gh('/releases', { method: 'POST', body: JSON.stringify({ tag_name: TAG, target_commitish: 'main', name: 'Uygulama Merkezi · geliştirici APK dosyaları', body: 'Geliştiricilerin Uygulama Merkezi\'ne yüklediği APK dosyaları (otomatik).', prerelease: true, make_latest: 'false' }) });
  }
  return surum;
}
async function apkYukle(ad, buf){
  const r = await surumAl();
  // yarıda kalmış önceki bir denemeden aynı adlı dosya kalmışsa önce silinir (yoksa GitHub 422 verir)
  try{ for(const a of (await gh(`/releases/${r.id}/assets?per_page=100`)) || []) if(a.name === ad) await gh(`/releases/assets/${a.id}`, { method: 'DELETE' }); }catch(e){}
  return gh(`https://uploads.github.com/repos/${REPO}/releases/${r.id}/assets?name=${encodeURIComponent(ad)}`, { method: 'POST', headers: { 'Content-Type': 'application/vnd.android.package-archive' }, body: buf });
}
// Tek işlemde birden fazla dosya ekle / sil (Git veri API'si)
async function isle(ekle, sil, mesaj){
  if(!ekle.length && !sil.length) return;
  const bloblar = [];
  for(const f of ekle) bloblar.push({ path: f.yol, mode: '100644', type: 'blob', sha: (await gh('/git/blobs', { method: 'POST', body: JSON.stringify({ content: f.buf.toString('base64'), encoding: 'base64' }) })).sha });
  for(let deneme = 0; deneme < 5; deneme++){
    const ref = await gh('/git/ref/heads/main'), bas = ref.object.sha;
    const taban = (await gh('/git/commits/' + bas)).tree.sha;
    const agac = await gh('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: taban, tree: bloblar.concat(sil.map((y) => ({ path: y, mode: '100644', type: 'blob', sha: null }))) }) });
    const c = await gh('/git/commits', { method: 'POST', body: JSON.stringify({ message: mesaj, tree: agac.sha, parents: [bas] }) });
    try{ await gh('/git/refs/heads/main', { method: 'PATCH', body: JSON.stringify({ sha: c.sha }) }); return; }
    catch(e){ if(e.status !== 422) throw e; await bekle(2000); }
  }
  throw new Error('Depoya yazılamadı (eş zamanlı değişiklik).');
}
async function yayindaMi(url, sn = 240){
  for(const son = Date.now() + sn * 1000; Date.now() < son;){
    try{ const r = await fetch(url + '?t=' + Date.now(), { method: 'HEAD' }); if(r.ok) return true; }catch(e){}
    await bekle(8000);
  }
  return false;
}
/* ---------- SÜRÜM SABİTLEME (2026-11-28) ----------
   Kullanıcılara GitHub'daki "son" APK değil, yönetici ya da geliştiricinin "Güncelle" ile onayladığı kopya gider.
   İstek: um/sabitle/<kod>/<uygulama> = { kaynak, t, durum: 'bekliyor' }   (<kod> = 'y' yönetici uygulamaları, değilse geliştirici kodu)
   Kaynak APK indirilir, "um-gelistirici" sürümüne s-<kod>-<uygulama>-<zaman>.apk adıyla kopyalanır; sonuç aynı kayda yazılır.
   Geliştirici uygulamasında kayıt (um/gapps) da hemen güncellenir; yönetici uygulamasında panel sonucu alıp kataloğa yazar. */
/* ═══ ZAMANLAYICI (2026-12-05, kullanıcı: "ilgili tarih aralığında otomatik test başlayacak ve bitecek ... yayın tarihi girilecek ve ilgili
   zaman aralığında uygulama merkezine yüklenecek"; "zamanlayıcı ... olabildiğince kısa tut, anlık gibi olsun") ═══
   Mağaza zaman sınırını açık sayfada o saniye kendisi uygular; bu görev de veritabanına kalıcı işler (mağaza kapalıyken, uygulamaların
   zorunlu güncelleme denetimi ve yeni açılan sayfalar için). Döngü bir sonraki zaman sınırına kadar uyur (en fazla BEKLE), yani gecikme
   saniyeler mertebesindedir.
   · catalog/apps/<i>, ozel/<i>, gapps/<kod>/<uyg>: "bekleyen" zamanı geldiyse alanları yayına geçer; "yayin" zamanı geldiyse silinir.
   · testAcik/<uyg> = { bas, bit }: bit geçtiyse kayıt silinir (açık test sayfaları canlı dinler, o an "Test sona erdi" der). */
const REL = ['version', 'apkUrl', 'apkMs', 'kaynak', 'size', 'updated', 'whatsNew', 'changelog', 'webUrl', 'minAndroid'];
let sonrakiZaman = Infinity;
function zamanUygula(a, now){
  if(!a || typeof a !== 'object') return null;
  const d = {};
  if(a.bekleyen && a.bekleyen.t){ if(a.bekleyen.t <= now){ REL.forEach((k) => { if(a.bekleyen[k] !== undefined) d[k] = a.bekleyen[k]; }); d.bekleyen = null; } else sonrakiZaman = Math.min(sonrakiZaman, a.bekleyen.t); }
  if(a.yayin){ if(a.yayin <= now){ d.yayin = null; d.yakinda = null; } else sonrakiZaman = Math.min(sonrakiZaman, a.yayin); }
  if(a.beta){ [a.beta.bas, a.beta.bit].forEach((t) => { if(t > now) sonrakiZaman = Math.min(sonrakiZaman, t); }); }
  return Object.keys(d).length ? d : null;
}
async function zamanIsle(db){
  const now = Date.now(); let n = 0;
  const [cat, ozel, gapps, acik] = await Promise.all(['catalog/apps', 'ozel', 'gapps', 'testAcik'].map((y) => db.ref(`${K}/${y}`).once('value').then((s) => s.val())));
  const dizi = async (yol, v) => { for(const [i, a] of Object.entries(v || {})){ const d = zamanUygula(a, now); if(d){ await db.ref(`${K}/${yol}/${i}`).update(d); n++; console.log('Zaman geldi', K, yol, i, a.name || a.id, Object.keys(d).join(',')); } } };
  await dizi('catalog/apps', cat); await dizi('ozel', ozel);
  for(const [kod, l] of Object.entries(gapps || {})) await dizi('gapps/' + kod, l);
  for(const [app, v] of Object.entries(acik || {})){
    if(v && typeof v === 'object'){
      if(v.bit && v.bit <= now){ await db.ref(`${K}/testAcik/${app}`).remove(); n++; console.log('Test bitti', K, app); }
      else [v.bas, v.bit].forEach((t) => { if(t > now) sonrakiZaman = Math.min(sonrakiZaman, t); });
    }
  }
  return n;
}

async function sabitleIsle(db){
  const tum = (await db.ref(K + '/sabitle').once('value')).val() || {};
  let n = 0;
  for(const [kod, l] of Object.entries(tum)) for(const [app, x] of Object.entries(l || {})){
    if(!x || x.durum !== 'bekliyor' || (kod === 'sinama0') !== SINAMA_) continue;
    const ref = db.ref(`${K}/sabitle/${kod}/${app}`);
    const al = await ref.child('durum').transaction((d) => d === 'bekliyor' ? 'isleniyor' : d === null ? null : undefined);
    if(!al.committed || al.snapshot.val() !== 'isleniyor') continue;
    n++;
    try{
      if(!/^https:\/\/\S+$/i.test(x.kaynak || '')) throw new Error('Kaynak bağlantısı geçersiz.');
      const r = await fetch(x.kaynak, { redirect: 'follow' });
      if(!r.ok) throw new Error('Kaynak APK indirilemedi (' + r.status + '): ' + x.kaynak);
      const buf = Buffer.from(await r.arrayBuffer());
      if(buf.length > 150 * 1048576) throw new Error('APK 150 MB\'tan büyük.');
      const b = apkBilgi(buf); if(!b.paket) throw new Error('Kaynak dosya geçerli bir APK değil.');
      const uyum = uyumDenetle(buf, b.paket); if(uyum) throw new Error(uyum);
      const ms = Date.now(), on = `s-${AP}${guvenli(kod)}-${guvenli(app)}-`;
      const a = await apkYukle(on + ms + '.apk', buf);
      const sonuc = { durum: 'tamam', url: a.browser_download_url, ms, boyut: buf.length, size: mb(buf.length), surum: b.surum, paket: b.paket, minAndroid: SDK_ANDROID[b.minSdk] || '', t: ms };
      await ref.update(sonuc);
      if(kod !== 'y') await db.ref(`${K}/gapps/${kod}/${app}`).transaction((g) => {
        if(!g) return g;
        // (zamanlı yayın) güncelleme zamanlanmışsa yeni kopya "bekleyen"e yazılır; kullanıcılar zamanı gelene kadar eski sürümü alır
        const h = g.bekleyen && g.bekleyen.t > Date.now() ? g.bekleyen : g;
        h.apkUrl = sonuc.url; h.apkMs = ms; h.size = sonuc.size; g.paket = b.paket; if(b.surum) h.version = b.surum;
        if(!g.minAndroid && sonuc.minAndroid) g.minAndroid = sonuc.minAndroid; delete g.hata; return g;
      });
      // eski sabit kopyalar: son 5 tanesi kalır (eski sürümü indirme için)
      try{
        const r2 = await surumAl(), l2 = ((await gh(`/releases/${r2.id}/assets?per_page=100`)) || []).filter((z) => z.name.startsWith(on)).sort((p, q) => q.name.localeCompare(p.name));
        for(const z of l2.slice(5)) await gh(`/releases/assets/${z.id}`, { method: 'DELETE' });
      }catch(e){ console.log('Eski kopya silinemedi', e.message); }
      console.log('Sabitlendi', kod, app, b.paket, b.surum, sonuc.url);
    }catch(e){
      console.log('Sabitleme HATA', K, kod, app, e.message);
      await ref.update({ durum: 'hata', mesaj: e.message, t: Date.now() });
    }
  }
  return n;
}
const yerTutucuVar = (x) => [x.icon, x.video, x.apkUrl, ...(x.screenshots || [])].some((u) => typeof u === 'string' && u.startsWith(PH));

(async () => {
  admin.initializeApp({ credential: admin.credential.cert(anahtar()), databaseURL: 'https://superlig-208e3-default-rtdb.europe-west1.firebasedatabase.app' });
  const db = admin.database();
  // SINAMA=1: uçtan uca deneme — sahte bir geliştirici yüklemesi (küçük görsel + gerçek bir APK) oluşturur, işler, doğrular, temizler
  const SINAMA = process.env.SINAMA === '1', SK = 'sinama0', SA_ = 'deneme';
  if(SINAMA){
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
    const apk = Buffer.from(await (await fetch('https://github.com/azataslan065-png/uygulama-merkezi/releases/download/apk/Uygulama-Merkezi.apk')).arrayBuffer());
    const parcala = async (f, buf, alan, ad) => { const P = 512 * 1024, n = Math.ceil(buf.length / P);
      for(let i = 0; i < n; i++) await db.ref(`${K}/parca/${SK}/${f}/${i}`).set(buf.subarray(i * P, (i + 1) * P).toString('base64'));
      await db.ref(`${K}/yukleme/${SK}/${f}`).set({ app: SA_, alan, ad, tur: '', boyut: buf.length, parca: n, t: Date.now(), durum: 'hazir' }); };
    await db.ref(`${K}/gapps/${SK}/${SA_}`).set({ name: 'Deneme', kind: 'apk', icon: PH + 'aaaaaaaaaaaaaaaa', apkUrl: PH + 'bbbbbbbbbbbbbbbb', screenshots: [PH + 'cccccccccccccccc'], engel: true });
    await db.ref(`${K}/sabitle/${SK}/${SA_}`).set({ kaynak: 'https://github.com/azataslan065-png/uygulama-merkezi/releases/download/apk/Uygulama-Merkezi.apk', t: Date.now(), durum: 'bekliyor' });
    await parcala('aaaaaaaaaaaaaaaa', png, 'icon', 'icon.png'); await parcala('bbbbbbbbbbbbbbbb', apk, 'apk', 'x.apk'); await parcala('cccccccccccccccc', png, 'shot0', 's.jpg');
    console.log('Deneme yüklemesi hazır, APK', apk.length, 'bayt');
  }
  let tur = 0;
  while(Date.now() - BASLA < SURE){
    tur++;
    let islendi = false;
    for(const kk of KOKLER){
    kokSec(kk);
    if(SINAMA && kk !== 'um') continue;
    if(kk === KOKLER[0]) sonrakiZaman = Infinity;
    try{ if(await zamanIsle(db)) islendi = true; }catch(e){ console.log('Zamanlayıcı HATA', K, e.message); }
    const sabitlenen = await sabitleIsle(db);
    if(sabitlenen) islendi = true;
    const tum = (await db.ref(K + '/yukleme').once('value')).val() || {};
    const isler = [];
    for(const [kod, l] of Object.entries(tum)) for(const [f, m] of Object.entries(l || {})){
      if(!m || (kod === 'sinama0') !== SINAMA) continue;   // deneme kayıtlarına yalnızca deneme görevi dokunur
      // yarıda kalmış yüklemeler (6 saat) temizlenir
      if(m.durum !== 'hazir' && m.durum !== 'isleniyor' && Date.now() - (m.t || 0) > 6 * 3600e3){ await db.ref(`${K}/parca/${kod}/${f}`).remove(); await db.ref(`${K}/yukleme/${kod}/${f}`).remove(); continue; }
      // işlenirken görev çökmüşse (15 dk) yeniden sıraya alınır
      if(m.durum === 'isleniyor' && Date.now() - (m.t || 0) > 15 * 60e3){ await db.ref(`${K}/yukleme/${kod}/${f}/durum`).set('hazir'); m.durum = 'hazir'; }
      if(m.durum === 'hazir') isler.push({ kod, f, m });
    }
    if(!isler.length) continue;
    islendi = true;
    const ekle = [], sonuc = [];
    for(const j of isler){
      // Not: işlem ilk kez yerel önbellekle (null) çağrılabilir; null döndürülünce sunucu gerçek değerle yeniden çağırır
      const al = await db.ref(`${K}/yukleme/${j.kod}/${j.f}/durum`).transaction((d) => d === 'hazir' ? 'isleniyor' : d === null ? null : undefined);
      if(!al.committed || al.snapshot.val() !== 'isleniyor') continue;
      try{
        const parcalar = (await db.ref(`${K}/parca/${j.kod}/${j.f}`).once('value')).val() || {};
        const bufs = []; for(let i = 0; i < j.m.parca; i++){ if(typeof parcalar[i] !== 'string') throw new Error('Dosya eksik geldi, yeniden yükle.'); bufs.push(Buffer.from(parcalar[i], 'base64')); }
        const buf = Buffer.concat(bufs);
        if(buf.length !== j.m.boyut) throw new Error('Dosya bozuk geldi, yeniden yükle.');
        const app = guvenli(j.m.app), kod = guvenli(j.kod), ext = uzanti(j.m);
        if(j.m.alan === 'apk'){
          const b = apkBilgi(buf);
          if(!b.paket) throw new Error('APK okunamadı (geçerli bir APK değil).');
          const a = await apkYukle(`${AP}${kod}-${app}-${j.f}.apk`, buf);
          sonuc.push(Object.assign({}, j, { url: a.browser_download_url, apk: b, boyut: buf.length }));
        } else {
          const yol = `${DIR}/${kod}/${app}/${guvenli(j.m.alan)}-${j.f}.${ext}`;
          ekle.push({ yol, buf }); sonuc.push(Object.assign({}, j, { url: PAGES + yol }));
        }
      } catch(e){
        console.log('HATA', j.kod, j.f, e.message);
        sonuc.push(Object.assign({}, j, { hata: e.message }));
      }
    }
    if(ekle.length){ await isle(ekle, [], `Uygulama Merkezi: geliştirici dosyaları (${ekle.length})`); await yayindaMi(PAGES + ekle[ekle.length - 1].yol); }
    // kayıtlara işle
    const dokunulan = new Set();
    for(const s of sonuc){
      const ref = db.ref(`${K}/gapps/${s.kod}/${s.m.app}`);
      await ref.transaction((x) => {
        if(!x) return x;
        const yer = PH + s.f, degis = (u) => (u === yer ? (s.hata ? '' : s.url) : u);
        for(const k of ['icon', 'video', 'apkUrl']) if(x[k] != null) x[k] = degis(x[k]);
        if(Array.isArray(x.screenshots)) x.screenshots = x.screenshots.map(degis).filter(Boolean);
        if(s.hata) x.hata = s.hata; else if(x.hata && !yerTutucuVar(x)) delete x.hata;
        if(s.apk && !s.hata){ x.paket = s.apk.paket; if(!x.version) x.version = s.apk.surum; x.size = mb(s.boyut); x.apkMs = Date.now(); if(!x.minAndroid && SDK_ANDROID[s.apk.minSdk]) x.minAndroid = SDK_ANDROID[s.apk.minSdk]; }
        x.updated = new Date().toISOString().slice(0, 10);
        return x;
      });
      await db.ref(`${K}/parca/${s.kod}/${s.f}`).remove();
      await db.ref(`${K}/yukleme/${s.kod}/${s.f}`).remove();
      dokunulan.add(s.kod + '/' + s.m.app);
      console.log(s.hata ? 'Hatalı' : 'Aktarıldı', s.kod, s.m.app, s.m.alan, s.url || '');
    }
    // kullanılmayan eski dosyaları kaldır
    const sil = [];
    for(const k of dokunulan){
      const [kod, app] = k.split('/');
      const x = (await db.ref(`${K}/gapps/${kod}/${app}`).once('value')).val() || {};
      const kullan = new Set([x.icon, x.video, x.apkUrl, ...(x.screenshots || [])].filter(Boolean));
      try{
        const l = await gh(`/contents/${DIR}/${guvenli(kod)}/${guvenli(app)}?ref=main`);
        for(const d of l || []) if(d.type === 'file' && !kullan.has(PAGES + d.path)) sil.push(d.path);
      }catch(e){ if(e.status !== 404) console.log('Liste alınamadı', e.message); }
      try{
        const r = await surumAl(), on = `${AP}${guvenli(kod)}-${guvenli(app)}-`;
        for(const a of (await gh(`/releases/${r.id}/assets?per_page=100`)) || []) if(a.name.startsWith(on) && !kullan.has(a.browser_download_url)) await gh(`/releases/assets/${a.id}`, { method: 'DELETE' });
      }catch(e){ console.log('Eski APK silinemedi', e.message); }
    }
    if(sil.length) await isle([], sil, `Uygulama Merkezi: eski geliştirici dosyaları kaldırıldı (${sil.length})`);
    }   // kökler
    kokSec('um');
    if(!islendi){ if(SINAMA && tur > 1) break; if(tur === 1) console.log('Bekleyen dosya yok'); await bekle(SINAMA ? 1000 : Math.max(200, Math.min(+(process.env.BEKLE || 15000), sonrakiZaman - Date.now() + 150))); }
  }
  if(SINAMA){
    // aynı anda çalışan zamanlanmış görev dosyaları almış olabilir: yer tutucular kalkana kadar (en çok 5 dk) bekle
    let x = {};
    for(const son = Date.now() + 300e3; Date.now() < son; await bekle(10000)){ x = (await db.ref(`${K}/gapps/${SK}/${SA_}`).once('value')).val() || {}; if(!yerTutucuVar(x)) break; }
    console.log('SONUÇ', JSON.stringify(x));
    const sb = (await db.ref(`${K}/sabitle/${SK}/${SA_}`).once('value')).val() || {};
    console.log('SABİTLEME', JSON.stringify(sb), sb.durum === 'tamam' && /\/s-sinama0-deneme-\d+\.apk$/.test(sb.url || '') ? 'BAŞARILI' : 'BAŞARISIZ');
    await db.ref(`${K}/sabitle/${SK}`).remove();
    const ok = x.icon && x.icon.startsWith(PAGES) && x.apkUrl && x.apkUrl.includes('/releases/download/') && x.paket && (x.screenshots || []).length === 1 && !yerTutucuVar(x);
    const img = ok && (await fetch(x.icon)).status, apk = ok && (await fetch(x.apkUrl, { headers: { Range: 'bytes=0-15' } })).status;
    console.log(ok && img === 200 && (apk === 200 || apk === 206) ? 'SINAMA BAŞARILI' : 'SINAMA BAŞARISIZ', img, apk);
    // temizlik
    await db.ref(`${K}/gapps/${SK}/${SA_}`).set({ name: 'Deneme', engel: true });
    const sil = []; try{ for(const d of await gh(`/contents/${DIR}/${SK}/${SA_}?ref=main`)) sil.push(d.path); }catch(e){}
    if(sil.length) await isle([], sil, 'Uygulama Merkezi: deneme dosyaları kaldırıldı');
    try{ const r = await surumAl(); for(const a of await gh(`/releases/${r.id}/assets?per_page=100`)) if(a.name.startsWith(SK + '-') || a.name.startsWith('s-' + SK + '-')) await gh(`/releases/assets/${a.id}`, { method: 'DELETE' }); }catch(e){ console.log(e.message); }
    await db.ref(`${K}/gapps/${SK}`).remove(); await db.ref(`${K}/parca/${SK}`).remove(); await db.ref(`${K}/yukleme/${SK}`).remove();
    process.exit(ok && img === 200 && (apk === 200 || apk === 206) ? 0 : 1);
  }
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
