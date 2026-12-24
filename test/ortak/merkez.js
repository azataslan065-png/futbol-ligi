/* ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
   MERKEZ (2026-11-30 · Admin Paneli yol haritası Adım 2: madde 8, 9, 12, 13, 14, 15, 16)
   Kullanıcı: "Bütün uygulamaları tek bir yerde yöneteceğimiz bir sistem… olabildiğince admin panelinde".
   · Kontrol odası: her uygulama bir kart (yayındaki sürüm, GitHub'da bekleyen sürüm, çevrim içi, bugün açan, hata, yorum,
     bakım). Dikkat isteyen kart en üste çıkar ve renklenir (kırmızı: açık hata · turuncu: bekleyen sürüm / bakım / kapalı).
   · Uygulama seçici (logolu hap düğme): her ekrandan başka uygulamaya geçiş.
   · Uygulama sayfası: Genel (bakım - anında ya da zamanlı -, kullanıma kapalı, duyuru bandı, tam ekran duyuru) · Sürümler
     (Uygulama Merkezi yönetimindeki sayfası: Dene / Güncelle / geçmiş / test erişimi) · Çevrim içi (canlı) · Oyuncular
     (liste, ayrıntı, mesaj, uyarı, engelleme).
   · Puan Tablosu, SAHA ve Skorbord kartı bu panelin kendi bölümünü açar (eski "veri kaynağı" seçimi).
   Veri: cevrimici / oyunKayit / uygulamaAyar / oyunEngel / oyuncuMesaj (test panelinde test/ altında) + Uygulama Merkezi (um / umtest).
   Adım 3 (madde 17-20): Etkinlikler (takvim, 2 kat puan / turnuva, ödül, katılanlar) · Skorlar (tüm zamanlar / hafta / gün /
     etkinlik, hileli skoru silme, sezonu bitirip arşivleme, kazananları duyurma) · Bildirim (uygulama içi + telefona, zamanlı) ·
     Hatalar (otomatik hata kaydı, geri bildirim, Uygulama Merkezi hata bildirimi ve yorumları; çözüldü, yanıt).
   Adım 5 (madde 34-36, 40, 41): Kapışma Tablosu ve Uygulama Merkezi yönetimi panelde, geliştirici uygulamaları kontrol odasında.
   Adım 4 (madde 3): yönetim tanımı - uygulamanın yonetim.json dosyasından "Oyun ayarları" sekmesi (aşağıda).
   Oyunlarda karşılığı ortak/baglanti.js'tedir.
   ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if (window.Merkez) return;
  var TEST = location.pathname.indexOf('/test/') !== -1;
  var ON = TEST ? 'test/' : '', UMK = TEST ? 'umtest' : 'um';
  var GH = 'https://azataslan065-png.github.io/';
  var UM_SITE = GH + 'uygulama-merkezi/' + (TEST ? 'test/' : '');
  var SURUMLER = GH + 'uygulama-merkezi/guncelleme/' + (TEST ? 'surumler-test.json' : 'surumler.json');
  /* Uygulamalar. tur: veri = bu panelin kendi bölümü · oyun = ortak bağlantılı (giriş, çevrim içi, oyuncular) · arac = bağlantısız ·
     ozel = kişisel veri (Kumbara: oyuncu/birikim bilgisi panelde HİÇ görünmez). Yeni uygulama = bu listeye bir satır. */
  var APPS = [
    { k: 'klasik', tur: 'veri', ad: 'Puan Tablosu', logo: 'app-icon-192.png', paket: ['com.azat.puantablosukok', 'com.azat.puantablosu'] },
    { k: 'saha', tur: 'veri', ad: 'SAHA', logo: 'saha-icon-192.png', paket: ['com.azat.saha'] },
    { k: 'skorbord', tur: 'veri', ad: 'Skorbord', logo: GH + 'skorbord/app-icon-192.png', paket: ['com.azat.skorbord'] },
    { k: 'yalikent', tur: 'oyun', ad: 'YALIKENT', logo: GH + 'GTA/yalikent-icon-192.png', paket: ['com.azat.yalikent'], site: GH + 'GTA/' },
    { k: 'haykir', tur: 'oyun', ad: 'HAYKIR!', logo: GH + 'haykir/app-icon-192.png', paket: ['com.azat.haykir'], site: GH + 'haykir/' },
    { k: 'mikro-dunya', tur: 'oyun', ad: 'Mikro Dünya', logo: GH + 'mikro-dunya/app-icon-192.png', paket: ['com.azat.mikrodunya'], site: GH + 'mikro-dunya/' },
    { k: 'sihirli-el', tur: 'oyun', ad: 'Sihirli El', logo: GH + 'sihirli-el/app-icon-192.png', paket: ['com.azat.sihirliel'], site: GH + 'sihirli-el/' },
    { k: 'uyanan-savasci', tur: 'oyun', ad: 'Uyanan Savaşçı', logo: GH + 'uyanan-savasci/app-icon-192.png', paket: ['com.azat.uyanansavasci'], site: GH + 'uyanan-savasci/' },
    { k: 'hayal-motoru', tur: 'oyun', ad: 'Hayal Motoru', logo: GH + 'hayal-motoru/app-icon-192.png', paket: ['com.azat.hayalmotoru'], site: GH + 'hayal-motoru/' },
    { k: 'cizim-atolyesi', tur: 'oyun', ad: 'Çizim Atölyesi', logo: GH + 'cizim-atolyesi/app-icon-192.png', paket: ['com.azat.cizim'], site: GH + 'cizim-atolyesi/' },
    { k: 'izleme-listem', tur: 'arac', ad: 'İzleme Listem', logo: GH + 'izleme-listem/icon-192.png', paket: ['com.azat.izlemelistem'], site: GH + 'izleme-listem/' },
    { k: 'kumanda', tur: 'arac', ad: 'Kumanda', logo: GH + 'kumanda/ikon-192.png', paket: ['com.azat.kumanda'], site: GH + 'kumanda/' },
    { k: 'kumbara', tur: 'ozel', ad: 'Kumbara', logo: GH + 'kumbara/icon-192.png', paket: [], site: GH + 'kumbara/' },
    { k: 'kapisma-tablosu', tur: 'arac', ad: 'Kapışma Tablosu', logo: GH + 'kapisma-tablosu/icon-192.png', paket: [], site: GH + 'kapisma-tablosu/', yonetim: GH + 'kapisma-tablosu/' + (TEST ? 'test/' : '') + 'futbol-admin-18e8n7.html' },
    /* SAHA FUTBOL (2026-12-13): Godot ile yeniden yazılan Android futbol oyunu (depo saha-futbol). Sitesi yok (yalnız APK):
       ayar tanımı ve logo depodan okunur (tanim; test panelinde yonetim/test/yonetim.json, kökte yonetim/yonetim.json).
       Ortak hesap/çevrim içi/bakım/bildirim/hata bu sistemden; lig ve oyun verisi kendi Firebase projelerinde (test/kök ayrı). */
    { k: 'saha-futbol', tur: 'oyun', ad: 'SAHA FUTBOL', logo: 'https://raw.githubusercontent.com/azataslan065-png/saha-futbol/main/yonetim/ikon-192.png',
      paket: [TEST ? 'com.azat.sahafutbol.test' : 'com.azat.sahafutbol'], tanim: 'https://raw.githubusercontent.com/azataslan065-png/saha-futbol/main/yonetim/' },
    { k: 'uygulama-merkezi', tur: 'arac', ad: 'Uygulama Merkezi', logo: GH + 'uygulama-merkezi/icons/icon-192.png', paket: ['com.azat.uygulamamerkezi'], site: UM_SITE, yonetim: UM_SITE + 'admin.html' }
  ].filter(Boolean);
  var bul = function(k){ for (var i = 0; i < APPS.length; i++) if (APPS[i].k === k) return APPS[i]; return null; };
  var R = function(p){ return (window._ptGercekRef || firebase.database().ref.bind(firebase.database()))(p); };
  var es = function(t){ return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var once = function(p){ return R(p).once('value').then(function(s){ return s.val(); }, function(){ return null; }); };
  var bildir = function(t){ try { if (window.toast) toast(t); } catch (e) {} };
  function once2(ms){ var d = Math.max(0, Date.now() - ms), m = Math.round(d / 60000); if (m < 1) return 'az önce'; if (m < 60) return m + ' dk önce'; var h = Math.round(m / 60); if (h < 24) return h + ' sa önce'; return Math.round(h / 24) + ' gün önce'; }
  function sureYaz(sn){ sn = Math.round(sn || 0); if (sn < 60) return sn + ' sn'; var m = Math.round(sn / 60); if (m < 60) return m + ' dk'; return Math.floor(m / 60) + ' sa ' + (m % 60) + ' dk'; }
  function ortala(el){ try { var p = el.parentNode, a = el.getBoundingClientRect(), b = p.getBoundingClientRect(); p.scrollLeft += a.left - b.left - (b.width - a.width) / 2; } catch (e) {} }
  function tarih(ms){ try { return new Date(ms).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }

  /* ── durum ── */
  var V = { surum: {}, katalog: {}, bekleyen: {}, cevrimici: {}, bugun: {}, hata: {}, hata2: {}, yorum: {}, ayar: {}, etkinlik: {}, sahip: false, umSahip: false };
  var ekran = null, secili = null, sekme = 'genel', dinleyiciler = [];

  function stil(){
    if (document.getElementById('mzStil')) return;
    var s = document.createElement('style'); s.id = 'mzStil';
    /* (2026-12-18, kullanıcı: "Genel olarak butonlar ve yazılar stabil değil") KÖK SEBEP: Merkez bazı renkleri sabit (koyu) yazıyordu
       ve yönetim panelinde olmayan --s1 değişkenini kullanıyordu. Açık temada üst çubuk koyu kalıp geri/kapat simgeleri görünmüyor,
       giriş kutuları koyu, seçili sekme ve rozet yazıları okunmuyordu. Artık her renk panelin tema değişkenlerinden ya da açık/koyu
       temaya göre ayarlanan --mz-* renklerinden gelir; tarih seçici de temaya uyar. */
    s.textContent = [
      ':root{--mz-yesil:#4ade80;--mz-sari:#fbbf24;--mz-kirmizi:#f87171;--mz-mor:#a78bfa;--mz-gri:#cbd5e1;color-scheme:dark}',
      '[data-theme=light]{--mz-yesil:#15803d;--mz-sari:#b45309;--mz-kirmizi:#b91c1c;--mz-mor:#6d28d9;--mz-gri:#475569;color-scheme:light}',
      '#mzEkran{position:fixed;inset:0;z-index:9000;background:var(--bg,#0a0a12);color:var(--tx,#eef);overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:inherit}',
      '#mzEkran *{box-sizing:border-box}',
      '.mz-ust{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:.6rem;padding:calc(.6rem + env(safe-area-inset-top)) .9rem .6rem;background:var(--bg,#0a0a12);backdrop-filter:blur(12px);border-bottom:1px solid var(--br,#2a2a3a)}',
      '.mz-ust h1{font-size:1rem;font-weight:900;margin:0;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.mz-geri{background:none;border:0;color:var(--tx,#fff);font-size:1.3rem;width:38px;height:38px;border-radius:50%;cursor:pointer}',
      '.mz-pill{display:inline-flex;align-items:center;gap:.55rem;max-width:62%;min-height:44px;padding:.35rem .95rem .35rem .35rem;border:0;border-radius:999px;background:#6d28d9;color:#fff;font:inherit;font-weight:800;font-size:.88rem;cursor:pointer;box-shadow:0 4px 14px rgba(109,40,217,.35)}',
      '.mz-pill img,.mz-pill .bos{width:34px;height:34px;border-radius:10px;object-fit:cover;flex-shrink:0;background:rgba(255,255,255,.18)}',
      '.mz-pill span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.mz-ic{padding:.8rem .9rem 6rem;max-width:760px;margin:0 auto}',
      '.mz-baslik{font-size:.66rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--mu,#99a);margin:1rem .1rem .55rem}',
      '.mz-ozet{display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem;margin-bottom:.3rem}',
      '.mz-ozet div{background:var(--s2,#16162a);border:1px solid var(--br,#2a2a3a);border-radius:14px;padding:.6rem .7rem}',
      '.mz-ozet b{display:block;font-size:1.25rem;font-weight:900}.mz-ozet small{font-size:.64rem;color:var(--mu,#99a)}',
      '.mz-kartlar{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:.6rem}',
      '.mz-kart{position:relative;text-align:left;background:var(--s2,#16162a);border:1.5px solid var(--br,#2a2a3a);border-radius:18px;padding:.75rem;cursor:pointer;color:inherit;font:inherit}',
      '.mz-kart.turuncu{border-color:#f59e0b;box-shadow:0 0 0 1px rgba(245,158,11,.25) inset}.mz-kart.kirmizi{border-color:#ef4444;box-shadow:0 0 0 1px rgba(239,68,68,.3) inset}',
      '.mz-kart .bas{display:flex;align-items:center;gap:.55rem;margin-bottom:.55rem}.mz-kart img{width:40px;height:40px;border-radius:12px;object-fit:cover;flex-shrink:0}',
      '.mz-kart .ad{font-weight:800;font-size:.86rem;line-height:1.2}.mz-kart .sv{font-size:.64rem;color:var(--mu,#99a)}',
      '.mz-kart .sat{display:flex;justify-content:space-between;font-size:.7rem;padding:.12rem 0;color:var(--mu,#aab)}.mz-kart .sat b{color:var(--tx,#fff)}',
      '.mz-rozet{display:inline-block;font-size:.58rem;font-weight:800;border-radius:6px;padding:.12rem .38rem;margin:.35rem .25rem 0 0}',
      '.mz-rozet.yesil{background:rgba(34,197,94,.16);color:var(--mz-yesil)}.mz-rozet.turuncu{background:rgba(245,158,11,.16);color:var(--mz-sari)}.mz-rozet.kirmizi{background:rgba(239,68,68,.16);color:var(--mz-kirmizi)}.mz-rozet.gri{background:rgba(148,163,184,.14);color:var(--mz-gri)}',
      '.mz-nokta{display:inline-block;width:8px;height:8px;border-radius:50%;background:#22c55e;margin-right:.3rem;box-shadow:0 0 0 3px rgba(34,197,94,.18)}',
      '.mz-sekmeler{display:flex;gap:.4rem;overflow-x:auto;margin:.2rem 0 .8rem;padding-bottom:.2rem;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}.mz-sekmeler::-webkit-scrollbar{display:none}.mz-sekmeler button:last-child{margin-right:1.6rem}',
      '.mz-sekmeler button{flex-shrink:0;border:1.5px solid var(--br,#2a2a3a);background:var(--s2,#16162a);color:var(--tx,#fff);border-radius:999px;padding:.5rem .9rem;font:inherit;font-size:.78rem;font-weight:800;cursor:pointer}',
      '.mz-sekmeler button.on{background:#6d28d9;border-color:#6d28d9;color:#fff}',
      '.mz-kutu{background:var(--s2,#16162a);border:1px solid var(--br,#2a2a3a);border-radius:16px;padding:.85rem .9rem;margin-bottom:.7rem}',
      '.mz-sat{display:flex;align-items:center;justify-content:space-between;gap:.8rem}.mz-sat b{font-size:.86rem}.mz-sat small{display:block;font-size:.66rem;color:var(--mu,#99a);margin-top:.15rem;line-height:1.45}',
      '.mz-kutu select.mz-ara{margin-top:.25rem}.mz-kutu textarea,.mz-kutu input[type=text],.mz-kutu input[type=url],.mz-kutu input[type=datetime-local],.mz-ara{width:100%;margin-top:.55rem;font:inherit;font-size:.82rem;padding:.6rem .7rem;border-radius:10px;border:1px solid var(--br,#2a2a3a);background:var(--s,#0d0d18);color:var(--tx,#fff)}',
      '.mz-kutu textarea{min-height:64px;resize:vertical}.mz-iki{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}.mz-iki>*{min-width:0}.mz-iki input{min-width:0;max-width:100%}.mz-iki label{font-size:.64rem;color:var(--mu,#99a);display:block;margin-top:.5rem}',
      '.mz-anah{position:relative;width:46px;height:26px;flex-shrink:0}.mz-anah input{opacity:0;width:0;height:0}',
      '.mz-anah span{position:absolute;inset:0;border-radius:999px;background:var(--br,#333);transition:.2s;cursor:pointer}',
      '.mz-anah span:before{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s}',
      '.mz-anah input:checked+span{background:#6d28d9}.mz-anah input:checked+span:before{transform:translateX(20px)}',
      '.mz-btn{width:100%;min-height:46px;border:0;border-radius:999px;background:#6d28d9;color:#fff;font:inherit;font-weight:800;font-size:.9rem;cursor:pointer;margin-top:.3rem}',
      '.mz-btn.ikinci{background:transparent;border:1.5px solid var(--br,#2a2a3a);color:var(--tx,#fff)}.mz-btn.tehlike{background:rgba(239,68,68,.16);color:var(--mz-kirmizi);border:1px solid rgba(239,68,68,.35)}',
      '.mz-satir{display:flex;align-items:center;gap:.7rem;padding:.65rem .2rem;border-bottom:1px solid var(--br,#232333);cursor:pointer}',
      '.mz-satir .av{width:38px;height:38px;border-radius:50%;background:#6d28d9;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;flex-shrink:0}',
      '.mz-satir .av.misafir{background:#475569}.mz-satir .ic{flex:1;min-width:0}.mz-satir b{font-size:.86rem}.mz-satir small{display:block;font-size:.66rem;color:var(--mu,#99a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.mz-bos{text-align:center;color:var(--mu,#99a);font-size:.8rem;padding:1.6rem .5rem}',
      '.mz-cerceve{width:100%;height:78vh;border:1px solid var(--br,#2a2a3a);border-radius:16px;background:#fff}',
      '#mzSecici,#mzSayfa{position:fixed;inset:0;z-index:9100;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}',
      '#mzSecici .k,#mzSayfa .k{width:100%;max-width:520px;background:var(--s,#14141f);border-radius:20px 20px 0 0;padding:1rem 1rem calc(1rem + env(safe-area-inset-bottom));max-height:86vh;overflow-y:auto}',
      '#mzSecici .sec{display:flex;align-items:center;gap:.75rem;width:100%;background:var(--s2,#16162a);border:1.5px solid var(--br,#2a2a3a);border-radius:14px;padding:.55rem .7rem;margin-bottom:.45rem;color:inherit;font:inherit;text-align:left;cursor:pointer}',
      '#mzSecici .sec.on{border-color:#6d28d9;background:rgba(109,40,217,.16)}#mzSecici .sec img{width:38px;height:38px;border-radius:11px;object-fit:cover}',
      '#mzSecici .sec b{font-size:.86rem}#mzSecici .sec small{display:block;font-size:.64rem;color:var(--mu,#99a)}',
      '#mzSayfa h3{margin:.1rem 0 .7rem;font-size:1rem}.mz-bilgi{display:grid;grid-template-columns:auto 1fr;gap:.3rem .8rem;font-size:.76rem;margin-bottom:.8rem}.mz-bilgi span{color:var(--mu,#99a)}',
      '.mz-ac-btn{position:relative;background:transparent;border:none;color:var(--mu);font-size:.72rem;font-weight:800;cursor:pointer;padding:.3rem .5rem;border-radius:8px;border:1px solid var(--br,#2a2a3a)}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ── VERİ ── */
  function surumYukle(){
    return fetch(SURUMLER + '?t=' + Date.now(), { cache: 'no-store' }).then(function(r){ return r.json(); }).then(function(j){
      V.surum = {};
      Object.keys(j.apps || {}).forEach(function(id){ var x = j.apps[id]; APPS.forEach(function(a){ if (x.paket && a.paket.indexOf(x.paket) !== -1 && !V.surum[a.k]) V.surum[a.k] = Object.assign({ umId: id }, x); }); });
    }).catch(function(){});
  }
  function katalogYukle(){
    return Promise.all([once(UMK + '/owner'), once(UMK + '/catalog/apps'), once(UMK + '/ozel'), once('um/owner')]).then(function(r){
      var uid = (firebase.auth().currentUser || {}).uid; V.sahip = !!(uid && r[0] === uid); V.umSahip = !!(uid && r[3] === uid);
      var liste = [].concat(Object.values(r[1] || {}), Object.values(r[2] || {}));
      V.katalog = {}; liste.forEach(function(x){ if (x && x.id) V.katalog[x.id] = x; });
    });
  }
  // GitHub'daki kaynak APK, mağazada onaylanan sürümden yeni mi? (10 dk önbellek; GitHub'ın saatlik sınırı için)
  function bekleyenBak(){
    APPS.forEach(function(a){
      var s = V.surum[a.k], kat = s && V.katalog[s.umId], kaynak = kat && kat.kaynak;
      var m = kaynak && String(kaynak).match(/github\.com\/([^/]+)\/([^/]+)\/releases\/download\/([^/]+)\/([^/?#]+)/);
      if (!m) return;
      var anahtar = 'mzGH:' + m[1] + '/' + m[2] + '/' + m[3], onb = null;
      try { onb = JSON.parse(sessionStorage.getItem(anahtar) || 'null'); } catch (e) {}
      var isle = function(assets){
        var x = (assets || []).filter(function(z){ return z.name === decodeURIComponent(m[4]); })[0];
        var t = x && Date.parse(x.updated_at);
        V.bekleyen[a.k] = !!(t && s.apkMs && t > s.apkMs + 120000);
        ciz();
      };
      if (onb && Date.now() - onb.t < 600000) return isle(onb.a);
      fetch('https://api.github.com/repos/' + m[1] + '/' + m[2] + '/releases/tags/' + m[3]).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){
        if (!j) return; var a2 = (j.assets || []).map(function(z){ return { name: z.name, updated_at: z.updated_at }; });
        try { sessionStorage.setItem(anahtar, JSON.stringify({ t: Date.now(), a: a2 })); } catch (e) {}
        isle(a2);
      }).catch(function(){});
    });
  }
  function sayilarYukle(){
    var bugun = new Date(); bugun.setHours(0, 0, 0, 0);
    APPS.forEach(function(a){
      if (a.tur === 'oyun') R(ON + 'oyunKayit/' + a.k).orderByChild('son').startAt(bugun.getTime()).once('value').then(function(s){ V.bugun[a.k] = s.numChildren(); ciz(); }, function(){});
      if (a.tur === 'oyun') R(ON + 'hatalar/' + a.k).orderByChild('t').startAt(Date.now() - 7 * 864e5).once('value').then(function(s){ var n = 0; s.forEach(function(c){ if (!(c.val() || {}).cozuldu) n++; }); V.hata2[a.k] = n; ciz(); }, function(){});
      var s = V.surum[a.k];
      if (s && V.sahip) once(UMK + '/reviews/' + s.umId).then(function(r){ var hafta = Date.now() - 7 * 864e5; V.yorum[a.k] = Object.values(r || {}).filter(function(x){ return x && (x.t || 0) > hafta; }).length; ciz(); });
    });
    if (V.sahip) once(UMK + '/reports').then(function(r){
      V.hata = {};
      Object.values(r || {}).forEach(function(x){ if (!x || x.done) return; APPS.forEach(function(a){ var s = V.surum[a.k]; if (s && x.app === s.umId) V.hata[a.k] = (V.hata[a.k] || 0) + 1; }); });
      ciz();
    });
  }
  function canliDinle(){
    if (dinleyiciler.length) return;
    var r1 = R(ON + 'cevrimici'), r2 = R(ON + 'uygulamaAyar'), r3 = R(ON + 'etkinlik');
    var f1 = function(s){ V.cevrimici = s.val() || {}; ciz(); }, f2 = function(s){ V.ayar = s.val() || {}; ciz(); }, f3 = function(s){ V.etkinlik = s.val() || {}; ciz(); };
    r1.on('value', f1, function(){}); r2.on('value', f2, function(){}); r3.on('value', f3, function(){});
    dinleyiciler.push(function(){ r1.off('value', f1); r2.off('value', f2); r3.off('value', f3); });
  }
  function yukle(){ surumYukle().then(katalogYukle).then(function(){ ciz(); bekleyenBak(); sayilarYukle(); gelistiriciYukle(); }); canliDinle(); tanimYukle(); }

  /* ── KONTROL ODASI ── */
  function durumOf(a){
    var s = V.surum[a.k] || {}, ay = V.ayar[a.k] || {}, simdi = Date.now();
    var bakim = (ay.bakim && !(ay.bakimBit && simdi >= ay.bakimBit)) || (ay.bakimBas && simdi >= ay.bakimBas && (!ay.bakimBit || simdi < ay.bakimBit));
    var cev = Object.keys(V.cevrimici[a.k] || {}).length;
    var surenE = Object.values(V.etkinlik[a.k] || {}).filter(function(e){ return e && e.acik !== false && e.bas <= simdi && simdi <= e.bit; }).length;
    var d = { etk: surenE, s: s, cev: cev, bugun: V.bugun[a.k], hata: (V.hata[a.k] || 0) + (V.hata2[a.k] || 0), yorum: V.yorum[a.k] || 0, bekleyen: !!V.bekleyen[a.k], bakim: !!bakim, kapali: !!ay.kapali, zamanli: !!(ay.bakimBas && ay.bakimBas > simdi) };
    d.renk = d.hata ? 'kirmizi' : (d.bekleyen || d.bakim || d.kapali) ? 'turuncu' : '';
    d.puan = (d.hata ? 1000 : 0) + (d.bekleyen ? 300 : 0) + (d.bakim || d.kapali ? 200 : 0) + d.cev * 2;
    return d;
  }
  function kartHtml(a){
    var d = durumOf(a), roz = '';
    if (d.hata) roz += '<span class="mz-rozet kirmizi">' + d.hata + ' açık hata</span>';
    if (d.bekleyen) roz += '<span class="mz-rozet turuncu">GitHub\'da yeni sürüm</span>';
    if (d.bakim) roz += '<span class="mz-rozet turuncu">Bakımda</span>'; else if (d.zamanli) roz += '<span class="mz-rozet gri">Bakım planlı</span>';
    if (d.kapali) roz += '<span class="mz-rozet turuncu">Kapalı</span>';
    if (d.etk) roz += '<span class="mz-rozet yesil">Etkinlik sürüyor</span>';
    if (a.tur === 'veri') roz += '<span class="mz-rozet gri">Bu paneldeki bölüm</span>';
    var sat = function(e, v){ return '<div class="sat"><span>' + e + '</span><b>' + v + '</b></div>'; };
    return '<button type="button" class="mz-kart ' + d.renk + '" data-uyg="' + a.k + '"><div class="bas"><img src="' + es(a.logo) + '" alt="" onerror="this.style.visibility=\'hidden\'"><div style="min-width:0"><div class="ad">' + es(a.ad) + '</div>' +
      '<div class="sv">' + (d.s.version ? 'Sürüm ' + es(d.s.version) : (a.tur === 'arac' || a.tur === 'ozel' ? 'Web' : 'Mağazada yok')) + '</div></div></div>' +
      (a.tur === 'oyun' ? sat((d.cev ? '<span class="mz-nokta"></span>' : '') + 'Çevrim içi', d.cev) + sat('Bugün açan', d.bugun == null ? '…' : d.bugun) : '') +
      (d.s.umId ? sat('Yorum (7 gün)', d.yorum) : '') + roz + '</button>';
  }
  function anaCiz(ic){
    var liste = APPS.slice().sort(function(x, y){ return durumOf(y).puan - durumOf(x).puan; });
    var top = { cev: 0, hata: 0, bekleyen: 0 };
    APPS.forEach(function(a){ var d = durumOf(a); top.cev += d.cev; top.hata += d.hata; top.bekleyen += d.bekleyen ? 1 : 0; });
    ic.innerHTML = '<div class="mz-ozet"><div><b>' + top.cev + '</b><small>Şu an çevrim içi</small></div><div><b style="' + (top.hata ? 'color:var(--mz-kirmizi)' : '') + '">' + top.hata + '</b><small>Açık hata</small></div><div><b style="' + (top.bekleyen ? 'color:var(--mz-sari)' : '') + '">' + top.bekleyen + '</b><small>Bekleyen sürüm</small></div></div>' +
      (TEST ? '<div class="mz-rozet turuncu" style="margin:.4rem 0 0">TEST PANELİ · yalnızca test sürümleri ve test veritabanı</div>' : '') +
      '<div class="mz-baslik">Uygulamalar</div><div class="mz-kartlar">' + liste.map(kartHtml).join('') + '</div>' + gelistiriciHtml();
    ic.querySelectorAll('[data-uyg]').forEach(function(b){ b.onclick = function(){ uygulamaAc(b.getAttribute('data-uyg')); }; });
    ic.querySelectorAll('[data-gapp]').forEach(function(b){ b.onclick = function(){ yonetimHash = '#/uygulamalar'; uygulamaAc('uygulama-merkezi'); }; });
  }

  /* ── UYGULAMA SAYFASI ── */
  function sayfaCiz(ic){
    var a = bul(secili); if (!a) { secili = null; return anaCiz(ic); }
    var sekmeler = a.yonetim ? [['yonetim', 'Yönetim'], ['genel', 'Genel'], ['surum', 'Sürümler']] : [['genel', 'Genel'], ['surum', 'Sürümler']];
    if (a.tur === 'oyun') sekmeler.push(['cevrim', 'Çevrim içi'], ['oyuncu', 'Oyuncular'], ['etkinlik', 'Etkinlikler'], ['skor', 'Skorlar']);
    if (a.tur === 'oyun' || (V.surum[a.k] && V.surum[a.k].umId)) sekmeler.push(['bildirim', 'Bildirim'], ['hata', 'Hatalar']);
    if (V.tanim[a.k] || a.tur === 'oyun') sekmeler.splice(1, 0, ['ozel', a.tur === 'oyun' ? 'Oyun ayarları' : 'Uygulama ayarları']);
    if (!sekmeler.some(function(x){ return x[0] === sekme; })) sekme = 'genel';
    var d = durumOf(a);
    ic.innerHTML = '<div class="mz-sat" style="margin:.2rem 0 .7rem"><div style="display:flex;align-items:center;gap:.7rem;min-width:0"><img src="' + es(a.logo) + '" alt="" style="width:52px;height:52px;border-radius:14px" onerror="this.style.visibility=\'hidden\'">' +
      '<div style="min-width:0"><b style="font-size:1.05rem">' + es(a.ad) + '</b><small>' + (d.s.version ? 'Yayında sürüm ' + es(d.s.version) : 'Mağazada sürüm yok') + (a.site ? ' · <a href="' + es(a.site + (TEST && a.tur === 'oyun' ? 'test/' : '')) + '" target="_blank" rel="noopener" style="color:var(--mz-mor)">' + (TEST && a.tur === 'oyun' ? 'test sürümünü aç' : 'siteyi aç') + '</a>' : '') + '</small></div></div></div>' +
      '<div class="mz-sekmeler">' + sekmeler.map(function(x){ return '<button type="button" data-s="' + x[0] + '" class="' + (x[0] === sekme ? 'on' : '') + '">' + x[1] + (x[0] === 'cevrim' && d.cev ? ' · ' + d.cev : '') + '</button>'; }).join('') + '</div><div id="mzGovde"></div>';
    ic.querySelectorAll('[data-s]').forEach(function(b){ b.onclick = function(){ sekme = b.getAttribute('data-s'); ciz(true); }; });
    var onS = ic.querySelector('.mz-sekmeler .on'); if (onS) { ortala(onS); }
    var g = ic.querySelector('#mzGovde');
    ({ genel: genelCiz, surum: surumCiz, cevrim: cevrimCiz, oyuncu: oyuncuCiz, etkinlik: etkinlikCiz, skor: skorCiz, bildirim: bildirimCiz, hata: hataCiz, ozel: ozelCiz, yonetim: yonetimCiz })[sekme](g, a);
  }
  // Genel: bakım (anında / zamanlı), kullanıma kapalı, duyuru bandı, tam ekran duyuru
  function genelCiz(g, a){
    if (a.tur === 'veri') { g.innerHTML = '<div class="mz-kutu"><p style="margin:0 0 .7rem;font-size:.8rem">' + es(a.ad) + ' bu panelin kendi bölümünden yönetilir (bakım, duyuru, kullanıcılar ve diğer bütün ayarlar).</p><button class="mz-btn" id="mzBolum">' + es(a.ad) + ' bölümünü aç</button></div>'; g.querySelector('#mzBolum').onclick = function(){ veriAc(a); }; return; }
    var ay = V.ayar[a.k] || {}, te = ay.tamEkran || {};
    var anah = function(id, on){ return '<label class="mz-anah"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + '><span></span></label>'; };
    var dt = function(ms){ if (!ms) return ''; var d = new Date(ms - new Date().getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
    g.innerHTML =
      (a.tur === 'ozel' ? '<div class="mz-kutu" style="font-size:.76rem;color:var(--mu)">Kişisel birikim verileri bu panelde hiç görünmez; buradan yalnızca uygulamanın genel durumu yönetilir.</div>' : '') +
      '<div class="mz-kutu"><div class="mz-sat"><div><b>Bakım modu</b><small>Uygulama açılınca "Bakımdayız" ekranı çıkar, kullanılamaz.</small></div>' + anah('mzBakim', ay.bakim) + '</div>' +
        '<textarea id="mzBakimMesaj" maxlength="300" placeholder="Bakım mesajı (isteğe bağlı)">' + es(ay.bakimMesaj) + '</textarea>' +
        '<div class="mz-iki"><div><label>Zamanlı başlangıç</label><input type="datetime-local" id="mzBakimBas" value="' + dt(ay.bakimBas) + '"></div><div><label>Bitiş</label><input type="datetime-local" id="mzBakimBit" value="' + dt(ay.bakimBit) + '"></div></div></div>' +
      '<div class="mz-kutu"><div class="mz-sat"><div><b>Kullanıma kapalı</b><small>Uygulamayı geçici olarak kapatır.</small></div>' + anah('mzKapali', ay.kapali) + '</div>' +
        '<textarea id="mzKapaliMesaj" maxlength="300" placeholder="Kapalı mesajı (isteğe bağlı)">' + es(ay.kapaliMesaj) + '</textarea></div>' +
      '<div class="mz-kutu"><div class="mz-sat"><div><b>Duyuru bandı</b><small>Uygulamanın üstünde kısa bir mesaj; kullanıcı kapatabilir.</small></div>' + anah('mzBant', ay.duyuruAcik) + '</div>' +
        '<textarea id="mzBantMetin" maxlength="200" placeholder="Duyuru metni">' + es(ay.duyuru) + '</textarea></div>' +
      '<div class="mz-kutu"><div class="mz-sat"><div><b>Tam ekran duyuru</b><small>Girişten sonra herkese bir kez gösterilir (değiştirince yeniden gösterilir).</small></div>' + anah('mzTam', te.acik) + '</div>' +
        '<input type="text" id="mzTamBaslik" maxlength="80" placeholder="Başlık" value="' + es(te.baslik) + '"><textarea id="mzTamMetin" maxlength="600" placeholder="Metin">' + es(te.metin) + '</textarea>' +
        '<input type="url" id="mzTamGorsel" maxlength="500" placeholder="Görsel bağlantısı (isteğe bağlı, https://…)" value="' + es(te.gorsel) + '"><input type="text" id="mzTamDugme" maxlength="30" placeholder="Düğme yazısı (boşsa: Tamam)" value="' + es(te.dugme) + '"></div>' +
      '<button class="mz-btn" id="mzKaydet">Kaydet</button>' +
      '<p style="text-align:center;font-size:.66rem;color:var(--mu);margin:.6rem 0 0">' + (TEST ? 'Test paneli: yalnızca uygulamanın test sürümünü etkiler.' : 'Kaydedince uygulamada hemen görünür.') + '</p>';
    g.querySelector('#mzKaydet').onclick = function(){
      var v = function(id){ return (g.querySelector('#' + id).value || '').trim(); }, c = function(id){ return g.querySelector('#' + id).checked; };
      var zam = function(id){ var x = v(id); return x ? new Date(x).getTime() : null; };
      var bas = zam('mzBakimBas'), bit = zam('mzBakimBit');
      if (bas && bit && bit <= bas) return bildir('Bakım bitişi başlangıçtan sonra olmalı');
      if (c('mzBant') && !v('mzBantMetin')) return bildir('Duyuru metnini yaz');
      if (c('mzTam') && !v('mzTamBaslik') && !v('mzTamMetin')) return bildir('Tam ekran duyuruya başlık ya da metin yaz');
      if (v('mzTamGorsel') && !/^https:\/\//i.test(v('mzTamGorsel'))) return bildir('Görsel bağlantısı https:// ile başlamalı');
      var tam = { acik: c('mzTam'), baslik: v('mzTamBaslik'), metin: v('mzTamMetin'), gorsel: v('mzTamGorsel'), dugme: v('mzTamDugme') };
      var eski = V.ayar[a.k] && V.ayar[a.k].tamEkran, ayni = eski && eski.baslik === tam.baslik && eski.metin === tam.metin && eski.gorsel === tam.gorsel;
      tam.id = ayni && eski.id ? eski.id : 'd' + Date.now().toString(36);
      var kayit = { bakim: c('mzBakim'), bakimMesaj: v('mzBakimMesaj'), kapali: c('mzKapali'), kapaliMesaj: v('mzKapaliMesaj'), duyuruAcik: c('mzBant'), duyuru: v('mzBantMetin'), tamEkran: tam, t: Date.now() };
      if (bas) kayit.bakimBas = bas; if (bit) kayit.bakimBit = bit;
      R(ON + 'uygulamaAyar/' + a.k).set(kayit).then(function(){ bildir(a.ad + ' ayarları kaydedildi'); }, function(e){ bildir('Kaydedilemedi: ' + ((e && (e.code || e.message)) || e)); });
    };
  }
  // Sürümler: Uygulama Merkezi yönetimindeki sayfası (aynı oturum) - Dene / Güncelle / geçmiş / test erişimi orada
  function surumCiz(g, a){
    var s = V.surum[a.k], d = durumOf(a);
    var ozet = '<div class="mz-kutu"><div class="mz-bilgi"><span>Yayındaki sürüm</span><b>' + es(s && s.version || '—') + '</b><span>Yayına alınma</span><b>' + (s && s.apkMs ? tarih(s.apkMs) : '—') + '</b>' +
      '<span>GitHub</span><b>' + (d.bekleyen ? '<span style="color:var(--mz-sari)">Yeni sürüm bekliyor</span>' : 'Güncel') + '</b></div>' +
      (V.sahip ? '' : '<small style="color:var(--mz-sari)">Bu hesap Uygulama Merkezi\'nin sahibi değil; sürüm işlemleri için mağaza sahibi hesabıyla gir.</small>') + '</div>';
    if (!s || !s.umId) { g.innerHTML = ozet + '<div class="mz-kutu" style="font-size:.8rem">Bu uygulama Uygulama Merkezi\'nde yok.<button class="mz-btn ikinci" style="margin-top:.7rem" id="mzUmYeni">Mağaza yönetimini aç</button></div>'; g.querySelector('#mzUmYeni').onclick = function(){ window.open(UM_SITE + 'admin.html#/yeni', '_blank'); }; return; }
    g.innerHTML = ozet + '<iframe class="mz-cerceve" src="' + es(UM_SITE + 'admin.html#/duzenle/' + encodeURIComponent(s.umId)) + '" title="Uygulama Merkezi yönetimi"></iframe>';
  }
  // Çevrim içi: canlı liste (oyunlar ortak/baglanti.js ile bildirir)
  function cevrimCiz(g, a){
    var l = Object.entries(V.cevrimici[a.k] || {}).map(function(e){ return Object.assign({ uid: e[0] }, e[1]); }).sort(function(x, y){ return (y.t || 0) - (x.t || 0); });
    g.innerHTML = l.length ? '<div class="mz-kutu" style="padding:.3rem .8rem">' + l.map(function(o){
      return '<div class="mz-satir" data-uid="' + es(o.uid) + '"><div class="av' + (o.misafir ? ' misafir' : '') + '">' + es((o.ad || '?').charAt(0).toUpperCase()) + '</div><div class="ic"><b><span class="mz-nokta"></span>' + es(o.ad || 'Oyuncu') + (o.misafir ? ' <span class="mz-rozet gri" style="margin:0">misafir</span>' : '') + '</b>' +
        '<small>' + es(o.ekran || '') + ' · ' + es(o.cihaz || '') + ' · sürüm ' + es(o.surum || '—') + ' · ' + once2(o.t || Date.now()) + '</small></div></div>';
    }).join('') + '</div>' : '<div class="mz-bos">Şu an kimse çevrim içi değil.</div>';
    g.querySelectorAll('[data-uid]').forEach(function(r){ r.onclick = function(){ oyuncuSayfasi(a, r.getAttribute('data-uid')); }; });
  }
  // Oyuncular: oyunKayit listesi, arama, ayrıntı
  var oyuncuOnb = {};
  function oyuncuCiz(g, a){
    g.innerHTML = '<input class="mz-ara" id="mzAra" placeholder="Oyuncu ara…"><div id="mzListe"><div class="mz-bos">Yükleniyor…</div></div>';
    var cizListe = function(){
      var q = (g.querySelector('#mzAra').value || '').toLocaleLowerCase('tr'), kay = oyuncuOnb[a.k] || {}, eng = oyuncuOnb[a.k + ':engel'] || {};
      var l = Object.entries(kay).map(function(e){ return Object.assign({ uid: e[0] }, e[1]); }).filter(function(o){ return !q || String(o.ad || '').toLocaleLowerCase('tr').indexOf(q) !== -1; }).sort(function(x, y){ return (y.son || 0) - (x.son || 0); });
      var cev = V.cevrimici[a.k] || {};
      g.querySelector('#mzListe').innerHTML = l.length ? '<div class="mz-kutu" style="padding:.3rem .8rem"><div style="font-size:.66rem;color:var(--mu);padding:.4rem 0">' + l.length + ' oyuncu</div>' + l.map(function(o){
        return '<div class="mz-satir" data-uid="' + es(o.uid) + '"><div class="av' + (o.misafir ? ' misafir' : '') + '">' + es((o.ad || '?').charAt(0).toUpperCase()) + '</div><div class="ic"><b>' + (cev[o.uid] ? '<span class="mz-nokta"></span>' : '') + es(o.ad || 'Oyuncu') +
          (o.misafir ? ' <span class="mz-rozet gri" style="margin:0">misafir</span>' : '') + (eng[o.uid] ? ' <span class="mz-rozet kirmizi" style="margin:0">engelli</span>' : '') + '</b>' +
          '<small>Son: ' + (o.son ? once2(o.son) : '—') + ' · ' + (o.oturum || 0) + ' oturum · ' + sureYaz(o.sure) + '</small></div></div>';
      }).join('') + '</div>' : '<div class="mz-bos">' + (q ? 'Bulunamadı.' : 'Henüz oyuncu yok. Oyuncular ilk girişte burada görünür.') + '</div>';
      g.querySelectorAll('[data-uid]').forEach(function(r){ r.onclick = function(){ oyuncuSayfasi(a, r.getAttribute('data-uid')); }; });
    };
    g.querySelector('#mzAra').oninput = cizListe;
    Promise.all([once(ON + 'oyunKayit/' + a.k), once(ON + 'oyunEngel/' + a.k)]).then(function(r){ oyuncuOnb[a.k] = r[0] || {}; oyuncuOnb[a.k + ':engel'] = r[1] || {}; if (sekme === 'oyuncu' && secili === a.k) cizListe(); });
  }
  // Oyuncu ayrıntısı: bilgiler + mesaj / uyarı / engelle / engeli kaldır
  function oyuncuSayfasi(a, uid){
    var v = document.getElementById('mzSayfa'); if (v) v.remove();
    v = document.createElement('div'); v.id = 'mzSayfa'; document.body.appendChild(v);
    v.onclick = function(e){ if (e.target === v) v.remove(); };
    Promise.all([once(ON + 'oyunKayit/' + a.k + '/' + uid), once(ON + 'oyunEngel/' + a.k + '/' + uid), once(ON + 'oyuncuMesaj/' + a.k + '/' + uid)]).then(function(r){
      var o = r[0] || (V.cevrimici[a.k] || {})[uid] || {}, eng = r[1], msj = Object.values(r[2] || {}).sort(function(x, y){ return y.t - x.t; });
      var cev = (V.cevrimici[a.k] || {})[uid];
      v.innerHTML = '<div class="k"><h3>' + es(o.ad || 'Oyuncu') + (o.misafir ? ' <span class="mz-rozet gri">misafir</span>' : '') + (eng ? ' <span class="mz-rozet kirmizi">engelli</span>' : '') + '</h3>' +
        '<div class="mz-bilgi"><span>Durum</span><b>' + (cev ? '<span class="mz-nokta"></span>Çevrim içi · ' + es(cev.ekran || '') : 'Çevrim dışı') + '</b>' +
        '<span>İlk giriş</span><b>' + (o.ilk ? tarih(o.ilk) : '—') + '</b><span>Son giriş</span><b>' + (o.son ? tarih(o.son) + ' (' + once2(o.son) + ')' : '—') + '</b>' +
        '<span>Oturum</span><b>' + (o.oturum || 0) + '</b><span>Toplam süre</span><b>' + sureYaz(o.sure) + '</b><span>Cihaz</span><b>' + es(o.cihaz || '—') + '</b><span>Sürüm</span><b>' + es(o.surum || '—') + '</b>' +
        (o.profil ? '<span>Hesap</span><b>' + es(o.profil) + '</b>' : '') + (eng ? '<span>Engel</span><b>' + es(eng.neden || 'sebep yok') + (eng.bitis ? ' · ' + tarih(eng.bitis) + '\'e kadar' : ' · kalıcı') + '</b>' : '') + '</div>' +
        '<textarea class="mz-ara" id="mzMetin" maxlength="500" placeholder="Mesaj ya da uyarı metni" style="min-height:70px"></textarea>' +
        '<div class="mz-iki"><button class="mz-btn" id="mzMesaj">Mesaj gönder</button><button class="mz-btn ikinci" id="mzUyari">Uyarı gönder</button></div>' +
        (eng ? '<button class="mz-btn ikinci" id="mzEngelKaldir">Engeli kaldır</button>' :
          '<div class="mz-iki" style="margin-top:.4rem"><select class="mz-ara" id="mzSure"><option value="1">1 gün</option><option value="7">7 gün</option><option value="30">30 gün</option><option value="0">Kalıcı</option></select><button class="mz-btn tehlike" id="mzEngelle">Engelle</button></div>') +
        (msj.length ? '<div class="mz-baslik">Gönderilenler</div>' + msj.slice(0, 10).map(function(m){ return '<div style="font-size:.74rem;padding:.35rem 0;border-bottom:1px solid var(--br)"><b>' + (m.tur === 'uyari' ? 'Uyarı' : 'Mesaj') + '</b> · ' + tarih(m.t) + (m.okundu ? ' · okundu' : ' · okunmadı') + '<div style="color:var(--mu)">' + es(m.metin) + '</div></div>'; }).join('') : '') +
        '<button class="mz-btn ikinci" id="mzKapat" style="margin-top:.8rem">Kapat</button></div>';
      var $ = function(id){ return v.querySelector('#' + id); };
      var gonder = function(tur){
        var t = ($('mzMetin').value || '').trim(); if (!t) return bildir('Metni yaz');
        R(ON + 'oyuncuMesaj/' + a.k + '/' + uid).push({ tur: tur, metin: t, t: Date.now() }).then(function(){ bildir(tur === 'uyari' ? 'Uyarı gönderildi' : 'Mesaj gönderildi'); oyuncuSayfasi(a, uid); }, function(e){ bildir('Gönderilemedi: ' + (e && (e.code || e.message))); });
      };
      $('mzMesaj').onclick = function(){ gonder('mesaj'); }; $('mzUyari').onclick = function(){ gonder('uyari'); };
      if ($('mzEngelle')) $('mzEngelle').onclick = function(){
        var gun = +$('mzSure').value, neden = ($('mzMetin').value || '').trim().slice(0, 200);
        if (!confirm((o.ad || 'Bu oyuncu') + ' ' + (gun ? gun + ' gün' : 'kalıcı olarak') + ' engellensin mi?')) return;
        var k = { t: Date.now(), ad: String(o.ad || '').slice(0, 40) }; if (neden) k.neden = neden; if (gun) k.bitis = Date.now() + gun * 864e5;
        R(ON + 'oyunEngel/' + a.k + '/' + uid).set(k).then(function(){ bildir('Engellendi'); oyuncuOnb[a.k + ':engel'] = null; oyuncuSayfasi(a, uid); }, function(e){ bildir('Olmadı: ' + (e && (e.code || e.message))); });
      };
      if ($('mzEngelKaldir')) $('mzEngelKaldir').onclick = function(){ R(ON + 'oyunEngel/' + a.k + '/' + uid).remove().then(function(){ bildir('Engel kaldırıldı'); oyuncuSayfasi(a, uid); }); };
      $('mzKapat').onclick = function(){ v.remove(); if (sekme === 'oyuncu') ciz(true); };
    });
  }

  /* ══ ADIM 3 ══════════════════════════════════════════════════════════════════════════════════════════════════ */
  var iki = function(n){ return (n < 10 ? '0' : '') + n; };
  function haftaNo(d){ var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); var g = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - g); var y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return { y: t.getUTCFullYear(), h: Math.ceil(((t - y0) / 86400000 + 1) / 7) }; }
  function tabloAdlari(a){
    var d = new Date(), w = haftaNo(d), gd = new Date(Date.now() - 7 * 864e5), gw = haftaNo(gd);
    var l = [['tum', 'Tüm zamanlar'], ['h-' + w.y + '-' + iki(w.h), 'Bu hafta'], ['h-' + gw.y + '-' + iki(gw.h), 'Geçen hafta'], ['g-' + d.getFullYear() + iki(d.getMonth() + 1) + iki(d.getDate()), 'Bugün']];
    Object.entries(V.etkinlik[a.k] || {}).sort(function(x, y){ return (y[1].bas || 0) - (x[1].bas || 0); }).forEach(function(e){ l.push(['e-' + e[0], '🎉 ' + (e[1].baslik || e[0])]); });
    return l;
  }
  var dtGir = function(ms){ if (!ms) return ''; var d = new Date(ms - new Date().getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
  var dtOku = function(v){ v = String(v || '').trim(); return v ? new Date(v).getTime() : null; };
  var hata = function(e){ return (e && (e.code || e.message)) || String(e); };
  var kuralYaz = function(k){ k = k || {}; return k.tip === 'carpan' ? k.deger + ' kat puan' : k.tip === 'turnuva' ? 'Turnuva (en çok puan)' : k.tip === 'ozel' ? 'Özel kural' : 'Kural yok'; };

  // ── Etkinlikler: takvim (süren / planlı / biten), kural, ödül, katılan sayısı; ekle / düzenle / sil
  function etkinlikCiz(g, a, duzenId){
    var hepsi = V.etkinlik[a.k] || {}, simdi = Date.now();
    var l = Object.entries(hepsi).map(function(e){ return Object.assign({ id: e[0] }, e[1]); });
    var durumE = function(e){ return e.acik === false ? 'kapalı' : simdi < e.bas ? 'planlı' : simdi > e.bit ? 'bitti' : 'sürüyor'; };
    var sira = { 'sürüyor': 0, 'planlı': 1, 'kapalı': 2, 'bitti': 3 };
    l.sort(function(x, y){ return (sira[durumE(x)] - sira[durumE(y)]) || ((y.bas || 0) - (x.bas || 0)); });
    var e0 = duzenId ? Object.assign({ id: duzenId }, hepsi[duzenId] || {}) : null, k0 = (e0 && e0.kural) || {};
    var form = '<div class="mz-kutu" id="mzEtForm"><div class="mz-sat"><div><b>' + (e0 ? 'Etkinliği düzenle' : 'Yeni etkinlik') + '</b><small>Oyuncular girişte etkinliği görür; çarpanlı etkinlikte kazandıkları puan katlanır.</small></div>' +
      '<label class="mz-anah"><input type="checkbox" id="mzEtAcik"' + (!e0 || e0.acik !== false ? ' checked' : '') + '><span></span></label></div>' +
      '<input type="text" id="mzEtBaslik" maxlength="80" placeholder="Başlık (ör. Hafta sonu 2 kat puan)" value="' + es(e0 && e0.baslik) + '">' +
      '<textarea id="mzEtMetin" maxlength="1000" placeholder="Açıklama (isteğe bağlı)">' + es(e0 && e0.metin) + '</textarea>' +
      '<div class="mz-iki"><div><label>Başlangıç</label><input type="datetime-local" id="mzEtBas" value="' + dtGir(e0 ? e0.bas : simdi) + '"></div><div><label>Bitiş</label><input type="datetime-local" id="mzEtBit" value="' + dtGir(e0 ? e0.bit : simdi + 2 * 864e5) + '"></div></div>' +
      '<div class="mz-iki"><div><label>Kural</label><select class="mz-ara" id="mzEtTip"><option value="carpan"' + (k0.tip === 'carpan' || !k0.tip ? ' selected' : '') + '>Puan çarpanı</option><option value="turnuva"' + (k0.tip === 'turnuva' ? ' selected' : '') + '>Turnuva (ayrı sıralama)</option><option value="ozel"' + (k0.tip === 'ozel' ? ' selected' : '') + '>Özel (yalnızca duyuru)</option></select></div>' +
        '<div><label>Çarpan</label><select class="mz-ara" id="mzEtDeger">' + [1.5, 2, 3, 5].map(function(x){ return '<option value="' + x + '"' + ((k0.deger || 2) === x ? ' selected' : '') + '>' + x + ' kat</option>'; }).join('') + '</select></div></div>' +
      '<input type="text" id="mzEtOdul" maxlength="200" placeholder="Ödül (isteğe bağlı, ör. ilk 3\'e rozet)" value="' + es(e0 && e0.odul) + '">' +
      '<input type="url" id="mzEtGorsel" maxlength="500" placeholder="Görsel bağlantısı (isteğe bağlı, https://…)" value="' + es(e0 && e0.gorsel) + '">' +
      '<div class="mz-iki" style="margin-top:.5rem"><button class="mz-btn" id="mzEtKaydet">' + (e0 ? 'Kaydet' : 'Etkinliği ekle') + '</button>' + (e0 ? '<button class="mz-btn ikinci" id="mzEtVazgec">Vazgeç</button>' : '<span></span>') + '</div></div>';
    var renk = { 'sürüyor': 'yesil', 'planlı': 'gri', 'kapalı': 'turuncu', 'bitti': 'gri' };
    var liste = l.length ? '<div class="mz-baslik">Takvim</div>' + l.map(function(e){
      var dd = durumE(e);
      return '<div class="mz-kutu" data-eid="' + es(e.id) + '"' + (dd === 'bitti' ? ' style="opacity:.7"' : '') + '><div class="mz-sat"><div style="min-width:0"><b>' + es(e.baslik || '(başlıksız)') + '</b> <span class="mz-rozet ' + renk[dd] + '" style="margin:0">' + dd + '</span>' +
        '<small>' + tarih(e.bas) + ' → ' + tarih(e.bit) + ' · ' + kuralYaz(e.kural) + (e.odul ? ' · Ödül: ' + es(e.odul) : '') + ' · <span class="mzKatil">… katılan</span></small></div></div>' +
        '<div class="mz-iki" style="margin-top:.5rem"><button class="mz-btn ikinci" data-ek="tablo">Sıralama</button><button class="mz-btn ikinci" data-ek="duzen">Düzenle</button></div>' +
        '<button class="mz-btn tehlike" data-ek="sil" style="margin-top:.4rem">Sil</button></div>';
    }).join('') : '<div class="mz-bos">Henüz etkinlik yok.</div>';
    g.innerHTML = form + liste;
    var $ = function(id){ return g.querySelector('#' + id); };
    var tipGuncel = function(){ $('mzEtDeger').disabled = $('mzEtTip').value !== 'carpan'; }; $('mzEtTip').onchange = tipGuncel; tipGuncel();
    if ($('mzEtVazgec')) $('mzEtVazgec').onclick = function(){ etkinlikCiz(g, a); };
    $('mzEtKaydet').onclick = function(){
      var v = function(id){ return ($(id).value || '').trim(); };
      var bas = dtOku(v('mzEtBas')), bit = dtOku(v('mzEtBit'));
      if (!v('mzEtBaslik')) return bildir('Başlık yaz');
      if (!bas || !bit || bit <= bas) return bildir('Bitiş başlangıçtan sonra olmalı');
      if (v('mzEtGorsel') && !/^https:\/\//i.test(v('mzEtGorsel'))) return bildir('Görsel bağlantısı https:// ile başlamalı');
      var tip = $('mzEtTip').value, k = { baslik: v('mzEtBaslik'), bas: bas, bit: bit, acik: $('mzEtAcik').checked, kural: { tip: tip, alan: 'puan' }, t: Date.now() };
      if (tip === 'carpan') k.kural.deger = Number($('mzEtDeger').value);
      if (v('mzEtMetin')) k.metin = v('mzEtMetin'); if (v('mzEtOdul')) k.odul = v('mzEtOdul'); if (v('mzEtGorsel')) k.gorsel = v('mzEtGorsel');
      var id = e0 ? e0.id : 'e' + Date.now().toString(36);
      R(ON + 'etkinlik/' + a.k + '/' + id).set(k).then(function(){ bildir(e0 ? 'Etkinlik kaydedildi' : 'Etkinlik eklendi'); (V.etkinlik[a.k] = V.etkinlik[a.k] || {})[id] = k; etkinlikCiz(g, a); }, function(e){ bildir('Kaydedilemedi: ' + hata(e)); });
    };
    g.querySelectorAll('[data-eid]').forEach(function(kt){
      var id = kt.getAttribute('data-eid');
      R(ON + 'skor/' + a.k + '/e-' + id).once('value').then(function(s){ var x = kt.querySelector('.mzKatil'); if (x) x.textContent = s.numChildren() + ' katılan'; }, function(){});
      kt.querySelector('[data-ek=duzen]').onclick = function(){ etkinlikCiz(g, a, id); g.scrollIntoView && ekran.scrollTo({ top: 0, behavior: 'smooth' }); };
      kt.querySelector('[data-ek=tablo]').onclick = function(){ skorTablo = 'e-' + id; sekme = 'skor'; ciz({ zorla: 1 }); };
      kt.querySelector('[data-ek=sil]').onclick = function(){
        if (!confirm('"' + ((hepsi[id] || {}).baslik || id) + '" etkinliği silinsin mi? Sıralaması da silinir.')) return;
        Promise.all([R(ON + 'etkinlik/' + a.k + '/' + id).remove(), R(ON + 'skor/' + a.k + '/e-' + id).remove()]).then(function(){ bildir('Etkinlik silindi'); if (V.etkinlik[a.k]) delete V.etkinlik[a.k][id]; etkinlikCiz(g, a); }, function(e){ bildir('Silinemedi: ' + hata(e)); });
      };
    });
  }

  // ── Skorlar: tablo seçimi, ilk 100, hileli skoru silme, sezonu bitir (arşivle + sıfırla), kazananları duyur, arşiv
  var skorTablo = 'tum';
  function skorCiz(g, a){
    var adlar = tabloAdlari(a); if (!adlar.some(function(x){ return x[0] === skorTablo; })) skorTablo = 'tum';
    var adOf = function(t){ var x = adlar.filter(function(y){ return y[0] === t; })[0]; return x ? x[1].replace(/^🎉 /, '') : t; };
    g.innerHTML = '<div class="mz-sekmeler" id="mzTb">' + adlar.map(function(x){ return '<button type="button" data-t="' + es(x[0]) + '" class="' + (x[0] === skorTablo ? 'on' : '') + '">' + es(x[1]) + '</button>'; }).join('') + '</div>' +
      '<div id="mzSkL"><div class="mz-bos">Yükleniyor…</div></div>' +
      '<div class="mz-iki" style="margin-top:.4rem"><button class="mz-btn ikinci" id="mzDuyur">Kazananları duyur</button><button class="mz-btn tehlike" id="mzSezon">Sezonu bitir</button></div>' +
      '<div class="mz-baslik">Arşiv</div><div id="mzArsiv"><div class="mz-bos">Yükleniyor…</div></div>';
    var onT = g.querySelector('#mzTb .on'); if (onT) { ortala(onT); }
    g.querySelectorAll('#mzTb [data-t]').forEach(function(b){ b.onclick = function(){ skorTablo = b.getAttribute('data-t'); skorCiz(g, a); }; });
    var liste = [];
    var yol = ON + 'skor/' + a.k + '/' + skorTablo;
    R(yol).orderByChild('puan').limitToLast(100).once('value').then(function(s){
      liste = []; s.forEach(function(c){ liste.push(Object.assign({ uid: c.key }, c.val())); }); liste.sort(function(x, y){ return (y.puan || 0) - (x.puan || 0); });
      var kt = g.querySelector('#mzSkL'); if (!kt) return;
      kt.innerHTML = liste.length ? '<div class="mz-kutu" style="padding:.3rem .8rem"><div style="font-size:.66rem;color:var(--mu);padding:.4rem 0">' + es(adOf(skorTablo)) + ' · ' + liste.length + ' oyuncu' + (liste.length === 100 ? ' (ilk 100)' : '') + '</div>' + liste.map(function(o, i){
        return '<div class="mz-satir" style="cursor:default"><div class="av" style="font-size:.8rem">' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</div><div class="ic"><b>' + es(o.ad || 'Oyuncu') + '</b><small>' + Number(o.puan || 0).toLocaleString('tr-TR') + ' puan' + (o.seviye != null ? ' · seviye ' + es(o.seviye) : '') + ' · ' + (o.t ? once2(o.t) : '') + '</small></div>' +
          '<button class="mz-ac-btn" data-sil="' + es(o.uid) + '" style="color:var(--mz-kirmizi)">Sil</button></div>';
      }).join('') + '</div>' : '<div class="mz-bos">Bu tabloda henüz skor yok.</div>';
      kt.querySelectorAll('[data-sil]').forEach(function(b){ b.onclick = function(){
        var uid = b.getAttribute('data-sil'), o = liste.filter(function(x){ return x.uid === uid; })[0] || {};
        if (!confirm((o.ad || 'Bu oyuncu') + ' adlı oyuncunun ' + (o.puan || 0) + ' puanlık skoru silinsin mi? (ör. hileli skor)')) return;
        R(yol + '/' + uid).remove().then(function(){ bildir('Skor silindi'); skorCiz(g, a); }, function(e){ bildir('Silinemedi: ' + hata(e)); });
      }; });
    }, function(e){ var kt = g.querySelector('#mzSkL'); if (kt) kt.innerHTML = '<div class="mz-bos">Okunamadı: ' + es(hata(e)) + '</div>'; });
    g.querySelector('#mzDuyur').onclick = function(){
      if (!liste.length) return bildir('Duyurulacak skor yok');
      var ilk = liste.slice(0, 3).map(function(o, i){ return ['🥇', '🥈', '🥉'][i] + ' ' + (o.ad || 'Oyuncu') + ' · ' + Number(o.puan || 0).toLocaleString('tr-TR') + ' puan'; }).join('\n');
      var baslik = 'Kazananlar · ' + adOf(skorTablo);
      if (!confirm(baslik + '\n\n' + ilk + '\n\nBu liste oyunda herkese gösterilsin mi?')) return;
      R(ON + 'uygulamaBildirim/' + a.k).push({ baslik: baslik.slice(0, 80), metin: ('Tebrikler!\n\n' + ilk).slice(0, 500), zaman: Date.now(), t: Date.now() }).then(function(){ bildir('Kazananlar duyuruldu'); }, function(e){ bildir('Olmadı: ' + hata(e)); });
    };
    g.querySelector('#mzSezon').onclick = function(){
      if (!liste.length) return bildir('Tablo zaten boş');
      if (!confirm('"' + adOf(skorTablo) + '" tablosu arşivlenip sıfırlansın mı? Arşivde ilk 100 kalır.')) return;
      var sid = 's' + Date.now().toString(36), kayit = { tablo: skorTablo, baslik: adOf(skorTablo), t: Date.now(), sayi: liste.length, liste: {} };
      liste.forEach(function(o, i){ kayit.liste[o.uid] = { ad: String(o.ad || '').slice(0, 40), puan: Number(o.puan) || 0, sira: i + 1 }; });
      R(ON + 'skorArsiv/' + a.k + '/' + sid).set(kayit).then(function(){ return R(yol).remove(); }).then(function(){ bildir('Sezon bitti, tablo arşivlendi'); skorCiz(g, a); }, function(e){ bildir('Olmadı: ' + hata(e)); });
    };
    R(ON + 'skorArsiv/' + a.k).once('value').then(function(s){
      var ar = []; s.forEach(function(c){ ar.push(Object.assign({ id: c.key }, c.val())); }); ar.sort(function(x, y){ return (y.t || 0) - (x.t || 0); });
      var kt = g.querySelector('#mzArsiv'); if (!kt) return;
      kt.innerHTML = ar.length ? ar.map(function(x){
        var ilk = Object.values(x.liste || {}).sort(function(p, q){ return (p.sira || 99) - (q.sira || 99); }).slice(0, 3);
        return '<div class="mz-kutu"><b style="font-size:.84rem">' + es(x.baslik || x.tablo) + '</b><small style="display:block;font-size:.66rem;color:var(--mu)">' + tarih(x.t) + ' · ' + (x.sayi || 0) + ' oyuncu</small>' +
          '<div style="font-size:.76rem;margin-top:.4rem">' + ilk.map(function(o, i){ return ['🥇', '🥈', '🥉'][i] + ' ' + es(o.ad) + ' · ' + Number(o.puan || 0).toLocaleString('tr-TR'); }).join('<br>') + '</div></div>';
      }).join('') : '<div class="mz-bos">Arşiv boş. Sezonu bitirince burada saklanır.</div>';
    }, function(){});
  }

  // ── Bildirim: uygulama içinde (oyunlar) ve telefona (Uygulama Merkezi), hemen ya da zamanlı
  // Kendi telefon bildirim sistemi (Firebase Cloud Messaging + aktarıcı) olan oyunlar: Uygulama Merkezi gerekmez
  var YEREL_PUSH = { 'saha-futbol': true };
  function bildirimCiz(g, a){
    var s = V.surum[a.k], umId = s && s.umId, oyun = a.tur === 'oyun', yerel = YEREL_PUSH[a.k] === true, tel = yerel || !!(umId && V.umSahip);
    g.innerHTML = '<div class="mz-kutu"><b>Yeni bildirim</b>' +
      '<input type="text" id="mzBlBaslik" maxlength="80" placeholder="Başlık"><textarea id="mzBlMetin" maxlength="500" placeholder="Metin"></textarea>' +
      (oyun ? '<div class="mz-sat" style="margin-top:.6rem"><div><b style="font-size:.8rem">Uygulama içinde</b><small>Oyuncu uygulamayı açınca bir kez görür (7 gün boyunca).</small></div><label class="mz-anah"><input type="checkbox" id="mzBlIc" checked><span></span></label></div>' : '') +
      '<div class="mz-sat" style="margin-top:.6rem"><div><b style="font-size:.8rem">Telefona bildirim</b><small>' + (yerel ? 'Oyunun kendi bildirim sistemiyle, oyunu kurmuş herkesin telefonuna gider' + (TEST ? ' (test panelinde test sürümüne)' : '') + '. Şu an gecikebilir: gönderici saatte bir ile birkaç saatte bir çalışıyor.' : !umId ? 'Uygulama, Uygulama Merkezi\'nde olmadığı için kullanılamaz.' : !V.umSahip ? 'Uygulama Merkezi sahibi hesabıyla girilmeli.' :
        'Uygulama Merkezi üzerinden, bu uygulamayı indirmiş kişilere gider' + (TEST ? ' (test panelinde yalnızca test kullanıcılarına)' : '') + '.') + '</small></div><label class="mz-anah"><input type="checkbox" id="mzBlTel"' + (tel ? (oyun ? '' : ' checked') : ' disabled') + '><span></span></label></div>' +
      '<div class="mz-iki"><div><label>Gönderim zamanı (boşsa hemen)</label><input type="datetime-local" id="mzBlZaman"></div><div></div></div>' +
      '<button class="mz-btn" id="mzBlGonder" style="margin-top:.6rem">Gönder</button></div>' +
      '<div class="mz-baslik">Gönderilenler</div><div id="mzBlListe"><div class="mz-bos">Yükleniyor…</div></div>';
    var $ = function(id){ return g.querySelector('#' + id); };
    $('mzBlGonder').onclick = function(){
      var b = ($('mzBlBaslik').value || '').trim(), m = ($('mzBlMetin').value || '').trim(), z = dtOku($('mzBlZaman').value) || Date.now();
      var ic = $('mzBlIc') && $('mzBlIc').checked, tl = $('mzBlTel').checked && tel;
      if (!b) return bildir('Başlık yaz'); if (!ic && !tl) return bildir('En az bir yol seç');
      if (z < Date.now() - 60000) return bildir('Zaman geçmişte olamaz');
      var isler = [], t = Date.now();
      // yerel bildirimli oyunlarda telefona giden bildirim de bu kayıttan gönderilir (oyunun aktarıcısı okur); yalnız telefona ise uygulama içinde gösterilmez
      if (ic || (tl && yerel)) isler.push(R(ON + 'uygulamaBildirim/' + a.k).push(Object.assign({ baslik: b, metin: m, zaman: z, telefon: !!tl, t: t }, ic ? {} : { icte: false })));
      if (tl && umId && !yerel) isler.push(R('um/pushQueue').push({ title: b, body: m, link: GH + 'uygulama-merkezi/#/app/' + encodeURIComponent(umId), hedef: TEST ? 'test' : 'hepsi', uygulama: umId, zaman: z, kaynak: 'merkez', durum: 'bekliyor', t: t }));
      $('mzBlGonder').disabled = true;
      Promise.all(isler).then(function(){ bildir(z > Date.now() + 60000 ? 'Bildirim ' + tarih(z) + ' için planlandı' : 'Bildirim gönderildi'); bildirimCiz(g, a); }, function(e){ $('mzBlGonder').disabled = false; bildir('Gönderilemedi: ' + hata(e)); });
    };
    Promise.all([oyun ? once(ON + 'uygulamaBildirim/' + a.k) : Promise.resolve(null), tel ? once('um/pushQueue') : Promise.resolve(null)]).then(function(r){
      var l = [];
      Object.entries(r[0] || {}).forEach(function(e){ l.push({ yol: ON + 'uygulamaBildirim/' + a.k + '/' + e[0], tur: e[1].icte === false ? 'Telefon' : e[1].telefon && yerel ? 'Uygulama içi + telefon' : 'Uygulama içi', baslik: e[1].baslik, metin: e[1].metin, zaman: e[1].zaman, durum: e[1].zaman > Date.now() ? 'planlı' : 'yayında' }); });
      Object.entries(r[1] || {}).forEach(function(e){ var x = e[1]; if (!x || x.uygulama !== umId) return;
        l.push({ yol: x.durum === 'bekliyor' ? 'um/pushQueue/' + e[0] : null, tur: 'Telefon', baslik: x.title, metin: x.body, zaman: x.zaman || x.t,
          durum: x.durum === 'gonderildi' ? (x.gonderilen || 0) + '/' + (x.hedef_sayisi || 0) + ' gönderildi' : x.durum === 'hata' ? 'hata' : x.durum === 'isleniyor' ? 'gönderiliyor' : (x.zaman > Date.now() ? 'planlı' : 'sırada') }); });
      l.sort(function(x, y){ return (y.zaman || 0) - (x.zaman || 0); });
      var kt = $('mzBlListe'); if (!kt) return;
      kt.innerHTML = l.length ? '<div class="mz-kutu" style="padding:.3rem .8rem">' + l.slice(0, 30).map(function(x, i){
        return '<div class="mz-satir" style="cursor:default"><div class="ic"><b>' + es(x.baslik || '') + '</b> <span class="mz-rozet ' + (x.durum === 'hata' ? 'kirmizi' : x.durum === 'planlı' ? 'gri' : 'yesil') + '" style="margin:0">' + es(x.tur + ' · ' + x.durum) + '</span><small>' + tarih(x.zaman) + (x.metin ? ' · ' + es(x.metin) : '') + '</small></div>' +
          (x.yol ? '<button class="mz-ac-btn" data-i="' + i + '" style="color:var(--mz-kirmizi)">' + (x.durum === 'planlı' || x.durum === 'sırada' ? 'İptal' : 'Kaldır') + '</button>' : '') + '</div>';
      }).join('') + '</div>' : '<div class="mz-bos">Henüz bildirim gönderilmedi.</div>';
      kt.querySelectorAll('[data-i]').forEach(function(b){ b.onclick = function(){ var x = l[+b.getAttribute('data-i')]; if (!confirm('"' + x.baslik + '" kaldırılsın mı?')) return; R(x.yol).remove().then(function(){ bildir('Kaldırıldı'); bildirimCiz(g, a); }, function(e){ bildir('Olmadı: ' + hata(e)); }); }; });
    });
  }

  // ── Hatalar: otomatik hata kaydı (gruplu), geri bildirim (yanıt), Uygulama Merkezi hata bildirimleri ve yorumları
  var hataTumu = false;
  function hataCiz(g, a){
    var s = V.surum[a.k], umId = s && s.umId, oyun = a.tur === 'oyun';
    g.innerHTML = '<div class="mz-sat" style="margin-bottom:.4rem"><small style="font-size:.7rem;color:var(--mu)">Çözülenleri de göster</small><label class="mz-anah"><input type="checkbox" id="mzHtTum"' + (hataTumu ? ' checked' : '') + '><span></span></label></div>' +
      (oyun ? '<div class="mz-baslik">Uygulama hataları (otomatik)</div><div id="mzHt"><div class="mz-bos">Yükleniyor…</div></div><div class="mz-baslik">Geri bildirimler</div><div id="mzGb"><div class="mz-bos">Yükleniyor…</div></div>' : '') +
      (umId ? '<div class="mz-baslik">Uygulama Merkezi · hata bildirimleri</div><div id="mzUmR"><div class="mz-bos">' + (V.sahip ? 'Yükleniyor…' : 'Mağaza sahibi hesabıyla girilmeli.') + '</div></div><div class="mz-baslik">Uygulama Merkezi · yorumlar</div><div id="mzUmY"><div class="mz-bos">' + (V.sahip ? 'Yükleniyor…' : '—') + '</div></div>' : '');
    g.querySelector('#mzHtTum').onchange = function(){ hataTumu = this.checked; hataCiz(g, a); };
    var yaz = function(id, h){ var kt = g.querySelector('#' + id); if (kt) kt.innerHTML = h; return kt; };
    if (oyun) {
      R(ON + 'hatalar/' + a.k).orderByChild('t').limitToLast(300).once('value').then(function(sn){
        var grup = {};
        sn.forEach(function(c){ var h = c.val() || {}; var k = h.imza || h.mesaj; var gr = grup[k] = grup[k] || { k: k, mesaj: h.mesaj, yer: h.yer, yigin: h.yigin, sayi: 0, son: 0, surum: {}, cihaz: {}, kisi: {}, idler: [], acik: 0 };
          gr.sayi++; gr.son = Math.max(gr.son, h.t || 0); if (h.surum) gr.surum[h.surum] = 1; if (h.cihaz) gr.cihaz[h.cihaz] = 1; gr.kisi[h.uid] = 1; gr.idler.push(c.key); if (!h.cozuldu) gr.acik++; if (h.yigin) gr.yigin = h.yigin; });
        var l = Object.values(grup).filter(function(x){ return hataTumu || x.acik; }).sort(function(x, y){ return (y.acik ? 1 : 0) - (x.acik ? 1 : 0) || y.son - x.son; });
        var kt = yaz('mzHt', l.length ? l.map(function(x, i){
          return '<div class="mz-kutu"' + (x.acik ? '' : ' style="opacity:.6"') + '><div style="font-size:.8rem;font-weight:800;word-break:break-word">' + es(x.mesaj) + '</div>' +
            '<small style="display:block;font-size:.66rem;color:var(--mu);margin-top:.2rem">' + x.sayi + ' kez · ' + Object.keys(x.kisi).length + ' kişi · son ' + once2(x.son) + ' · sürüm ' + es(Object.keys(x.surum).join(', ') || '—') + (x.yer ? ' · ' + es(x.yer) : '') + '</small>' +
            '<small style="display:block;font-size:.64rem;color:var(--mu)">' + es(Object.keys(x.cihaz).slice(0, 4).join(' · ')) + '</small>' +
            (x.yigin ? '<details style="margin-top:.35rem"><summary style="font-size:.68rem;cursor:pointer;color:var(--mz-mor)">Ayrıntı</summary><pre style="white-space:pre-wrap;font-size:.62rem;color:var(--mu);margin:.3rem 0 0">' + es(x.yigin) + '</pre></details>' : '') +
            (x.acik ? '<button class="mz-btn ikinci" data-c="' + i + '" style="margin-top:.5rem">Çözüldü</button>' : '<span class="mz-rozet yesil">çözüldü</span>') + '</div>';
        }).join('') : '<div class="mz-bos">Açık hata yok. 👍</div>');
        kt && kt.querySelectorAll('[data-c]').forEach(function(b){ b.onclick = function(){
          var x = l[+b.getAttribute('data-c')], up = {}; x.idler.forEach(function(id){ up[id + '/cozuldu'] = Date.now(); });
          R(ON + 'hatalar/' + a.k).update(up).then(function(){ bildir('Çözüldü olarak işaretlendi'); V.hata2[a.k] = Math.max(0, (V.hata2[a.k] || 0) - x.acik); hataCiz(g, a); }, function(e){ bildir('Olmadı: ' + hata(e)); });
        }; });
      }, function(e){ yaz('mzHt', '<div class="mz-bos">Okunamadı: ' + es(hata(e)) + '</div>'); });
      R(ON + 'geriBildirim/' + a.k).orderByChild('t').limitToLast(100).once('value').then(function(sn){
        var l = []; sn.forEach(function(c){ l.push(Object.assign({ id: c.key }, c.val())); });
        l = l.filter(function(x){ return hataTumu || !x.cozuldu; }).sort(function(x, y){ return (y.t || 0) - (x.t || 0); });
        var tur = { oneri: 'Öneri', hata: 'Hata', diger: 'Diğer' };
        var kt = yaz('mzGb', l.length ? l.map(function(x, i){
          return '<div class="mz-kutu"' + (x.cozuldu ? ' style="opacity:.6"' : '') + '><div class="mz-sat"><div style="min-width:0"><b>' + es(x.ad || 'Oyuncu') + '</b> <span class="mz-rozet gri" style="margin:0">' + es(tur[x.tur] || 'Diğer') + '</span><small>' + tarih(x.t) + ' · sürüm ' + es(x.surum || '—') + ' · ' + es(x.cihaz || '') + '</small></div></div>' +
            '<div style="font-size:.8rem;margin:.4rem 0;white-space:pre-wrap;word-break:break-word">' + es(x.metin) + '</div>' +
            (x.yanit ? '<div style="font-size:.74rem;color:var(--mz-mor)">Yanıtınız: ' + es(x.yanit) + '</div>' : '<textarea data-y="' + i + '" maxlength="500" placeholder="Yanıt (oyuncuya mesaj olarak gider, isteğe bağlı)"></textarea>') +
            (x.cozuldu ? '' : '<button class="mz-btn ikinci" data-g="' + i + '" style="margin-top:.4rem">' + (x.yanit ? 'Çözüldü' : 'Yanıtla / çözüldü') + '</button>') + '</div>';
        }).join('') : '<div class="mz-bos">Yeni geri bildirim yok.</div>');
        kt && kt.querySelectorAll('[data-g]').forEach(function(b){ b.onclick = function(){
          var i = +b.getAttribute('data-g'), x = l[i], ta = kt.querySelector('[data-y="' + i + '"]'), y = ta ? (ta.value || '').trim() : '';
          var up = { cozuldu: Date.now() }; if (y) up.yanit = y.slice(0, 500);
          var isler = [R(ON + 'geriBildirim/' + a.k + '/' + x.id).update(up)];
          if (y && x.uid) isler.push(R(ON + 'oyuncuMesaj/' + a.k + '/' + x.uid).push({ tur: 'mesaj', metin: ('Geri bildiriminize yanıt: ' + y).slice(0, 500), t: Date.now() }));
          Promise.all(isler).then(function(){ bildir(y ? 'Yanıt gönderildi' : 'Çözüldü'); hataCiz(g, a); }, function(e){ bildir('Olmadı: ' + hata(e)); });
        }; });
      }, function(e){ yaz('mzGb', '<div class="mz-bos">Okunamadı: ' + es(hata(e)) + '</div>'); });
    }
    if (umId && V.sahip) {
      once(UMK + '/reports').then(function(r){
        var l = Object.entries(r || {}).map(function(e){ return Object.assign({ id: e[0] }, e[1]); }).filter(function(x){ return x.app === umId && (hataTumu || !x.done); }).sort(function(x, y){ return (y.t || 0) - (x.t || 0); });
        var kt = yaz('mzUmR', l.length ? l.map(function(x, i){
          return '<div class="mz-kutu"' + (x.done ? ' style="opacity:.6"' : '') + '><small style="font-size:.66rem;color:var(--mu)">' + tarih(x.t) + ' · v' + es(x.v || '?') + '</small><div style="font-size:.8rem;margin:.3rem 0;white-space:pre-wrap;word-break:break-word">' + es(x.text) + '</div>' +
            (x.shot ? '<img src="' + es(x.shot) + '" alt="" style="max-width:100%;max-height:220px;border-radius:10px;margin:.3rem 0">' : '') +
            '<button class="mz-btn ikinci" data-r="' + i + '">' + (x.done ? 'Tekrar aç' : 'Çözüldü') + '</button></div>';
        }).join('') : '<div class="mz-bos">Açık bildirim yok.</div>');
        kt && kt.querySelectorAll('[data-r]').forEach(function(b){ b.onclick = function(){ var x = l[+b.getAttribute('data-r')]; R(UMK + '/reports/' + x.id + '/done').set(!x.done).then(function(){ bildir(x.done ? 'Tekrar açıldı' : 'Çözüldü'); if (!x.done) V.hata[a.k] = Math.max(0, (V.hata[a.k] || 0) - 1); hataCiz(g, a); }, function(e){ bildir('Olmadı: ' + hata(e)); }); }; });
      });
      once(UMK + '/reviews/' + umId).then(function(r){
        var l = Object.entries(r || {}).map(function(e){ return Object.assign({ uid: e[0] }, e[1]); }).sort(function(x, y){ return (y.t || 0) - (x.t || 0); }).slice(0, 30);
        yaz('mzUmY', l.length ? '<div class="mz-kutu" style="padding:.3rem .8rem">' + l.map(function(x){ return '<div class="mz-satir" style="cursor:default"><div class="ic"><b>' + '★★★★★'.slice(0, x.stars || 0) + '<span style="opacity:.3">' + '★★★★★'.slice(0, 5 - (x.stars || 0)) + '</span> ' + es(x.name || '') + '</b><small style="white-space:normal">' + (x.t ? tarih(x.t) + ' · ' : '') + es(x.text || '') + '</small></div></div>'; }).join('') + '</div>' : '<div class="mz-bos">Yorum yok.</div>');
      });
    }
  }

  /* ══ ADIM 4 · madde 3: YÖNETİM TANIMI ══
     Her uygulama kendi sitesinde yonetim.json yayınlar (test panelinde test/yonetim.json). Panel bu tanımdan "Oyun ayarları"
     sekmesini kendisi çizer; yeni ayar ya da yeni uygulama için panel kodu değişmez. Biçim:
       { "surum": 1, "bolumler": [ { "baslik": "…", "alanlar": [ { "anahtar": "zorluk", "ad": "Zorluk", "tur": "secim",
         "secenekler": [["kolay","Kolay"],["normal","Normal"]], "varsayilan": "normal", "aciklama": "…" } ] } ] }
     tur: anahtar (açık/kapalı) · sayi (min, max, adim) · metin · uzunMetin · secim · renk · gizli (yalnızca girişli oyuncu okur)
          · liste (satır ekle/sil; "alt": her satırın alanları [{anahtar, ad, tur: metin|sayi|renk|secim|anahtar|medya, min, max, secenekler, varsayilan}],
            "ekle": düğme yazısı, "en_cok": satır sınırı). Değer nesne dizisi olarak kaydedilir (ör. takımlar, sponsorlar).
            Liste alt alanı tur:"muzik": her biçim; oyunun çalamadığı biçim tarayıcıda WAV'a çevrilip yüklenir (adres kaydedilir).
     Değerler: uygulamaOzel/<uygulama> · gizliler: uygulamaGizli/<uygulama>/<anahtar>. Oyunda: Baglanti.ayar() / Baglanti.gizli(). */
  /* medya alanı (yonetim.json liste alt alanı tur:"medya"): fotoğraf en çok 1024 px JPG olarak, video tarayıcıda kare şeridine
     (en çok 12 sn, 8 kare/sn, 256 px genişlik, 12 sütunluk JPG ızgara) çevrilerek yüklenir; oyun adresin sonundaki
     #kare=..&sutun=..&fps=..&en=..&boy=.. bilgisiyle kareleri sırayla gösterir (telefonda video çözücü gerekmez). */
  function medyaOnizle(v){
    v = String(v || ''); if (!v) return '<div class="mz-monizle" style="font-size:.66rem;color:var(--mu)">Medya yok</div>';
    var vid = /#.*kare=/.test(v);
    return '<div class="mz-monizle" style="display:flex;align-items:center;gap:.4rem;font-size:.66rem;color:var(--mu)"><img src="' + es(v.split('#')[0]) + '" style="height:40px;max-width:160px;object-fit:' + (vid ? 'cover' : 'contain') + ';object-position:0 0;border-radius:6px;background:#000"' +
      (vid ? ' title="video"' : '') + '><span>' + (vid ? 'Video · ' + ((/kare=(\d+)/.exec(v) || [])[1] || '?') + ' kare' : 'Fotoğraf') + '</span></div>';
  }
  /* müzik alanı (tur:"muzik"): önizlemede çalınabilir; yükleme muzikHazirla ile (her biçim) */
  function muzikOnizle(v){
    v = String(v || ''); if (!v) return '<div class="mz-muzon" style="font-size:.66rem;color:var(--mu)">Müzik yok</div>';
    return '<div class="mz-muzon"><audio controls preload="none" src="' + es(v) + '" style="height:32px;max-width:100%"></audio></div>';
  }
  /* (2026-12-20) Müzik her biçimde eklenebilir. Oyun (Godot) yalnız MP3, Ogg Vorbis ve 16 bit PCM WAV çalar: dosya baytlarından
     tanınır (uzantıya ve telefonun bildirdiği türe güvenilmez — Android .ogg için "application/ogg" verip kapıda reddediliyordu).
     Çalınabilen biçim olduğu gibi, doğru türle yüklenir; öteki her şey (m4a/AAC, Opus/WhatsApp sesi, FLAC, WMA, AMR, videodaki ses,
     24/32 bit WAV…) tarayıcıda çözülüp 24 kHz tek kanallı WAV'a çevrilir. Tarayıcının açamadığı dosyada açık hata verilir. */
  function muzikHazirla(f, yaz){
    var EN_COK = 45 * 1048576;
    return f.slice(0, 65536).arrayBuffer().then(function(ab){
      var b = new Uint8Array(ab), asc = function(i, n){ var s = ''; for (var j = i; j < i + n && j < b.length; j++) s += String.fromCharCode(b[j]); return s; };
      var icinde = function(m){ return asc(0, b.length).indexOf(m) >= 0; };
      var tur = '';
      if (asc(0, 3) === 'ID3' || (b[0] === 0xFF && (b[1] & 0xE0) === 0xE0 && (b[1] & 0x06) !== 0)) tur = 'mp3';
      else if (asc(0, 4) === 'OggS' && icinde('vorbis') && !icinde('OpusHead')) tur = 'ogg';
      else if (asc(0, 4) === 'RIFF' && asc(8, 4) === 'WAVE') {
        var i = 12; while (i + 8 <= b.length && asc(i, 4) !== 'fmt ') i += 8 + (b[i + 4] | b[i + 5] << 8 | b[i + 6] << 16 | b[i + 7] << 24);
        if (asc(i, 4) === 'fmt ' && (b[i + 8] | b[i + 9] << 8) === 1 && (b[i + 22] | b[i + 23] << 8) === 16) tur = 'wav';
      }
      var TUR = { mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav' };
      if (tur && f.size <= EN_COK) return { blob: f, uz: tur, tur: TUR[tur], cevrildi: '' };
      return muzikCevir(f, yaz).then(function(w){
        if (w.size > EN_COK) throw new Error('parça çok uzun (en çok yaklaşık 15 dakika)');
        return { blob: w, uz: 'wav', tur: 'audio/wav', cevrildi: 'oyunun çalabileceği biçime çevrildi' };
      });
    });
  }
  function muzikCevir(f, yaz){
    yaz('Oyunun çalabileceği biçime çevriliyor…');
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || !window.OfflineAudioContext) return Promise.reject(new Error('bu tarayıcı sesi çeviremiyor'));
    var ctx = new AC();
    return f.arrayBuffer().then(function(ab){
      return new Promise(function(coz, red){ var p = ctx.decodeAudioData(ab, coz, function(){ red(new Error('bu dosyadaki ses açılamadı (bozuk ya da desteklenmeyen biçim)')); }); if (p && p.then) p.then(coz, function(){ red(new Error('bu dosyadaki ses açılamadı (bozuk ya da desteklenmeyen biçim)')); }); });
    }).then(function(src){
      try { ctx.close(); } catch (e) {}
      var HZ = 24000, n = Math.ceil(src.duration * HZ);
      if (!n) throw new Error('dosyada ses yok');
      var oc = new OfflineAudioContext(1, n, HZ), k = oc.createBufferSource(); k.buffer = src; k.connect(oc.destination); k.start(0);
      return oc.startRendering();
    }).then(function(r){
      var v = r.getChannelData(0), n = v.length, ust = 0;
      for (var i = 0; i < n; i += 7) { var a = Math.abs(v[i]); if (a > ust) ust = a; }
      var kz = ust > 1 ? 0.98 / ust : 1;                       // kırpılmasın
      var buf = new ArrayBuffer(44 + n * 2), d = new DataView(buf), y = function(o, s){ for (var j = 0; j < s.length; j++) d.setUint8(o + j, s.charCodeAt(j)); };
      y(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); y(8, 'WAVE'); y(12, 'fmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
      d.setUint32(24, 24000, true); d.setUint32(28, 48000, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); y(36, 'data'); d.setUint32(40, n * 2, true);
      for (var i2 = 0, o = 44; i2 < n; i2++, o += 2) { var x = Math.max(-1, Math.min(1, v[i2] * kz)); d.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7FFF, true); }
      return new Blob([buf], { type: 'audio/wav' });
    });
  }
  function medyaHazirla(dosya, yaz){
    var tuval = function(w, h){ var c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    var blobla = function(c, q){ return new Promise(function(coz, red){ c.toBlob(function(b){ b ? coz(b) : red(new Error('görüntü üretilemedi')); }, 'image/jpeg', q); }); };
    if (/^image\//.test(dosya.type)) {
      yaz('Fotoğraf hazırlanıyor…');
      return createImageBitmap(dosya).then(function(bm){
        var k = Math.min(1, 1024 / Math.max(bm.width, bm.height)), c = tuval(Math.round(bm.width * k), Math.round(bm.height * k));
        c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
        return blobla(c, 0.86).then(function(b){ return { blob: b, ek: '' }; });
      });
    }
    if (!/^video\//.test(dosya.type)) return Promise.reject(new Error('fotoğraf ya da video seç'));
    return new Promise(function(coz, red){
      var v = document.createElement('video'), adr = URL.createObjectURL(dosya);
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = adr;
      v.onerror = function(){ URL.revokeObjectURL(adr); red(new Error('video açılamadı')); };
      v.onloadedmetadata = function(){
        var FPS = 8, sure = Math.min(isFinite(v.duration) ? v.duration : 0, 12), n = Math.max(2, Math.min(96, Math.floor(sure * FPS)));
        var en = 256, boy = Math.max(32, Math.min(192, Math.round(256 * (v.videoHeight || 144) / (v.videoWidth || 256))));
        var sut = 12, sat = Math.ceil(n / sut), c = tuval(en * sut, boy * sat), cx = c.getContext('2d'), i = 0;
        cx.fillStyle = '#000'; cx.fillRect(0, 0, c.width, c.height);
        var sonraki = function(){
          if (i >= n) { URL.revokeObjectURL(adr); return blobla(c, 0.8).then(function(b){ coz({ blob: b, ek: '#kare=' + n + '&sutun=' + sut + '&fps=' + FPS + '&en=' + en + '&boy=' + boy }); }, red); }
          yaz('Video kareleri: ' + (i + 1) + '/' + n);
          v.onseeked = function(){ try{ cx.drawImage(v, (i % sut) * en, Math.floor(i / sut) * boy, en, boy); }catch(e){} i++; sonraki(); };
          v.currentTime = Math.min(sure, i / FPS + 0.001);
        };
        sonraki();
      };
    });
  }
  V.tanim = {};
  function tanimYukle(){
    APPS.forEach(function(a){
      if (!(a.site || a.tanim) || a.tur === 'veri' || V.tanim[a.k] !== undefined) return;
      V.tanim[a.k] = null;
      var adres = (a.tanim || a.site) + (TEST && a.tur !== 'arac' ? 'test/' : '') + 'yonetim.json';   // tanim: sitesi olmayan uygulama (depodan)
      fetch(adres + '?t=' + Date.now(), { cache: 'no-store' }).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){
        if (j && Array.isArray(j.bolumler) && j.bolumler.length) { V.tanim[a.k] = j; if (secili === a.k) ciz({ zorla: 1 }); }
      }).catch(function(){});
    });
  }
  // Madde 32: ortak bağlantılı her oyunda geçerli ayarlar (baglanti.js uygular)
  var ORTAK = { baslik: 'Ortak (bütün oyunlarda)', alanlar: [
    { anahtar: 'misafirKapali', ad: 'Misafir girişini kapat', tur: 'anahtar', varsayilan: false, aciklama: 'Açıksa oyuna yalnızca hesapla girilir; misafir olarak oynayanlar giriş ekranına döner.' },
    { anahtar: 'siralamaSayi', ad: 'Sıralamada görünen oyuncu sayısı', tur: 'sayi', min: 5, max: 100, varsayilan: 50 },
    { anahtar: 'enDusukSurum', ad: 'Zorunlu en düşük sürüm', tur: 'metin', aciklama: 'Bundan eski sürümle açan oyuncu "Güncelleme gerekli" ekranını görür. Boşsa kapalı. Ör. 2026-11-30-A' } ] };
  function ozelCiz(g, a){
    var tn0 = V.tanim[a.k], tn = { bolumler: (a.tur === 'oyun' ? [ORTAK] : []).concat(tn0 ? tn0.bolumler : []) };
    if (!tn.bolumler.length) { g.innerHTML = '<div class="mz-bos">Bu uygulamanın ayar tanımı (yonetim.json) yok.</div>'; return; }
    g.innerHTML = '<div class="mz-bos">Yükleniyor…</div>';
    var gizliler = [];
    tn.bolumler.forEach(function(b){ (b.alanlar || []).forEach(function(f){ if (f.tur === 'gizli') gizliler.push(f.anahtar); }); });
    Promise.all([once(ON + 'uygulamaOzel/' + a.k), R(ON + 'uygulamaOzelGecmis/' + a.k).orderByChild('t').limitToLast(20).once('value').then(function(x){ return x.val(); }, function(){ return null; })].concat(gizliler.map(function(k){ return once(ON + 'uygulamaGizli/' + a.k + '/' + k); }))).then(function(r){
      var deger = r[0] || {}, gecmis = r[1] || {}, gz = {}; gizliler.forEach(function(k, i){ gz[k] = r[i + 2]; });
      var adOf = {}; tn.bolumler.forEach(function(b){ (b.alanlar || []).forEach(function(f){ adOf[f.anahtar] = f.ad || f.anahtar; }); });
      var dz = function(x){ return x !== null && typeof x === 'object' ? JSON.stringify(Array.isArray(x) ? x : Object.values(x)) : String(x); };
      var gYaz = function(v){ if (v !== null && typeof v === 'object') return Object.keys(v).length + ' kayıt'; return v === true ? 'açık' : v === false ? 'kapalı' : v == null || v === '' ? 'varsayılan' : String(v).slice(0, 40); };
      // liste satırı: alt alanlar iki sütunlu ızgarada, sağ üstte sil
      var lSatir = function(f, x){
        return '<div class="mz-lsat" style="border:1px solid var(--br,#334);border-radius:12px;padding:.25rem .6rem .55rem;margin-top:.55rem">' +
          '<div style="text-align:right"><button type="button" class="mz-ac-btn" data-lsil="1" style="color:var(--mz-kirmizi)">Sil</button></div><div class="mz-iki">' +
          (f.alt || []).map(function(a){ var v = x[a.anahtar] !== undefined ? x[a.anahtar] : a.varsayilan, ic;
            if (a.tur === 'renk') ic = '<input type="color" data-a="' + es(a.anahtar) + '" value="' + es(v || '#cc2222') + '" style="width:100%;height:38px;border:0;background:none;padding:0">';
            else if (a.tur === 'secim') ic = '<select class="mz-ara" data-a="' + es(a.anahtar) + '">' + (a.secenekler || []).map(function(o){ o = Array.isArray(o) ? o : [o, o]; return '<option value="' + es(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + es(o[1]) + '</option>'; }).join('') + '</select>';
            else if (a.tur === 'anahtar') ic = '<label class="mz-anah" style="margin-top:.2rem"><input type="checkbox" data-a="' + es(a.anahtar) + '"' + (v ? ' checked' : '') + '><span></span></label>';
            else if (a.tur === 'muzik') ic = '<input type="hidden" data-a="' + es(a.anahtar) + '" value="' + es(v == null ? '' : v) + '">' + muzikOnizle(v) +
              '<input type="file" accept="audio/*,video/*,.mp3,.ogg,.oga,.opus,.wav,.m4a,.aac,.flac,.wma,.amr,.3gp,.mp4,.webm,.mkv" data-muzik="1" style="margin-top:.35rem;font-size:.7rem;max-width:100%"><small data-mdurum style="display:block;color:var(--mu);font-size:.64rem"></small>';
            else if (a.tur === 'medya') ic = '<input type="hidden" data-a="' + es(a.anahtar) + '" value="' + es(v == null ? '' : v) + '">' + medyaOnizle(v) +
              '<input type="file" accept="image/*,video/*" data-medya="1" style="margin-top:.35rem;font-size:.7rem;max-width:100%"><small data-mdurum style="display:block;color:var(--mu);font-size:.64rem"></small>';
            else ic = '<input type="text"' + (a.tur === 'sayi' ? ' inputmode="decimal"' : '') + ' data-a="' + es(a.anahtar) + '" maxlength="200" value="' + es(v == null ? '' : v) + '" placeholder="' + es(a.tur === 'sayi' ? (a.min != null ? a.min : '') + (a.max != null ? ' – ' + a.max : '') : (a.ipucu || '')) + '">';
            return '<div><label>' + es(a.ad || a.anahtar) + '</label>' + ic + '</div>'; }).join('') + '</div></div>';
      };
      var alan = function(f){
        var id = 'mzO_' + f.anahtar, v = deger[f.anahtar] !== undefined ? deger[f.anahtar] : f.varsayilan;
        var bas = '<div class="mz-sat"' + (f.tur === 'anahtar' ? '' : ' style="display:block"') + '><div><b>' + es(f.ad || f.anahtar) + '</b>' + (f.aciklama ? '<small>' + es(f.aciklama) + '</small>' : '') + '</div>';
        if (f.tur === 'anahtar') return bas + '<label class="mz-anah"><input type="checkbox" id="' + id + '"' + (v ? ' checked' : '') + '><span></span></label></div>';
        if (f.tur === 'secim') return bas + '<select class="mz-ara" id="' + id + '">' + (f.secenekler || []).map(function(o){ o = Array.isArray(o) ? o : [o, o]; return '<option value="' + es(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + es(o[1]) + '</option>'; }).join('') + '</select></div>';
        if (f.tur === 'sayi') return bas + '<input type="text" inputmode="decimal" id="' + id + '" value="' + es(v == null ? '' : v) + '" placeholder="' + (f.min != null ? f.min : '') + (f.max != null ? ' – ' + f.max : '') + '"></div>';
        if (f.tur === 'renk') return bas + '<input type="color" id="' + id + '" value="' + es(v || '#6d28d9') + '" style="margin-top:.5rem;width:64px;height:40px;border:0;background:none"></div>';
        if (f.tur === 'uzunMetin') return bas + '<textarea id="' + id + '" maxlength="1000">' + es(v == null ? '' : v) + '</textarea></div>';
        if (f.tur === 'liste') { var l = Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.values(v) : []);
          return bas + '<div id="' + id + '">' + l.map(function(x){ return lSatir(f, x || {}); }).join('') + '</div><button type="button" class="mz-btn ikinci" data-lekle="' + es(f.anahtar) + '" style="margin-top:.55rem">+ ' + es(f.ekle || 'Satır ekle') + '</button></div>'; }
        if (f.tur === 'gizli') { var x = gz[f.anahtar];
          return bas + '<div style="font-size:.72rem;margin-top:.45rem">' + (x ? '<span class="mz-rozet yesil" style="margin:0">Kayıtlı · sonu …' + es(String(x).slice(-4)) + '</span> <button type="button" class="mz-ac-btn" data-gsil="' + es(f.anahtar) + '" style="color:var(--mz-kirmizi)">Kaldır</button>' : '<span class="mz-rozet turuncu" style="margin:0">Girilmemiş</span>') + '</div>' +
            '<input type="password" id="' + id + '" autocomplete="off" placeholder="' + (x ? 'Değiştirmek için yeni değeri yazın' : 'Değeri yazın') + '"></div>'; }
        return bas + '<input type="text" id="' + id + '" maxlength="1000" value="' + es(v == null ? '' : v) + '"' + (f.varsayilan ? ' placeholder="' + es(f.varsayilan) + '"' : '') + '></div>';
      };
      g.innerHTML = tn.bolumler.map(function(b){ return (b.baslik ? '<div class="mz-baslik">' + es(b.baslik) + '</div>' : '') + (b.alanlar || []).map(function(f){ return '<div class="mz-kutu">' + alan(f) + '</div>'; }).join(''); }).join('') +
        '<button class="mz-btn" id="mzOzKaydet">Kaydet</button><button class="mz-btn ikinci" id="mzOzSifirla">Varsayılana dön</button>' + (TEST ? '<button class="mz-btn ikinci" id="mzOzKok">Bu ayarları köke de uygula</button>' : '') + '<p style="text-align:center;font-size:.66rem;color:var(--mu);margin:.6rem 0 0">' + (TEST ? 'Test paneli: yalnızca test sürümünü etkiler.' : 'Kaydedince uygulamada hemen geçerli olur.') + '</p>' +
        '<div class="mz-baslik">Değişiklik geçmişi</div>' + (function(){ var l = Object.values(gecmis).sort(function(x, y){ return (y.t || 0) - (x.t || 0); });
          return l.length ? '<div class="mz-kutu" style="padding:.3rem .8rem">' + l.map(function(x){ return '<div style="font-size:.72rem;padding:.4rem 0;border-bottom:1px solid var(--br)"><b>' + tarih(x.t) + '</b>' + (x.kim ? ' · ' + es(x.kim) : '') + (x.sifirla ? ' · <span style="color:var(--mz-sari)">varsayılana döndü</span>' : '') +
            Object.keys(x.degisen || {}).map(function(k){ var d2 = x.degisen[k]; return '<div style="color:var(--mu)">' + es(adOf[k] || k) + ': ' + (d2 === 'gizli' ? 'değiştirildi' : es(gYaz(d2[0])) + ' → ' + es(gYaz(d2[1]))) + '</div>'; }).join('') + '</div>'; }).join('') + '</div>' : '<div class="mz-bos">Henüz değişiklik yok.</div>'; })();
      g.onclick = function(ev){
        var t = ev.target, ek = t.getAttribute && t.getAttribute('data-lekle');
        if (ek) { var f0 = null; tn.bolumler.forEach(function(b){ (b.alanlar || []).forEach(function(f){ if (f.anahtar === ek) f0 = f; }); });
          var kap = g.querySelector('#mzO_' + ek); if (!f0 || !kap) return;
          if (f0.en_cok && kap.querySelectorAll('.mz-lsat').length >= f0.en_cok) return bildir('En çok ' + f0.en_cok + ' satır');
          kap.insertAdjacentHTML('beforeend', lSatir(f0, {})); return; }
        if (t.getAttribute && t.getAttribute('data-lsil')) { var sat = t.closest('.mz-lsat'); if (sat && confirm('Bu satır silinsin mi? (Kaydet\'e basınca geçerli olur)')) sat.remove(); }
      };
      g.onchange = function(ev){
        var t = ev.target;
        if (t.getAttribute && t.getAttribute('data-muzik') && t.files && t.files[0]) {    // (2026-12-20) müzik dosyası: her biçim kabul edilir
          var kutuM = t.parentNode, gizliM = kutuM.querySelector('input[type=hidden]'), durumM = kutuM.querySelector('[data-mdurum]'), f = t.files[0];
          var yazM = function(m){ if (durumM) durumM.textContent = m; };
          if (!window.SahaMedya) { yazM('Olmadı: medya kapısı yok'); return; }
          yazM('Dosya inceleniyor…');
          muzikHazirla(f, yazM).then(function(r){
            yazM('Yükleniyor…');
            return SahaMedya.yukle(r.blob, a.k + '/muzik/' + Date.now() + '.' + r.uz, r.tur, function(l, tt){ if (tt) yazM('Yükleniyor… %' + Math.round(l / tt * 100)); }).then(function(url){
              gizliM.value = String(url); var on = kutuM.querySelector('.mz-muzon'); if (on) on.outerHTML = muzikOnizle(String(url));
              yazM('Yüklendi' + (r.cevrildi ? ' (' + r.cevrildi + ')' : '') + '. Kaydet\'e basınca geçerli olur.'); t.value = '';
            });
          }).catch(function(e){ yazM('Olmadı: ' + (e && e.message || e)); t.value = ''; });
          return;
        }
        if (!t.getAttribute || !t.getAttribute('data-medya') || !t.files || !t.files[0]) return;
        var kutu = t.parentNode, gizli = kutu.querySelector('input[type=hidden]'), durum = kutu.querySelector('[data-mdurum]');
        var yaz = function(m){ if (durum) durum.textContent = m; };
        medyaHazirla(t.files[0], yaz).then(function(r){
          yaz('Yükleniyor…');
          if (!window.SahaMedya) throw new Error('medya kapısı yok');
          return SahaMedya.yukle(r.blob, a.k + '/led/' + Date.now() + '.jpg', 'image/jpeg').then(function(url){ return String(url).split('#')[0] + r.ek; });
        }).then(function(url){
          gizli.value = url; var on = kutu.querySelector('.mz-monizle'); if (on) on.outerHTML = medyaOnizle(url);
          yaz('Yüklendi. Kaydet\'e basınca geçerli olur.'); t.value = '';
        }).catch(function(e){ yaz('Olmadı: ' + (e && e.message || e)); t.value = ''; });
      };
      var kim = (function(){ var e = ((firebase.auth().currentUser || {}).email) || ''; var p = e.split('@'); return p.length === 2 ? p[0].slice(0, 2) + '***@' + p[1] : ''; })();
      var gecmisYaz = function(degisen, sifirla){ if (!Object.keys(degisen).length && !sifirla) return Promise.resolve(); var k = { t: Date.now(), degisen: degisen }; if (kim) k.kim = kim; if (sifirla) k.sifirla = true; return R(ON + 'uygulamaOzelGecmis/' + a.k).push(k).then(null, function(){}); };
      // Kök yönetim paneli henüz yokken kökteki oyunun ayarları buradan verilir: kaydedilmiş test ayarları (gizliler dahil) köke kopyalanır.
      if (g.querySelector('#mzOzKok')) g.querySelector('#mzOzKok').onclick = function(){
        if (!confirm(a.ad + ': kaydedilmiş test ayarları (gizli değerler dahil) KÖKTEKİ (gerçek) uygulamaya da uygulansın mı?')) return;
        var isler = [R('uygulamaOzel/' + a.k).set(Object.assign({}, deger, { t: Date.now() }))];
        gizliler.forEach(function(k){ if (gz[k]) isler.push(R('uygulamaGizli/' + a.k + '/' + k).set(gz[k])); });
        var dk = {}; Object.keys(deger).forEach(function(k){ if (k !== 't') dk[k] = [null, deger[k]]; }); gizliler.forEach(function(k){ if (gz[k]) dk[k] = 'gizli'; });
        isler.push(R('uygulamaOzelGecmis/' + a.k).push({ t: Date.now(), degisen: dk, kim: (kim || 'test panelinden') }).then(null, function(){}));
        Promise.all(isler).then(function(){ bildir(a.ad + ': ayarlar köke uygulandı'); }, function(e){ bildir('Olmadı: ' + hata(e)); });
      };
      g.querySelector('#mzOzSifirla').onclick = function(){
        if (!confirm(a.ad + ' ayarları varsayılana dönsün mü? (Gizli değerler silinmez.)')) return;
        var degisen = {}; Object.keys(deger).forEach(function(k){ if (k !== 't') degisen[k] = [deger[k], null]; });
        R(ON + 'uygulamaOzel/' + a.k).set({ t: Date.now() }).then(function(){ return gecmisYaz(degisen, true); }).then(function(){ bildir('Varsayılana döndü'); ozelCiz(g, a); }, function(e){ bildir('Olmadı: ' + hata(e)); });
      };
      g.querySelectorAll('[data-gsil]').forEach(function(bt){ bt.onclick = function(){ var k = bt.getAttribute('data-gsil'); if (!confirm('Kayıtlı değer silinsin mi?')) return; R(ON + 'uygulamaGizli/' + a.k + '/' + k).remove().then(function(){ bildir('Silindi'); ozelCiz(g, a); }, function(e){ bildir('Olmadı: ' + hata(e)); }); }; });
      g.querySelector('#mzOzKaydet').onclick = function(){
        var yeni = { t: Date.now() }, gizliYaz = {}, hataVar = '';
        tn.bolumler.forEach(function(b){ (b.alanlar || []).forEach(function(f){
          var e = g.querySelector('#mzO_' + f.anahtar); if (!e || !/^[A-Za-z0-9_]{1,40}$/.test(f.anahtar)) return;
          if (f.tur === 'liste') { var dizi = [];
            e.querySelectorAll('.mz-lsat').forEach(function(sat, si){ var o = {}, dolu = false;
              // (2026-12-20) tamamen boş bırakılmış satır kaydı engellemez, atlanır (önce bir boş satır bütün ayarları kaydettirmiyordu)
              var bos = !(f.alt || []).some(function(a){ if (a.tur === 'anahtar' || a.tur === 'renk' || a.tur === 'secim') return false; var ie0 = sat.querySelector('[data-a="' + a.anahtar + '"]'); return ie0 && String(ie0.value || '').trim(); });
              if (bos) return;
              (f.alt || []).forEach(function(a){ var ie = sat.querySelector('[data-a="' + a.anahtar + '"]'); if (!ie || hataVar) return;
                if (a.tur === 'anahtar') { o[a.anahtar] = ie.checked; return; }
                var t2 = String(ie.value || '').trim(); if (!t2) { if (a.zorunlu) hataVar = (f.ad || f.anahtar) + ' · ' + (si + 1) + '. satır: ' + (a.ad || a.anahtar) + (a.tur === 'muzik' || a.tur === 'medya' ? ' yüklenmedi (dosyayı seç, yüklenmesini bekle ya da satırı sil)' : ' boş olamaz'); return; }
                if (a.tur === 'sayi') { var n2 = Number(t2.replace(',', '.'));
                  if (!isFinite(n2) || (a.min != null && n2 < a.min) || (a.max != null && n2 > a.max)) { hataVar = (f.ad || f.anahtar) + ' · ' + (si + 1) + '. satır: ' + (a.ad || a.anahtar) + ' ' + (a.min != null ? a.min : '') + '–' + (a.max != null ? a.max : '') + ' olmalı'; return; }
                  o[a.anahtar] = n2; } else o[a.anahtar] = t2.slice(0, (a.tur === 'medya' || a.tur === 'muzik' || a.tur === 'metin') ? 1000 : 200);
                if (a.tur !== 'renk' && a.tur !== 'secim') dolu = true; });
              if (dolu) dizi.push(o); });
            if (dizi.length) yeni[f.anahtar] = dizi.slice(0, f.en_cok || 60);
            return; }
          if (f.tur === 'anahtar') yeni[f.anahtar] = e.checked;
          else if (f.tur === 'gizli') { var gv = (e.value || '').trim(); if (gv) gizliYaz[f.anahtar] = gv.slice(0, 500); }
          else if (f.tur === 'sayi') { var t = String(e.value || '').trim().replace(',', '.'); if (!t) return; var n = Number(t);
            if (!isFinite(n) || (f.min != null && n < f.min) || (f.max != null && n > f.max)) { hataVar = (f.ad || f.anahtar) + ' ' + (f.min != null ? f.min : '') + '–' + (f.max != null ? f.max : '') + ' arasında olmalı'; return; } yeni[f.anahtar] = n; }
          else { var s2 = String(e.value || '').trim(); if (s2) yeni[f.anahtar] = s2.slice(0, 1000); }
        }); });
        if (hataVar) return bildir(hataVar);
        // varsayılanla aynı değer kaydedilmez (sonradan varsayılan değişirse oyun yenisini alır)
        tn.bolumler.forEach(function(b){ (b.alanlar || []).forEach(function(f){ if (f.tur !== 'gizli' && yeni[f.anahtar] !== undefined && deger[f.anahtar] === undefined && dz(yeni[f.anahtar]) === dz(f.varsayilan)) delete yeni[f.anahtar]; }); });
        var degisen = {};
        Object.keys(yeni).concat(Object.keys(deger)).forEach(function(k){ if (k === 't' || degisen[k]) return; if (dz(yeni[k]) !== dz(deger[k])) degisen[k] = [deger[k] === undefined ? null : deger[k], yeni[k] === undefined ? null : yeni[k]]; });
        Object.keys(gizliYaz).forEach(function(k){ degisen[k] = 'gizli'; });
        var isler = [R(ON + 'uygulamaOzel/' + a.k).set(yeni)];
        Object.keys(gizliYaz).forEach(function(k){ isler.push(R(ON + 'uygulamaGizli/' + a.k + '/' + k).set(gizliYaz[k])); });
        isler.push(gecmisYaz(degisen));
        Promise.all(isler).then(function(){ bildir(a.ad + ' ayarları kaydedildi'); ozelCiz(g, a); }, function(e){ bildir('Kaydedilemedi: ' + hata(e)); });
      };
    });
  }

  /* ══ ADIM 5 (madde 34, 40, 41) ══
     · Kapışma Tablosu ve Uygulama Merkezi yönetimi "Yönetim" sekmesinde, panelden çıkmadan açılır (aynı site, aynı oturum).
       Test panelinde test sürümlerinin yönetimi açılır.
     · Geliştirici uygulamaları (Uygulama Merkezi'ne başka geliştiricilerin yüklediği uygulamalar) kontrol odasında listelenir:
       durum (yayında / yayından kaldırıldı / hata / aktarılıyor) ve dokununca Uygulama Merkezi yönetiminde o liste açılır.
     · Puan Tablosu, SAHA (madde 36) ve Skorbord (35) zaten bu panelin kendi bölümleri: kartları o bölümü açar. */
  var yonetimHash = '';
  function yonetimCiz(g, a){
    var adres = a.yonetim + (a.k === 'uygulama-merkezi' && yonetimHash ? yonetimHash : ''); yonetimHash = '';
    g.innerHTML = '<div style="display:flex;justify-content:flex-end;margin:-.2rem 0 .4rem"><a href="' + es(adres) + '" target="_blank" rel="noopener" class="mz-ac-btn" style="text-decoration:none">Yeni sekmede aç ↗</a></div>' +
      '<iframe class="mz-cerceve" style="height:calc(100vh - 230px);min-height:520px" src="' + es(adres) + '" title="' + es(a.ad) + ' yönetimi"></iframe>';
  }
  V.gapps = null;
  function gelistiriciYukle(){
    if (!V.sahip) return;
    Promise.all([once(UMK + '/gapps'), once(UMK + '/gelistirici')]).then(function(r){
      var l = [], devs = r[1] || {};
      Object.keys(r[0] || {}).forEach(function(code){ Object.keys(r[0][code] || {}).forEach(function(id){ var x = r[0][code][id]; if (x) l.push(Object.assign({ code: code, id: id, devName: (devs[code] || {}).name || x.devName || 'Geliştirici' }, x)); }); });
      V.gapps = l.sort(function(x, y){ return (y.t || 0) - (x.t || 0); }); ciz();
    });
  }
  function gelistiriciHtml(){
    var l = V.gapps; if (!l || !l.length) return '';
    var PH = /^yukleniyor:/, durum = function(x){ if (x.engel) return ['Yayından kaldırıldı', 'turuncu']; if (x.hata) return ['Hata', 'kirmizi'];
      if ([x.icon, x.video, x.apkUrl].concat(x.screenshots || []).some(function(u){ return u && PH.test(u); })) return ['Aktarılıyor', 'gri']; return ['Yayında', 'yesil']; };
    return '<div class="mz-baslik">Geliştirici uygulamaları · ' + l.length + '</div><div class="mz-kutu" style="padding:.3rem .8rem">' + l.map(function(x){ var d = durum(x), ic = x.icon && !PH.test(x.icon) ? x.icon : '';
      return '<div class="mz-satir" data-gapp="' + es(x.code + '/' + x.id) + '">' + (ic ? '<img src="' + es(ic) + '" alt="" style="width:38px;height:38px;border-radius:11px;object-fit:cover">' : '<div class="av">' + es(String(x.name || '?').charAt(0)) + '</div>') +
        '<div class="ic"><b>' + es(x.name || x.id) + ' <span class="mz-rozet ' + d[1] + '" style="margin:0">' + d[0] + '</span></b><small>' + es(x.devName) + ' · sürüm ' + es(x.version || '—') + (x.t ? ' · ' + once2(x.t) : '') + '</small></div></div>'; }).join('') + '</div>';
  }

  /* ── SEÇİCİ (logolu hap düğme) ── */
  function seciciAc(){
    var v = document.getElementById('mzSecici'); if (v) v.remove();
    v = document.createElement('div'); v.id = 'mzSecici';
    var sat = function(o){ return '<button type="button" class="sec' + (o.k === secili ? ' on' : '') + '" data-k="' + o.k + '"><img src="' + es(o.logo) + '" alt="" onerror="this.style.visibility=\'hidden\'"><span><b>' + es(o.ad) + '</b><small>' +
      ({ veri: 'Bu panelin bölümü', oyun: 'Oyun · giriş ve oyuncular', arac: 'Uygulama', ozel: 'Kişisel veri gizli' })[o.tur] + '</small></span></button>'; };
    v.innerHTML = '<div class="k"><button type="button" class="sec' + (!secili ? ' on' : '') + '" data-k=""><span class="bos" style="width:38px;height:38px;border-radius:11px;background:#6d28d9;display:flex;align-items:center;justify-content:center;font-weight:900">M</span><span><b>Merkez</b><small>Bütün uygulamalar</small></span></button>' +
      '<div class="mz-baslik">Lig ve skor</div>' + APPS.filter(function(o){ return o.tur === 'veri'; }).map(sat).join('') +
      '<div class="mz-baslik">Oyunlar</div>' + APPS.filter(function(o){ return o.tur === 'oyun'; }).map(sat).join('') +
      '<div class="mz-baslik">Diğer uygulamalar</div>' + APPS.filter(function(o){ return o.tur === 'arac' || o.tur === 'ozel'; }).map(sat).join('') + '</div>';
    v.onclick = function(e){ if (e.target === v) v.remove(); };
    v.querySelectorAll('[data-k]').forEach(function(b){ b.onclick = function(){ v.remove(); var k = b.getAttribute('data-k'); if (!k) { secili = null; ciz(true); } else uygulamaAc(k); }; });
    document.body.appendChild(v);
  }

  /* ── ÇİZİM ── */
  var cizBekle = null;
  function ciz(hemen){
    if (!ekran) return;
    if (!hemen) { if (cizBekle) return; cizBekle = setTimeout(function(){ cizBekle = null; ciz(true); }, 150); return; }
    // yazarken (ayar formu, arama) baştan çizip yazılanı silme
    if (secili && sekme !== 'cevrim' && ekran.querySelector('#mzGovde') && ekran._son === secili + ':' + sekme && !hemen.zorla) { ustCiz(); return; }
    ustCiz();
    var ic = ekran.querySelector('.mz-ic');
    ekran._son = secili ? secili + ':' + sekme : '';
    if (secili) sayfaCiz(ic); else anaCiz(ic);
  }
  function ustCiz(){
    var a = secili && bul(secili), u = ekran.querySelector('.mz-ust');
    u.innerHTML = (secili ? '<button class="mz-geri" id="mzGeri" aria-label="Merkeze dön">‹</button>' : '') + '<h1>' + (secili ? '' : 'Merkez') + '</h1>' +
      '<button type="button" class="mz-pill" id="mzPill">' + (a ? '<img src="' + es(a.logo) + '" alt="" onerror="this.style.visibility=\'hidden\'"><span>' + es(a.ad) + '</span>' : '<span class="bos" style="display:flex;align-items:center;justify-content:center;font-weight:900">M</span><span>Tüm uygulamalar</span>') + '<span style="font-size:.7rem">▾</span></button>' +
      '<button class="mz-geri" id="mzKapat" aria-label="Paneli göster" title="Paneli göster">×</button>';
    u.querySelector('#mzPill').onclick = seciciAc;
    u.querySelector('#mzKapat').onclick = kapat;
    if (u.querySelector('#mzGeri')) u.querySelector('#mzGeri').onclick = function(){ secili = null; ciz({ zorla: 1 }); };
  }
  function uygulamaAc(k){
    var a = bul(k); if (!a) return;
    if (a.tur === 'veri') return veriAc(a);
    secili = k; sekme = a.yonetim ? 'yonetim' : 'genel'; ciz({ zorla: 1 }); ekran.scrollTop = 0;
  }
  // Puan Tablosu / SAHA / Skorbord: panelin kendi bölümü (eski "veri kaynağı" seçimi)
  function veriAc(a){
    try { sessionStorage.setItem('mzKapali', '1'); } catch (e) {}
    kapat();
    try {
      var su = (window.admSkorbordMod && admSkorbordMod()) ? 'skorbord' : (window.admVeriKaynagi && admVeriKaynagi()) || 'klasik';
      if (su !== a.k && window.admKaynakSec) admKaynakSec(a.k);
    } catch (e) {}
  }
  function ac(){
    stil();
    if (!ekran) {
      ekran = document.createElement('div'); ekran.id = 'mzEkran';
      ekran.innerHTML = '<div class="mz-ust"></div><div class="mz-ic"></div>';
      document.body.appendChild(ekran);
    }
    ekran.style.display = 'block';
    // test panelindeki sabit "TEST ORTAMI" şeridinin altından başla
    try { var ust = 0; document.querySelectorAll('body > *').forEach(function(el){ if (el === ekran) return; var cs = getComputedStyle(el); if (cs.position === 'fixed' && /TEST/.test(el.textContent || '') && el.getBoundingClientRect().top <= 1 && el.offsetHeight < 60) ust = Math.max(ust, el.offsetHeight); }); ekran.style.top = ust + 'px'; } catch (e) {}
    try { sessionStorage.removeItem('mzKapali'); } catch (e) {}
    ciz({ zorla: 1 }); yukle();
  }
  function kapat(){ if (ekran) ekran.style.display = 'none'; }
  window.Merkez = { ac: ac, kapat: kapat, uygulamaAc: function(k){ ac(); uygulamaAc(k); }, APPS: APPS };

  /* Panele "Merkez" düğmesi + girişten sonra kendiliğinden açılış (oturumda bir veri bölümü seçildiyse açılmaz) */
  function kur(){
    var tb = document.querySelector('#appWrap .topbar');
    if (tb && !document.getElementById('mzAcBtn')) {
      var b = document.createElement('button'); b.id = 'mzAcBtn'; b.className = 'mz-ac-btn'; b.textContent = 'Merkez'; b.title = 'Bütün uygulamalar';
      b.onclick = ac; var ilk = tb.querySelector('#topTitle'); tb.insertBefore(b, ilk ? ilk.nextSibling : tb.firstChild);
    }
    var w = document.getElementById('appWrap'); if (!w) return;
    var bak = function(){ if (w.style.display === 'block' && !ac._oldu) { ac._oldu = 1; var k = null; try { k = sessionStorage.getItem('mzKapali'); } catch (e) {} if (!k) ac(); } };
    new MutationObserver(bak).observe(w, { attributes: true, attributeFilter: ['style'] }); bak();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();
