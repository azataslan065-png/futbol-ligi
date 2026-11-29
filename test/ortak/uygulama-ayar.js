/* UYGULAMA AYARLARI İSTEMCİSİ (2026-11-29, kullanıcı: "Admin Paneli depodaki bütün uygulamaları barındıracak; mesela HAYKIR
   girince sadece HAYKIR'ı ilgilendiren ayarlar olacak").
   Admin Paneli'nde uygulama seçiciden bir uygulama seçilip kaydedilen ortak ayarları o uygulamada uygular:
     - bakım modu  → üstte kapatılamayan "Bakımdayız" ekranı (mesajıyla)
     - kullanıma kapalı → aynı şekilde "Şu an kullanıma kapalı" ekranı
     - duyuru bandı → sayfanın üstünde kısa mesaj (kapatılabilir; mesaj değişince yeniden çıkar)
   Kullanım (her uygulamanın sayfasına tek satır):
     <script src="https://azataslan065-png.github.io/futbol-ligi/ortak/uygulama-ayar.js" data-uygulama="haykir" defer></script>
   Veri: Firebase'deki uygulamaAyar/<uygulama> (test sürümleri test/uygulamaAyar/<uygulama>); herkes okuyabilir, yalnız yönetici
   yazar. Firebase kütüphanesi gerekmez: tek bir JSON isteğiyle okunur, dakikada bir yenilenir. İnternet yoksa uygulama
   engellenmez (son bilinen durum cihazda saklanır). */
(function(){
  if (window.__uygAyarKurulu) return; window.__uygAyarKurulu = true;
  var betik = document.currentScript || document.querySelector('script[data-uygulama]');
  var UYG = (betik && betik.getAttribute('data-uygulama')) || '';
  if (!/^[a-z0-9-]{2,30}$/.test(UYG)) return;
  var testMi = (betik && betik.getAttribute('data-kanal') === 'test') || /\/test\//.test(location.pathname) ||
    /\.test\b|kanal-test/.test(navigator.userAgent) || (function(){ try { return !!(window.YKAndroid && YKAndroid.kanal && YKAndroid.kanal() === 'test'); } catch (e) { return false; } })();
  var ADRES = 'https://superlig-208e3-default-rtdb.europe-west1.firebasedatabase.app/' + (testMi ? 'test/' : '') + 'uygulamaAyar/' + UYG + '.json';
  var SAKLA = 'uygAyar:' + (testMi ? 'test:' : '') + UYG;
  var stil = false;

  function css(){
    if (stil) return; stil = true;
    var s = document.createElement('style');
    s.textContent =
      '#uygAyarPerde{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:24px;' +
        'background:rgba(8,8,16,.96);color:#f1f5f9;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:center}' +
      '#uygAyarPerde .k{max-width:420px}' +
      '#uygAyarPerde h2{font-size:22px;margin:0 0 8px;font-weight:800}#uygAyarPerde p{margin:0;color:#cbd5e1;white-space:pre-line}' +
      '#uygAyarBant{position:fixed;left:0;right:0;top:0;z-index:2147483500;display:flex;align-items:center;gap:10px;' +
        'padding:calc(8px + env(safe-area-inset-top)) 12px 8px;background:#6d28d9;color:#fff;font:600 14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.3)}' +
      '#uygAyarBant span{flex:1;min-width:0}#uygAyarBant button{flex-shrink:0;background:rgba(255,255,255,.2);border:0;color:#fff;border-radius:999px;width:28px;height:28px;font-size:16px;cursor:pointer}';
    (document.head || document.documentElement).appendChild(s);
  }
  function kaldir(id){ var e = document.getElementById(id); if (e) e.remove(); }
  function perde(baslik, mesaj){
    css();
    var e = document.getElementById('uygAyarPerde');
    if (!e) { e = document.createElement('div'); e.id = 'uygAyarPerde'; document.body.appendChild(e); }
    e.innerHTML = '<div class="k"><h2></h2><p></p></div>';
    e.querySelector('h2').textContent = baslik; e.querySelector('p').textContent = mesaj || '';
  }
  function bant(metin){
    var gizli = ''; try { gizli = localStorage.getItem(SAKLA + ':kapatildi') || ''; } catch (e) {}
    if (!metin || gizli === metin) { kaldir('uygAyarBant'); return; }
    css();
    var e = document.getElementById('uygAyarBant');
    if (!e) {
      e = document.createElement('div'); e.id = 'uygAyarBant'; e.setAttribute('role', 'status');
      e.innerHTML = '<span></span><button type="button" aria-label="Kapat">\u00d7</button>';
      document.body.appendChild(e);
    }
    e.querySelector('span').textContent = metin;
    e.querySelector('button').onclick = function(){ try { localStorage.setItem(SAKLA + ':kapatildi', metin); } catch (x) {} kaldir('uygAyarBant'); };
  }
  function uygula(a){
    if (!document.body) { document.addEventListener('DOMContentLoaded', function(){ uygula(a); }); return; }
    a = a || {};
    if (a.bakim) perde('Bak\u0131mday\u0131z', a.bakimMesaj || 'K\u0131sa bir s\u00fcre sonra tekrar dene.');
    else if (a.kapali) perde('\u015eu an kullan\u0131ma kapal\u0131', a.kapaliMesaj || '');
    else kaldir('uygAyarPerde');
    bant(a.duyuruAcik && a.duyuru ? String(a.duyuru) : '');
    try { window.dispatchEvent(new CustomEvent('uygulamaAyar', { detail: a })); } catch (e) {}
  }
  function oku(){
    var c = new AbortController(), z = setTimeout(function(){ c.abort(); }, 10000);
    fetch(ADRES + '?t=' + Date.now(), { cache: 'no-store', signal: c.signal })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(a){ clearTimeout(z); try { localStorage.setItem(SAKLA, JSON.stringify(a || {})); } catch (e) {} uygula(a); })
      .catch(function(){ clearTimeout(z); });   // internet yok ya da sunucuya ulaşılamadı: son bilinen durum geçerli kalır
  }
  try { var eski = JSON.parse(localStorage.getItem(SAKLA) || 'null'); if (eski) uygula(eski); } catch (e) {}
  oku();
  setInterval(oku, 60000);
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) oku(); });
  window.uygulamaAyarYenile = oku;
})();
