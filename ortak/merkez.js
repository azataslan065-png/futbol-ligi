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
    { k: 'kumanda', tur: 'arac', ad: 'Kumanda', logo: GH + 'kumanda/ikon-192.png', paket: ['com.azat.kumanda'], site: GH + 'kumanda/' },
    { k: 'kumbara', tur: 'ozel', ad: 'Kumbara', logo: GH + 'kumbara/icon-192.png', paket: [], site: GH + 'kumbara/' },
    { k: 'kapisma-tablosu', tur: 'arac', ad: 'Kapışma Tablosu', logo: GH + 'kapisma-tablosu/icon-192.png', paket: [], site: GH + 'kapisma-tablosu/' },
    { k: 'uygulama-merkezi', tur: 'arac', ad: 'Uygulama Merkezi', logo: GH + 'uygulama-merkezi/icons/icon-192.png', paket: ['com.azat.uygulamamerkezi'], site: UM_SITE }
  ];
  var bul = function(k){ for (var i = 0; i < APPS.length; i++) if (APPS[i].k === k) return APPS[i]; return null; };
  var R = function(p){ return (window._ptGercekRef || firebase.database().ref.bind(firebase.database()))(p); };
  var es = function(t){ return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var once = function(p){ return R(p).once('value').then(function(s){ return s.val(); }, function(){ return null; }); };
  var bildir = function(t){ try { if (window.toast) toast(t); } catch (e) {} };
  function once2(ms){ var d = Math.max(0, Date.now() - ms), m = Math.round(d / 60000); if (m < 1) return 'az önce'; if (m < 60) return m + ' dk önce'; var h = Math.round(m / 60); if (h < 24) return h + ' sa önce'; return Math.round(h / 24) + ' gün önce'; }
  function sureYaz(sn){ sn = Math.round(sn || 0); if (sn < 60) return sn + ' sn'; var m = Math.round(sn / 60); if (m < 60) return m + ' dk'; return Math.floor(m / 60) + ' sa ' + (m % 60) + ' dk'; }
  function tarih(ms){ try { return new Date(ms).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }

  /* ── durum ── */
  var V = { surum: {}, katalog: {}, bekleyen: {}, cevrimici: {}, bugun: {}, hata: {}, yorum: {}, ayar: {}, sahip: false };
  var ekran = null, secili = null, sekme = 'genel', dinleyiciler = [];

  function stil(){
    if (document.getElementById('mzStil')) return;
    var s = document.createElement('style'); s.id = 'mzStil';
    s.textContent = [
      '#mzEkran{position:fixed;inset:0;z-index:9000;background:var(--bg,#0a0a12);color:var(--tx,#eef);overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:inherit}',
      '#mzEkran *{box-sizing:border-box}',
      '.mz-ust{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:.6rem;padding:calc(.6rem + env(safe-area-inset-top)) .9rem .6rem;background:rgba(10,10,18,.94);backdrop-filter:blur(12px);border-bottom:1px solid var(--br,#2a2a3a)}',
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
      '.mz-rozet.yesil{background:rgba(34,197,94,.16);color:#4ade80}.mz-rozet.turuncu{background:rgba(245,158,11,.16);color:#fbbf24}.mz-rozet.kirmizi{background:rgba(239,68,68,.16);color:#f87171}.mz-rozet.gri{background:rgba(148,163,184,.14);color:#cbd5e1}',
      '.mz-nokta{display:inline-block;width:8px;height:8px;border-radius:50%;background:#22c55e;margin-right:.3rem;box-shadow:0 0 0 3px rgba(34,197,94,.18)}',
      '.mz-sekmeler{display:flex;gap:.4rem;overflow-x:auto;margin:.2rem 0 .8rem;padding-bottom:.2rem}',
      '.mz-sekmeler button{flex-shrink:0;border:1.5px solid var(--br,#2a2a3a);background:var(--s2,#16162a);color:var(--tx,#fff);border-radius:999px;padding:.5rem .9rem;font:inherit;font-size:.78rem;font-weight:800;cursor:pointer}',
      '.mz-sekmeler button.on{background:#6d28d9;border-color:#6d28d9}',
      '.mz-kutu{background:var(--s2,#16162a);border:1px solid var(--br,#2a2a3a);border-radius:16px;padding:.85rem .9rem;margin-bottom:.7rem}',
      '.mz-sat{display:flex;align-items:center;justify-content:space-between;gap:.8rem}.mz-sat b{font-size:.86rem}.mz-sat small{display:block;font-size:.66rem;color:var(--mu,#99a);margin-top:.15rem;line-height:1.45}',
      '.mz-kutu textarea,.mz-kutu input[type=text],.mz-kutu input[type=url],.mz-kutu input[type=datetime-local],.mz-ara{width:100%;margin-top:.55rem;font:inherit;font-size:.82rem;padding:.6rem .7rem;border-radius:10px;border:1px solid var(--br,#2a2a3a);background:var(--s1,#0d0d18);color:var(--tx,#fff)}',
      '.mz-kutu textarea{min-height:64px;resize:vertical}.mz-iki{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}.mz-iki>*{min-width:0}.mz-iki input{min-width:0;max-width:100%}.mz-iki label{font-size:.64rem;color:var(--mu,#99a);display:block;margin-top:.5rem}',
      '.mz-anah{position:relative;width:46px;height:26px;flex-shrink:0}.mz-anah input{opacity:0;width:0;height:0}',
      '.mz-anah span{position:absolute;inset:0;border-radius:999px;background:var(--br,#333);transition:.2s;cursor:pointer}',
      '.mz-anah span:before{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s}',
      '.mz-anah input:checked+span{background:#6d28d9}.mz-anah input:checked+span:before{transform:translateX(20px)}',
      '.mz-btn{width:100%;min-height:46px;border:0;border-radius:999px;background:#6d28d9;color:#fff;font:inherit;font-weight:800;font-size:.9rem;cursor:pointer;margin-top:.3rem}',
      '.mz-btn.ikinci{background:transparent;border:1.5px solid var(--br,#2a2a3a);color:var(--tx,#fff)}.mz-btn.tehlike{background:rgba(239,68,68,.16);color:#f87171;border:1px solid rgba(239,68,68,.35)}',
      '.mz-satir{display:flex;align-items:center;gap:.7rem;padding:.65rem .2rem;border-bottom:1px solid var(--br,#232333);cursor:pointer}',
      '.mz-satir .av{width:38px;height:38px;border-radius:50%;background:#6d28d9;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;flex-shrink:0}',
      '.mz-satir .av.misafir{background:#475569}.mz-satir .ic{flex:1;min-width:0}.mz-satir b{font-size:.86rem}.mz-satir small{display:block;font-size:.66rem;color:var(--mu,#99a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.mz-bos{text-align:center;color:var(--mu,#99a);font-size:.8rem;padding:1.6rem .5rem}',
      '.mz-cerceve{width:100%;height:78vh;border:1px solid var(--br,#2a2a3a);border-radius:16px;background:#fff}',
      '#mzSecici,#mzSayfa{position:fixed;inset:0;z-index:9100;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}',
      '#mzSecici .k,#mzSayfa .k{width:100%;max-width:520px;background:var(--s1,#14141f);border-radius:20px 20px 0 0;padding:1rem 1rem calc(1rem + env(safe-area-inset-bottom));max-height:86vh;overflow-y:auto}',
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
    return Promise.all([once(UMK + '/owner'), once(UMK + '/catalog/apps'), once(UMK + '/ozel')]).then(function(r){
      var uid = (firebase.auth().currentUser || {}).uid; V.sahip = !!(uid && r[0] === uid);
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
    var r1 = R(ON + 'cevrimici'), r2 = R(ON + 'uygulamaAyar');
    var f1 = function(s){ V.cevrimici = s.val() || {}; ciz(); }, f2 = function(s){ V.ayar = s.val() || {}; ciz(); };
    r1.on('value', f1, function(){}); r2.on('value', f2, function(){});
    dinleyiciler.push(function(){ r1.off('value', f1); r2.off('value', f2); });
  }
  function yukle(){ surumYukle().then(katalogYukle).then(function(){ ciz(); bekleyenBak(); sayilarYukle(); }); canliDinle(); }

  /* ── KONTROL ODASI ── */
  function durumOf(a){
    var s = V.surum[a.k] || {}, ay = V.ayar[a.k] || {}, simdi = Date.now();
    var bakim = (ay.bakim && !(ay.bakimBit && simdi >= ay.bakimBit)) || (ay.bakimBas && simdi >= ay.bakimBas && (!ay.bakimBit || simdi < ay.bakimBit));
    var cev = Object.keys(V.cevrimici[a.k] || {}).length;
    var d = { s: s, cev: cev, bugun: V.bugun[a.k], hata: V.hata[a.k] || 0, yorum: V.yorum[a.k] || 0, bekleyen: !!V.bekleyen[a.k], bakim: !!bakim, kapali: !!ay.kapali, zamanli: !!(ay.bakimBas && ay.bakimBas > simdi) };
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
    ic.innerHTML = '<div class="mz-ozet"><div><b>' + top.cev + '</b><small>Şu an çevrim içi</small></div><div><b style="' + (top.hata ? 'color:#f87171' : '') + '">' + top.hata + '</b><small>Açık hata</small></div><div><b style="' + (top.bekleyen ? 'color:#fbbf24' : '') + '">' + top.bekleyen + '</b><small>Bekleyen sürüm</small></div></div>' +
      (TEST ? '<div class="mz-rozet turuncu" style="margin:.4rem 0 0">TEST PANELİ · yalnızca test sürümleri ve test veritabanı</div>' : '') +
      '<div class="mz-baslik">Uygulamalar</div><div class="mz-kartlar">' + liste.map(kartHtml).join('') + '</div>';
    ic.querySelectorAll('[data-uyg]').forEach(function(b){ b.onclick = function(){ uygulamaAc(b.getAttribute('data-uyg')); }; });
  }

  /* ── UYGULAMA SAYFASI ── */
  function sayfaCiz(ic){
    var a = bul(secili); if (!a) { secili = null; return anaCiz(ic); }
    var sekmeler = [['genel', 'Genel'], ['surum', 'Sürümler']];
    if (a.tur === 'oyun') sekmeler.push(['cevrim', 'Çevrim içi'], ['oyuncu', 'Oyuncular']);
    if (!sekmeler.some(function(x){ return x[0] === sekme; })) sekme = 'genel';
    var d = durumOf(a);
    ic.innerHTML = '<div class="mz-sat" style="margin:.2rem 0 .7rem"><div style="display:flex;align-items:center;gap:.7rem;min-width:0"><img src="' + es(a.logo) + '" alt="" style="width:52px;height:52px;border-radius:14px" onerror="this.style.visibility=\'hidden\'">' +
      '<div style="min-width:0"><b style="font-size:1.05rem">' + es(a.ad) + '</b><small>' + (d.s.version ? 'Yayında sürüm ' + es(d.s.version) : 'Mağazada sürüm yok') + (a.site ? ' · <a href="' + es(a.site + (TEST && a.tur === 'oyun' ? 'test/' : '')) + '" target="_blank" rel="noopener" style="color:#a78bfa">' + (TEST && a.tur === 'oyun' ? 'test sürümünü aç' : 'siteyi aç') + '</a>' : '') + '</small></div></div></div>' +
      '<div class="mz-sekmeler">' + sekmeler.map(function(x){ return '<button type="button" data-s="' + x[0] + '" class="' + (x[0] === sekme ? 'on' : '') + '">' + x[1] + (x[0] === 'cevrim' && d.cev ? ' · ' + d.cev : '') + '</button>'; }).join('') + '</div><div id="mzGovde"></div>';
    ic.querySelectorAll('[data-s]').forEach(function(b){ b.onclick = function(){ sekme = b.getAttribute('data-s'); ciz(true); }; });
    var g = ic.querySelector('#mzGovde');
    ({ genel: genelCiz, surum: surumCiz, cevrim: cevrimCiz, oyuncu: oyuncuCiz })[sekme](g, a);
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
      '<span>GitHub</span><b>' + (d.bekleyen ? '<span style="color:#fbbf24">Yeni sürüm bekliyor</span>' : 'Güncel') + '</b></div>' +
      (V.sahip ? '' : '<small style="color:#fbbf24">Bu hesap Uygulama Merkezi\'nin sahibi değil; sürüm işlemleri için mağaza sahibi hesabıyla gir.</small>') + '</div>';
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
    if (secili && (sekme === 'genel' || sekme === 'oyuncu' || sekme === 'surum') && ekran.querySelector('#mzGovde') && ekran._son === secili + ':' + sekme && !hemen.zorla) { ustCiz(); return; }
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
    secili = k; sekme = 'genel'; ciz({ zorla: 1 }); ekran.scrollTop = 0;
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
