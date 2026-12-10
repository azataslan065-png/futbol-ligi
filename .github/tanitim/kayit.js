// (2026-12-10) Puan Tablosu tanıtımı: uygulamanın içinde gerçek gezinme (sekme değiştirme, kaydırma, takım kartı, TV, ayarlar)
// ekran kaydı olarak alınır (Chrome ekran yayını, kare kare zaman damgalı). Ayrıca videoda OLMAYAN ekranlardan fotoğraflar çekilir.
// Veritabanına hiçbir şey yazılmaz: giriş yapılmaz, giriş ekranı yalnızca gizlenir.
const { chromium } = require('playwright'); const fs = require('fs');
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  fs.mkdirSync('kare', { recursive: true }); fs.mkdirSync('out', { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5, locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
  const p = await c.newPage(); const er = []; p.on('pageerror', (e) => er.push(e.message));
  await p.goto('https://azataslan065-png.github.io/futbol-ligi/index.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await bekle(9000);
  await p.evaluate(() => { try { window._userName = 'Tanitim'; } catch (e) { } const l = document.getElementById('loginScreen'); if (l) l.style.display = 'none'; try { selectMode('standings'); } catch (e) { } });
  await bekle(3000);
  const mod = await p.$('#modeScreen'); if (mod && await mod.isVisible()) { const k = await p.$('#modeScreen [onclick]'); if (k) { await k.click(); await bekle(4000); } }
  await p.evaluate(() => { try { if (typeof turKapat === 'function') turKapat(); } catch (e) { } });
  const sekme = async (id) => { const el = p.locator(`.ni[onclick*="'${id}'"]`).first(); try { await el.click({ timeout: 4000 }); } catch (e) { await p.evaluate((id) => { const x = [...document.querySelectorAll('.ni')].find((e) => (e.getAttribute('onclick') || '').includes("'" + id + "'")); if (x) switchTab(id, x); }, id); } await bekle(1400); await p.evaluate(() => { try { if (typeof turKapat === 'function') turKapat(); } catch (e) { } }); };
  const kaydir = async (adim, px = 90, ara = 70, x = 640, y = 420) => { await p.mouse.move(x, y); for (let i = 0; i < adim; i++) { await p.mouse.wheel(0, px); await bekle(ara); } };
  const ust = async (kod) => { const el = p.locator(`[onclick^="${kod}"]`).first(); if (await el.count() && await el.isVisible()) await el.click({ timeout: 4000 }).catch(() => p.evaluate((k) => eval(k + '()'), kod)); else await p.evaluate((k) => eval(k + '()'), kod); await bekle(1600); };
  const kapat = async () => { await p.evaluate(() => { try { window.closeSheet(); } catch (e) { } }); await bekle(900); };
  const foto = async (ad) => p.screenshot({ path: `out/foto-${ad}.png` });

  // ---------- 1) FOTOĞRAFLAR (videoda kullanılmayan ekranlar) ----------
  await sekme('form'); await foto('form');
  await sekme('stats'); await kaydir(10, 120, 40); await bekle(900); await foto('istatistik-alt');
  await p.evaluate(() => window.scrollTo(0, 0));
  await sekme('standings');
  const takim = await p.evaluate(() => { const e = document.querySelectorAll('[onclick^="showTeamDetail"]'); return e.length > 2 ? e[2].getAttribute('onclick') : e.length ? e[0].getAttribute('onclick') : null; });
  if (takim) {
    await p.evaluate((s) => eval(s), takim); await bekle(2500);
    await p.evaluate(() => switchTdTab('squad')); await bekle(2500); await foto('takim-kadro');
    await p.evaluate(() => switchTdTab('players')); await bekle(2000); await foto('takim-oyuncular');
    await kapat();
  }
  await ust('openSeasonMenu'); await foto('sezonlar'); await kapat();
  await sekme('compare'); try { await p.locator('button:visible, [onclick]:visible').filter({ hasText: 'Oyuncu' }).first().click({ timeout: 4000 }); await bekle(1800); } catch (e) { console.log('OYUNCU', e.message.slice(0, 80)); } await foto('karsilastir-oyuncu'); await kapat();
  await ust('openNotificationCenter'); await foto('bildirimler'); await kapat();
  await p.evaluate(() => window.scrollTo(0, 0));

  // ---------- 2) VİDEO KAYDI ----------
  await sekme('standings'); await bekle(800);
  const cdp = await c.newCDPSession(p); let n = 0; const zaman = [];
  cdp.on('Page.screencastFrame', async (f) => {
    const ad = `kare/${String(++n).padStart(5, '0')}.jpg`; fs.writeFileSync(ad, Buffer.from(f.data, 'base64')); zaman.push([ad, f.metadata.timestamp]);
    try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) { }
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  // durağan anlarda da kare gelsin diye görünmez bir öğe sürekli değişir (görüntüye etkisi yok)
  await p.evaluate(() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;pointer-events:none;z-index:2147483647'; document.body.appendChild(d); let i = 0; setInterval(() => { d.style.background = (i++ % 2) ? '#000' : '#010101'; }, 33); });
  const T0 = Date.now(), iz = (ad) => console.log('SAHNE', ad, ((Date.now() - T0) / 1000).toFixed(1));
  iz('puan durumu'); await bekle(2200); await kaydir(4, 60, 90); await bekle(700); await kaydir(4, -60, 90); await bekle(600);
  iz('fikstur'); await sekme('fixture'); await bekle(600); await kaydir(14, 80, 110); await bekle(800);
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' })); await bekle(900);
  iz('takim'); await sekme('standings');
  if (takim) { await p.evaluate((s) => eval(s), takim); await bekle(3200); await p.evaluate(() => switchTdTab('matches')); await bekle(2200); await p.evaluate(() => switchTdTab('kupa')); await bekle(2000); await kapat(); }
  iz('istatistik'); await sekme('stats'); await bekle(900); await kaydir(16, 70, 110); await bekle(900);
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' })); await bekle(800);
  iz('karsilastir'); await sekme('compare'); await bekle(1800);
  iz('tv'); await ust('openVideoScreen'); await bekle(800); await kaydir(10, 70, 120, 640, 500); await bekle(1200); await kapat();
  iz('ayarlar'); await ust('openSettings'); await bekle(800); await kaydir(10, 80, 120, 640, 500); await bekle(1000); await kapat();
  iz('son'); await sekme('standings'); await bekle(2500);
  await cdp.send('Page.stopScreencast'); await bekle(500);
  // ffmpeg için süreli kare listesi (değişken kare hızından sabit 30 fps'e)
  let L = ''; for (let i = 0; i < zaman.length; i++) { const d = i + 1 < zaman.length ? zaman[i + 1][1] - zaman[i][1] : 0.04; L += `file '${zaman[i][0]}'\nduration ${Math.max(0.001, d).toFixed(4)}\n`; }
  L += `file '${zaman[zaman.length - 1][0]}'\n`; fs.writeFileSync('kareler.txt', L);
  console.log('KARE', zaman.length, 'SÜRE', (zaman[zaman.length - 1][1] - zaman[0][1]).toFixed(1), 'HATA', JSON.stringify(er.slice(0, 5)));
  await b.close();
})();
