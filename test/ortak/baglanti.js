/* ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
   ORTAK BAĞLANTI PARÇASI (2026-11-30 · Admin Paneli yol haritası Adım 1: madde 1, 2, 37)
   Kullanıcı: "kullanıcı doğrudan oyuna giriş yapabiliyor, Puan Tablosu'ndaki test sürümü gibi oyun için bir giriş ekranı eklemedik".
   Her uygulamaya TEK SATIR:
     <script src="https://azataslan065-png.github.io/futbol-ligi/ortak/baglanti.js"
             data-uygulama="haykir" data-ad="HAYKIR!" data-logo="app-icon-192.png" data-surum="1.0.0" defer></script>
   Yaptıkları:
   1) GİRİŞ EKRANI: oyun açılınca önce giriş ekranı gelir (logo, ad, şifre, "beni hatırla", misafir olarak devam, sürüm).
   2) ORTAK HESAP: Puan Tablosu / SAHA ile AYNI hesap (ad + şifre). Hesap yoksa burada açılır, diğer uygulamalarda da geçerlidir.
      Şifre Firebase kimlik sisteminde durur, veritabanına yazılmaz (bkz. ortak.js SahaKimlik - e-posta türetmesi birebir aynı).
   3) ÇEVRİM İÇİ: oyuncu açıkken cevrimici/<uygulama>/<uid> kaydı tutulur (kapanınca silinir); oyunKayit/<uygulama>/<uid> içinde
      ilk/son giriş, oturum sayısı ve toplam süre birikir. Bunları yalnızca yönetici okur (Admin Paneli > çevrim içi, oyuncular).
   Test sürümü (adreste /test/ varsa) her şeyi test/ altında, ayrı hesaplarla yapar; gerçek veriye dokunmaz.
   İnternet yoksa ya da Firebase yüklenemezse oyun ENGELLENMEZ: çevrim dışı devam edilir.
   Uygulamanın kullanabileceği arayüz: window.Baglanti = { hazir (Promise), oyuncu, ekran(ad), cikis(), girisAc(),
     skorEkle(miktar, {seviye}), skor(puan), skorTablosu(tablo, n), tabloAc(), geriBildirim(), etkinlikler(), carpan(alan),
     ayar(ad, varsayilan), ayarlar, gizli(ad) }
   ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if (window.Baglanti) return;
  var betik = document.currentScript || document.querySelector('script[data-uygulama][src*="baglanti.js"]');
  var oz = function(n, v){ return (betik && betik.getAttribute('data-' + n)) || v; };
  var UYG = oz('uygulama', ''), AD = oz('ad', UYG), LOGO = oz('logo', ''), SURUM = oz('surum', ''), RENK = oz('renk', '#6d28d9');
  if (!/^[a-z0-9-]{2,30}$/.test(UYG)) { console.warn('baglanti.js: data-uygulama eksik ya da geçersiz'); return; }
  var TEST = /\/test\//.test(location.pathname) || oz('kanal', '') === 'test' ||
    (function(){ try { return !!(window.YKAndroid && YKAndroid.kanal && YKAndroid.kanal() === 'test'); } catch (e) { return false; } })();
  var ON = TEST ? 'test/' : '';
  var SDK = 'https://www.gstatic.com/firebasejs/10.12.0/';
  var CFG = { apiKey: 'AIzaSyDzWf2yD0rlOUJCSHkHJg-JLvBssX1dNUY', authDomain: 'superlig-208e3.firebaseapp.com',
    databaseURL: 'https://superlig-208e3-default-rtdb.europe-west1.firebasedatabase.app', projectId: 'superlig-208e3',
    storageBucket: 'superlig-208e3.firebasestorage.app', messagingSenderId: '879221404148', appId: '1:879221404148:web:daae84d7187311400209a1' };
  var LS = 'baglanti:' + (TEST ? 'test:' : '') ;
  var ls = { al: function(k){ try { return localStorage.getItem(LS + k); } catch (e) { return null; } },
             yaz: function(k, v){ try { v == null ? localStorage.removeItem(LS + k) : localStorage.setItem(LS + k, v); } catch (e) {} } };

  /* ── HATA YAKALAMA (Adım 3 · madde 20): sayfadaki yakalanmamış hatalar hatalar/<uygulama>/ altına düşer (Admin Paneli > Merkez > Hatalar).
        Aynı hata oturumda bir kez, günde en çok 20 kayıt; giriş yapılmadan önceki hatalar kuyrukta bekler. ── */
  var hataKuyruk = [], hataGorulen = {}, hataSayi = 0;
  function hataYakala(mesaj, yer, yigin){
    mesaj = String(mesaj || '').slice(0, 500); if (!mesaj || /^Script error\.?$/i.test(mesaj)) return;
    yer = String(yer || '').replace(location.origin, '').slice(0, 300);
    var imza = (function(t){ var h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return 'h' + (h >>> 0).toString(36); })(mesaj + '|' + yer.replace(/:\d+$/, ''));
    if (hataGorulen[imza] || hataSayi >= 10) return; hataGorulen[imza] = 1; hataSayi++;
    hataKuyruk.push({ mesaj: mesaj, yer: yer, yigin: String(yigin || '').slice(0, 2000), imza: imza, t: Date.now() });
    if (typeof hataGonder === 'function') hataGonder();
  }
  window.addEventListener('error', function(e){ if (e && e.message) hataYakala(e.message, (e.filename || '') + (e.lineno ? ':' + e.lineno : ''), e.error && e.error.stack); });
  window.addEventListener('unhandledrejection', function(e){ var r = e && e.reason; hataYakala('Promise: ' + (r && (r.message || r.code) || r), '', r && r.stack); });

  var hazirCoz; var B = window.Baglanti = { uygulama: UYG, test: TEST, oyuncu: null, hazir: new Promise(function(r){ hazirCoz = r; }) };
  var app = null, auth = null, db = null, ekranAdi = 'açılış';

  /* ── SAHA KİMLİK İLE BİREBİR AYNI e-posta türetmesi (ortak.js SahaKimlik.eposta) ── */
  function sha256(ascii){
    function rr(v, n){ return (v >>> n) | (v << (32 - n)); }
    var K = [], H = [], i, j, isPrime = {}, c = 0, n;
    for (n = 2; c < 64; n++){ if (!isPrime[n]){ for (i = 0; i < 313; i += n) isPrime[i] = n; H[c] = (Math.pow(n, .5) * 4294967296) | 0; K[c++] = (Math.pow(n, 1/3) * 4294967296) | 0; } }
    H = H.slice(0, 8);
    var bytes = unescape(encodeURIComponent(ascii)), L = bytes.length * 8, words = [];
    bytes += '\x80'; while (bytes.length % 64 - 56) bytes += '\x00';
    for (i = 0; i < bytes.length; i++){ j = bytes.charCodeAt(i); words[i >> 2] |= j << ((3 - i) % 4) * 8; }
    words[words.length] = (L / 4294967296) | 0; words[words.length] = L;
    for (j = 0; j < words.length;){
      var w = words.slice(j, j += 16), old = H.slice(0);
      for (i = 0; i < 64; i++){
        var w15 = w[i - 15], w2 = w[i - 2], a = H[0], e = H[4];
        var t1 = H[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & H[5]) ^ (~e & H[6])) + K[i]
          + (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & H[1]) ^ (a & H[2]) ^ (H[1] & H[2]));
        H = [(t1 + t2) | 0].concat(H); H[4] = (H[4] + t1) | 0; H.length = 8;
      }
      for (i = 0; i < 8; i++) H[i] = (H[i] + old[i]) | 0;
    }
    var out = ''; for (i = 0; i < 8; i++) for (j = 3; j + 1; j--){ var b = (H[i] >> (j * 8)) & 255; out += (b < 16 ? '0' : '') + b.toString(16); }
    return out;
  }
  var eposta = function(profil, surum){ return 'u' + sha256((TEST ? 'test' : 'kok') + '|' + profil + '|' + (Number(surum) || 0)).slice(0, 32) + '@saha-lig.app'; };
  var sifre = function(pw){ return 'SAHA·' + String(pw == null ? '' : pw); };
  // Puan Tablosu ile aynı profil anahtarı: "Azat Aslan" → v_azat_aslan
  var profilOf = function(ad){ return 'v_' + String(ad).trim().replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/[^a-z0-9çğıöşü]/g, '_'); };
  var sure = function(p, ms){ return Promise.race([p, new Promise(function(_, r){ setTimeout(function(){ r({ code: 'zaman-asimi' }); }, ms || 15000); })]); };

  /* ── Firebase (yalnız gerekenler; sayfada başka Firebase varsa ona dokunulmaz: ayrı adlı uygulama) ── */
  function yukle(src){ return new Promise(function(ok, no){ var s = document.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = function(){ no(new Error('yüklenemedi: ' + src)); }; document.head.appendChild(s); }); }
  function firebaseHazirla(){
    var once = (window.firebase && firebase.apps) ? Promise.resolve() : yukle(SDK + 'firebase-app-compat.js');
    return sure(once.then(function(){
      var ek = [];
      if (!firebase.auth) ek.push(yukle(SDK + 'firebase-auth-compat.js'));
      if (!firebase.database) ek.push(yukle(SDK + 'firebase-database-compat.js'));
      return Promise.all(ek);
    }).then(function(){
      try { app = firebase.app('baglanti'); } catch (e) { app = firebase.initializeApp(CFG, 'baglanti'); }
      auth = app.auth(); db = app.database();
      return auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(function(){});
    }), 20000);
  }
  var ref = function(y){ return db.ref(ON + y); };

  /* ── GİRİŞ EKRANI ── */
  var kok = null, durum = { adim: 'yukleniyor', ad: '', profil: '', kayit: null };
  function stil(){
    if (document.getElementById('bgStil')) return; stilVar = true;
    var s = document.createElement('style'); s.id = 'bgStil';
    s.textContent =
      '#bgEkran{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:calc(20px + env(safe-area-inset-top)) 20px calc(20px + env(safe-area-inset-bottom));' +
        'background:radial-gradient(120% 80% at 50% 0%,' + RENK + '55,transparent 60%),#0b0b14;color:#f1f5f9;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow-y:auto;-webkit-tap-highlight-color:transparent}' +
      '#bgEkran *{box-sizing:border-box}#bgEkran .k{width:100%;max-width:360px;text-align:center}' +
      '#bgEkran .logo{width:96px;height:96px;border-radius:26px;margin:0 auto 14px;display:block;object-fit:cover;box-shadow:0 10px 40px ' + RENK + '88}' +
      '#bgEkran h1{font-size:26px;font-weight:900;margin:0 0 4px;letter-spacing:.2px}#bgEkran .alt{color:#a5a9c0;font-size:13.5px;margin:0 0 20px}' +
      '#bgEkran .kutu{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:20px;padding:16px;text-align:left}' +
      '#bgEkran label{display:block;font-size:12px;font-weight:700;color:#a5a9c0;margin:0 0 6px 2px}' +
      '#bgEkran input[type=text],#bgEkran input[type=password]{width:100%;height:48px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.35);color:#fff;font:inherit;font-size:16px;padding:0 14px;outline:none}' +
      '#bgEkran input:focus{border-color:' + RENK + '}#bgEkran .alan{margin-bottom:12px}' +
      '#bgEkran .hat{display:flex;align-items:center;gap:8px;font-size:13px;color:#cbd0e4;margin:2px 0 12px}#bgEkran .hat input{width:18px;height:18px;accent-color:' + RENK + '}' +
      '#bgEkran .btn{width:100%;min-height:50px;border:0;border-radius:999px;background:' + RENK + ';color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer}' +
      '#bgEkran .btn:disabled{opacity:.6}#bgEkran .ikinci{background:transparent;border:1px solid rgba(255,255,255,.2);color:#e2e6f5;margin-top:10px;font-weight:700}' +
      '#bgEkran .bag{background:none;border:0;color:#c4b5fd;font:inherit;font-size:13px;font-weight:700;margin-top:12px;cursor:pointer;text-decoration:underline}' +
      '#bgEkran .hata{color:#fca5a5;font-size:13px;min-height:18px;margin:8px 0 0;text-align:center}' +
      '#bgEkran .bilgi{color:#cbd0e4;font-size:13px;margin:0 0 12px;text-align:center}' +
      '#bgEkran .surum{margin-top:18px;font-size:11.5px;color:#7d8199}' +
      '#bgEkran .don{width:34px;height:34px;border-radius:50%;border:3px solid rgba(255,255,255,.15);border-top-color:' + RENK + ';margin:14px auto;animation:bgDon .8s linear infinite}' +
      '@keyframes bgDon{to{transform:rotate(360deg)}}' +
      '#bgSelam{position:fixed;left:50%;top:calc(30px + env(safe-area-inset-top));transform:translateX(-50%);z-index:2147483000;background:rgba(20,20,32,.92);color:#fff;' +
        'font:600 14px system-ui,-apple-system,sans-serif;padding:10px 16px;border-radius:999px;box-shadow:0 6px 24px rgba(0,0,0,.4);transition:opacity .4s}' +
      '#bgPerde{position:fixed;inset:0;z-index:2147483400;display:flex;align-items:center;justify-content:center;padding:24px;background:#0b0b14;color:#f1f5f9;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:center}' +
      '#bgPerde .k{max-width:420px}#bgPerde img{width:84px;height:84px;border-radius:22px;margin-bottom:14px}#bgPerde h2{font-size:22px;margin:0 0 8px;font-weight:800}#bgPerde p{margin:0;color:#cbd5e1;white-space:pre-line}' +
      '#bgBant{position:fixed;left:0;right:0;top:0;z-index:2147482500;display:flex;align-items:center;gap:10px;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;background:' + RENK + ';color:#fff;font:600 14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.3)}' +
      '#bgBant span{flex:1;min-width:0}#bgBant button{flex-shrink:0;background:rgba(255,255,255,.22);border:0;color:#fff;border-radius:999px;width:28px;height:28px;font-size:16px;cursor:pointer}' +
      '#bgKutu{position:fixed;inset:0;z-index:2147483300;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.6);font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '#bgKutu .k{width:100%;max-width:380px;background:#17172a;color:#f1f5f9;border-radius:22px;padding:20px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.5)}' +
      '#bgKutu img{max-width:100%;border-radius:14px;margin-bottom:12px}#bgKutu h3{margin:0 0 8px;font-size:19px}#bgKutu p{margin:0 0 16px;color:#cbd5e1;white-space:pre-line}' +
      '#bgKutu .uyari h3{color:#fbbf24}#bgKutu button{width:100%;min-height:46px;border:0;border-radius:999px;background:' + RENK + ';color:#fff;font:inherit;font-weight:800;cursor:pointer}';
    document.head.appendChild(s);
  }
  var es = function(t){ return String(t == null ? '' : t).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function ciz(){
    if (!kok) return;
    var d = durum, ic = '';
    var bas = (LOGO ? '<img class="logo" src="' + es(LOGO) + '" alt="" onerror="this.style.display=\'none\'">' : '') + '<h1>' + es(AD) + '</h1>';
    if (d.adim === 'yukleniyor') ic = '<p class="alt">Bağlanılıyor…</p><div class="don"></div>';
    else if (d.adim === 'ad') ic = '<p class="alt">Devam etmek için adını gir</p><div class="kutu">' +
      '<div class="alan"><label for="bgAd">Adın</label><input type="text" id="bgAd" maxlength="30" autocomplete="username" autocapitalize="words" value="' + es(d.ad) + '" placeholder="Adını yaz…"></div>' +
      '<button class="btn" id="bgDevam">Devam</button><p class="hata" id="bgHata"></p></div>' +
      (misafirAcik() ? '<button class="btn ikinci" id="bgMisafir">Misafir olarak devam et</button>' : '') +
      '<p class="alt" style="margin-top:12px;font-size:12px">Puan Tablosu ve SAHA hesabınla da girebilirsin.</p>';
    else if (d.adim === 'sifre' || d.adim === 'yeni') ic = '<p class="alt">' + (d.adim === 'yeni' ? 'Yeni hesap: ' : 'Hoş geldin, ') + '<b>' + es(d.ad) + '</b></p><div class="kutu">' +
      (d.adim === 'yeni' ? '<p class="bilgi">Bu adla bir hesap yok. Bir şifre belirle; bu hesap diğer uygulamalarda da geçerli olur.</p>' : '') +
      '<div class="alan"><label for="bgSifre">' + (d.adim === 'yeni' ? 'Şifre belirle (en az 4 karakter)' : 'Şifre') + '</label><input type="password" id="bgSifre" autocomplete="' + (d.adim === 'yeni' ? 'new-password' : 'current-password') + '" placeholder="Şifreni yaz…"></div>' +
      (d.adim === 'yeni' ? '<div class="alan"><label for="bgSifre2">Şifre (tekrar)</label><input type="password" id="bgSifre2" autocomplete="new-password" placeholder="Şifreni tekrar yaz…"></div>' : '') +
      '<label class="hat"><input type="checkbox" id="bgHatirla"' + (ls.al('hatirlama') === '0' ? '' : ' checked') + '>Beni hatırla</label>' +
      '<button class="btn" id="bgGiris">' + (d.adim === 'yeni' ? 'Hesap oluştur' : 'Giriş yap') + '</button><p class="hata" id="bgHata"></p></div>' +
      '<button class="bag" id="bgGeri">← Başka bir ad</button>';
    else if (d.adim === 'tasinmamis') ic = '<div class="kutu"><p class="bilgi"><b>' + es(d.ad) + '</b> hesabı henüz yeni giriş sistemine taşınmamış. Önce Puan Tablosu\'na bu adla bir kez giriş yap, sonra burada da girebilirsin.</p>' +
      '<button class="btn" id="bgGeri2">Tamam</button></div>' + (misafirAcik() ? '<button class="btn ikinci" id="bgMisafir">Misafir olarak devam et</button>' : '');
    else if (d.adim === 'cevrimdisi') ic = '<p class="alt">İnternete bağlanılamadı. Çevrim dışı devam edebilirsin; giriş, internet gelince yapılır.</p>' +
      '<button class="btn" id="bgCevrimdisi">Çevrim dışı devam et</button><button class="btn ikinci" id="bgTekrar">Tekrar dene</button>';
    kok.innerHTML = '<div class="k">' + bas + ic + '<div class="surum">' + (TEST ? 'TEST · ' : '') + (SURUM ? 'Sürüm ' + es(SURUM) : '') + '</div></div>';
    var $ = function(id){ return document.getElementById(id); };
    if ($('bgDevam')) { $('bgDevam').onclick = adDevam; $('bgAd').onkeydown = function(e){ if (e.key === 'Enter') adDevam(); }; setTimeout(function(){ try { $('bgAd').focus(); } catch (e) {} }, 50); }
    if ($('bgGiris')) { $('bgGiris').onclick = sifreDevam; ['bgSifre', 'bgSifre2'].forEach(function(i){ if ($(i)) $(i).onkeydown = function(e){ if (e.key === 'Enter') sifreDevam(); }; }); setTimeout(function(){ try { $('bgSifre').focus(); } catch (e) {} }, 50); }
    if ($('bgMisafir')) $('bgMisafir').onclick = misafir;
    if ($('bgGeri')) $('bgGeri').onclick = function(){ durum.adim = 'ad'; durum.eski = false; ciz(); };
    if ($('bgGeri2')) $('bgGeri2').onclick = function(){ durum.adim = 'ad'; ciz(); };
    if ($('bgCevrimdisi')) $('bgCevrimdisi').onclick = function(){ bitir({ ad: ls.al('ad') || 'Oyuncu', misafir: true, cevrimdisi: true }); };
    if ($('bgTekrar')) $('bgTekrar').onclick = basla;
  }
  function misafirAcik(){ try { return !(B.ayar && B.ayar('misafirKapali', false) === true); } catch (e) { return true; } }
  function hata(t){ var e = document.getElementById('bgHata'); if (e) e.textContent = t || ''; }
  function mesgul(v){ ['bgDevam', 'bgGiris', 'bgMisafir'].forEach(function(i){ var b = document.getElementById(i); if (b) { b.disabled = v; if (v) b.dataset.y = b.textContent, b.textContent = 'Lütfen bekleyin…'; else if (b.dataset.y) b.textContent = b.dataset.y; } }); }
  function ekranAc(){
    if (!document.body) { document.addEventListener('DOMContentLoaded', ekranAc); return; }
    stil(); kok = document.createElement('div'); kok.id = 'bgEkran'; kok.setAttribute('role', 'dialog'); kok.setAttribute('aria-label', AD + ' giriş');
    // oyunun dokunma/klavye olayları giriş ekranının arkasına geçmesin
    ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'click'].forEach(function(t){ kok.addEventListener(t, function(e){ e.stopPropagation(); }, false); });
    document.body.appendChild(kok); ciz();
  }

  function adDevam(){
    var ham = (document.getElementById('bgAd').value || '').trim(), ad = ham.replace(/\s+/g, ' ');
    if (ad.length < 2) return hata('Adın en az 2 harf olmalı.');
    durum.ad = ad; durum.profil = profilOf(ham); mesgul(true);   // anahtar Puan Tablosu'yla birebir aynı (boşluklar dahil)
    var oturum = auth.currentUser ? Promise.resolve() : auth.signInAnonymously();   // profili okumak için kurallar oturum ister
    oturum.then(function(){ return sure(ref('userProfiles/' + durum.profil).once('value')); }).then(function(sn){
      var v = sn.val(); durum.kayit = v; mesgul(false);
      if (v && v.name) durum.ad = String(v.name);   // görünen ad hesaptaki addır (yazılış farkı önemsiz)
      if (!v) durum.adim = 'yeni';
      else if (v.authEposta) durum.adim = 'sifre';
      else if ((v.password || v.tempPassword) && !TEST) { durum.adim = 'sifre'; durum.eski = true; }   // kök: Puan Tablosu'nun eski şifresiyle giriş, hesap burada yeni sisteme taşınır
      else if (v.password || v.tempPassword) durum.adim = 'tasinmamis';
      else durum.adim = 'yeni';      // şifresiz eski kayıt: şifre belirlenerek yeni sisteme alınır
      ciz();
    }, function(e){ mesgul(false); hata('Bağlanılamadı (' + (e && (e.code || e.message)) + '). İnternetini kontrol et.'); });
  }
  function sifreDevam(){
    var s1 = document.getElementById('bgSifre').value || '', s2El = document.getElementById('bgSifre2');
    var hatirla = document.getElementById('bgHatirla').checked;
    ls.yaz('hatirlama', hatirla ? '1' : '0');
    if (s1.length < 4) return hata('Şifre en az 4 karakter olmalı.');
    if (s2El && s2El.value !== s1) return hata('Şifreler aynı değil.');
    mesgul(true);
    var kalici = auth.setPersistence(hatirla ? firebase.auth.Auth.Persistence.LOCAL : firebase.auth.Auth.Persistence.SESSION).catch(function(){});
    var is = durum.adim === 'yeni' ? kalici.then(function(){ return olustur(s1); })
      : durum.eski ? kalici.then(function(){   // eski (taşınmamış) hesap: şifre Puan Tablosu'ndaki şifreyle aynıysa ortak hesap açılır
          var k = durum.kayit || {}; if (s1 !== String(k.password == null ? '' : k.password) && s1 !== String(k.tempPassword == null ? '' : k.tempPassword)) throw { code: 'wrong-password' };
          return olustur(s1); })
      : kalici.then(function(){ return girisYap(s1); });
    is.then(function(){ mesgul(false); }, function(e){
      mesgul(false); var k = String((e && (e.code || e.message)) || '');
      hata(/wrong-password|invalid-credential|invalid-login|user-not-found/.test(k) ? 'Şifre yanlış.' : /network|zaman-asimi/.test(k) ? 'Bağlanılamadı, internetini kontrol et.' :
           /too-many/.test(k) ? 'Çok fazla deneme yapıldı, biraz sonra tekrar dene.' : 'Olmadı: ' + k);
    });
  }
  function girisYap(pw){
    var e0 = durum.kayit.authEposta;
    return sure(auth.signInWithEmailAndPassword(e0, sifre(pw))).then(function(c){
      var uid = c.user.uid;
      return ref('kimlik/' + uid).set({ p: durum.profil, ts: Date.now() }).catch(function(){}).then(function(){ return girdi(uid, false); });
    });
  }
  // SahaKimlik.olustur ile aynı sıra: hesap → profil (authEposta, authUid) → kimlik bağı
  function olustur(pw){
    function dene(s, kalan){
      var e0 = eposta(durum.profil, s);
      return sure(auth.createUserWithEmailAndPassword(e0, sifre(pw))).then(function(c){ return { c: c, e0: e0, s: s }; }, function(e){
        if (String(e && e.code).indexOf('email-already-in-use') === -1 || kalan <= 0) throw e;
        return sure(auth.signInWithEmailAndPassword(e0, sifre(pw))).then(function(c){ return { c: c, e0: e0, s: s }; }, function(){ return dene(s + 1, kalan - 1); });
      });
    }
    var ilk = Number(durum.kayit && durum.kayit.authSurum) || 0;
    return dene(ilk, 6).then(function(r){
      var uid = r.c.user.uid, simdi = Date.now();
      var p = { authEposta: r.e0, authSurum: r.s, authUid: uid, authTs: simdi };
      if (!durum.kayit) { p.name = durum.ad; p.createdAt = simdi; p.ilkUygulama = UYG; }
      return ref('userProfiles/' + durum.profil).update(p)
        .then(function(){ return ref('kimlik/' + uid).set({ p: durum.profil, ts: simdi }); })
        .then(function(){ return girdi(uid, false); });
    });
  }
  function misafir(){
    mesgul(true);
    var is = auth.currentUser && auth.currentUser.isAnonymous ? Promise.resolve(auth.currentUser) : sure(auth.signInAnonymously()).then(function(c){ return c.user; });
    is.then(function(u){ ls.yaz('misafir', '1'); mesgul(false); return girdi(u.uid, true); }, function(e){ mesgul(false); hata('Bağlanılamadı (' + (e && (e.code || e.message)) + ').'); });
  }
  function girdi(uid, misafirMi){
    var ad = misafirMi ? 'Misafir' : durum.ad;
    ls.yaz('ad', misafirMi ? null : ad); ls.yaz('profil', misafirMi ? null : durum.profil); ls.yaz('misafir', misafirMi ? '1' : null);
    bitir({ uid: uid, ad: ad, profil: misafirMi ? '' : durum.profil, misafir: misafirMi });
  }

  /* ── GİRİŞTEN SONRA: çevrim içi ve oyun kaydı ── */
  var cihaz = (function(){ var u = navigator.userAgent || ''; var m = u.match(/Android [\d.]+; ([^;)]+)/); return ((m ? m[1] : (/iPhone|iPad/.test(u) ? 'iOS' : 'Tarayıcı')) + (/; wv\)|Version\/[\d.]+ Chrome/.test(u) ? ' · uygulama' : '')).slice(0, 80); })();
  var basT = Date.now(), toplanan = 0, cevRef = null, nabiz = null, dinleniyor = false;
  function bitir(o){
    B.oyuncu = o;
    if (kok) { var k = kok; kok = null; k.style.transition = 'opacity .3s'; k.style.opacity = '0'; setTimeout(function(){ k.remove(); }, 320); }
    selam(o.misafir ? (o.cevrimdisi ? 'Çevrim dışı oynuyorsun' : 'Misafir olarak oynuyorsun') : 'Hoş geldin, ' + o.ad);
    try { window.dispatchEvent(new CustomEvent('baglanti:giris', { detail: o })); } catch (e) {}
    if (hazirCoz) { hazirCoz(o); hazirCoz = null; }
    if (o.uid && db) { izle(o); oyuncuDinle(o); if (!dinleniyor) { dinleniyor = true; etkinlikDinle(); bildirimDinle(); } ozelDinle(); hataGonder(); bekleyenSkor(); }
    ayarUygula();
  }
  function selam(t){
    if (!document.body) return;
    var e = document.createElement('div'); e.id = 'bgSelam'; e.textContent = t; document.body.appendChild(e);
    setTimeout(function(){ e.style.opacity = '0'; setTimeout(function(){ e.remove(); }, 450); }, 2200);
  }
  function izle(o){
    var t0 = Date.now();
    cevRef = ref('cevrimici/' + UYG + '/' + o.uid);
    var kayitRef = ref('oyunKayit/' + UYG + '/' + o.uid);
    var cev = function(){ return { ad: o.ad.slice(0, 40), ekran: String(ekranAdi).slice(0, 60), surum: String(SURUM).slice(0, 30), cihaz: cihaz, misafir: !!o.misafir, profil: (o.profil || '').slice(0, 80), t: firebase.database.ServerValue.TIMESTAMP }; };
    // bağlantı her kurulduğunda (internet gidip gelse de) kayıt yeniden yazılır, kopunca sunucu kendisi siler
    db.ref('.info/connected').on('value', function(sn){
      if (sn.val() !== true) return;
      cevRef.onDisconnect().remove().then(function(){ return cevRef.set(cev()); }).catch(function(){});
    });
    kayitRef.transaction(function(k){
      k = k || { ilk: t0, oturum: 0, sure: 0 };
      k.ad = o.ad.slice(0, 40); k.profil = (o.profil || '').slice(0, 80); k.misafir = !!o.misafir; k.son = t0; k.oturum = (k.oturum || 0) + 1;
      k.surum = String(SURUM).slice(0, 30); k.cihaz = cihaz; k.t = t0; if (!k.ilk) k.ilk = t0; if (k.sure == null) k.sure = 0;
      return k;
    }).catch(function(){});
    basT = Date.now(); toplanan = 0;
    var sureYaz = function(){
      var simdi = Date.now(), ek = Math.round((simdi - basT) / 1000); basT = simdi;
      if (ek <= 0 || ek > 3600) return;
      kayitRef.transaction(function(k){ if (!k) return k; k.sure = (k.sure || 0) + ek; k.son = simdi; k.t = simdi; return k; }).catch(function(){});
    };
    nabiz = setInterval(function(){ if (!document.hidden) { sureYaz(); cevRef.update({ t: firebase.database.ServerValue.TIMESTAMP, ekran: String(ekranAdi).slice(0, 60) }).catch(function(){}); } }, 60000);
    document.addEventListener('visibilitychange', function(){
      if (document.hidden) { sureYaz(); cevRef.remove().catch(function(){}); }
      else { basT = Date.now(); cevRef.onDisconnect().remove().then(function(){ return cevRef.set(cev()); }).catch(function(){}); }
    });
    window.addEventListener('pagehide', function(){ sureYaz(); });
  }

  /* ── YÖNETİCİ AYARLARI (Admin Paneli > Merkez > uygulama > Genel): bakım (anında ya da zamanlı), kullanıma kapalı,
        duyuru bandı, açılışta bir kerelik tam ekran duyuru. uygulamaAyar/<uygulama> herkese okunur; giriş ekranından önce de geçerlidir. ── */
  var ayar = (function(){ try { return JSON.parse(ls.al('ayar') || '{}') || {}; } catch (e) { return {}; } })(), engelKaydi = null;
  function perde(baslik, metin){
    if (!document.body) return;
    var e = document.getElementById('bgPerde');
    if (!e) { if (!kok) stil2(); e = document.createElement('div'); e.id = 'bgPerde'; document.body.appendChild(e); }
    e.innerHTML = '<div class="k">' + (LOGO ? '<img src="' + es(LOGO) + '" alt="" onerror="this.style.display=\'none\'">' : '') + '<h2></h2><p></p></div>';
    e.querySelector('h2').textContent = baslik; e.querySelector('p').textContent = metin || '';
  }
  // "1.0.9" < "1.0.10" · "2026-11-30-A" < "2026-11-30-B": sayı parçaları sayı olarak, diğerleri yazı olarak karşılaştırılır
  function surumKarsi(x, y){ var a = String(x).split(/[^0-9A-Za-z]+/), b = String(y).split(/[^0-9A-Za-z]+/);
    for (var i = 0; i < Math.max(a.length, b.length); i++) { var p = a[i] || '0', q = b[i] || '0'; var c = /^\d+$/.test(p) && /^\d+$/.test(q) ? Number(p) - Number(q) : (p < q ? -1 : p > q ? 1 : 0); if (c) return c < 0 ? -1 : 1; }
    return 0; }
  var stilVar = false; function stil2(){ if (!stilVar && !document.getElementById('bgStil')) stil(); }
  function kaldir(id){ var e = document.getElementById(id); if (e) e.remove(); }
  function tarihYaz(ms){ try { return new Date(ms).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function ayarUygula(){
    if (!document.body) { document.addEventListener('DOMContentLoaded', ayarUygula); return; }
    var a = ayar || {}, simdi = B.simdi ? B.simdi() : Date.now();   // sunucu saati: tarihi ileri alarak bakım/engel bitmiş sayılmaz
    var enAz = B.ayar ? String(B.ayar('enDusukSurum', '') || '') : '';
    if (enAz && SURUM && surumKarsi(SURUM, enAz) < 0) { perde('Güncelleme gerekli', 'Bu sürüm artık kullanılmıyor. Lütfen Uygulama Merkezi\'nden güncelleyin.'); return; }
    var zamanli = a.bakimBas && simdi >= a.bakimBas && (!a.bakimBit || simdi < a.bakimBit);
    var bakim = (a.bakim && !(a.bakimBit && simdi >= a.bakimBit)) || zamanli;
    var eng = engelKaydi && (!engelKaydi.bitis || simdi < engelKaydi.bitis);
    if (bakim) perde('Bakımdayız', (a.bakimMesaj || 'Kısa bir süre sonra tekrar dene.') + (a.bakimBit ? '\n\nTahmini bitiş: ' + tarihYaz(a.bakimBit) : ''));
    else if (a.kapali) perde('Şu an kullanıma kapalı', a.kapaliMesaj || '');
    else if (eng) perde('Hesabın engellendi', (engelKaydi.neden ? 'Sebep: ' + engelKaydi.neden : '') + (engelKaydi.bitis ? '\nBitiş: ' + tarihYaz(engelKaydi.bitis) : ''));
    else kaldir('bgPerde');
    // duyuru bandı: kullanıcı kapatabilir; metin değişince yeniden çıkar
    var metin = a.duyuruAcik && a.duyuru ? String(a.duyuru) : '';
    if (!metin || ls.al('bantKapali') === metin) kaldir('bgBant');
    else {
      stil2(); var b = document.getElementById('bgBant');
      if (!b) { b = document.createElement('div'); b.id = 'bgBant'; b.setAttribute('role', 'status'); b.innerHTML = '<span></span><button type="button" aria-label="Kapat">×</button>'; document.body.appendChild(b); }
      b.querySelector('span').textContent = metin;
      b.querySelector('button').onclick = function(){ ls.yaz('bantKapali', metin); kaldir('bgBant'); };
    }
    // tam ekran duyuru: giriş yapıldıktan sonra, her duyuru (id) bir kez
    var t = a.tamEkran;
    if (B.oyuncu && t && t.acik && t.id && ls.al('tamEkran') !== t.id && !document.getElementById('bgKutu') && !kutuSira.some(function(x){ return x[6] === t.id; }))
      kutu('mesaj', t.baslik || 'Duyuru', t.metin || '', t.gorsel, t.dugme, function(){ ls.yaz('tamEkran', t.id); }, t.id);
  }
  var kutuSira = [];   // aynı anda tek kutu: duyuru ve mesajlar sırayla gösterilir
  function kutu(tur, baslik, metin, gorsel, dugme, kapaninca){
    if (document.getElementById('bgKutu')) { kutuSira.push([].slice.call(arguments)); return; }
    stil2(); var e = document.createElement('div'); e.id = 'bgKutu';
    e.innerHTML = '<div class="k ' + (tur === 'uyari' ? 'uyari' : '') + '">' + (gorsel ? '<img src="' + es(gorsel) + '" alt="">' : '') + '<h3></h3><p></p><button type="button"></button></div>';
    e.querySelector('h3').textContent = baslik; e.querySelector('p').textContent = metin; e.querySelector('button').textContent = dugme || 'Tamam';
    ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'click'].forEach(function(x){ e.addEventListener(x, function(ev){ ev.stopPropagation(); }, false); });
    e.querySelector('button').onclick = function(){ e.remove(); if (kapaninca) kapaninca(); var s2 = kutuSira.shift(); if (s2) kutu.apply(null, s2); setTimeout(ayarUygula, 50); };
    document.body.appendChild(e);
  }
  function ayarDinle(){
    db.ref(ON + 'uygulamaAyar/' + UYG).on('value', function(sn){ ayar = sn.val() || {}; ls.yaz('ayar', JSON.stringify(ayar)); ayarUygula(); }, function(){});
  }
  setInterval(ayarUygula, 30000);   // zamanlı bakımın başlangıç/bitişi
  // giriş yapan oyuncu: engel ve yöneticiden gelen mesajlar
  function oyuncuDinle(o){
    db.ref(ON + 'oyunEngel/' + UYG + '/' + o.uid).on('value', function(sn){ engelKaydi = sn.val(); ayarUygula(); }, function(){});
    db.ref(ON + 'oyuncuMesaj/' + UYG + '/' + o.uid).on('child_added', function(sn){
      var m = sn.val(); if (!m || m.okundu) return;
      kutu(m.tur, m.tur === 'uyari' ? 'Uyarı' : 'Yöneticiden mesaj', m.metin || '', '', 'Tamam', function(){ sn.ref.child('okundu').set(Date.now()).catch(function(){}); });
    }, function(){});
  }

  /* ── HATA KAYDI GÖNDERİMİ ── */
  function hataGonder(){
    var o = B.oyuncu; if (!o || !o.uid || !db || !hataKuyruk.length) return;
    var gun = new Date().toISOString().slice(0, 10), say = ls.al('hataGun') === gun ? Number(ls.al('hataSay')) || 0 : 0;
    while (hataKuyruk.length) {
      var h = hataKuyruk.shift(); if (say >= 20) continue; say++;
      h.uid = o.uid; h.ad = String(o.ad || '').slice(0, 40); h.surum = String(SURUM).slice(0, 30); h.cihaz = cihaz; h.ekran = String(ekranAdi).slice(0, 40);
      ref('hatalar/' + UYG).push(h).catch(function(){});
    }
    ls.yaz('hataGun', gun); ls.yaz('hataSay', String(say));
  }

  /* ── SKOR TABLOLARI (madde 18): skor/<uygulama>/<tablo>/<uid> = { puan, ad, seviye, t }
        tablolar: tum (tüm zamanlar), h-YYYY-HH (hafta), g-YYYYMMDD (gün), e-<etkinlik> (süren etkinlik). Puan yalnızca artar.
        B.skorEkle(miktar)  → puanı tüm tablolarda artırır (bölüm/seviye oyunları)
        B.skor(puan)        → yalnızca daha yüksekse yazar (rekor oyunları)
        Misafir oyuncular tabloya yazılmaz. İnternet yoksa birikir, bağlanınca gönderilir. ── */
  var iki = function(n){ return (n < 10 ? '0' : '') + n; };
  function haftaNo(d){ var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); var g = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - g); var y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return { y: t.getUTCFullYear(), h: Math.ceil(((t - y0) / 86400000 + 1) / 7) }; }
  /* SAAT HİLESİNE KARŞI (2026-11-30-E): gün/hafta tabloları ve etkinlik süreleri cihaz saatine değil SUNUCU saatine (Türkiye günü)
     göre hesaplanır; kural da skor kaydının zamanını sunucu saatiyle (t = now) ister, bir seferde en çok 5000 artışa ve en az
     2 sn aralığa izin verir. */
  var srvFark = 0;
  B.simdi = function(){ return Date.now() + srvFark; };
  var trTarih = function(){ return new Date(B.simdi() + 108e5); };   // UTC alanları Türkiye saatini verir
  function tablolar(){
    var t = trTarih(), d = new Date(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()), w = haftaNo(d);
    var l = ['tum', 'h-' + w.y + '-' + iki(w.h), 'g-' + d.getFullYear() + iki(d.getMonth() + 1) + iki(d.getDate())];
    etkinlikSuren().forEach(function(e){ l.push('e-' + e.id); });
    return l;
  }
  function skorYaz(tur, deger, ek){
    var o = B.oyuncu; deger = Math.max(0, Math.round(Number(deger) || 0));
    if (!o || o.misafir || !deger) return Promise.resolve(false);
    if (!o.uid || !db) { if (tur === 'ekle') ls.yaz('bekleyenSkor', String((Number(ls.al('bekleyenSkor')) || 0) + deger)); return Promise.resolve(false); }
    deger = Math.min(5000, deger);
    var ad = String(o.ad || '').slice(0, 40), sev = ek && ek.seviye != null ? Number(ek.seviye) : null;
    return Promise.all(tablolar().map(function(tb){
      return ref('skor/' + UYG + '/' + tb + '/' + o.uid).transaction(function(k){
        var eski = k && Number(k.puan) || 0, yeni = tur === 'ekle' ? eski + deger : Math.max(eski, deger);
        if (k && yeni === eski && tur !== 'ekle') return;   // değişiklik yok
        var n = { puan: yeni, ad: ad, t: firebase.database.ServerValue.TIMESTAMP }; if (sev != null && isFinite(sev)) n.seviye = sev; else if (k && k.seviye != null) n.seviye = k.seviye;
        return n;
      }).catch(function(){});
    })).then(function(){ return true; });
  }
  B.skorEkle = function(miktar, ek){ return skorYaz('ekle', miktar, ek); };
  B.skor = function(puan, ek){ return skorYaz('rekor', puan, ek); };
  B.skorTablosu = function(tablo, n){
    if (!db) return Promise.resolve([]);
    return sure(ref('skor/' + UYG + '/' + (tablo || 'tum')).orderByChild('puan').limitToLast(n || 20).once('value'), 10000).then(function(sn){
      var l = []; sn.forEach(function(c){ var v = c.val() || {}; l.push({ uid: c.key, ad: v.ad || 'Oyuncu', puan: Number(v.puan) || 0, seviye: v.seviye, ben: !!(B.oyuncu && B.oyuncu.uid === c.key) }); });
      return l.sort(function(a, b){ return b.puan - a.puan; });
    });
  };
  function bekleyenSkor(){ var b = Number(ls.al('bekleyenSkor')) || 0; if (b > 0 && B.oyuncu && B.oyuncu.uid && db && !B.oyuncu.misafir) { ls.yaz('bekleyenSkor', null); skorYaz('ekle', b); } }

  /* ── ETKİNLİKLER (madde 17): etkinlik/<uygulama>/<id> = { baslik, metin, gorsel, bas, bit, kural:{tip:'carpan'|'turnuva'|'ozel', deger, alan}, odul, acik }
        Süren etkinlik açılışta bir kez gösterilir; çarpanlı etkinlikte B.carpan('puan') 2 gibi döner (oyun kazancı bununla çarpar).
        Değişince 'baglanti:etkinlik' olayı (detail = süren etkinlikler). ── */
  var etkinlikler = {};
  function etkinlikSuren(){
    var simdi = B.simdi(), l = [];
    Object.keys(etkinlikler).forEach(function(id){ var e = etkinlikler[id]; if (e && e.acik !== false && e.bas <= simdi && simdi <= e.bit) l.push(Object.assign({ id: id }, e)); });
    return l;
  }
  B.etkinlikler = etkinlikSuren;
  B.carpan = function(alan){
    var c = 1; etkinlikSuren().forEach(function(e){ var k = e.kural || {}; if (k.tip === 'carpan' && k.deger > 0 && (!k.alan || k.alan === (alan || 'puan'))) c *= Number(k.deger); });
    return c;
  };
  var sonSuren = '';
  function etkinlikKontrol(){
    var l = etkinlikSuren(), imz = l.map(function(e){ return e.id + ':' + e.t; }).join(',');
    if (imz !== sonSuren) { sonSuren = imz; try { window.dispatchEvent(new CustomEvent('baglanti:etkinlik', { detail: l })); } catch (e) {} }
    if (!B.oyuncu) return;
    l.forEach(function(e){
      var g = 'etkinlik:' + e.id + ':' + (e.t || 0);
      if (ls.al(g) || kutuSira.some(function(x){ return x[6] === g; })) return;
      var k = e.kural || {}, satir = [];
      if (e.metin) satir.push(e.metin);
      if (k.tip === 'carpan' && k.deger) satir.push('Bu etkinlikte kazandığın puanlar ' + k.deger + ' kat sayılır.');
      if (k.tip === 'turnuva') satir.push('Etkinlik boyunca en çok puanı toplayan kazanır.');
      if (e.odul) satir.push('Ödül: ' + e.odul);
      satir.push('Bitiş: ' + tarihYaz(e.bit));
      kutu('mesaj', '🎉 ' + (e.baslik || 'Etkinlik'), satir.join('\n\n'), e.gorsel, 'Harika', function(){ ls.yaz(g, '1'); }, g);
    });
  }
  function etkinlikDinle(){
    ref('etkinlik/' + UYG).on('value', function(sn){ etkinlikler = sn.val() || {}; etkinlikKontrol(); }, function(){});
  }

  /* ── UYGULAMA İÇİ BİLDİRİM (madde 19): uygulamaBildirim/<uygulama>/<id> = { baslik, metin, zaman }. Zamanı gelince (son 7 gün)
        her oyuncuya bir kez gösterilir. Telefona bildirim isteniyorsa panel ayrıca Uygulama Merkezi kuyruğuna ekler. ── */
  var bildirimler = {};
  function bildirimKontrol(){
    if (!B.oyuncu) return;
    var simdi = B.simdi(), gor = {};
    try { gor = JSON.parse(ls.al('bildirimGor') || '{}') || {}; } catch (e) {}
    Object.keys(bildirimler).sort(function(a, b){ return (bildirimler[a].zaman || 0) - (bildirimler[b].zaman || 0); }).forEach(function(id){
      var b = bildirimler[id]; if (!b || gor[id] || !(b.zaman <= simdi) || simdi - b.zaman > 7 * 86400000) return;
      if (kutuSira.some(function(x){ return x[6] === 'b:' + id; })) return;
      kutu('mesaj', b.baslik || 'Bildirim', b.metin || '', '', 'Tamam', function(){
        try { gor = JSON.parse(ls.al('bildirimGor') || '{}') || {}; } catch (e) { gor = {}; }
        gor[id] = 1; var ks = Object.keys(gor); if (ks.length > 60) ks.slice(0, ks.length - 60).forEach(function(x){ delete gor[x]; });
        ls.yaz('bildirimGor', JSON.stringify(gor));
      }, 'b:' + id);
    });
  }
  function bildirimDinle(){
    ref('uygulamaBildirim/' + UYG).orderByChild('zaman').limitToLast(20).on('value', function(sn){ bildirimler = sn.val() || {}; bildirimKontrol(); }, function(){});
  }
  setInterval(function(){ etkinlikKontrol(); bildirimKontrol(); }, 30000);

  /* ── PENCERE: sıralama ve geri bildirim (oyun menüsünden B.tabloAc() / B.geriBildirim() ile açılır) ── */
  function pencere(baslik, govde, kur){
    stil2(); kaldir('bgPen');
    var e = document.createElement('div'); e.id = 'bgPen';
    e.innerHTML = '<div class="k"><div class="ust"><h3></h3><button type="button" class="x" aria-label="Kapat">×</button></div><div class="g">' + govde + '</div></div>';
    e.querySelector('h3').textContent = baslik;
    ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'click', 'wheel'].forEach(function(x){ e.addEventListener(x, function(ev){ ev.stopPropagation(); }, false); });
    var kapat = function(){ e.remove(); };
    e.querySelector('.x').onclick = kapat; e.addEventListener('click', function(ev){ if (ev.target === e) kapat(); });
    document.body.appendChild(e); if (kur) kur(e, kapat); return e;
  }
  function penStil(){
    if (document.getElementById('bgPenStil')) return;
    var s = document.createElement('style'); s.id = 'bgPenStil';
    s.textContent = '#bgPen{position:fixed;inset:0;z-index:2147483200;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.6);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#f1f5f9}' +
      '#bgPen *{box-sizing:border-box}#bgPen .k{width:100%;max-width:480px;max-height:86vh;display:flex;flex-direction:column;background:#17172a;border-radius:22px 22px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.5)}' +
      '@media(min-width:600px){#bgPen{align-items:center}#bgPen .k{border-radius:22px}}' +
      '#bgPen .ust{display:flex;align-items:center;gap:10px;margin-bottom:10px}#bgPen h3{flex:1;margin:0;font-size:19px}#bgPen .x{width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;font-size:20px;cursor:pointer}' +
      '#bgPen .g{overflow-y:auto;min-height:0}#bgPen .sek{display:flex;gap:6px;overflow-x:auto;padding-bottom:10px}#bgPen .sek button{flex-shrink:0;border:1px solid rgba(255,255,255,.15);background:transparent;color:#cbd5e1;border-radius:999px;padding:7px 13px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}' +
      '#bgPen .sek button.on{background:' + RENK + ';border-color:' + RENK + ';color:#fff}' +
      '#bgPen .sat{display:flex;align-items:center;gap:10px;padding:9px 6px;border-bottom:1px solid rgba(255,255,255,.07)}#bgPen .sat.ben{background:' + RENK + '33;border-radius:12px}' +
      '#bgPen .sira{width:30px;text-align:center;font-weight:900;color:#a5a9c0}#bgPen .ad{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}#bgPen .p{font-weight:900;font-variant-numeric:tabular-nums}' +
      '#bgPen .bos{color:#a5a9c0;text-align:center;padding:24px 0}#bgPen select,#bgPen textarea{width:100%;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.35);color:#fff;font:inherit;font-size:16px;padding:12px 14px;outline:none;margin-bottom:12px}' +
      '#bgPen textarea{min-height:130px;resize:vertical}#bgPen .btn{width:100%;min-height:48px;border:0;border-radius:999px;background:' + RENK + ';color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer}#bgPen .btn:disabled{opacity:.6}' +
      '#bgPen label{display:block;font-size:12px;font-weight:700;color:#a5a9c0;margin:0 0 6px 2px}#bgPen .not{font-size:13px;color:#cbd5e1;text-align:center;min-height:18px;margin-top:8px}';
    document.head.appendChild(s);
  }
  B.tabloAc = function(){
    penStil();
    var sek = [['tum', 'Tüm zamanlar'], [tablolar()[1], 'Bu hafta'], [tablolar()[2], 'Bugün']];
    etkinlikSuren().forEach(function(e){ sek.push(['e-' + e.id, '🎉 ' + (e.baslik || 'Etkinlik')]); });
    pencere('Sıralama', '<div class="sek">' + sek.map(function(x, i){ return '<button type="button" data-t="' + es(x[0]) + '"' + (i ? '' : ' class="on"') + '>' + es(x[1]) + '</button>'; }).join('') + '</div><div class="lis"><div class="bos">Yükleniyor…</div></div>', function(e){
      var lis = e.querySelector('.lis');
      var yukle2 = function(t){
        lis.innerHTML = '<div class="bos">Yükleniyor…</div>';
        B.skorTablosu(t, Math.max(5, Math.min(100, Number(B.ayar('siralamaSayi', 50)) || 50))).then(function(l){
          if (!l.length) { lis.innerHTML = '<div class="bos">Henüz kimse yok. İlk sen ol!</div>'; return; }
          lis.innerHTML = l.map(function(x, i){ return '<div class="sat' + (x.ben ? ' ben' : '') + '"><span class="sira">' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</span><span class="ad">' + es(x.ad) + (x.ben ? ' (sen)' : '') + '</span><span class="p">' + x.puan.toLocaleString('tr-TR') + '</span></div>'; }).join('') +
            (B.oyuncu && B.oyuncu.misafir ? '<div class="bos">Misafirler sıralamaya girmez. Sıralamaya girmek için giriş yapın.</div>' : '');
        }, function(){ lis.innerHTML = '<div class="bos">Sıralama yüklenemedi. İnternetinizi kontrol edin.</div>'; });
      };
      [].forEach.call(e.querySelectorAll('.sek button'), function(b){ b.onclick = function(){ [].forEach.call(e.querySelectorAll('.sek button'), function(x){ x.classList.toggle('on', x === b); }); yukle2(b.getAttribute('data-t')); }; });
      yukle2('tum');
    });
  };
  B.geriBildirim = function(){
    penStil();
    pencere('Geri bildirim', '<label for="bgGbTur">Konu</label><select id="bgGbTur"><option value="oneri">Öneri</option><option value="hata">Hata bildirimi</option><option value="diger">Diğer</option></select>' +
      '<label for="bgGbMetin">Mesajınız</label><textarea id="bgGbMetin" maxlength="1000" placeholder="Düşüncelerinizi yazın…"></textarea><button type="button" class="btn" id="bgGbGonder">Gönder</button><div class="not" id="bgGbNot"></div>', function(e, kapat){
      var not = e.querySelector('#bgGbNot'), btn = e.querySelector('#bgGbGonder');
      btn.onclick = function(){
        var m = (e.querySelector('#bgGbMetin').value || '').trim(), o = B.oyuncu;
        if (m.length < 3) { not.textContent = 'Lütfen biraz daha ayrıntı yazın.'; return; }
        if (!o || !o.uid || !db) { not.textContent = 'Göndermek için internet bağlantısı gerekiyor.'; return; }
        btn.disabled = true; btn.textContent = 'Gönderiliyor, lütfen bekleyin…';
        sure(ref('geriBildirim/' + UYG).push({ tur: e.querySelector('#bgGbTur').value, metin: m.slice(0, 1000), ad: String(o.ad || '').slice(0, 40), surum: String(SURUM).slice(0, 30), cihaz: cihaz, uid: o.uid, t: Date.now() }), 10000)
          .then(function(){ kapat(); selam('Teşekkürler, mesajınız iletildi'); }, function(){ btn.disabled = false; btn.textContent = 'Gönder'; not.textContent = 'Gönderilemedi, lütfen tekrar deneyin.'; });
      };
    });
  };

  /* ── OYUNA ÖZEL AYARLAR (Adım 4 · madde 3): uygulamanın yonetim.json dosyasında tanımlı ayarlar Admin Paneli > Merkez >
        "Oyun ayarları"ndan girilir. uygulamaOzel/<uygulama> herkese okunur; gizli değerler (ör. yapay zekâ anahtarı)
        uygulamaGizli/<uygulama>/<ad> altında durur ve yalnızca giriş yapmış (misafir dahil) oyuncu tek tek okuyabilir.
        B.ayar(ad, varsayılan) · B.ayarlar · olay 'baglanti:ayar' · B.gizli(ad) → Promise<string|null> ── */
  B.ayarlar = (function(){ try { return JSON.parse(ls.al('ozel') || '{}') || {}; } catch (e) { return {}; } })();
  B.ayar = function(ad, vars){ var v = B.ayarlar[ad]; return v === undefined || v === null || v === '' ? vars : v; };
  var ozelOk = false;
  function ozelDinle(){
    if (ozelOk || !db) return; ozelOk = true;
    db.ref(ON + 'uygulamaOzel/' + UYG).on('value', function(sn){
      B.ayarlar = sn.val() || {}; ls.yaz('ozel', JSON.stringify(B.ayarlar));
      try { window.dispatchEvent(new CustomEvent('baglanti:ayar', { detail: B.ayarlar })); } catch (e) {}
      if (kok && (durum.adim === 'ad' || durum.adim === 'tasinmamis')) ciz();
      if (B.oyuncu && B.oyuncu.misafir && !B.oyuncu.cevrimdisi && !misafirAcik()) { selam('Misafir girişi kapatıldı, lütfen giriş yapın'); B.cikis(); return; }
      ayarUygula();
    }, function(){ ozelOk = false; });
  }
  var gizliOnb = {};
  B.gizli = function(ad){
    if (gizliOnb[ad]) return gizliOnb[ad];
    var p = B.hazir.then(function(o){
      if (!o || !o.uid || !db) return null;
      return sure(ref('uygulamaGizli/' + UYG + '/' + ad).once('value'), 10000).then(function(sn){ return sn.val() || null; });
    }).catch(function(){ delete gizliOnb[ad]; return null; });
    gizliOnb[ad] = p; return p;
  };

  /* ── GÜNLÜK KULLANIM SAYACI (ör. Hayal Motoru'nda günlük yapay zekâ hakkı): kullanim/<uygulama>/<uid> = { gun, n }.
        Gün sunucu gününe eşit olmak zorunda, sayı yalnızca 1 artar, silinemez (kural). Cihaz saati ya da tarayıcı verisini
        silmek hakkı yenilemez. B.kullanimArtir() → Promise<bugünkü sayı | null (bağlantı yok)>; B.kullanim() yalnız okur. ── */
  var gunNo = function(){ return Math.floor((B.simdi() + 108e5) / 864e5); };
  B.kullanim = function(){
    return B.hazir.then(function(o){ if (!o || !o.uid || !db) return null;
      return sure(ref('kullanim/' + UYG + '/' + o.uid).once('value'), 8000).then(function(sn){ var v = sn.val(); return v && v.gun === gunNo() ? v.n : 0; }); }).catch(function(){ return null; });
  };
  B.kullanimArtir = function(){
    return B.hazir.then(function(o){ if (!o || !o.uid || !db) return null; var g = gunNo(), son = null;
      return sure(ref('kullanim/' + UYG + '/' + o.uid).transaction(function(v){ son = v && v.gun === g ? { gun: g, n: (Number(v.n) || 0) + 1 } : { gun: g, n: 1 }; return son; }), 8000)
        .then(function(r){ return r && r.committed ? son.n : null; }); }).catch(function(){ return null; });
  };

  /* ── uygulamaya açık arayüz ── */
  B.ekran = function(ad){ ekranAdi = String(ad || ''); if (cevRef) cevRef.update({ ekran: ekranAdi.slice(0, 60), t: firebase.database.ServerValue.TIMESTAMP }).catch(function(){}); };
  B.cikis = function(){
    try { if (cevRef) cevRef.remove(); } catch (e) {}
    clearInterval(nabiz); cevRef = null; B.oyuncu = null; gizliOnb = {};
    ls.yaz('misafir', null); ls.yaz('ad', null); ls.yaz('profil', null);
    var bitti = auth ? auth.signOut().catch(function(){}) : Promise.resolve();
    return bitti.then(function(){ B.hazir = new Promise(function(r){ hazirCoz = r; }); durum = { adim: 'ad', ad: '', profil: '', kayit: null }; ekranAc(); });
  };
  B.girisAc = B.cikis;

  /* ── başlangıç: hatırlanan oturum varsa ekran göstermeden devam ── */
  function basla(){
    durum.adim = 'yukleniyor'; if (!kok) ekranAc(); else ciz();
    ayarUygula();
    firebaseHazirla().then(function(){
      ayarDinle(); ozelDinle();
      db.ref('.info/serverTimeOffset').on('value', function(sn){ var v = Number(sn.val()); if (isFinite(v)) srvFark = v; }, function(){});
      return new Promise(function(r){ var bit = auth.onAuthStateChanged(function(u){ bit(); r(u); }); });
    }).then(function(u){
      var adK = ls.al('ad'), prK = ls.al('profil');
      if (u && !u.isAnonymous && /@saha-lig\.app$/i.test(u.email || '') && adK && prK) { durum.ad = adK; durum.profil = prK; return girdi(u.uid, false); }
      if (u && u.isAnonymous && ls.al('misafir') === '1' && misafirAcik()) return girdi(u.uid, true);
      durum.adim = 'ad'; ciz();
    }, function(){ durum.adim = 'cevrimdisi'; ciz(); });
  }
  basla();
})();
