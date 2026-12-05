const {chromium}=require('playwright');
(async()=>{
  const W=+process.env.GEN||1280,H=+process.env.YUK||720;
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
  const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:W>800?1920/W:3,locale:'tr-TR',timezoneId:'Europe/Istanbul'});
  const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
  await p.goto('https://azataslan065-png.github.io/futbol-ligi/'+(process.env.YOL||'index.html')+'?t='+Date.now(),{waitUntil:'domcontentloaded'});
  await p.waitForTimeout(9000);
  let n=0;const cek=async(ad)=>{n++;await p.screenshot({path:`out/${String(n).padStart(2,'0')}-${ad}.png`});};
  await cek('acilis');
  console.log('GORUNUR', await p.evaluate(()=>[...document.querySelectorAll('button,[onclick]')].filter(e=>e.offsetParent&&e.getBoundingClientRect().width>40).slice(0,40).map(e=>(e.id||'')+':'+(e.getAttribute('onclick')||'').slice(0,40)+':'+e.textContent.trim().slice(0,25)).join(' | ')));
  // giriş ekranı: veritabanına giriş yazılmasın diye gerçek giriş yapılmaz, ekran yalnızca gizlenir (veriler zaten yüklü)
  await p.evaluate(()=>{try{window._userName='Tanitim'}catch(e){};const l=document.getElementById('loginScreen');if(l)l.style.display='none';try{selectMode('standings')}catch(e){console.log('selectMode',e.message)}try{localStorage.setItem('pt_turGoruldu','1')}catch(e){}});
  await p.waitForTimeout(2500);await cek('giris-sonrasi');
  // mod ekranı varsa ilk ligi seç
  const mod=await p.$('#modeScreen');if(mod&&await mod.isVisible()){const k=await p.$('#modeScreen [onclick]');if(k){await k.click();await p.waitForTimeout(5000);}await cek('lig');}
  const sek=await p.evaluate(()=>[...document.querySelectorAll('.ni')].map(e=>e.getAttribute('onclick')||e.dataset.tab||e.textContent.trim()));
  console.log('SEKMELER',JSON.stringify(sek));
  const ids=['standings','fixture','results','form','stats','compare','analysis','fantasy'];
  for(const id of ids){
    const ok=await p.evaluate((id)=>{const el=[...document.querySelectorAll('.ni')].find(e=>(e.getAttribute('onclick')||'').includes("'"+id+"'"));if(!el||typeof switchTab!=='function')return false;switchTab(id,el);return true},id);
    if(!ok){console.log('YOK',id);continue}
    await p.waitForTimeout(3500);await p.evaluate(()=>{try{if(typeof turKapat==='function')turKapat()}catch(e){}});await cek(id);
    await p.mouse.wheel(0,H*0.8);await p.waitForTimeout(1500);await cek(id+'-asagi');
    await p.evaluate(()=>window.scrollTo(0,0));
  }
  // takım detayı
  try{await p.evaluate(()=>{const el=[...document.querySelectorAll('.ni')].find(e=>(e.getAttribute('onclick')||'').includes("'standings'"));switchTab('standings',el)});await p.waitForTimeout(2500);
    const tid=await p.evaluate(()=>{const e=document.querySelector('[onclick^="showTeamDetail"]');return e?e.getAttribute('onclick'):null});if(tid){await p.evaluate(s=>eval(s),tid);await p.waitForTimeout(3500);await cek('takim');}}catch(e){console.log('takim',e.message)}
  // ek ekranlar: üst çubuk düğmeleri ve geçmiş sezonlar (yalnızca görüntüleme)
  const kapat=async()=>{await p.keyboard.press('Escape').catch(()=>{});await p.evaluate(()=>{try{document.querySelectorAll('.sheet-wrap.open,.sheet-wrap.show').forEach(w=>w.classList.remove('open','show'));if(typeof closeSheet==='function')closeSheet({target:document.getElementById('sheetWrap')})}catch(e){}});await p.waitForTimeout(800);};
  await kapat();
  console.log('UST', await p.evaluate(()=>[...document.querySelectorAll('.topbar [onclick], header [onclick], .tb-btn')].filter(e=>e.offsetParent).map(e=>(e.getAttribute('onclick')||'').slice(0,50)+'='+(e.title||e.textContent.trim().slice(0,8))).join(' | ')));
  const ekstra=(process.env.EKSTRA||'openPastSeasons()').split(';;').filter(Boolean);
  for(const [i,kod] of ekstra.entries()){try{await p.evaluate(k=>eval(k),kod);await p.waitForTimeout(3500);await cek('ek'+i);
    const ic=await p.evaluate(()=>{const e=document.querySelector('#sheetContent [onclick^="viewPastSeasonStandings"]');return e?e.getAttribute('onclick'):null});
    if(ic&&kod.includes('PastSeasons')){await p.evaluate(k=>eval(k),ic);await p.waitForTimeout(3500);await cek('ek'+i+'-sezon');await p.mouse.wheel(0,500);await p.waitForTimeout(1200);await cek('ek'+i+'-sezon2');}
    await kapat();}catch(e){console.log('EK',kod,e.message)}}
  console.log('HATA',JSON.stringify(er.slice(0,8)));await b.close();
})();
