// Uygulama Merkezi medya teşhisi: katalogdaki her görsel/video adresini canlı sitede dener. Yalnızca okur.
const { GoogleAuth } = require('google-auth-library'); const fs = require('fs');
const DB = 'https://superlig-208e3-default-rtdb.europe-west1.firebasedatabase.app/';
(async () => {
  let t = fs.readFileSync(process.env.RUNNER_TEMP + '/sa.json', 'utf8'), SAJ;
  try{ SAJ = JSON.parse(t); }catch(e){ SAJ = JSON.parse(t.replace(/\r?\n/g, '\\n')); }
  const auth = new GoogleAuth({ credentials: SAJ, scopes: ['https://www.googleapis.com/auth/firebase.database', 'https://www.googleapis.com/auth/userinfo.email'] });
  const tok = (await (await auth.getClient()).getAccessToken()).token;
  const al = async (y) => { const r = await fetch(DB + y + '.json', { headers: { Authorization: 'Bearer ' + tok } }); return r.ok ? r.json() : null; };
  const arr = v => Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : [];
  for (const [kok, site] of [['um', 'https://azataslan065-png.github.io/uygulama-merkezi/'], ['umtest', 'https://azataslan065-png.github.io/uygulama-merkezi/test/']]) {
    for (const dal of ['catalog', 'ozel', 'gapps']) {
      const c = await al(kok + '/' + dal); if (!c) continue;
      let apps = dal === 'catalog' ? arr(c.apps) : dal === 'ozel' ? arr(c) : Object.values(c).flatMap(g => Object.values(g || {}));
      for (const a of apps) {
        if (!a) continue;
        const L = [['icon', a.icon], ['cover', a.cover], ['video', a.video], ['poster', a.videoPoster], ...arr(a.screenshots).map((s, i) => ['shot' + (i + 1), s])].filter(x => x[1]);
        for (const [ad, v] of L) {
          if (String(v).startsWith('data:')) { console.log(kok, dal, a.id, ad, 'GÖMÜLÜ data: (' + String(v).length + ' karakter)'); continue; }
          const u = /^https?:/.test(v) ? v : new URL(v, site).href;
          let s = 'HATA'; try { const r = await fetch(u, { method: 'GET', headers: { Range: 'bytes=0-1' } }); s = r.status + ' ' + (r.headers.get('content-type') || ''); } catch (e) { s = 'HATA ' + e.message; }
          if (!/^20[06]/.test(s)) console.log('SORUN', kok, dal, a.id, ad, v, '→', u, s);
          else console.log('tamam', kok, dal, a.id, ad, v.slice(0, 70));
        }
      }
    }
  }
})().catch(e => console.log('HATA', e.message));
