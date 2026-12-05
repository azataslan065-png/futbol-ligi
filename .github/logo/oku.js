// (2026-12-05) Medya teşhisi: kök ve test veritabanındaki bütün resim/medya adreslerini sunucuya göre sayar, her sunucudan örnekleri
// açmayı dener; Supabase adreslerinin kaçının kırık olduğunu ve hangi dallarda durduğunu yazar. Rapor "logo-rapor" dalına.
const { GoogleAuth } = require('google-auth-library'); const fs = require('fs');
const DB = 'https://superlig-208e3-default-rtdb.europe-west1.firebasedatabase.app/';
(async () => {
  { const dns = require('dns').promises; for (const h of ['oasyhelzshbehnpyrssw.supabase.co','supabase.co']) { try { console.log('DNS', h, JSON.stringify(await dns.lookup(h, { all: true }))); } catch (e) { console.log('DNS', h, 'HATA', e.code); } }
    try { const r = await fetch('https://oasyhelzshbehnpyrssw.supabase.co/rest/v1/'); console.log('SUPABASE KÖK', r.status, (await r.text()).slice(0, 200)); } catch (e) { console.log('SUPABASE KÖK HATA', e.message, e.cause && (e.cause.code || e.cause.message)); } }
  let t = fs.readFileSync(process.env.RUNNER_TEMP + '/sa.json', 'utf8'), SAJ;
  try{ SAJ = JSON.parse(t); }catch(e){ SAJ = JSON.parse(t.replace(/\r?\n/g, '\\n')); }
  const auth = new GoogleAuth({ credentials: SAJ, scopes: ['https://www.googleapis.com/auth/firebase.database', 'https://www.googleapis.com/auth/userinfo.email'] });
  const tok = (await (await auth.getClient()).getAccessToken()).token;
  const al = async (y, q) => { const r = await fetch(DB + y + '.json' + (q || ''), { headers: { Authorization: 'Bearer ' + tok } }); return r.ok ? r.json() : null; };
  const dene = async u => { try { const c = new AbortController(); setTimeout(() => c.abort(), 12000); const r = await fetch(u, { headers: { Range: 'bytes=0-511' }, signal: c.signal }); return r.status + ' ' + (r.headers.get('content-type') || ''); } catch (e) { return 'HATA ' + e.message.slice(0, 40); } };
  for (const kok of ['']) {
    const ust = await al(kok === '' ? '' : 'test', '?shallow=true') || {};
    const H = {}, ornek = {}, dal = {};
    for (const k of Object.keys(ust)) {
      if (kok === '' && k === 'test') continue;
      if (/^(diagnostics|izleme|um|umtest)$/.test(k)) continue;
      const v = await al(kok + k); if (v == null) continue;
      const yuru = (o, yol) => { if (typeof o === 'string') { if (/^https?:\/\//.test(o) && !/\.m3u8|youtube|youtu\.be|\.ts\b/.test(o)) { let h = ''; try { h = new URL(o).host; } catch (e) { return; } H[h] = (H[h] || 0) + 1; (ornek[h] = ornek[h] || []).push([yol, o]); const d = h + ' @ ' + yol.split('/').slice(0, 2).join('/').replace(/\/[-\w]{12,}$/, '/*'); dal[d] = (dal[d] || 0) + 1; } } else if (o && typeof o === 'object') for (const [a, b] of Object.entries(o)) yuru(b, yol + '/' + a); };
      yuru(v, k);
    }
    console.log('\n===== ' + (kok || 'KÖK') + ' — adres sayısı sunucuya göre');
    Object.entries(H).sort((a, b) => b[1] - a[1]).forEach(([h, n]) => console.log('  ' + n + ' × ' + h));
    console.log('-- sunucu @ dal');
    Object.entries(dal).sort((a, b) => b[1] - a[1]).slice(0, 60).forEach(([d, n]) => console.log('  ' + n + ' × ' + d));
    console.log('-- örnek deneme (sunucu başına 4)');
    for (const h of Object.keys(ornek)) for (const [y, u] of ornek[h].slice(0, 4)) console.log('  ' + (await dene(u)).padEnd(28) + ' ' + y.slice(0, 70) + ' | ' + u.slice(0, 110));
    // Supabase dosyalarının başka depoda kopyası var mı (B2 kapısı / ImageKit, aynı yol)?
    { const sbl = Object.keys(ornek).filter(h => /supabase/.test(h)).flatMap(h => ornek[h]).slice(0, 6);
      for (const [y, u] of sbl) { const yol = u.replace(/^.*\/object\/public\/[^/]+\//, ''), kv = u.replace(/^.*\/object\/public\//, '');
        for (const a of ['https://lig-medya.azataslan065.workers.dev/b2/' + yol, 'https://lig-medya.azataslan065.workers.dev/b2/' + kv, 'https://ik.imagekit.io/4ep96k51t/' + yol, 'https://ik.imagekit.io/4ep96k51t/' + kv])
          console.log('  KOPYA? ' + (await dene(a)).padEnd(26) + ' ' + a.slice(0, 120)); } }
    const sb = Object.keys(ornek).filter(h => /supabase/.test(h));
    for (const h of sb) { let ok = 0, kirik = 0; const K = []; for (const [y, u] of ornek[h]) { const d = await dene(u); if (/^2/.test(d)) ok++; else { kirik++; if (K.length < 15) K.push(d + ' ' + y.slice(0, 70)); } } console.log('-- SUPABASE ' + h + ': açılan ' + ok + ', kırık ' + kirik); K.forEach(x => console.log('     ' + x)); }
  }
})().catch(e => console.log('HATA ' + e.message));
