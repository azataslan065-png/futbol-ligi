// SAHA bakım ekranı teşhisi: bakım kaydı, izin listesi biçimi, kişisel izinler ve son "bakimEkraniGosterildi" kayıtları. Yalnızca okur.
const { GoogleAuth } = require('google-auth-library'); const fs = require('fs');
const DB = 'https://superlig-208e3-default-rtdb.europe-west1.firebasedatabase.app/';
(async () => {
  let t = fs.readFileSync(process.env.RUNNER_TEMP + '/sa.json', 'utf8'), SAJ;
  try{ SAJ = JSON.parse(t); }catch(e){ SAJ = JSON.parse(t.replace(/\r?\n/g, '\\n')); }
  const auth = new GoogleAuth({ credentials: SAJ, scopes: ['https://www.googleapis.com/auth/firebase.database', 'https://www.googleapis.com/auth/userinfo.email'] });
  const tok = (await (await auth.getClient()).getAccessToken()).token;
  const al = async (y, q) => { const r = await fetch(DB + y + '.json' + (q || ''), { headers: { Authorization: 'Bearer ' + tok } }); return r.ok ? r.json() : { HATA: r.status }; };
  const saat = ts => new Date(ts + 3 * 3600e3).toISOString().slice(5, 19).replace('T', ' ');
  for(const kok of ['test/', 'test/sahaVeri/', '']){
    console.log('\n===== ' + (kok || 'KÖK') + ' =====');
    for(const y of ['globalConfig/maintenanceSaha', 'globalConfig/maintenance']) console.log(y, JSON.stringify(await al(kok + y)));
    const I = await al(kok + 'bakimSahaIzinli') || {}; console.log('bakimSahaIzinli:', JSON.stringify(I));
    const L = await al(kok + 'leagues', '?shallow=true') || {};
    for(const lid of Object.keys(L)){ const m = await al(kok + 'leagues/' + lid + '/maintenance'); if(m) console.log('leagues/' + lid + '/maintenance', JSON.stringify(m)); }
    const U = await al(kok + 'userProfiles', '?shallow=true') || {}; console.log('userProfiles sayısı', Object.keys(U).length);
    for(const uid of Object.keys(I)){ const p = await al(kok + 'userProfiles/' + uid); console.log('izinli uid', uid, '→ ad:', p && (p.name || p.ad || p.displayName), '| alanlar', p && Object.keys(p).slice(0, 15).join(',')); }
    const D = await al(kok + 'diagnostics/logs', '?orderBy="$key"&limitToLast=800') || {};
    Object.values(D).filter(x => x && /bakim/i.test((x.title || '') + (x.mod || '') + JSON.stringify(x.ctx || x.detail || ''))).sort((a, b) => b.ts - a.ts).slice(0, 15)
      .forEach(x => console.log(saat(x.ts), x.app, x.title, String(typeof x.detail === 'string' ? x.detail : JSON.stringify(x.detail || x.ctx || '')).slice(0, 400)));
  }
})().catch(e => console.log('HATA', e.message));
