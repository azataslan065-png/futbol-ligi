/* İzleme Listem eşitleme teşhisi: izleme/<adres> başına kayıt sayısı, afişli kayıt, ayarlar ve son değişiklik zamanı (içerik yazdırılmaz). */
const admin = require('firebase-admin'), fs = require('fs');
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(fs.readFileSync(process.env.SA_DOSYA, 'utf8'))), databaseURL: 'https://superlig-208e3-default-rtdb.europe-west1.firebasedatabase.app' });
(async () => {
  const v = (await admin.database().ref('izleme').once('value')).val() || {};
  for (const [id, d] of Object.entries(v)) {
    const k = Object.values(d.kayit || {}), canli = k.filter((x) => !x.silindi);
    const son = Math.max(0, ...k.map((x) => x.u || 0));
    const gez = canli.filter((x) => /Gezegenimizde/i.test(x.title || '')).map((x) => (x.poster ? 'A' : '-') + ':' + new Date(x.u || 0).toISOString().slice(5, 16));
    console.log('ADRES', id.slice(0, 6), 'kayit', canli.length, 'silinen', k.length - canli.length, 'afisli', canli.filter((x) => x.poster).length,
      'ayar', Object.keys(d.ayar || {}).join(','), 'son', new Date(son).toISOString(), 'gezegen', gez.join(' '));
    // son 2 saatte değişenler ve afişsizler (yalnızca kimlik, ad uzunluğu değil ad: kullanıcının kendi listesi, teşhis için)
    const yeni = Object.entries(d.kayit || {}).filter(([, x]) => (x.u || 0) > Date.now() - 4 * 3600e3).map(([k, x]) => k + (x.silindi ? '(silindi)' : '') + '@' + new Date(x.u).toISOString().slice(11, 19) + (x.poster ? '+A' : '-A'));
    console.log('SON4SAAT', yeni.length, yeni.slice(0, 40).join(' '));
    canli.filter((x) => !x.poster).forEach((x) => console.log('AFISSIZ', JSON.stringify({ t: x.title, c: x.category, tip: x.tmdbType, id: x.tmdbId, y: x.year, s: x.series, o: x.order, g: x.genre })));
  }
  process.exit(0);
})().catch((e) => { console.error('HATA', e.message); process.exit(1); });
