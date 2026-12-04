/* (2026-12-04) ORTAK_TABAN: bu dosyanın bulunduğu ortak/ klasörünün tam adresi. SAHA ayrı depoya (azataslan065-png.github.io/saha/) taşındı ve
   ortak dosyaları futbol-ligi'den yükler; sayfanın yanına göre ('ortak/...') kurulan adresler yanlış klasöre gidiyordu. */
window.ORTAK_TABAN = window.ORTAK_TABAN || (function(){try{var s=document.currentScript&&document.currentScript.src;if(s)return s.replace(/[^\/?#]*([?#].*)?$/,'')}catch(e){}return 'ortak/'})();
/* ═══ ORTAK MODÜL (2026-10-26-E, onaylanan öneri 21) ══════════════════════════════════════════════════════════════════
   Puan Tablosu (index.html), admin paneli (admin.html) ve SAHA (saha.html) bu dosyayı paylaşır. Önceden aynı parçalar üç dosyada
   ayrı kopyalar halindeydi; bir düzeltme birinde yapılıp diğerinde unutulunca uygulamalar farklı davranıyordu.
   İÇERİK: (1) Renk arama motoru - Türkçe/İngilizce renk sözlüğü, renk adı / hex / rgb çözümleme, Premium ton, kategoriler,
   görselden baskın renk çıkarma. (2) formaSvg - forma + şort çizimi (desenli). (3) ortakKitAlanlari - kullanıcının SAHA'da
   tasarladığı formanın lig takımı forma alanlarına çevrilmesi. Sayfalar bu dosyayı ?v=<sürüm> ile yükler. */
(function(){ 'use strict'; })();
var COLOR_DICTIONARY={
  'kırmızı':'#e11d48','red':'#e11d48','kirmizi':'#e11d48','mavi':'#2563eb','blue':'#2563eb',
  'yeşil':'#16a34a','green':'#16a34a','yesil':'#16a34a','sarı':'#eab308','yellow':'#eab308','sari':'#eab308',
  'turuncu':'#f97316','orange':'#f97316','mor':'#7c3aed','purple':'#7c3aed','violet':'#7c3aed',
  'menekşe':'#8b5cf6','menekse':'#8b5cf6','pembe':'#ec4899','pink':'#ec4899','siyah':'#0a0a0a','black':'#0a0a0a',
  'beyaz':'#ffffff','white':'#ffffff','gri':'#6b7280','gray':'#6b7280','grey':'#6b7280',
  'kahverengi':'#92400e','brown':'#92400e','kahve':'#78350f','lacivert':'#1e3a8a','navy':'#1e3a8a',
  'turkuaz':'#06b6d4','turquoise':'#06b6d4','teal':'#0d9488','altın':'#d4af37','gold':'#d4af37','altin':'#d4af37','golden':'#d4af37',
  'gümüş':'#c0c0c0','silver':'#c0c0c0','gumus':'#c0c0c0','bronz':'#cd7f32','bronze':'#cd7f32',
  'bordo':'#7f1d1d','maroon':'#7f1d1d','vişne':'#881337','visne':'#881337','krem':'#faf3e0','cream':'#faf3e0',
  'bej':'#e8d5b7','beige':'#e8d5b7','lila':'#c4b5fd','lilac':'#c4b5fd','eflatun':'#a78bfa',
  'fuşya':'#d946ef','fusya':'#d946ef','fuchsia':'#d946ef','magenta':'#d946ef','indigo':'#4f46e5','çivit':'#4f46e5','civit':'#4f46e5',
  'zümrüt':'#059669','zumrut':'#059669','emerald':'#059669','yakut':'#e0115f','ruby':'#e0115f',
  'safir':'#0f52ba','sapphire':'#0f52ba','ametist':'#9966cc','amethyst':'#9966cc','mercan':'#ff7f50','coral':'#ff7f50',
  'somon':'#fa8072','salmon':'#fa8072','hardal':'#d4a017','mustard':'#d4a017','haki':'#bdb76b','khaki':'#bdb76b',
  'zeytin':'#808000','olive':'#808000','nane':'#98ff98','mint':'#98ff98','çimen':'#7cba3d','cimen':'#7cba3d',
  'gökyüzü':'#87ceeb','gokyuzu':'#87ceeb','sky':'#87ceeb','skyblue':'#87ceeb','gökmavisi':'#38bdf8','gokmavisi':'#38bdf8',
  'okyanus':'#0e7490','ocean':'#0e7490','petrol':'#005f6a','limon':'#fff44f','lemon':'#fff44f',
  'amber':'#ffbf00','kehribar':'#ffbf00','şeftali':'#ffcba4','seftali':'#ffcba4','peach':'#ffcba4',
  'kayısı':'#fbceb1','kayisi':'#fbceb1','apricot':'#fbceb1','tuğla':'#b22222','tugla':'#b22222','brick':'#b22222','kiremit':'#b22222',
  'şarap':'#722f37','sarap':'#722f37','wine':'#722f37','gül':'#ff66cc','gul':'#ff66cc','rose':'#ff007f',
  'gül kurusu':'#b76e79','gul kurusu':'#b76e79','lavanta':'#b57edc','lavender':'#b57edc','leylak':'#c8a2c8',
  'antrasit':'#293133','füme':'#4a4a4a','fume':'#4a4a4a','kömür':'#36454f','komur':'#36454f','charcoal':'#36454f',
  'fildişi':'#fffff0','fildisi':'#fffff0','ivory':'#fffff0','kum':'#c2b280','sand':'#c2b280',
  'toprak':'#8b5a2b','çikolata':'#7b3f00','cikolata':'#7b3f00','chocolate':'#7b3f00','kestane':'#954535','chestnut':'#954535',
  'bakır':'#b87333','bakir':'#b87333','copper':'#b87333','platin':'#e5e4e2','platinum':'#e5e4e2',
  'inci':'#eae0c8','pearl':'#eae0c8','şampanya':'#f7e7ce','sampanya':'#f7e7ce','champagne':'#f7e7ce',
  'obsidyen':'#0b1215','obsidian':'#0b1215','gece mavisi':'#191970','gece':'#191970','midnight':'#191970',
  'kraliyet mavisi':'#4169e1','royal':'#4169e1','royalblue':'#4169e1','kobalt':'#0047ab','cobalt':'#0047ab',
  'çelik mavisi':'#4682b4','celik mavisi':'#4682b4','steel':'#4682b4','steelblue':'#4682b4',
  'deniz yeşili':'#2e8b57','deniz yesili':'#2e8b57','seagreen':'#2e8b57','orman yeşili':'#228b22','orman yesili':'#228b22','forest':'#228b22',
  'çam yeşili':'#01796f','cam yesili':'#01796f','pine':'#01796f','ateş':'#ff4500','ates':'#ff4500','fire':'#ff4500','alev':'#ff4500',
  'kan kırmızısı':'#8a0303','kan':'#8a0303','çilek':'#fc5a8d','cilek':'#fc5a8d','strawberry':'#fc5a8d',
  'üzüm':'#6f2da8','uzum':'#6f2da8','grape':'#6f2da8','patlıcan':'#614051','patlican':'#614051','eggplant':'#614051','fıstık':'#9acd32','fistik':'#9acd32'
};
var CSS_NAMED_COLORS={aliceblue:'#f0f8ff',antiquewhite:'#faebd7',aqua:'#00ffff',aquamarine:'#7fffd4',azure:'#f0ffff',bisque:'#ffe4c4',blanchedalmond:'#ffebcd',blueviolet:'#8a2be2',burlywood:'#deb887',cadetblue:'#5f9ea0',chartreuse:'#7fff00',cornflowerblue:'#6495ed',cornsilk:'#fff8dc',crimson:'#dc143c',cyan:'#00ffff',darkblue:'#00008b',darkcyan:'#008b8b',darkgoldenrod:'#b8860b',darkgray:'#a9a9a9',darkgreen:'#006400',darkkhaki:'#bdb76b',darkmagenta:'#8b008b',darkolivegreen:'#556b2f',darkorange:'#ff8c00',darkorchid:'#9932cc',darkred:'#8b0000',darksalmon:'#e9967a',darkseagreen:'#8fbc8f',darkslateblue:'#483d8b',darkslategray:'#2f4f4f',darkturquoise:'#00ced1',darkviolet:'#9400d3',deeppink:'#ff1493',deepskyblue:'#00bfff',dimgray:'#696969',dodgerblue:'#1e90ff',firebrick:'#b22222',floralwhite:'#fffaf0',forestgreen:'#228b22',gainsboro:'#dcdcdc',ghostwhite:'#f8f8ff',goldenrod:'#daa520',greenyellow:'#adff2f',honeydew:'#f0fff0',hotpink:'#ff69b4',indianred:'#cd5c5c',indigo:'#4b0082',ivory:'#fffff0',khaki:'#f0e68c',lavender:'#e6e6fa',lawngreen:'#7cfc00',lemonchiffon:'#fffacd',lightblue:'#add8e6',lightcoral:'#f08080',lightcyan:'#e0ffff',lightgreen:'#90ee90',lightpink:'#ffb6c1',lightsalmon:'#ffa07a',lightseagreen:'#20b2aa',lightskyblue:'#87cefa',lightsteelblue:'#b0c4de',lightyellow:'#ffffe0',lime:'#00ff00',limegreen:'#32cd32',linen:'#faf0e6',mediumaquamarine:'#66cdaa',mediumblue:'#0000cd',mediumorchid:'#ba55d3',mediumpurple:'#9370db',mediumseagreen:'#3cb371',mediumslateblue:'#7b68ee',mediumspringgreen:'#00fa9a',mediumturquoise:'#48d1cc',mediumvioletred:'#c71585',mintcream:'#f5fffa',mistyrose:'#ffe4e1',moccasin:'#ffe4b5',navajowhite:'#ffdead',oldlace:'#fdf5e6',olivedrab:'#6b8e23',orangered:'#ff4500',orchid:'#da70d6',palegoldenrod:'#eee8aa',palegreen:'#98fb98',paleturquoise:'#afeeee',palevioletred:'#db7093',papayawhip:'#ffefd5',peachpuff:'#ffdab9',peru:'#cd853f',plum:'#dda0dd',powderblue:'#b0e0e6',rosybrown:'#bc8f8f',royalblue:'#4169e1',saddlebrown:'#8b4513',salmon:'#fa8072',sandybrown:'#f4a460',seagreen:'#2e8b57',seashell:'#fff5ee',sienna:'#a0522d',slateblue:'#6a5acd',slategray:'#708090',snow:'#fffafa',springgreen:'#00ff7f',steelblue:'#4682b4',tan:'#d2b48c',thistle:'#d8bfd8',tomato:'#ff6347',turquoise:'#40e0d0',wheat:'#f5deb3',whitesmoke:'#f5f5f5',yellowgreen:'#9acd32'};
(function(){for(var k in CSS_NAMED_COLORS){if(!COLOR_DICTIONARY[k])COLOR_DICTIONARY[k]=CSS_NAMED_COLORS[k];}})();
// ═══ GENİŞLETİLMİŞ RENK SÖZLÜĞÜ (kullanıcı talebi: "süt beyazı gibi spesifik isimler dahil
// bilinen bütün renkler bulunsun") - yüzlerce Türkçe + İngilizce isimli renk. Ağ olmadan
// (çevrimdışı) çalışır. Bulunamayan "sıfat + temel renk" kombinasyonları ayrıca isim-eki
// motoruyla (aşağıda) çözülür. ═══
var COLOR_DICTIONARY_EXT={
  // BEYAZ tonları
  'süt beyazı':'#fdfff5','süt':'#fdfff5','sut beyazi':'#fdfff5','milk white':'#fdfff5',
  'kar beyazı':'#fffafa','kar':'#fffafa','snow white':'#fffafa',
  'kırık beyaz':'#f5f0e8','kirik beyaz':'#f5f0e8','off white':'#f5f0e8','offwhite':'#f5f0e8',
  'fildişi':'#fffff0','fildisi':'#fffff0','ivory':'#fffff0','fil dişi':'#fffff0',
  'inci beyazı':'#f8f6f0','inci':'#eae0c8','pearl':'#eae0c8','pearl white':'#f8f6f0',
  'krem':'#fffdd0','cream':'#fffdd0','krem beyazı':'#fffdd0',
  'bej':'#f5f5dc','beige':'#f5f5dc','bej beyazı':'#f5f5dc',
  'yumurta kabuğu':'#fdf1d6','egg shell':'#fdf1d6','eggshell':'#fdf1d6',
  'buz beyazı':'#f0ffff','buz':'#e0f7fa','ice white':'#f0ffff',
  'tebeşir':'#f4f4f0','chalk':'#f4f4f0','tebesir':'#f4f4f0',
  'kemik':'#e3dac9','bone':'#e3dac9','kemik beyazı':'#e3dac9',
  'kum beji':'#e8dcc4','sand beige':'#e8dcc4',
  'vanilya':'#f3e5ab','vanilla':'#f3e5ab','vanilya kremi':'#f3e5ab',
  'sedef':'#f4f0ec','nacre':'#f4f0ec',
  'porselen':'#f7f4f2','porcelain':'#f7f4f2',
  'kaymak':'#f6f1e7','clotted cream':'#f6f1e7',
  // SİYAH / GRİ tonları
  'kömür':'#1a1a1a','komur':'#1a1a1a','coal':'#1a1a1a','kömür siyahı':'#0d0d0d',
  'abanoz':'#0b0b0b','ebony':'#0b0b0b',
  'gece siyahı':'#0a0a12','jet black':'#0a0a0a','jet':'#0a0a0a',
  'antrasit':'#2b2f33','anthracite':'#2b2f33','antrasit gri':'#3a3f44',
  'füme':'#4a4a52','fume':'#4a4a52','smoke':'#4a4a52','duman':'#4a4a52',
  'kurşun':'#5a5f66','kursun':'#5a5f66','lead':'#5a5f66','kurşuni':'#6a6f76',
  'gri':'#808080','gray':'#808080','grey':'#808080',
  'açık gri':'#d3d3d3','acik gri':'#d3d3d3','light gray':'#d3d3d3',
  'koyu gri':'#4d4d4d','koyu gri̇':'#4d4d4d','dark gray':'#4d4d4d',
  'gümüş gri':'#c0c0c8','silver gray':'#c0c0c8',
  'sis grisi':'#b8bcc0','fog gray':'#b8bcc0','sis':'#b8bcc0',
  'taş grisi':'#8d8d86','stone gray':'#8d8d86','taş':'#8d8d86','tas':'#8d8d86',
  'beton':'#95999c','concrete':'#95999c',
  'grafit':'#383838','graphite':'#383838',
  'arduvaz':'#4b5259','slate':'#4b5259','arduaz':'#4b5259',
  'vizon':'#8b7d6b','mink':'#8b7d6b','vizon grisi':'#8b7d6b',
  'gümüş':'#c0c0c0','silver':'#c0c0c0','gumus':'#c0c0c0',
  'platin':'#e5e4e2','platinum':'#e5e4e2',
  // KIRMIZI tonları
  'kırmızı':'#e11d2c','kirmizi':'#e11d2c','red':'#e11d2c',
  'kan kırmızısı':'#8b0000','kan':'#8b0000','blood red':'#8b0000',
  'bordo':'#7b1e2b','bordeaux':'#7b1e2b','maroon':'#7b1e2b',
  'vişne':'#8a1538','visne':'#8a1538','cherry':'#8a1538','vişne çürüğü':'#5c1a2b',
  'nar':'#c72c48','pomegranate':'#c72c48','nar kırmızısı':'#b02040',
  'ateş kırmızısı':'#ff2400','ates':'#ff2400','fire red':'#ff2400',
  'kiremit':'#b34733','tile red':'#b34733','kiremit kırmızısı':'#a94434',
  'tuğla':'#b04a39','tugla':'#b04a39','brick':'#b04a39','tuğla kırmızısı':'#a03e2f',
  'mercan':'#ff6f61','coral':'#ff6f61','mercan kırmızısı':'#ff6f61',
  'gül kurusu':'#b76e79','gul kurusu':'#b76e79','dusty rose':'#b76e79',
  'şarap':'#722f37','sarap':'#722f37','wine':'#722f37','şarap kırmızısı':'#6e2635',
  'yakut':'#e0115f','ruby':'#e0115f','yakut kırmızısı':'#cc0e55',
  'karmen':'#960018','carmine':'#960018','karmın':'#960018',
  'kızıl':'#c1440e','kizil':'#c1440e','rust red':'#c1440e',
  'fuşya kırmızısı':'#c2185b','crimson':'#dc143c',
  'domates':'#ff6347','tomato':'#ff6347','domates kırmızısı':'#e2492d',
  'çilek':'#d53149','cilek':'#d53149','strawberry':'#d53149',
  // PEMBE tonları
  'pembe':'#ff70a6','pink':'#ff70a6',
  'toz pembe':'#f7cad0','toz pembesi':'#f7cad0','powder pink':'#f7cad0','dusty pink':'#e8b4bc',
  'bebek pembesi':'#f4c2c2','baby pink':'#f4c2c2',
  'somon':'#fa8072','salmon':'#fa8072','somon pembesi':'#ff9186',
  'fuşya':'#ff00a0','fusya':'#ff00a0','fuchsia':'#ff00ff','fuşya pembesi':'#ff2d95',
  'magenta':'#ff00ff','macenta':'#ff00ff',
  'gül':'#ff66b2','gul':'#ff66b2','rose':'#ff007f','gül pembesi':'#ff6eb4',
  'şeker pembesi':'#f7a8c4','seker pembesi':'#f7a8c4','candy pink':'#f7a8c4',
  'flamingo':'#fc8eac','flamingo pembesi':'#fc8eac',
  'orkide':'#da70d6','orchid':'#da70d6',
  'lila':'#c8a2c8','lilac':'#c8a2c8','leylak':'#b57edc','lavanta':'#b57edc',
  'çingene pembesi':'#e91e63','hot pink':'#ff69b4',
  // TURUNCU tonları
  'turuncu':'#ff8c00','orange':'#ff8c00',
  'mandalina':'#ff8f4d','tangerine':'#f28500','mandalina turuncusu':'#ff8f4d',
  'kavun içi':'#ffb26b','kavun ici':'#ffb26b','cantaloupe':'#ffb26b',
  'şeftali':'#ffcba4','seftali':'#ffcba4','peach':'#ffcba4','şeftali rengi':'#ffcba4',
  'kayısı':'#fbb45c','kayisi':'#fbb45c','apricot':'#fbb45c',
  'balkabağı':'#ff7518','balkabagi':'#ff7518','pumpkin':'#ff7518','bal kabağı':'#ff7518',
  'havuç':'#ed9121','havuc':'#ed9121','carrot':'#ed9121',
  'amber':'#ffbf00','kehribar':'#ffbf00','amber turuncusu':'#ffbf00',
  'portakal':'#ff9f00','portakal turuncusu':'#ff9f00',
  'bakır turuncusu':'#c96a3b','koral':'#ff7f50',
  'terracotta':'#e2725b','teracota':'#e2725b','tarçın':'#d2691e','tarcin':'#d2691e','cinnamon':'#d2691e',
  // SARI tonları
  'sarı':'#ffd60a','sari':'#ffd60a','yellow':'#ffd60a',
  'limon':'#fff44f','lemon':'#fff44f','limon sarısı':'#fff44f','limon küfü':'#f0f04a',
  'altın':'#d4af37','altin':'#d4af37','gold':'#d4af37','altın sarısı':'#f0c420',
  'hardal':'#d4a017','mustard':'#d4a017','hardal sarısı':'#c9a227',
  'kanarya':'#ffef00','canary':'#ffef00','kanarya sarısı':'#ffef00',
  'buğday':'#f5deb3','bugday':'#f5deb3','wheat':'#f5deb3',
  'saman':'#e4d96f','straw':'#e4d96f','saman sarısı':'#e4d96f',
  'safran':'#f4c430','saffron':'#f4c430',
  'kükürt':'#e8e337','sulfur':'#e8e337','kukurt':'#e8e337',
  'krom sarısı':'#ffa700','chrome yellow':'#ffa700',
  'bal':'#eba937','honey':'#eba937','bal rengi':'#eba937',
  'civciv sarısı':'#fce205','chick yellow':'#fce205',
  // YEŞİL tonları
  'yeşil':'#2ecc40','yesil':'#2ecc40','green':'#2ecc40',
  'çimen':'#7cba3d','cimen':'#7cba3d','grass green':'#7cba3d','çimen yeşili':'#7cba3d',
  'zümrüt':'#009b77','zumrut':'#009b77','emerald':'#009b77','zümrüt yeşili':'#009b77',
  'çam yeşili':'#01796f','cam yesili':'#01796f','pine green':'#01796f',
  'orman yeşili':'#228b22','orman yesili':'#228b22','forest green':'#228b22',
  'zeytin':'#808000','olive':'#808000','zeytin yeşili':'#6b8e23','olive green':'#6b8e23',
  'haki':'#78866b','khaki':'#78866b','asker yeşili':'#4b5320','army green':'#4b5320',
  'nane':'#3eb489','mint':'#3eb489','nane yeşili':'#98ff98','mint green':'#98ff98',
  'fıstık':'#9acd32','fistik':'#9acd32','pistachio':'#93c572','fıstık yeşili':'#93c572',
  'petrol yeşili':'#004d4d','petrol':'#005f6a','teal':'#008080','deniz yeşili':'#2e8b57',
  'su yeşili':'#7fdbb6','sea green':'#2e8b57','aqua green':'#7fdbb6',
  'yosun':'#8a9a5b','moss':'#8a9a5b','yosun yeşili':'#8a9a5b','moss green':'#8a9a5b',
  'çağla':'#a3c585','cagla':'#a3c585','çağla yeşili':'#a3c585',
  'avokado':'#568203','avocado':'#568203',
  'limon yeşili':'#bfff00','lime':'#bfff00','lime green':'#32cd32','misket limonu':'#bfff00',
  'neon yeşil':'#39ff14','neon green':'#39ff14',
  'köknar':'#014421','fir':'#014421','çam':'#014421',
  'bataklık yeşili':'#5a6f42','swamp green':'#5a6f42',
  'jade':'#00a86b','yeşim':'#00a86b','yesim':'#00a86b',
  'defne':'#556b2f','laurel':'#556b2f',
  // MAVİ tonları
  'mavi':'#0074d9','blue':'#0074d9',
  'lacivert':'#1e3a8a','navy':'#1e3a8a','navy blue':'#1e3a8a','gece mavisi':'#191970','midnight blue':'#191970',
  'gök mavisi':'#4da6ff','gok mavisi':'#4da6ff','sky blue':'#87ceeb','gökyüzü':'#87ceeb',
  'bebek mavisi':'#89cff0','baby blue':'#89cff0',
  'buz mavisi':'#a5f2f3','ice blue':'#a5f2f3',
  'turkuaz':'#40e0d0','turquoise':'#40e0d0','turkuaz mavisi':'#30d5c8',
  'petrol mavisi':'#005f6a','petrol blue':'#005f6a',
  'kobalt':'#0047ab','cobalt':'#0047ab','kobalt mavisi':'#0047ab',
  'safir':'#0f52ba','sapphire':'#0f52ba','safir mavisi':'#0f52ba',
  'kraliyet mavisi':'#4169e1','royal blue':'#4169e1','royal':'#4169e1',
  'çelik mavisi':'#4682b4','celik mavisi':'#4682b4','steel blue':'#4682b4',
  'denim':'#1560bd','denim mavisi':'#1560bd','kot':'#1560bd',
  'okyanus':'#0077be','ocean':'#0077be','okyanus mavisi':'#0077be',
  'deniz mavisi':'#006994','sea blue':'#006994',
  'gökkuşağı mavisi':'#3f8fd2','indigo':'#4b0082','çivit':'#4b0082','civit':'#4b0082',
  'menekşe mavisi':'#7b68ee','periwinkle':'#ccccff','çuha çiçeği':'#ccccff',
  'elektrik mavisi':'#7df9ff','electric blue':'#7df9ff',
  'gece yarısı':'#0c1445','midnight':'#0c1445',
  'aqua':'#00ffff','camgöbeği':'#00ffff','camgobegi':'#00ffff','cyan':'#00ffff',
  'teal mavisi':'#008080','deniz yeşili mavi':'#20b2aa',
  'prusya mavisi':'#003153','prussian blue':'#003153',
  'ördek başı':'#00494d','ordek basi':'#00494d','teal koyu':'#00494d',
  // MOR tonları
  'mor':'#8b3dd8','purple':'#8b3dd8','violet':'#8b00ff','menekşe':'#8b00ff','menekse':'#8b00ff',
  'eflatun':'#a050c0','koyu mor':'#4b0082','patlıcan':'#614051','patlican':'#614051','eggplant':'#614051','aubergine':'#614051',
  'ametist':'#9966cc','amethyst':'#9966cc','ametist moru':'#9966cc',
  'lavanta moru':'#967bb6','lavender':'#e6e6fa',
  'erik':'#8e4585','plum':'#8e4585','erik moru':'#8e4585',
  'üzüm':'#6f2da8','uzum':'#6f2da8','grape':'#6f2da8','üzüm moru':'#6f2da8',
  'mürdüm':'#5d3954','murdum':'#5d3954','mürdüm eriği':'#5d3954',
  'orkide moru':'#af69ef','magenta moru':'#c154c1',
  'lila moru':'#b666d2','çivit moru':'#4b0082',
  'bordo mor':'#5e2750','byzantium':'#702963','bizans moru':'#702963',
  // KAHVE tonları
  'kahverengi':'#7b4b27','kahve':'#6f4e37','brown':'#7b4b27','coffee':'#6f4e37',
  'çikolata':'#5c3317','cikolata':'#5c3317','chocolate':'#5c3317','çikolata kahvesi':'#5c3317',
  'kestane':'#8b4513','chestnut':'#954535','kestane rengi':'#954535',
  'tarçın kahvesi':'#7b3f00','cinnamon brown':'#7b3f00',
  'bakır':'#b87333','bakir':'#b87333','copper':'#b87333','bakır rengi':'#b87333',
  'bronz':'#8c6c46','bronze':'#8c6c46','bronz rengi':'#8c6c46',
  'karamel':'#c68e17','caramel':'#c68e17','karamel kahvesi':'#c68e17',
  'kahve sütlü':'#a67b5b','latte':'#a67b5b','sütlü kahve':'#a67b5b','cafe au lait':'#a67b5b',
  'toprak':'#8b5a2b','earth':'#8b5a2b','toprak rengi':'#8b5a2b','sienna':'#a0522d',
  'kum':'#c2b280','sand':'#c2b280','kum rengi':'#c2b280',
  'deve tüyü':'#c19a6b','deve tuyu':'#c19a6b','camel':'#c19a6b','deve':'#c19a6b',
  'taba':'#a0522d','tan':'#d2b48c','ten rengi':'#e0ac69',
  'fındık':'#8b6f47','findik':'#8b6f47','hazelnut':'#8b6f47','fındık kabuğu':'#8b6f47',
  'ceviz':'#5c4033','walnut':'#5c4033','ceviz kahvesi':'#5c4033',
  'maun':'#4a0100','mahogany':'#4a0100','maun rengi':'#4a0100',
  'kahve köpüğü':'#c8a27a','coffee foam':'#c8a27a',
  'muz kabuğu':'#7c5c34','çamur':'#70543e','camur':'#70543e','mud':'#70543e',
  'khaki kahve':'#a89060','tütün':'#715022','tutun':'#715022','tobacco':'#715022'
};

(function(){for(var k in COLOR_DICTIONARY_EXT){COLOR_DICTIONARY[k]=COLOR_DICTIONARY_EXT[k];}})();

function _normColorQuery(q){return String(q||'').toLowerCase().trim().replace(/ı/g,'i').replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ö/g,'o').replace(/ç/g,'c');}
var _COLOR_MODIFIERS={koyu:-0.35,dark:-0.35,acik:0.35,light:0.35,parlak:0.2,bright:0.2,soluk:-0.15,pale:0.3,pastel:0.4,derin:-0.25,deep:-0.25};
function _hexToRgb(h){h=h.replace('#','');if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];return{r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16)};}
function _rgbToHex(r,g,b){var c=function(x){x=Math.max(0,Math.min(255,Math.round(x)));var s=x.toString(16);return s.length===1?'0'+s:s;};return '#'+c(r)+c(g)+c(b);}
function _adjustLightness(hex,amount){var rgb=_hexToRgb(hex);if(amount>=0){return _rgbToHex(rgb.r+(255-rgb.r)*amount,rgb.g+(255-rgb.g)*amount,rgb.b+(255-rgb.b)*amount);}return _rgbToHex(rgb.r*(1+amount),rgb.g*(1+amount),rgb.b*(1+amount));}
function searchColor(query){
  var raw=String(query||'').trim();if(!raw)return null;
  var hexMatch=raw.match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
  if(hexMatch){return '#'+(hexMatch[1].length===3?hexMatch[1].split('').map(function(c){return c+c;}).join(''):hexMatch[1]).toLowerCase();}
  var rgbMatch=raw.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if(rgbMatch){return _rgbToHex(+rgbMatch[1],+rgbMatch[2],+rgbMatch[3]);}
  var q=_normColorQuery(raw),modifier=0,baseQuery=q,words=q.split(/\s+/);
  if(words.length>1){var modKey=_normColorQuery(words[0]);if(_COLOR_MODIFIERS[modKey]!==undefined){modifier=_COLOR_MODIFIERS[modKey];baseQuery=words.slice(1).join(' ');}}
  var normDict={};for(var k in COLOR_DICTIONARY){normDict[_normColorQuery(k)]=COLOR_DICTIONARY[k];}
  var hit=normDict[baseQuery]||normDict[q];
  // KULLANICI TALEBİ: "süt beyazı gibi spesifik isimler dahil bilinen bütün renkler bulunsun."
  // İSİM-EKİ MOTORU: "X beyazı/mavisi/yeşili" gibi bir kombinasyon doğrudan bulunamazsa, iki
  // parça olarak çözülür: (1) temel renk (beyaz/mavi/...) sözlükten alınır, (2) niteleyen
  // sözcük (süt/gece/...) kendi rengi sözlükte varsa, o iki renk HARMANLANIR - böylece
  // "süt beyazı" = beyaz'a doğru çekilmiş süt tonu olarak üretilir.
  if(!hit){
    var toned=_resolveCompoundColor(q,normDict);
    if(toned)return modifier!==0?_adjustLightness(toned,modifier):toned;
  }
  if(!hit){var bestKey=null,bestLen=0;for(var nk in normDict){if((baseQuery.indexOf(nk)>-1||nk.indexOf(baseQuery)>-1)&&nk.length>bestLen){bestKey=nk;bestLen=nk.length;}}if(bestKey)hit=normDict[bestKey];}
  if(!hit)return null;
  if(modifier!==0)hit=_adjustLightness(hit,modifier);
  return hit;
}
// "sıfat + temel renk" kombinasyonunu çözer. Örn "süt beyazı", "gece mavisi", "petrol yeşili".
// Temel renk son ekleri (beyazı→beyaz, mavisi→mavi, yeşili→yeşil) normalleştirilir; niteleyen
// sözcüğün kendi rengi varsa iki renk harmanlanıp temel renge doğru çekilir.
function _resolveCompoundColor(normQuery,normDict){
  var words=normQuery.split(/\s+/);
  if(words.length<2)return null;
  // Türkçe iyelik eklerini temel renk adından temizle (beyazi->beyaz, mavisi->mavi, yesili->yesil, moru->mor)
  function stripSuffix(w){
    return w.replace(/(sonu|ligi)$/,'')
            .replace(/(beyazi|beyaz)$/,'beyaz').replace(/(mavisi|mavi)$/,'mavi')
            .replace(/(yesili|yesil)$/,'yesil').replace(/(kirmizisi|kirmizi)$/,'kirmizi')
            .replace(/(moru|mor)$/,'mor').replace(/(sarisi|sari)$/,'sari')
            .replace(/(pembesi|pembe)$/,'pembe').replace(/(grisi|gri)$/,'gri')
            .replace(/(turuncusu|turuncu)$/,'turuncu').replace(/(kahvesi|kahve)$/,'kahve')
            .replace(/(rengi|tonu)$/,'');
  }
  var last=stripSuffix(words[words.length-1]);
  var baseHex=normDict[last]||normDict[words[words.length-1]];
  if(!baseHex)return null;
  // Niteleyen sözcük(ler): kendi renkleri varsa harmanla.
  var qualifier=words.slice(0,words.length-1).join(' ');
  var qHex=normDict[qualifier]||normDict[_normColorQuery(qualifier)];
  if(qHex){
    // Temel renge %65, niteleyene %35 ağırlık - temel renk baskın kalır ama niteleyen etkiler.
    return _mixHex(baseHex,qHex,0.35);
  }
  // Niteleyenin rengi yoksa ama temel renk bulunduysa, en azından temel rengi döndür.
  return baseHex;
}
function _mixHex(a,b,ratio){
  var ra=_hexToRgb(a),rb=_hexToRgb(b);
  return _rgbToHex(ra.r+(rb.r-ra.r)*ratio,ra.g+(rb.g-ra.g)*ratio,ra.b+(rb.b-ra.b)*ratio);
}
function premiumizeColor(hex){if(!hex)return hex;var rgb=_hexToRgb(hex);var avg=(rgb.r+rgb.g+rgb.b)/3,boost=1.25;var r=avg+(rgb.r-avg)*boost,g=avg+(rgb.g-avg)*boost,b=avg+(rgb.b-avg)*boost;r+=12;g+=6;return _rgbToHex(r,g,b);}
var COLOR_CATEGORIES=[
  {id:'all',label:'Tümü',icon:''},
  {id:'red',label:'Kırmızı',icon:'',samples:['kırmızı','bordo','vişne','mercan','tuğla','kan kırmızısı','somon','nar']},
  {id:'pink',label:'Pembe',icon:'',samples:['pembe','toz pembe','fuşya','gül kurusu','şeker pembesi','flamingo','somon pembesi']},
  {id:'orange',label:'Turuncu',icon:'',samples:['turuncu','balkabağı','şeftali','kayısı','mandalina','havuç','amber','tarçın']},
  {id:'yellow',label:'Sarı',icon:'',samples:['sarı','altın','limon','hardal','bal','safran','buğday','kanarya']},
  {id:'green',label:'Yeşil',icon:'',samples:['yeşil','zümrüt','çimen','nane','fıstık','zeytin','orman yeşili','petrol yeşili','avokado']},
  {id:'blue',label:'Mavi',icon:'',samples:['mavi','lacivert','gök mavisi','turkuaz','kobalt','safir','bebek mavisi','petrol mavisi','denim']},
  {id:'purple',label:'Mor',icon:'',samples:['mor','eflatun','ametist','lila','erik','üzüm','mürdüm','patlıcan','lavanta moru']},
  {id:'brown',label:'Kahve',icon:'',samples:['kahverengi','çikolata','karamel','bakır','bronz','kestane','deve tüyü','fındık','toprak']},
  {id:'neutral',label:'Nötr',icon:'',samples:['beyaz','süt beyazı','fildişi','krem','bej','gri','antrasit','füme','vizon','siyah','kömür']}
];

function extractPaletteFromImage(img,count){
  count=count||1;
  var cv=document.createElement('canvas');
  var scale=Math.min(1,80/Math.max(img.width||80,img.height||80));
  cv.width=Math.max(1,Math.round((img.width||80)*scale));
  cv.height=Math.max(1,Math.round((img.height||80)*scale));
  var ctx=cv.getContext('2d');
  ctx.drawImage(img,0,0,cv.width,cv.height);
  var data;try{data=ctx.getImageData(0,0,cv.width,cv.height).data;}catch(e){return [];}
  // Renkleri kabaca kovalara indir (her kanal 5 bit) ve say. Çok koyu/çok açık pikselleri
  // ağırlıklandırmadan bırakmıyoruz ama baskınlığı korur.
  var buckets={};
  for(var i=0;i<data.length;i+=4){
    var a=data[i+3];if(a<125)continue;
    var r=data[i],g=data[i+1],b=data[i+2];
    var key=(r>>3)+'|'+(g>>3)+'|'+(b>>3);
    if(!buckets[key])buckets[key]={r:0,g:0,b:0,n:0};
    var bk=buckets[key];bk.r+=r;bk.g+=g;bk.b+=b;bk.n++;
  }
  var arr=[];for(var k in buckets){var bk=buckets[k];arr.push({r:bk.r/bk.n,g:bk.g/bk.n,b:bk.b/bk.n,n:bk.n});}
  arr.sort(function(a,b){return b.n-a.n;});
  // Birbirine çok yakın renkleri ele (çeşitlilik için).
  var picked=[];
  for(var j=0;j<arr.length&&picked.length<count;j++){
    var c=arr[j];var tooClose=false;
    for(var p=0;p<picked.length;p++){
      var pc=picked[p];
      if(Math.abs(pc.r-c.r)+Math.abs(pc.g-c.g)+Math.abs(pc.b-c.b)<60){tooClose=true;break;}
    }
    if(!tooClose)picked.push(c);
  }
  // Yeterli çeşitlilik yoksa kalanları da ekle.
  for(var j2=0;j2<arr.length&&picked.length<count;j2++){if(picked.indexOf(arr[j2])===-1)picked.push(arr[j2]);}
  return picked.map(function(c){return _rgbToHex(c.r,c.g,c.b);});
}


// SVG forma (önizleme ve listeler için) - desen: duz | dikey | yatay | yarim | bant | capraz
function formaSvg(a, b, desen, sortR, boy){
  boy = boy || 72; a = a || '#d8443a'; b = b || '#ffffff';
  var id = 'fm' + Math.random().toString(36).slice(2, 8), d = '';
  if(desen === 'dikey') for(var i = 0; i < 8; i++){ if(i % 2) d += '<rect x="' + (8 + i * 6) + '" y="0" width="6" height="64" fill="' + b + '"/>'; }
  else if(desen === 'yatay') for(var j = 0; j < 9; j++){ if(j % 2) d += '<rect x="0" y="' + (10 + j * 5.4) + '" width="64" height="5.4" fill="' + b + '"/>'; }
  else if(desen === 'yarim') d = '<rect x="32" y="0" width="32" height="64" fill="' + b + '"/>';
  else if(desen === 'bant') d = '<rect x="0" y="22" width="64" height="9" fill="' + b + '"/>';
  else if(desen === 'capraz') d = '<path d="M14 64 L22 64 L58 10 L50 10 Z" fill="' + b + '"/>';
  return '<svg viewBox="0 0 64 64" width="' + boy + '" height="' + boy + '" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="M20 6 L8 14 L4 28 L14 30 L14 50 L50 50 L50 30 L60 28 L56 14 L44 6 L38 10 L26 10 Z"/></clipPath></defs>'
    + '<g clip-path="url(#' + id + ')"><rect width="64" height="64" fill="' + a + '"/>' + d + '</g>'
    + '<path d="M20 6 L8 14 L4 28 L14 30 L14 50 L50 50 L50 30 L60 28 L56 14 L44 6 L38 10 L26 10 Z" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/>'
    + '<path d="M26 10 Q32 15 38 10" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/>'
    + '<path d="M15 51 L49 51 L48 62 L34 62 L32 56 L30 62 L16 62 Z" fill="' + (sortR || '#24242a') + '" stroke="rgba(0,0,0,.35)" stroke-width="1"/></svg>';
}

// Kullanıcı tasarımı (sahaFormalar/{takım}) → lig takımı forma alanları. f yoksa takım olduğu gibi döner.
function ortakKitAlanlari(tk, f){
  tk = tk || {};
  if(!f || !f.ic) return tk;
  var o = Object.assign({}, tk);
  o.kitHome1 = f.ic.a || o.kitHome1; o.kitHome2 = f.ic.b || o.kitHome2; o.kitDesen = f.ic.desen || 'duz';
  if(f.dep){ o.kitAway1 = f.dep.a || o.kitAway1; o.kitAway2 = f.dep.b || o.kitAway2; o.kitAwayDesen = f.dep.desen || 'duz'; }
  o.kitShortsHome = f.ic.sort || f.sort || null; o.kitShortsAway = (f.dep && f.dep.sort) || f.sort || null;
  if(o.kitShortsHome) o.kitShorts = o.kitShortsHome;
  return o;
}

/* ═══════════════════════════════════════════════════════════════════════════════════════════
   SAHA KİMLİK (2026-10-26-H · V1.4.0 yol haritası 1. hafta)
   Sorun: giriş anonimdi, kimlik addan türetiliyordu (v_azat_aslan) ve şifreler veritabanında
   düz metin duruyordu (userProfiles/{id}/password) - siteyi açan herkes okuyabiliyordu.
   Çözüm: her profile Firebase E-posta/Şifre hesabı bağlanır. Kullanıcı yine yalnızca ad ve
   şifre yazar; e-posta gizlidir ve profilden türetilir. Şifre Firebase'de saklanır, veritabanında
   tutulmaz. Eski hesaplar ilk girişte eski şifreyle bir kez doğrulanıp taşınır.
   Veri:  userProfiles/{profil}/authEposta · authSurum · authUid · authTs   (düz şifre silinir)
          kimlik/{authUid} = { p: profil, ts }                                (kurallar için bağ)
   Test ve kök ayrı hesaplar kullanır (e-posta ortamı da içerir) - test şifresi kökü etkilemez.
   Yönetici oturumu korunur: aynı tarayıcıda admin girişi varsa kullanıcı işlemleri ikincil bir
   Firebase uygulamasında yapılır; admin paneli oturumunu kaybetmez.
   ═══════════════════════════════════════════════════════════════════════════════════════════ */
var SahaKimlik = (function(){
  var ALAN = 'saha-lig.app';
  // Küçük, bağımlılıksız SHA-256 (tüm cihazlarda aynı sonucu vermesi için tarayıcı API'sine bağlı değil).
  function sha256(ascii){
    function rr(v, n){ return (v >>> n) | (v << (32 - n)); }
    var K = [], H = [], i, j, isPrime = {}, c = 0, n;
    for(n = 2; c < 64; n++){ if(!isPrime[n]){ for(i = 0; i < 313; i += n) isPrime[i] = n; H[c] = (Math.pow(n, .5) * 4294967296) | 0; K[c++] = (Math.pow(n, 1/3) * 4294967296) | 0; } }
    H = H.slice(0, 8);
    var bytes = unescape(encodeURIComponent(ascii)), L = bytes.length * 8, words = [];
    bytes += '\x80'; while(bytes.length % 64 - 56) bytes += '\x00';
    for(i = 0; i < bytes.length; i++){ j = bytes.charCodeAt(i); words[i >> 2] |= j << ((3 - i) % 4) * 8; }
    words[words.length] = (L / 4294967296) | 0; words[words.length] = L;
    for(j = 0; j < words.length;){
      var w = words.slice(j, j += 16), old = H.slice(0);
      for(i = 0; i < 64; i++){
        var w15 = w[i - 15], w2 = w[i - 2], a = H[0], e = H[4];
        var t1 = H[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & H[5]) ^ (~e & H[6])) + K[i]
          + (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & H[1]) ^ (a & H[2]) ^ (H[1] & H[2]));
        H = [(t1 + t2) | 0].concat(H); H[4] = (H[4] + t1) | 0; H.length = 8;
      }
      for(i = 0; i < 8; i++) H[i] = (H[i] + old[i]) | 0;
    }
    var out = ''; for(i = 0; i < 8; i++) for(j = 3; j + 1; j--){ var b = (H[i] >> (j * 8)) & 255; out += (b < 16 ? '0' : '') + b.toString(16); }
    return out;
  }
  function ortam(){ try{ return (location.pathname.indexOf('/test/') !== -1 || window._sahaTestKopya) ? 'test' : 'kok'; }catch(e){ return 'kok'; } }
  function eposta(profil, surum){ return 'u' + sha256(ortam() + '|' + profil + '|' + (Number(surum) || 0)).slice(0, 32) + '@' + ALAN; }
  function sifre(pw){ return 'SAHA·' + String(pw == null ? '' : pw); }   // Firebase en az 6 karakter ister; eski 4 haneli şifreler de geçerli kalır
  function sentetikMi(u){ return !!(u && u.email && /@saha-lig\.app$/i.test(u.email)); }
  function varsayilan(){ try{ return firebase.auth(); }catch(e){ return null; } }
  function adminOturumuMu(){ var a = varsayilan(), u = a && a.currentUser; return !!(u && !u.isAnonymous && !sentetikMi(u)); }
  var _ik = null;
  function ikincil(){
    if(_ik) return _ik;
    var app; try{ app = firebase.app('sahaKimlik'); }catch(e){ app = firebase.initializeApp(firebase.app().options, 'sahaKimlik'); }
    _ik = app.auth();
    try{ _ik.setPersistence(firebase.auth.Auth.Persistence.NONE); }catch(e){}
    return _ik;
  }
  // Kullanıcı işlemlerinin yapılacağı kimlik nesnesi: normalde varsayılan uygulama (veritabanı da bu
  // kimlikle çalışır); aynı tarayıcıda yönetici oturumu varsa ikincil uygulama.
  function hedef(){ return adminOturumuMu() ? ikincil() : varsayilan(); }
  function hataKodu(e){ return String((e && e.code) || (e && e.message) || 'bilinmeyen'); }
  function agHatasi(e){ return /network|timeout|unavailable|too-many/i.test(hataKodu(e)); }
  function sure(p, ms){ return Promise.race([p, new Promise(function(_, r){ setTimeout(function(){ r({ code:'auth/timeout' }); }, ms || 15000); })]); }
  function bagla(ref, profil, uid, eposta0, surum){
    var simdi = Date.now();
    // SIRA ÖNEMLİ (2. hafta kuralları): kimlik bağı yalnızca profilde bu hesabın e-postası yazılıysa kabul edilir;
    // önce profil, sonra bağ yazılır.
    return ref('userProfiles/' + profil).update({ authEposta:eposta0, authSurum:Number(surum) || 0, authUid:uid, authTs:simdi, password:null })
      .then(function(){ return ref('kimlik/' + uid).set({ p:profil, ts:simdi }); });
  }
  // Mevcut (taşınmış) hesapla giriş. Sonuç: {durum:'ok'|'hatali'|'ag', uid}
  function giris(ref, profil, pw, kayit){
    var a = hedef(), e0 = kayit && kayit.authEposta;
    if(!a || !e0) return Promise.resolve({ durum:'hatali' });
    return sure(a.signInWithEmailAndPassword(e0, sifre(pw))).then(function(c){
      var uid = c && c.user && c.user.uid;
      // kimlik bağı her girişte tazelenir (başka cihazda silinmiş/kopyalanmış olabilir)
      // Sıra: önce bağ (profildeki e-postayla doğrulanır), sonra profildeki authUid (sahiplik bağdan okunur).
      return ref('kimlik/' + uid).set({ p:profil, ts:Date.now() })
        .then(function(){ if(!(kayit && kayit.authUid === uid)) return ref('userProfiles/' + profil + '/authUid').set(uid); })
        .then(function(){ return { durum:'ok', uid:uid, sifreYenile:!!(kayit && kayit.sifreYenile) }; }, function(){ return { durum:'ok', uid:uid, sifreYenile:!!(kayit && kayit.sifreYenile) }; });
    }, function(e){ return { durum: agHatasi(e) ? 'ag' : 'hatali', kod:hataKodu(e) }; });
  }
  // Yeni hesap aç (eski şifreden taşıma, ilk şifre ya da geçici şifre sonrası yeni şifre).
  // E-posta kullanılıyorsa önce aynı şifreyle giriş denenir (başka cihazda açılmış olabilir), olmazsa sürüm artırılır.
  function olustur(ref, profil, pw, kayit, ilkSurum){
    var a = hedef(); if(!a) return Promise.reject({ code:'auth/sdk-yok' });
    var surum = Math.max(Number(ilkSurum) || 0, Number(kayit && kayit.authSurum) || 0);
    function dene(s, kalan){
      var e0 = eposta(profil, s);
      return sure(a.createUserWithEmailAndPassword(e0, sifre(pw))).then(function(c){ return { c:c, e0:e0, s:s }; }, function(e){
        if(hataKodu(e).indexOf('email-already-in-use') === -1 || kalan <= 0) throw e;
        return sure(a.signInWithEmailAndPassword(e0, sifre(pw))).then(function(c){ return { c:c, e0:e0, s:s }; }, function(e2){
          if(agHatasi(e2)) throw e2;
          return dene(s + 1, kalan - 1);
        });
      });
    }
    return dene(surum, 6).then(function(r){
      var uid = r.c && r.c.user && r.c.user.uid;
      return bagla(ref, profil, uid, r.e0, r.s).then(function(){ return { durum:'ok', uid:uid, eposta:r.e0, surum:r.s }; });
    });
  }
  // YÖNETİCİ SIFIRLAMASI (2. hafta): şifresini unutan taşınmış kullanıcı için yönetici geçici şifreyle YENİ bir hesap açar
  // (ikincil uygulamada - yönetici oturumu değişmez), profili ve bağı ona çevirir, eski bağı siler. Kullanıcı geçici şifreyle
  // normal girer; profilde sifreYenile işareti olduğu için hemen yeni şifresini belirler. Kurallar yalnızca yöneticiye izin verir.
  function yoneticiSifirla(ref, profil, geciciPw, kayit){
    var a = ikincil(), eskiUid = kayit && kayit.authUid, surum = (Number(kayit && kayit.authSurum) || 0) + 1;
    function dene(s, kalan){
      var e0 = eposta(profil, s);
      return sure(a.createUserWithEmailAndPassword(e0, sifre(geciciPw))).then(function(c){ return { c:c, e0:e0, s:s }; }, function(e){
        if(hataKodu(e).indexOf('email-already-in-use') === -1 || kalan <= 0) throw e;
        return dene(s + 1, kalan - 1);
      });
    }
    return dene(surum, 6).then(function(r){
      var uid = r.c.user.uid, simdi = Date.now();
      try{ a.signOut(); }catch(e){}
      return ref('userProfiles/' + profil).update({ authEposta:r.e0, authSurum:r.s, authUid:uid, authTs:simdi, sifreYenile:true, tempPassword:geciciPw, password:null })
        .then(function(){ return ref('kimlik/' + uid).set({ p:profil, ts:simdi }); })
        .then(function(){ if(eskiUid && eskiUid !== uid) return ref('kimlik/' + eskiUid).remove(); })
        .then(function(){ return { uid:uid, eposta:r.e0, surum:r.s }; });
    });
  }
  // Geçici şifreyle girdikten sonra yeni şifre (oturum bu hesapta açık).
  function yeniSifreBelirle(ref, profil, geciciPw, yeniPw, kayit){
    return sifreDegistir(ref, profil, geciciPw, yeniPw, kayit).then(function(){ return ref('userProfiles/' + profil).update({ sifreYenile:null }); });
  }
  // Oturum açıkken şifre değiştir (mevcut şifre ile yeniden doğrulanır).
  function sifreDegistir(ref, profil, eskiPw, yeniPw, kayit){
    var a = hedef(), e0 = kayit && kayit.authEposta;
    if(!a || !e0) return Promise.reject({ code:'auth/tasinmamis' });
    return sure(a.signInWithEmailAndPassword(e0, sifre(eskiPw))).then(function(c){
      return c.user.updatePassword(sifre(yeniPw));
    }).then(function(){ return ref('userProfiles/' + profil).update({ authTs:Date.now(), password:null, tempPassword:null }); });
  }
  // Bu tarayıcıdaki oturum bu profile mi ait? (SAHA'da "beni hatırla" şifresiz giriş)
  function oturumBuProfil(kayit){ var a = varsayilan(), u = a && a.currentUser; return !!(u && kayit && kayit.authEposta && sentetikMi(u) && u.email === kayit.authEposta); }
  // Çıkış: kullanıcı hesabı kapatılır, veritabanı bağlantısı için anonim oturuma dönülür. Yönetici oturumuna dokunulmaz.
  function cikis(){
    var a = varsayilan(), u = a && a.currentUser;
    try{ if(_ik && _ik.currentUser) _ik.signOut(); }catch(e){}
    if(!u || !sentetikMi(u)) return Promise.resolve();
    return a.signOut().then(function(){ return a.signInAnonymously(); }).catch(function(){});
  }
  return { eposta:eposta, sifre:sifre, sha256:sha256, ortam:ortam, sentetikMi:sentetikMi, adminOturumuMu:adminOturumuMu,
           giris:giris, olustur:olustur, sifreDegistir:sifreDegistir, yoneticiSifirla:yoneticiSifirla, yeniSifreBelirle:yeniSifreBelirle, oturumBuProfil:oturumBuProfil, cikis:cikis };
})();
/* ═══ GOOGLE İLE GİRİŞ (2026-11-15-F, test) ══════════════════════════════════════════════════════════════════════
   Kullanıcı: "eFootball / FC gibi hesap bağlayarak giriş deneyelim". Google hesabı, kullanıcının mevcut SAHA hesabına
   (SahaKimlik'in açtığı hesap) İKİNCİ GİRİŞ YOLU olarak bağlanır; profil, şifre, veriler aynı kalır.
   · İlk kez: Google seçilir → hesap henüz bağlı değilse kullanıcı bir kez adını + şifresini girer, Google o an bağlanır.
   · Sonraki girişler: yalnızca "Google ile giriş".
   · Tarayıcıda Google penceresi (popup) açılır. Uygulamada (APK) Google uygulama içi sayfada girişe izin vermediği için giriş
     telefonun tarayıcısında google-giris.html sayfasında yapılır ve kısa ömürlü kimlik belgesi uygulamaya geri gelir.
   · Bağlı olmayan bir Google hesabı denenirse kimlik sunucusunda açılan geçici boş hesap hemen silinir (başıboş hesap kalmaz).
   Kayıt: userProfiles/{p}/googleBagli = zaman (yalnızca işaret; Google e-postası yazılmaz). */
var SahaGoogle = (function(){
  var _bek = null, _apkBek = null;            // _bek: bağlanmayı bekleyen Google kimliği · _apkBek: tarayıcıdan dönüş bekleyen söz
  function destek(){ try{ return !!(window.firebase && firebase.auth && firebase.auth.GoogleAuthProvider); }catch(e){ return false; } }
  function apkMi(){ try{ return !!(window.SahaApp && typeof SahaApp.googleGiris === 'function'); }catch(e){ return false; } }
  /* (2026-11-15-G) KÖK SEBEP (kullanıcı: "Google düğmesine basınca yükleniyor ekranı çıkıyor, ardından uygulamadan atıyor"): telefondaki uygulama
     eski sürümdü (yerel kısım 2026-11-15-D; sayfa sessizce F'ye güncellendi ama Google köprüsü yeni uygulama dosyasında). Köprü olmayınca tarayıcı yolu
     (popup) seçildi; uygulama içinde popup ayrı bir pencerede kimlik sayfasını açtı (karanlık "yükleniyor" ekranı), Google sayfası dış tarayıcıya
     atıldı ve uygulamadan çıkıldı. Artık uygulama içindeyse ve köprü yoksa popup hiç denenmez; yeni sürüm güncellemesi açılır. */
  function eskiUygulamaMi(){ try{ return !apkMi() && (!!window.SahaApp || /; wv\)/.test(navigator.userAgent || '')); }catch(e){ return false; } }
  var _yetim = null;   // uygulama, sayfa yeniden yüklendikten sonra dönen Google belgesi (bekleyen söz kaybolmuşsa)
  function kod(e){ return String((e && e.code) || (e && e.message) || e || 'bilinmeyen'); }
  function iz(baslik, ek){ try{ var ad = /admin/.test(location.pathname) ? 'admin' : (/saha/.test(location.pathname) ? 'saha' : 'puan');
    (typeof fbDb !== 'undefined' && fbDb ? fbDb : firebase.database()).ref('diagnostics/logs').push({ app:ad, appLabel:ad, mod:'google', modLabel:'Google girişi', kind:/hata|bağlanamadı/.test(baslik) ? 'uyari' : 'bilgi',
      title:'google: ' + baslik, detail:JSON.stringify(Object.assign({ surum:window.APP_BUILD || '?', apk:apkMi() }, ek || {})), ts:Date.now(), ua:String(navigator.userAgent || '').slice(0, 140), dev:(function(){ try{ return localStorage.getItem('diag_deviceId'); }catch(_){ return null; } })() }).catch(function(){}); }catch(e){} }
  var _ga = null;
  function gecici(){     // Google denemesi için oturum saklamayan ayrı kimlik nesnesi (ana oturum yalnızca doğrulanınca değişir)
    if(_ga) return _ga;
    var app; try{ app = firebase.app('sahaGoogle'); }catch(e){ app = firebase.initializeApp(firebase.app().options, 'sahaGoogle'); }
    _ga = app.auth(); try{ _ga.setPersistence(firebase.auth.Auth.Persistence.NONE); }catch(e){}
    return _ga;
  }
  function saglayici(){ var p = new firebase.auth.GoogleAuthProvider(); try{ p.setCustomParameters({ prompt:'select_account' }); }catch(e){} return p; }
  // APK: tarayıcı sayfası belgeyi döndürünce Ana.java burayı çağırır.
  window.__appGoogle = function(t, hata, mod){
    var b = _apkBek; _apkBek = null;
    if(!b){ if(t){ _yetim = firebase.auth.GoogleAuthProvider.credential(t); iz('sayfa yenilendikten sonra dönüş', { mod:mod }); try{ window.dispatchEvent(new CustomEvent('sahaGoogleDonus', { detail:{ mod:mod } })); }catch(e){} } return; }
    clearTimeout(b.z);
    if(t) b.res(firebase.auth.GoogleAuthProvider.credential(t)); else b.rej({ code:'google/' + (hata || 'iptal') });
  };
  // Google kimliği al → {kimlik, sonuc} (sonuc: geçici nesnede açılan oturum)
  function kimlikAl(mod){
    if(!destek()) return Promise.reject({ code:'google/sdk-yok' });
    var ga = gecici();
    if(_yetim){ var y = _yetim; _yetim = null; return ga.signInWithCredential(y).then(function(s){ return { kimlik:y, sonuc:s }; }); }
    if(eskiUygulamaMi()){ iz('eski uygulama', {}); try{ if(window.SahaApp && SahaApp.guncellemeDenetle) setTimeout(function(){ SahaApp.guncellemeDenetle(); }, 1200); }catch(e){} return Promise.reject({ code:'google/eski-uygulama' }); }
    if(apkMi()){
      return new Promise(function(res, rej){
        if(_apkBek){ try{ _apkBek.rej({ code:'google/yinelendi' }); }catch(e){} clearTimeout(_apkBek.z); }
        _apkBek = { res:res, rej:rej, z:setTimeout(function(){ _apkBek = null; rej({ code:'google/zaman-asimi' }); }, 300000) };
        try{ SahaApp.googleGiris(mod || 'giris'); }catch(e){ _apkBek = null; rej({ code:'google/kopru' }); }
      }).then(function(k){ return ga.signInWithCredential(k).then(function(s){ return { kimlik:k, sonuc:s }; }); });
    }
    return ga.signInWithPopup(saglayici()).then(function(s){
      var k = s && (s.credential || (firebase.auth.GoogleAuthProvider.credentialFromResult && firebase.auth.GoogleAuthProvider.credentialFromResult(s)));
      return { kimlik:k, sonuc:s };
    });
  }
  /* Geçici nesnede YENİ açılmış (hiçbir profile bağlı olmayan) hesabı sil.
     (2026-11-15-I) KRİTİK DÜZELTME: önceden "oyuncu hesabı değil" diye ÖNCEDEN VAR OLAN hesaplar da siliniyordu; yöneticinin kendi Google
     e-postasıyla "Google ile giriş" denemesi, aynı e-postalı YÖNETİCİ HESABINI sildi. Artık yalnızca bu denemede yeni oluşan hesap silinir;
     var olan hesaba asla dokunulmaz, yalnızca geçici oturum kapatılır. */
  function basibosSil(s){
    var u = s && s.user, yeni = !!(s && s.additionalUserInfo && s.additionalUserInfo.isNewUser);
    if(!u) return Promise.resolve();
    if(!yeni){ return gecici().signOut().catch(function(){}); }
    return u.delete().catch(function(){ return gecici().signOut(); }).catch(function(){});
  }
  /* GİRİŞ. Sonuç: {durum:'ok', profil} (ana oturum o profilin hesabında) · {durum:'bagli-degil'} (bir kez ad+şifre gerekir)
     · {durum:'iptal'|'hata', kod} */
  function giris(ref){
    var t0 = Date.now();
    return kimlikAl('giris').then(function(r){
      var s = r.sonuc, u = s && s.user, yeni = !!(s && s.additionalUserInfo && s.additionalUserInfo.isNewUser);
      if(!u) return { durum:'hata', kod:'google/kullanici-yok' };
      var bitir = function(){ _bek = r.kimlik; iz('bağlı değil', { ms:Date.now() - t0 }); return { durum:'bagli-degil' }; };
      if(!yeni && !SahaKimlik.sentetikMi(u)){ return gecici().signOut().catch(function(){}).then(function(){ iz('yönetici/diğer hesap', {}); return { durum:'hata', kod:'google/oyuncu-hesabi-degil' }; }); }
      if(yeni) return basibosSil(s).then(bitir);
      return ref('kimlik/' + u.uid).once('value').then(function(sn){
        var p = sn.val() && sn.val().p;
        try{ gecici().signOut(); }catch(e){}
        if(!p) return bitir();
        var a = firebase.auth();
        return a.signInWithCredential(r.kimlik).then(function(){
          iz('giriş tamam', { ms:Date.now() - t0 });
          try{ ref('userProfiles/' + p + '/googleSon').set(Date.now()); }catch(e){}
          return { durum:'ok', profil:p, uid:u.uid };
        });
      });
    }).catch(function(e){
      var k = kod(e), iptal = /popup-closed|cancelled|google\/iptal|google\/yinelendi|user-cancel/i.test(k);
      if(!iptal) iz('hata', { kod:k, ms:Date.now() - t0 });
      return { durum: iptal ? 'iptal' : 'hata', kod:k };
    });
  }
  // Bekleyen Google kimliğini şu an açık SAHA hesabına bağla (ad+şifre girişinden hemen sonra).
  function bekleyeniBagla(ref, profil){
    if(!_bek) return Promise.resolve({ durum:'yok' });
    var k = _bek; _bek = null;
    return baglaKimlik(ref, profil, k);
  }
  function baglaKimlik(ref, profil, k){
    var a = firebase.auth(), u = a && a.currentUser;
    try{ if(SahaKimlik.adminOturumuMu()){ a = SahaKimlik && firebase.app('sahaKimlik').auth(); u = a && a.currentUser; } }catch(e){}
    if(!u || !SahaKimlik.sentetikMi(u)) return Promise.resolve({ durum:'hata', kod:'google/oturum-yok' });
    return u.linkWithCredential(k).then(function(){
      iz('bağlandı', {});
      return ref('userProfiles/' + profil + '/googleBagli').set(Date.now()).then(function(){ return { durum:'ok' }; }, function(){ return { durum:'ok' }; });
    }, function(e){
      var c = kod(e); iz('bağlanamadı', { kod:c });
      if(/provider-already-linked/.test(c)) return { durum:'ok', zaten:true };
      if(/credential-already-in-use|email-already-in-use/.test(c)) return { durum:'baska', kod:c };
      return { durum:'hata', kod:c };
    });
  }
  // Ayarlardan: açık hesaba Google bağla (oturum açıkken).
  function bagla(ref, profil){
    return kimlikAl('bagla').then(function(r){
      var s = r.sonuc, u = s && s.user, yeni = !!(s && s.additionalUserInfo && s.additionalUserInfo.isNewUser);
      if(!yeni && u){ try{ gecici().signOut(); }catch(e){} return { durum:'baska' }; }   // var olan hesap (başka oyuncu ya da yönetici): dokunulmaz
      return basibosSil(s).then(function(){ return baglaKimlik(ref, profil, r.kimlik); });
    }).catch(function(e){ var c = kod(e); return { durum: /popup-closed|cancelled|google\/iptal/i.test(c) ? 'iptal' : 'hata', kod:c }; });
  }
  function bagliMi(){ try{ var u = firebase.auth().currentUser; return !!(u && (u.providerData || []).some(function(p){ return p && p.providerId === 'google.com'; })); }catch(e){ return false; } }
  function bekliyor(){ return !!_bek; }
  function donusVar(){ return !!_yetim; }
  function vazgec(){ _bek = null; }
  function mesaj(r){
    var k = (r && r.kod) || '';
    if(/oyuncu-hesabi-degil/.test(k)) return 'Bu Google hesabı bir yönetici hesabı; oyuncu girişinde kullanılamaz. Başka bir Google hesabı seç.';
    if(/eski-uygulama/.test(k)) return 'Google ile giriş için uygulamanın yeni sürümü gerekli; güncelleme açılıyor.';
    if(/operation-not-allowed|configuration-not-found/.test(k)) return 'Google ile giriş henüz açılmadı.';
    if(/unauthorized-domain/.test(k)) return 'Bu adres Google girişine kayıtlı değil.';
    if(/popup-blocked/.test(k)) return 'Tarayıcı Google penceresini engelledi; açılır pencerelere izin ver.';
    if(/network|zaman-asimi|timeout/.test(k)) return 'Bağlantı sorunu; tekrar dene.';
    if(r && r.durum === 'baska') return 'Bu Google hesabı başka bir kullanıcıya bağlı.';
    return 'Google ile giriş yapılamadı (' + k.replace(/^auth\//, '') + ').';
  }
  // Ad + şifre girişleri başarılı olunca bekleyen Google kimliği kendiliğinden bağlanır.
  ['giris', 'olustur', 'yeniSifreBelirle'].forEach(function(ad){
    var asil = SahaKimlik[ad]; if(typeof asil !== 'function') return;
    SahaKimlik[ad] = function(ref, profil){
      return asil.apply(SahaKimlik, arguments).then(function(r){
        if(_bek && (ad !== 'giris' || (r && r.durum === 'ok'))){
          bekleyeniBagla(ref, profil).then(function(b){ try{ window.dispatchEvent(new CustomEvent('sahaGoogleBaglandi', { detail:b })); }catch(e){} });
        }
        return r;
      });
    };
  });
  return { destek:destek, apkMi:apkMi, giris:giris, bagla:bagla, bekleyeniBagla:bekleyeniBagla, bagliMi:bagliMi, bekliyor:bekliyor, donusVar:donusVar, eskiUygulamaMi:eskiUygulamaMi, vazgec:vazgec, mesaj:mesaj };
})();
/* ═══ DOKUNARAK GİRİŞ KABUĞU (2026-11-15-H) ════════════════════════════════════════════════════════════════════════
   Kullanıcı: "giriş ekranındaki giriş düğmelerini kaldır; sağ alt köşede üç çizgili bir düğme olsun, giriş bilgileri, Google ile hesap
   bağlama, isim ve şifre ayarları oradan gelsin. İsim, şifre ve Google hesabı yalnızca bir kez girilecek, sonra ekrana bir kez dokunmak
   yeterli olacak." SAHA ve Puan Tablosu aynı kabuğu kullanır:
   · Giriş ekranı sade: arka plan + altta "Başlamak için dokun" + sağ altta menü düğmesi.
   · Dokunma: bu cihazda o hesabın kimlik oturumu açıksa (bir kez ad+şifre ya da Google ile girilmiş) şifre sorulmadan girilir.
     Şifre hiçbir yerde saklanmaz; doğrulama Firebase'in cihazda tuttuğu oturumdur. Oturum yoksa menü açılır.
   · Menü: giriş formu (ad, şifre, Google) + hesap ayarları (Google bağla, şifre değiştir, bu cihazda unut, sürüm). */
var SahaGirisKabuk = (function(){
  var IKON = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="5" cy="7" r=".9" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r=".9" fill="currentColor" stroke="none"/><circle cx="5" cy="17" r=".9" fill="currentColor" stroke="none"/><path d="M9 7h11M9 12h11M9 17h11"/></svg>';
  function css(){
    if(document.getElementById('sgkCss')) return;
    var s = document.createElement('style'); s.id = 'sgkCss';
    s.textContent = [
      '.sgk-ekran:not(.sgk-acik) .sgk-panel{display:none !important}',
      '.sgk-menu{position:fixed;right:max(18px,env(safe-area-inset-right,0px));bottom:max(18px,calc(env(safe-area-inset-bottom,0px) + 14px));z-index:3002;width:58px;height:58px;border-radius:50%;',
      '  display:flex;align-items:center;justify-content:center;color:#fff;background:rgba(10,14,30,.28);border:2.5px solid rgba(255,255,255,.92);cursor:pointer;padding:0;',
      '  -webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 6px 22px rgba(0,0,0,.35);-webkit-tap-highlight-color:transparent;transition:transform .18s ease,background .18s ease}',
      '.sgk-menu:active{transform:scale(.92)}',
      '.sgk-acik .sgk-menu{background:rgba(255,255,255,.18)}',
      '.sgk-ipucu{position:fixed;left:50%;bottom:max(30px,calc(env(safe-area-inset-bottom,0px) + 26px));transform:translateX(-50%);z-index:3001;pointer-events:none;text-align:center;',
      '  color:#fff;font:600 15px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:.06em;text-shadow:0 2px 10px rgba(0,0,0,.6);max-width:calc(100vw - 180px);animation:sgkNabiz 2.4s ease-in-out infinite}',
      '.sgk-ipucu b{display:block;font-size:12px;font-weight:600;letter-spacing:.04em;opacity:.8;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.sgk-acik .sgk-ipucu{display:none}',
      '.sgk-av{display:flex;align-items:center;justify-content:center;width:64px;height:64px;margin:0 auto 10px;border-radius:50%;background:rgba(255,255,255,.16) center/cover no-repeat;border:2.5px solid rgba(255,255,255,.92);box-shadow:0 8px 26px rgba(0,0,0,.45);font:900 26px system-ui,sans-serif;font-style:normal;color:#fff;animation:none}',
      '@media (orientation:landscape) and (max-height:600px){.sgk-av{width:52px;height:52px;font-size:22px;margin-bottom:7px}}',
      '@keyframes sgkNabiz{0%,100%{opacity:.55}50%{opacity:1}}',
      '.sgk-ort{position:fixed;inset:0;z-index:2999;background:rgba(0,0,0,.38);display:none}',
      '.sgk-acik .sgk-ort{display:block}',
      '.sgk-acik .sgk-panel{z-index:3000 !important;animation:sgkGel .22s ease-out}',
      '@keyframes sgkGel{from{opacity:0;margin-top:14px}to{opacity:1;margin-top:0}}',
      '.sgk-bas{display:flex;align-items:center;justify-content:space-between;margin:0 0 10px}',
      '.sgk-bas span{font:700 13px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.75}',
      '.sgk-kapat{background:none;border:0;color:inherit;font-size:22px;line-height:1;padding:4px 6px;cursor:pointer;opacity:.75}',
      '.sha-ayar{margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,.12);font:13px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}',
      '.sha-ayar .sha-satir{display:flex;align-items:center;gap:10px;padding:7px 0}',
      '.sha-ayar .sha-av{width:34px;height:34px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-weight:800;background:rgba(255,255,255,.14);overflow:hidden;background-size:cover;background-position:center}',
      '.sha-ayar .sha-ad{font-weight:700;font-size:14px}',
      '.sha-ayar .sha-not{opacity:.7;font-size:11.5px}',
      '.sha-ayar .sha-d{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:7px;padding:9px 10px;border-radius:11px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:inherit;font:600 13px system-ui,sans-serif;cursor:pointer}',
      '.sha-ayar .sha-d:disabled{opacity:.55}',
      '.sha-ayar .sha-d.sha-tehlike{color:#ff9f9f;border-color:rgba(255,120,120,.3)}',
      '.sha-ayar .sha-ok{color:#7be0a6;font-weight:700}',
      '.sha-ayar input{width:100%;box-sizing:border-box;margin-top:6px;padding:9px 11px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.25);color:inherit;font:14px system-ui,sans-serif}',
      '.sha-ayar .sha-msj{min-height:0;font-size:12px;margin-top:6px}',
      '.sha-ayar .sha-surum{opacity:.55;font-size:11px;text-align:center;margin-top:10px}'
    ].join('\n');
    document.head.appendChild(s);
  }
  /* o: { ekran, panel, baslik, dokun(), acildi(), kapandi() } */
  function kur(o){
    css();
    var ekran = o.ekran, panel = o.panel, acik = false;
    ekran.classList.add('sgk-ekran'); panel.classList.add('sgk-panel');
    var ort = document.createElement('div'); ort.className = 'sgk-ort'; ekran.appendChild(ort);
    var ipucu = document.createElement('div'); ipucu.className = 'sgk-ipucu'; ipucu.textContent = 'Başlamak için dokun'; ekran.appendChild(ipucu);
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sgk-menu'; btn.setAttribute('aria-label', 'Hesap ve ayarlar'); btn.innerHTML = IKON; ekran.appendChild(btn);
    var bas = document.createElement('div'); bas.className = 'sgk-bas'; bas.innerHTML = '<span>' + (o.baslik || 'Hesap') + '</span><button type="button" class="sgk-kapat" aria-label="Kapat">×</button>';
    panel.insertBefore(bas, panel.firstChild);
    function ac(){ if(acik) return; acik = true; ekran.classList.add('sgk-acik'); try{ o.acildi && o.acildi(); }catch(e){} }
    function kapat(){ if(!acik) return; acik = false; ekran.classList.remove('sgk-acik'); try{ document.activeElement && document.activeElement.blur && document.activeElement.blur(); }catch(e){} try{ o.kapandi && o.kapandi(); }catch(e){} }
    btn.addEventListener('click', function(e){ e.stopPropagation(); acik ? kapat() : ac(); });
    bas.querySelector('.sgk-kapat').addEventListener('click', function(e){ e.stopPropagation(); kapat(); });
    ort.addEventListener('click', function(e){ e.stopPropagation(); kapat(); });
    /* (2026-11-15-K) Dokunma algılama: telefonda "click" olayı bazı sayfalarda gelmeyebiliyor (başka bir dokunma işleyicisi yutabiliyor ya da
       üstte görünmez bir katman olabiliyor). Artık parmağın kalkışı (pointerup, belgenin en başında yakalanır) da dinlenir; kısa ve kaymayan
       her dokunuş sayılır. İlk birkaç dokunuşun neye denk geldiği teşhis kaydına yazılır. */
    var son = 0, bas = null, izSay = 0;
    function gorunur(){ try{ return ekran.getClientRects().length > 0 && getComputedStyle(ekran).visibility !== 'hidden'; }catch(e){ return false; } }
    function tanim(el){ try{ if(!el || !el.tagName) return String(el); var cs = getComputedStyle(el); return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ' z=' + cs.zIndex + ' pos=' + cs.position; }catch(e){ return '?'; } }
    function tetikle(hedef, yol){
      if(!gorunur()) return;
      var icinde = ekran.contains(hedef);
      if(izSay < 4 && o.app){ izSay++; SahaGirisKabuk.iz(o.app, 'dokunma algılandı', { yol:yol, hedef:tanim(hedef), ekranIcinde:icinde, menuAcik:acik }); }
      if(acik || panel.contains(hedef) || btn.contains(hedef)) return;
      if(hedef && hedef.closest && hedef.closest('a,button,input,select,textarea,label,[onclick]')) return;
      if(!icinde) return;
      var t = Date.now(); if(t - son < 900) return; son = t;   // çift dokunma tek giriş
      try{ o.dokun && o.dokun(); }catch(err){ ac(); }
    }
    ekran.addEventListener('click', function(e){ tetikle(e.target, 'click'); });
    document.addEventListener('pointerdown', function(e){ bas = gorunur() ? { x:e.clientX, y:e.clientY, t:Date.now() } : null; }, true);
    document.addEventListener('pointerup', function(e){
      var b = bas; bas = null; if(!b) return;
      if(Date.now() - b.t > 800 || Math.abs(e.clientX - b.x) > 16 || Math.abs(e.clientY - b.y) > 16) return;
      var h = e.target; try{ var u = document.elementFromPoint(e.clientX, e.clientY); if(u) h = u; }catch(_){}
      tetikle(h, 'pointer');
    }, true);
    return {
      ac:ac, kapat:kapat, acikMi:function(){ return acik; },
      // av: profil fotoğrafı adresi ya da (fotoğraf yoksa) true → adın baş harfi
      ipucu:function(metin, alt, av){ ipucu.innerHTML = '';
        if(av && alt){ var a = document.createElement('i'); a.className = 'sgk-av'; if(typeof av === 'string') a.style.backgroundImage = 'url("' + av.replace(/"/g, '%22') + '")'; else a.textContent = String(alt).trim().charAt(0).toLocaleUpperCase('tr'); ipucu.appendChild(a); }
        ipucu.appendChild(document.createTextNode(metin || 'Başlamak için dokun')); if(alt){ var b = document.createElement('b'); b.textContent = alt; ipucu.appendChild(b); } },
      ipucuOge:function(){ return ipucu; }
    };
  }
  // Kimlik sisteminin cihazdaki oturumu yükleyip yüklemediğini bekle (ilk durum bildirimi).
  var _hazir = null;
  function kimlikHazir(){
    if(_hazir) return _hazir;
    _hazir = new Promise(function(res){
      try{ var a = firebase.auth(), k = a.onAuthStateChanged(function(u){ try{ k(); }catch(e){} res(u); }); setTimeout(function(){ res(a.currentUser); }, 6000); }catch(e){ res(null); }
    });
    return _hazir;
  }
  /* HESAP AYARLARI (menünün alt bölümü). o: { kap, ref, profil, ad, kayit, avatar, unut(), bildir(m, hata), surum } */
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function ayarCiz(o){
    var kap = o.kap; if(!kap) return;
    var oturum = !!(o.kayit && window.SahaKimlik && SahaKimlik.oturumBuProfil(o.kayit));
    var gb = !!(oturum && window.SahaGoogle && SahaGoogle.bagliMi());
    var h = '';
    if(o.ad){
      var av = o.avatar ? '<div class="sha-av" style="background-image:url(&quot;' + esc(o.avatar) + '&quot;)"></div>' : '<div class="sha-av">' + esc(String(o.ad).trim().charAt(0).toLocaleUpperCase('tr')) + '</div>';
      h += '<div class="sha-satir">' + av + '<div><div class="sha-ad">' + esc(o.ad) + '</div><div class="sha-not">' + (oturum ? 'Bu cihazda kayıtlı · ekrana dokunman yeterli' : 'Bu cihazda bir kez şifre ya da Google ile gir') + '</div></div></div>';
      if(oturum){
        h += gb ? '<div class="sha-satir"><span class="sha-ok">✓ Google hesabı bağlı</span></div>'
                : '<button type="button" class="sha-d" data-i="google">Google hesabını bağla</button>';
        if(o.kayit && o.kayit.authEposta) h += '<button type="button" class="sha-d" data-i="sifreAc">Şifreyi değiştir</button><div data-b="sifre" style="display:none"><input type="password" data-a="eski" placeholder="Mevcut şifre" autocomplete="current-password"><input type="password" data-a="yeni" placeholder="Yeni şifre (en az 4 karakter)" autocomplete="new-password"><button type="button" class="sha-d" data-i="sifreKaydet">Kaydet</button></div>';
      }
      h += '<button type="button" class="sha-d sha-tehlike" data-i="unut">Bu cihazda hesabı unut</button>';
    }
    h += '<div class="sha-msj" data-b="msj"></div>';
    if(o.surum) h += '<div class="sha-surum">Sürüm ' + esc(o.surum) + '</div>';
    kap.innerHTML = h; kap.className = 'sha-ayar';
    var msj = kap.querySelector('[data-b="msj"]');
    function yaz(m, hata){ if(msj){ msj.textContent = m || ''; msj.style.color = hata ? '#ff9f9f' : '#9fe0bd'; } }
    kap.onclick = function(e){
      var d = e.target.closest && e.target.closest('[data-i]'); if(!d) return; e.stopPropagation();
      var i = d.getAttribute('data-i');
      if(i === 'google'){
        d.disabled = true; yaz(SahaGoogle.apkMi() ? 'Tarayıcıda Google açılıyor…' : 'Google açılıyor…');
        SahaGoogle.bagla(o.ref, o.profil).then(function(r){
          d.disabled = false;
          if(r.durum === 'ok'){ yaz('Google hesabın bağlandı.'); ayarCiz(o); }
          else if(r.durum === 'iptal') yaz('');
          else yaz(SahaGoogle.mesaj(r), true);
        });
      } else if(i === 'sifreAc'){
        var b = kap.querySelector('[data-b="sifre"]'); if(b){ b.style.display = b.style.display === 'none' ? 'block' : 'none'; try{ b.querySelector('input').focus(); }catch(_){} }
      } else if(i === 'sifreKaydet'){
        var es = kap.querySelector('[data-a="eski"]').value || '', ye = (kap.querySelector('[data-a="yeni"]').value || '').trim();
        if(!es){ yaz('Mevcut şifreni gir.', true); return; }
        if(ye.length < 4){ yaz('Yeni şifre en az 4 karakter olmalı.', true); return; }
        d.disabled = true; yaz('Kaydediliyor…');
        SahaKimlik.sifreDegistir(o.ref, o.profil, es, ye, o.kayit).then(function(){ d.disabled = false; yaz('Şifren değişti.'); kap.querySelector('[data-b="sifre"]').style.display = 'none'; },
          function(e){ d.disabled = false; var k = String((e && e.code) || e || ''); yaz(/wrong-password|invalid-credential|invalid-login/.test(k) ? 'Mevcut şifre hatalı.' : 'Şifre değiştirilemedi (' + k.replace(/^auth\//, '') + ').', true); });
      } else if(i === 'unut'){
        try{ o.unut && o.unut(); }catch(_){}
      }
    };
  }
  // Teşhis: dokunarak giriş adımları her zaman kaydedilir (cihaz raporlarında görünsün).
  // (2026-11-15-N) cihaz kimliği eklendi: raporlarda "model bilinmiyor" yerine cihaz kartıyla eşleşir.
  function iz(app, adim, ek){ try{ var dev = null; try{ dev = localStorage.getItem('diag_deviceId'); }catch(_){}
    (typeof fbDb !== 'undefined' && fbDb ? fbDb : firebase.database()).ref('diagnostics/logs').push({ app:app, appLabel:app, mod:'giris', modLabel:'Dokunarak giriş', kind:/hata|yok|eşleşmedi|yüklenmedi/.test(adim) ? 'uyari' : 'bilgi',
    title:'dokun: ' + adim, detail:JSON.stringify(Object.assign({ surum:window.APP_BUILD || '?' }, ek || {})), ts:Date.now(), ua:String(navigator.userAgent || '').slice(0, 140), dev:dev }).catch(function(){}); }catch(e){} }
  function oturumDurum(v){ var u = null; try{ u = firebase.auth().currentUser; }catch(e){}
    return { profil:!!v, tasinmis:!!(v && v.authEposta), oturum:u ? (u.isAnonymous ? 'anonim' : (window.SahaKimlik && SahaKimlik.sentetikMi(u) ? 'oyuncu' : 'diger')) : 'yok', eslesme:!!(v && u && u.email && v.authEposta === u.email), sifreYenile:!!(v && v.sifreYenile) }; }
  return { kur:kur, kimlikHazir:kimlikHazir, ayarCiz:ayarCiz, iz:iz, oturumDurum:oturumDurum };
})();
/* ═══ ZORUNLU GÜNCELLEME (2026-10-30-A, V1.4.0) ══════════════════════════════════════════════════════════════════
   Yönetici admin panelinden globalConfig/minSurum = { build:'YYYY-AA-GG-H', mesaj, ts } yazar. Yüklü sürümü (APP_BUILD) bundan
   eski olan Puan Tablosu, SAHA ve admin ekranı "Güncelle" ekranı gösterir. Güncelle: medya dışındaki önbellekleri siler, servis
   çalışanını yeniler, sayfayı ağdan zorla çekip yeniden yükler. secenek.ertele() true döndükçe (ör. SAHA'da maç sürerken) ekran
   açılmaz, 5 sn'de bir yeniden bakılır. secenek.gecilebilir: "Şimdilik geç" düğmesi (yalnızca yönetici paneli). */
var SahaGuncelleme = (function(){
  function parca(b){ var m = /^(\d{4}-\d{2}-\d{2})-([A-Z]+)$/.exec(String(b || '').trim()); return m ? { t:m[1], h:m[2] } : null; }
  // -1: a eski, 0: aynı ya da okunamadı, 1: a yeni. Harfler A..Z, sonra AA, AB ... (uzun olan yenidir).
  function karsilastir(a, b){
    var x = parca(a), y = parca(b); if(!x || !y) return 0;
    if(x.t !== y.t) return x.t < y.t ? -1 : 1;
    if(x.h.length !== y.h.length) return x.h.length < y.h.length ? -1 : 1;
    return x.h < y.h ? -1 : (x.h > y.h ? 1 : 0);
  }
  var _minYonetici = null, _sunucu = null, _min = null, _ov = null, _gecildi = null, _bekZ = 0, _o = {}, _minBilindi = false, _sessizHedef = null, _sessizZ = 0;
  /* SUNUCUDAKİ SÜRÜM (2026-10-30-C, kullanıcı: "az önce yüklediğin dosya için hiçbir uygulama güncelleme istemedi"). KÖK SEBEP:
     ekran yalnızca yönetici admin panelinden "en düşük sürüm" yazınca açılıyordu; dosya yüklemek tek başına hiçbir şeyi
     tetiklemiyordu. ŞİMDİ: her uygulama, yanındaki surum.json dosyasına (GitHub her yüklemede dosyaların içindeki
     APP_BUILD'den kendiliğinden üretir) açılışta, 10 dakikada bir ve uygulamaya geri dönüldüğünde bakar; sunucudaki
     sürümü kendisininkinden yeniyse aynı güncelleme ekranını gösterir. Yöneticinin elle yazdığı en düşük sürüm de geçerli.
     Önbellek eski dosyayı verirse sonsuz döngü olmasın diye aynı hedef için güncelleme 3 dakikada bir denenir. */
  function hedefHesapla(){
    /* (2026-11-13-J) Admin zorunluluk anahtarı kapalıyken (globalConfig/minSurum yok) hiçbir güncelleme ekranı gösterilmez; sunucudaki
       yeni sürüm ekran açmaz; (2026-11-14-E) kullanıcı en son sürüme SESSİZCE geçer (bkz. SESSİZ GÜNCELLEME). Anahtar açıkken en yeni hedef
       (admin ya da sunucu) zorunlu güncelleme ekranıyla gösterilir. */
    var a = _minYonetici, b = _sunucu ? { build:_sunucu, mesaj:a ? a.mesaj : '' } : null;
    _min = !a ? null : (!b ? a : (karsilastir(a.build, b.build) >= 0 ? a : b));
  }
  /* (2026-11-07) Uygulamada (APK) sayfa uygulamanın içinde gelir (bkz. android Sayfa.java): yeni sürüm sayfayı yenileyerek değil, uygulama
     güncellenerek alınır. Sunucudaki sürüme uygulama kendisi bakar; "Güncelle" uygulamanın güncelleme ekranını açar. */
  function apkGomulu(){ try{ return !!(window.SahaApp && typeof SahaApp.kabuk === 'function' && SahaApp.kabuk() >= 3); }catch(e){ return false; } }
  /* SESSİZ GÜNCELLEME (2026-11-14-E, kullanıcı: "zorunlu güncelleme kapalıyken en son sürüm kullanılacak, açıkken zorunlu olacak"). 11-13-J'de
     anahtar kapalıyken kullanıcının ESKİ sürümde kalmasını sağlamıştım - yanlış anlamıştım. Doğrusu: kapalıyken güncelleme ekranı çıkmaz ama
     kullanıcı kendiliğinden en son sürümü kullanır. Sunucuda yeni sürüm görülünce sayfa uygun anda (maç sürmüyorsa, yazı yazılmıyorsa)
     sessizce yenilenir; uygulamada (APK) sayfa uygulamanın içindeki kopya yerine siteden açılır (bkz. android Sayfa.siteYukle). */
  function sessizDene(){
    try{
      clearTimeout(_sessizZ); _sessizZ = 0;
      if(!_minBilindi || _minYonetici || !_sessizHedef || karsilastir(window.APP_BUILD, _sessizHedef) >= 0) return;
      var apk = apkGomulu(); if(apk && !(window.SahaApp && typeof SahaApp.siteYukle === 'function')) return;
      var bekle = false; try{ bekle = !!(_o.ertele && _o.ertele()); }catch(e){}
      try{ var ae = document.activeElement; if(ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) bekle = true; }catch(e){}
      if(bekle){ _sessizZ = setTimeout(sessizDene, 15000); return; }
      var an = 'sg-sessiz-' + _sessizHedef, son = 0; try{ son = Number(sessionStorage.getItem(an)) || 0; }catch(e){}
      if(Date.now() - son < 180000) return;                                   // az önce denendi (önbellek eskiyi verdiyse döngü olmasın)
      try{ sessionStorage.setItem(an, String(Date.now())); }catch(e){}
      if(apk){ try{ SahaApp.siteYukle(); }catch(e){} return; }
      guncelle();
    }catch(e){}
  }
  function sunucuIzle(dosya){
    if(!dosya || !window.fetch) return;
    var _apk = apkGomulu();
    if(_apk && !(window.SahaApp && typeof SahaApp.siteYukle === 'function')) return;
    var bak = function(){
      try{
        if(document.hidden) return;
        fetch(new URL('surum.json?t=' + Date.now(), location.href).href, { cache:'no-store' })
          .then(function(r){ return r.ok ? r.json() : null; })
          .then(function(j){
            var b = j && j[dosya]; if(!b || karsilastir(window.APP_BUILD, b) >= 0){ _sessizHedef = null; if(_sunucu){ _sunucu = null; hedefHesapla(); goster(); } return; }
            _sessizHedef = String(b); sessizDene();
            if(_apk) return;                                                    // uygulamada zorunlu ekranı uygulamanın kendisi gösterir
            var son = 0; try{ son = Number(sessionStorage.getItem('sg-denendi-' + b)) || 0; }catch(e){}
            if(Date.now() - son < 180000) return;       // az önce bu sürüme güncellendi ama önbellek eskiyi verdi: biraz bekle
            _sunucu = String(b); hedefHesapla(); goster();
          }).catch(function(){});
      }catch(e){}
    };
    setTimeout(bak, 1200); setInterval(bak, 600000);
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) bak(); });
  }
  function iDaire(cap, boy, ek){ return '<div style="' + (ek || '') + ';width:' + cap + 'px;height:' + cap + 'px;border-radius:50%;background:linear-gradient(135deg,#a066ff,#6a33e6);display:flex;align-items:center;justify-content:center;'
    + 'color:#fff;font:italic 800 ' + boy + 'px/1 Georgia,serif;box-shadow:0 6px 18px rgba(122,60,240,.45)">i</div>'; }
  function uygulamaAdi(){ var d = _o.dosya, ad = d === 'index' ? 'Puan Tablosu' : (d === 'saha' ? 'SAHA' : (d === 'admin' ? 'Admin Paneli' : (document.title || 'Uygulama')));
    try{ if(/\/test\//.test(location.pathname)) ad += ' Test'; }catch(e){} return ad; }
  function esc(t){ return String(t == null ? '' : t).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function guncelle(){
    if(apkGomulu()){ try{ SahaApp.guncellemeDenetle(); }catch(e){} setTimeout(function(){ try{ var d = document.getElementById('sgGuncelleDug'), e2 = document.getElementById('sgBantDug');
      if(d){ d.disabled = false; d.textContent = 'Güncelle'; } if(e2){ e2.disabled = false; e2.textContent = 'Güncelle'; } }catch(e){} }, 2500); return; }
    try{ var b = document.getElementById('sgGuncelleDug'); if(b){ b.disabled = true; b.textContent = 'Güncelleniyor…'; } }catch(e){}
    try{ if(_min) sessionStorage.setItem('sg-denendi-' + _min.build, String(Date.now())); }catch(e){}
    var isler = [];
    try{ if(window.caches) isler.push(caches.keys().then(function(ad){ return Promise.all(ad.filter(function(k){ return k.indexOf('saha-medya-') !== 0; }).map(function(k){ return caches.delete(k); })); })); }catch(e){}
    try{ if(navigator.serviceWorker) isler.push(navigator.serviceWorker.getRegistrations().then(function(r){ return Promise.all(r.map(function(x){ return x.update().catch(function(){}); })); })); }catch(e){}
    try{ isler.push(fetch(location.href, { cache:'reload', credentials:'same-origin' }).catch(function(){})); }catch(e){}
    var bitti = false, git = function(){ if(bitti) return; bitti = true; try{ location.reload(); }catch(e){} };
    Promise.all(isler.map(function(p){ return Promise.resolve(p).catch(function(){}); })).then(git, git);
    setTimeout(git, 6000);
  }
  function kaldir(){ if(_ov){ try{ _ov.remove(); }catch(e){} _ov = null; } }
  /* GİRİŞ EKRANI BANDI (2026-10-30-E, kullanıcı: "yeni güncelleme mevcut olduğunda kullanıcı SAHA'da, Puan Tablosu'nda ve admin
     panelinde isim ve şifre girmeden önce giriş ekranında bunu görmeli ve indirebilmelidir"). Giriş ekranı açıkken (secenek.giris()
     true) tam ekran yerine üstte bir bant çıkar: yeni sürüm ve "Güncelle" düğmesi. Giriş yapılınca bant kalkar, güncelleme ekranı gelir. */
  var _bant = null, _bantZ = 0;
  /* (2026-11-01) Bant giriş ekranının üst kısmını (logo, başlık) örtüyordu: bant açıkken giriş kabının üst boşluğu bant yüksekliği kadar
     artırılır, bant kalkınca eski haline döner. Kap, uygulamanın verdiği secenek.kap() ile bulunur. */
  var _kapEl = null;
  function kapKaydir(px){
    try{
      if(_kapEl && (!px || _kapEl !== (_o.kap && _o.kap()))){ _kapEl.style.paddingTop = _kapEl._sgEski; _kapEl = null; }
      if(!px) return; var k = _o.kap && _o.kap(); if(!k) return;
      if(_kapEl !== k){ k._sgEski = k.style.paddingTop; k._sgTemel = parseFloat(getComputedStyle(k).paddingTop) || 0; _kapEl = k; }
      k.style.paddingTop = (k._sgTemel + px) + 'px';
    }catch(e){}
  }
  function bantKaldir(){ if(_bant){ try{ _bant.remove(); }catch(e){} _bant = null; kapKaydir(0); } }
  function bantGoster(){
    if(!_bant){ _bant = document.createElement('div'); _bant.id = 'sahaGuncelleBant'; document.body.appendChild(_bant); }
    _bant.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:2147483500;display:flex;align-items:center;gap:12px;flex-wrap:wrap;'
      + 'padding:calc(10px + env(safe-area-inset-top,0px)) max(14px,env(safe-area-inset-right,0px)) 10px max(14px,env(safe-area-inset-left,0px));'
      + 'background:#15152a;color:#fff;border-bottom:1px solid #3a3460;box-shadow:0 6px 20px rgba(0,0,0,.4);font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif';
    _bant.innerHTML = iDaire(34, 19, 'flex:none')
      + '<div style="flex:1;min-width:160px"><b style="display:block;font-size:14.5px">Uygulamanın Yeni Bir Sürümü Mevcut</b><span style="font-size:12.5px;color:#a9a6c9">' + esc(uygulamaAdi()) + (_min.mesaj ? ' · ' + esc(_min.mesaj) : ' · giriş yapmadan önce güncelleyebilirsin') + '</span></div>'
      + '<button id="sgBantDug" type="button" style="min-height:42px;padding:0 20px;border:1px solid #5be3a6;border-radius:999px;background:#32d28c;color:#0b0b14;font-weight:800;font-size:14.5px;cursor:pointer">Güncelle</button>';
    _bant.querySelector('#sgBantDug').onclick = function(){ this.disabled = true; this.textContent = 'Güncelleniyor…'; guncelle(); };
    // Üstte sabit bir şerit (ör. test ortamı uyarısı) varsa bant onun altına iner.
    try{ var ust = 0; [].forEach.call(document.body.children, function(e){ if(e === _bant) return; var cs = getComputedStyle(e);
      if((cs.position === 'fixed' || cs.position === 'sticky') && cs.display !== 'none'){ var r = e.getBoundingClientRect(); if(r.top <= 1 && r.height > 0 && r.height < 60 && r.width > innerWidth * 0.8) ust = Math.max(ust, r.bottom); } });
      if(ust) _bant.style.top = ust + 'px'; }catch(e){}
    try{ var r = _bant.getBoundingClientRect(); kapKaydir(Math.ceil(r.bottom)); }catch(e){}
  }
  function goster(){
    if(!_min || karsilastir(window.APP_BUILD, _min.build) >= 0 || _gecildi === _min.build){ kaldir(); bantKaldir(); return; }
    var giriste = false; try{ giriste = !!(_o.giris && _o.giris()); }catch(e){}
    if(!_bantZ) _bantZ = setInterval(function(){ if(_min) goster(); }, 1500);   // giriş durumu değişince bant ↔ ekran
    if(giriste){ kaldir(); if(!_bant || _bant._hedef !== _min.build){ bantGoster(); _bant._hedef = _min.build; } return; }
    bantKaldir();
    if(_ov && _ov._hedef === _min.build) return;                                 // ekran zaten açık (yeniden çizilmez)
    try{ if(_o.ertele && _o.ertele()){ if(!_bekZ) _bekZ = setTimeout(function(){ _bekZ = 0; goster(); }, 5000); return; } }catch(e){}
    if(!_ov){ _ov = document.createElement('div'); _ov.id = 'sahaGuncelleEkran'; document.body.appendChild(_ov); }
    _ov._hedef = _min.build;
    /* GÜNCELLEME KARTI (2026-11-13-C, kullanıcı: "ilgili bütün güncelleme ekranlarını buna benzet" - verdiği görsel). Uygulamadaki (APK)
       güncelleme kartıyla aynı düzen: mor daire içinde "i", başlık, uygulama adı, "Yenilikler", ayraç, öneri satırı, yeşil "Güncelle". */
    _ov.style.cssText = 'position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:18px;overflow:auto;'
      + 'background:rgba(8,8,18,.96);color:#fff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    _ov.innerHTML = '<div style="max-width:440px;width:100%;box-sizing:border-box;background:#15152a;border:1px solid #3a3460;border-radius:26px;padding:26px 24px 22px;box-shadow:0 24px 70px rgba(0,0,0,.5)">'
      + iDaire(68, 36, 'margin:0 auto 16px')
      + '<div style="font-size:23px;font-weight:800;line-height:1.25;text-align:center">Uygulamanın Yeni Bir Sürümü Mevcut</div>'
      + '<div style="font-size:16px;color:#a9a6c9;text-align:center;margin:6px 0 20px">' + esc(uygulamaAdi()) + '</div>'
      + '<div style="display:inline-block;font-size:18px;font-weight:800;color:#b36bff;border-bottom:3px solid #9b5cf6;padding-bottom:3px;margin-bottom:12px">Yenilikler</div>'
      + '<div style="font-size:15.5px;line-height:1.55;color:#ecebf5">' + (_min.mesaj ? esc(_min.mesaj) : 'Güncelleme notları için Ayarlar &gt; Yenilikler &gt; Sürüm Notları adımını takip ederek en son sürümü kontrol edin.') + '</div>'
      + '<div style="height:1px;background:#2e2b4a;margin:18px 0 16px"></div>'
      + '<div style="display:flex;align-items:center;gap:14px;margin-bottom:18px">' + iDaire(34, 19, 'flex:none') + '<div style="font-size:13.5px;line-height:1.45;color:#a9a6c9">Uygulamayı kullanmaya devam etmek için güncellemenizi gerçekleştirmeniz önerilir.</div></div>'
      + '<button id="sgGuncelleDug" type="button" style="width:100%;min-height:56px;border:1px solid #5be3a6;border-radius:22px;background:#32d28c;color:#0b0b14;font-size:18px;font-weight:800;cursor:pointer">Güncelle</button>'
      + (_o.gecilebilir ? '<button id="sgGecDug" type="button" style="width:100%;min-height:44px;margin-top:10px;border:1px solid #3a3460;border-radius:22px;background:transparent;color:#a9a6c9;font-size:14px;font-weight:700;cursor:pointer">Şimdilik geç</button>' : '')
      + '<div style="font-size:11.5px;color:#6f6c90;margin-top:12px;text-align:center">Yüklü: ' + esc(window.APP_BUILD || '?') + ' · Yeni: ' + esc(_min.build) + '</div></div>';
    _ov.querySelector('#sgGuncelleDug').onclick = guncelle;
    var g = _ov.querySelector('#sgGecDug'); if(g) g.onclick = function(){ _gecildi = _min.build; kaldir(); };
  }
  // refFn: uygulamanın kendi (test/ önekini ekleyen) ref işlevi. Oturum açılmadan okuma reddedilirse yeniden denenir.
  function baslat(refFn, secenek){
    _o = secenek || {}; var deneme = 0;
    var kur = function(){
      try{
        refFn('globalConfig/minSurum').on('value', function(sn){
          var v = sn.val(); var b = v ? (typeof v === 'string' ? v : v.build) : null;
          _minYonetici = b ? { build:String(b), mesaj:(v && v.mesaj) || '' } : null; _minBilindi = true; hedefHesapla(); goster(); sessizDene();
          try{ if(window.SahaApp && typeof SahaApp.guncellemeAyar === 'function') SahaApp.guncellemeAyar(!!b); }catch(e){}
        }, function(){ deneme++; if(deneme <= 40) setTimeout(kur, Math.min(15000, 1500 * deneme)); });
      }catch(e){ deneme++; if(deneme <= 40) setTimeout(kur, Math.min(15000, 1500 * deneme)); }
    };
    kur();
    try{ sunucuIzle(_o.dosya); }catch(e){}
  }
  return { karsilastir:karsilastir, baslat:baslat, guncelle:guncelle, durum:function(){ return _min; } };
})();
/* ═══ DOSYA YÜKLEME (2026-10-30-B) ═════════════════════════════════════════════════════════════════════════════
   SAHA geri bildirimine fotoğraf/video eklemek için (Puan Tablosu'ndaki uploadImageToSupabase/uploadVideoToSupabase ile
   aynı Supabase deposu ve aynı yol: videos/feedback/...). Ham XMLHttpRequest: gerçek yükleme yüzdesi okunur. Fotoğraf
   tuvalle küçültülüp JPEG'e çevrilir (sonuç sınırı aşarsa kalite düşürülerek yeniden denenir). Hepsi Promise döndürür. */
var SahaYukleme = (function(){
  var URLK = 'https://oasyhelzshbehnpyrssw.supabase.co', ANAHTAR = 'sb_publishable_DxSYVhhxvfVw_yAA7xkS6A_s1Usv41C', KOVA = 'videos';
  function yolAdi(klasor, uzanti){ return (klasor || 'genel') + '/' + Date.now() + '_' + Math.random().toString(36).slice(2, 8) + '.' + uzanti; }
  /* (2026-11-19-A) Önce medya kapısı (bkz. SahaMedya); kapı kurulmamışsa ya da ulaşılamazsa eski yol (doğrudan Supabase). */
  function gonder(blob, yol, tur, ilerleme){
    if(!window.SahaMedya) return gonderEski(blob, yol, tur, ilerleme);
    return SahaMedya.yukle(blob, yol, tur, ilerleme ? function(l, t){ ilerleme(t ? l / t : 1); } : null)
      .catch(function(e){ if(e && e.kapiYok) return gonderEski(blob, yol, tur, ilerleme); throw e; });
  }
  function gonderEski(blob, yol, tur, ilerleme){
    return new Promise(function(coz, red){
      var x = new XMLHttpRequest(), acik = URLK + '/storage/v1/object/public/' + KOVA + '/' + yol, bitti = false;
      var son = function(e, u){ if(bitti) return; bitti = true; clearTimeout(z); e ? red(e) : coz(u); };
      var z = setTimeout(function(){ try{ x.abort(); }catch(e){} son(new Error('sunucu yanıt vermedi, tekrar dene')); }, 240000);
      x.open('POST', URLK + '/storage/v1/object/' + KOVA + '/' + yol, true);
      x.setRequestHeader('Authorization', 'Bearer ' + ANAHTAR); x.setRequestHeader('apikey', ANAHTAR);
      x.setRequestHeader('Content-Type', tur); x.setRequestHeader('x-upsert', 'false'); x.setRequestHeader('cache-control', 'max-age=31536000');
      if(x.upload && ilerleme){
        x.upload.onprogress = function(e){ if(e.lengthComputable) try{ ilerleme(e.loaded / e.total); }catch(_e){} };
        x.upload.onloadend = function(){ try{ ilerleme(1); }catch(_e){}
          // Yanıt kaybolursa (mobil ağ) dosya sunucuda mı diye bakılır; oradaysa başarılı sayılır.
          setTimeout(function dene(){ if(bitti) return; fetch(acik, { method:'HEAD', cache:'no-store' }).then(function(r){ if(r.ok){ try{ x.abort(); }catch(e){} son(null, acik); } else setTimeout(dene, 15000); }, function(){ setTimeout(dene, 15000); }); }, 45000); };
      }
      x.onload = function(){ if(x.status >= 200 && x.status < 300) son(null, acik);
        else { var m = 'Yükleme başarısız (HTTP ' + x.status + ')'; try{ var j = JSON.parse(x.responseText); if(j && j.message) m = j.message; }catch(e){} son(new Error(m)); } };
      x.onerror = function(){ son(new Error('bağlantı hatası, internetini kontrol et')); };
      x.onabort = function(){ son(new Error('yükleme iptal edildi')); };
      x.send(blob);
    });
  }
  // HEIC/HEIF (iPhone): tarayıcı açamazsa Puan Tablosu'ndaki aynı dönüştürücü (heic2any) yüklenip JPEG'e çevrilir.
  var _heicBek = null;
  function heicKutuphane(){
    if(window.heic2any) return Promise.resolve();
    if(_heicBek) return _heicBek;
    return (_heicBek = new Promise(function(coz, red){
      var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';
      s.onload = function(){ window.heic2any ? coz() : red(new Error('dönüştürücü yüklenemedi')); };
      s.onerror = function(){ _heicBek = null; red(new Error('dönüştürücü indirilemedi (internetini kontrol et)')); };
      document.head.appendChild(s);
    }));
  }
  function heicCevir(dosya){
    return heicKutuphane().then(function(){ return window.heic2any({ blob:dosya, toType:'image/jpeg', quality:.9 }); })
      .then(function(c){ return Array.isArray(c) ? c[0] : c; });
  }
  function resim(dosya, klasor, o){
    o = o || {};
    if(dosya && (/\.(heic|heif)$/i.test(dosya.name || '') || /image\/hei[cf]/i.test(dosya.type || '')) && !o._cevrildi){
      return heicCevir(dosya).then(function(b){ return resim(b, klasor, Object.assign({}, o, { _cevrildi:true })); },
        function(){ return resim(dosya, klasor, Object.assign({}, o, { _cevrildi:true })); });   // dönüştürücü yoksa tarayıcı denensin
    }
    return new Promise(function(coz, red){
      if(!dosya) return red(new Error('Dosya seçilmedi'));
      if(!(dosya.type || '').match(/^image\//) && !/\.(jpe?g|png|gif|webp|bmp|heic|heif|avif)$/i.test(dosya.name || '')) return red(new Error((dosya.name || 'Dosya') + ' bir resim değil'));
      if(dosya.size > 60 * 1048576) return red(new Error('Fotoğraf çok büyük (en fazla 60 MB)'));
      var u = URL.createObjectURL(dosya), img = new Image();
      img.onload = function(){
        URL.revokeObjectURL(u);
        var en = o.maxDim || 900, k = Math.min(1, en / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var sinir = (o.maxMB || 15) * 1048576;
        var kodla = function(q, n){ c.toBlob(function(b){
          if(!b) return red(new Error('Fotoğraf işlenemedi'));
          if(b.size > sinir && n < 3) return kodla(Math.max(.4, q - .18), n + 1);
          if(b.size > sinir) return red(new Error('Fotoğraf küçültüldükten sonra bile çok büyük'));
          gonder(b, yolAdi(klasor, 'jpg'), 'image/jpeg', o.ilerleme).then(coz, red);
        }, 'image/jpeg', q); };
        kodla(o.quality || .78, 0);
      };
      img.onerror = function(){ URL.revokeObjectURL(u); red(new Error((dosya.name || 'Fotoğraf') + ' açılamadı; JPEG ya da PNG dene')); };
      img.src = u;
    });
  }
  function video(dosya, klasor, o){
    o = o || {};
    return new Promise(function(coz, red){
      if(!dosya || !(dosya.type || '').match(/^video\//)) return red(new Error('Geçerli bir video seçilmedi'));
      var mb = o.maxMB || 50; if(dosya.size > mb * 1048576) return red(new Error('Video en fazla ' + mb + ' MB olabilir'));
      var uz = ((dosya.name || '').split('.').pop() || 'mp4').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6) || 'mp4';
      var yukle = function(){ gonder(dosya, yolAdi(klasor, uz), dosya.type, o.ilerleme).then(coz, red); };
      if(!o.maxSn) return yukle();
      var v = document.createElement('video'); v.preload = 'metadata';
      v.onloadedmetadata = function(){ URL.revokeObjectURL(v.src); if(v.duration > o.maxSn) return red(new Error('Video en fazla ' + o.maxSn + ' saniye olabilir')); yukle(); };
      v.onerror = function(){ red(new Error('Video okunamadı, başka bir video dene')); };
      v.src = URL.createObjectURL(dosya);
    });
  }
  return { resim:resim, video:video };
})();
/* ═══ YENİLİKLER + GERİ BİLDİRİM (2026-10-30-E, kullanıcı: "Puan Tablosu ve SAHA'daki yenilikler, geri bildirim sistemi ve
   ikonlar tamamen aynı olmalı; ikon olarak sahadakiler kullanılabilir"). İki uygulama da bu tek bileşeni çağırır: aynı pencere,
   aynı düzen, aynı SAHA ikonları (SahaIkon yazı tipi, U+E9xx). Veri kaynağı ve yazılacak yol uygulamadan gelir:
   SahaDestek.yenilikler({ surumler:[{v,date,notes}], yuklu:'V1.4.0 (…)', geriBildirim:fn, ek:html, acildi:fn })
   SahaDestek.geriBildirim({ gonder:function(veri){→Promise}, gecmis:function(){→Promise<[...]>}, klasor:'feedback/…', aciklama }) */
var SahaDestek = (function(){
  var IK = { yeni:'', gb:'', hata:'', oneri:'', diger:'', tasarim:'', iyi:'', foto:'', video:'', gonder:'', bos:'' };
  function esc(t){ return String(t == null ? '' : t).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function stil(){
    if(document.getElementById('sahaDestekStil')) return;
    var st = document.createElement('style'); st.id = 'sahaDestekStil';
    st.textContent = '.sd-ort{position:fixed;inset:0;z-index:2147482500;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(4,9,6,.72);backdrop-filter:blur(3px)}'
      + '.sd-kart{width:100%;max-width:460px;max-height:min(88vh,760px);display:flex;flex-direction:column;overflow:hidden;background:#111a15;color:#eef2ee;border:1px solid rgba(255,255,255,.14);border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.5);font:14px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left}'
      + '.sd-bas{display:flex;align-items:center;gap:10px;padding:13px 14px 13px 16px;border-bottom:1px solid rgba(255,255,255,.1)}'
      + '.sd-ik{width:36px;height:36px;border-radius:11px;flex:none;display:flex;align-items:center;justify-content:center;font-size:19px;background:linear-gradient(150deg,#3f8a45,#2c6e33);color:#fff}'
      + '.sd-bas b{flex:1;font-size:17px;font-weight:900}'
      + '.sd-kapat{width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:inherit;font-size:22px;cursor:pointer}'
      + '.sd-gov{padding:14px 16px 18px;overflow:auto}'
      + '.sd-aciklama{font-size:13px;opacity:.75;line-height:1.55;margin-bottom:12px}'
      + '.sd-et{font-size:12px;font-weight:800;opacity:.6;text-transform:uppercase;letter-spacing:.06em;margin:12px 0 6px}'
      + '.sd-bosk{text-align:center;opacity:.65;padding:18px 8px;font-size:13px;line-height:1.7}'
      + '.sd-satir{width:100%;display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 12px;margin-bottom:6px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:inherit;font:inherit;cursor:pointer;text-align:left}'
      + '.sd-v{background:linear-gradient(135deg,#3f8a45,#2c6e33);color:#fff;border-radius:8px;padding:3px 9px;font-size:13px;font-weight:800;flex:none}'
      + '.sd-ad{flex:1;font-weight:700}.sd-ok{opacity:.5;font-size:18px}'
      + '.sd-ust{display:flex;align-items:center;gap:10px;margin-bottom:8px}.sd-t{font-size:12px;opacity:.6}'
      + '.sd-liste{list-style:none;padding:0;margin:0}.sd-liste li{display:flex;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.08);line-height:1.5}'
      + '.sd-kat{flex:none;width:30px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:16px;background:rgba(255,255,255,.06)}'
      + '.sd-kat-et{display:block;font-size:11px;font-weight:800;letter-spacing:.03em;margin-bottom:1px}'
      + '.sd-dug{width:100%;min-height:46px;margin-top:12px;border:0;border-radius:12px;background:#3f8a45;color:#fff;font:inherit;font-size:15px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}'
      + '.sd-dug.ikincil{background:rgba(255,255,255,.08);color:inherit;border:1px solid rgba(255,255,255,.16)}'
      + '.sd-surum{text-align:center;font-size:12px;opacity:.6;margin-top:12px}'
      + '.sd-turler{display:flex;gap:6px}.sd-cip{flex:1;min-height:40px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:transparent;color:inherit;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px}'
      + '.sd-cip.on{background:#3f8a45;border-color:transparent;color:#fff}'
      + '.sd-metin{width:100%;box-sizing:border-box;border-radius:12px;padding:10px;font:inherit;font-size:14px;background:rgba(255,255,255,.06);color:inherit;border:1px solid rgba(255,255,255,.18);resize:vertical}'
      + '.sd-ekle{display:flex;gap:8px;margin:10px 0 6px}.sd-ekle .sd-dug{margin:0;flex:1;min-height:42px;font-size:14px}'
      + '.sd-gizli{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none}'
      + '.sd-medya{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:4px}'
      + '.sd-med{position:relative;width:76px;height:76px;border-radius:10px;overflow:hidden;background:#000}.sd-med img,.sd-med video{width:100%;height:100%;object-fit:cover}'
      + '.sd-med button{position:absolute;top:3px;right:3px;width:26px;height:26px;border-radius:50%;border:0;background:rgba(0,0,0,.65);color:#fff;font-size:16px;cursor:pointer}'
      + '.sd-ilerle{width:100%;display:grid;grid-template-columns:1fr auto;gap:4px 8px;font-size:12px;background:rgba(255,255,255,.06);border-radius:10px;padding:8px 10px}'
      + '.sd-ilerle i{grid-column:1/3;height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}.sd-ilerle b{display:block;height:100%;background:#3f8a45}.sd-ilerle em{font-style:normal;opacity:.7}'
      + '.sd-gecmis{background:rgba(255,255,255,.05);border-radius:12px;padding:10px 12px;margin-bottom:8px;font-size:13px;line-height:1.5}'
      + '.sd-g-ust{display:flex;align-items:center;gap:8px}.sd-g-ust span{flex:1;opacity:.55;font-size:12px}'
      + '.sd-g-ust em{font-style:normal;font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:rgba(245,194,107,.18);color:#f5c26b}'
      + '.sd-g-ust em.inc{background:rgba(96,165,250,.18);color:#93c5fd}.sd-g-ust em.yan{background:rgba(74,222,128,.18);color:#86efac}'
      + '.sd-g-metin{margin-top:4px;overflow-wrap:anywhere}.sd-g-ek{font-size:12px;opacity:.6;margin-top:3px}'
      + '.sd-g-yanit{margin-top:6px;padding:8px 10px;border-radius:10px;background:rgba(74,222,128,.1);border-left:3px solid #4ade80}'
      + '.sd-dug:focus-visible,.sd-cip:focus-visible,.sd-satir:focus-visible,.sd-kapat:focus-visible{outline:2px solid #7ee0a0;outline-offset:2px}';
    document.head.appendChild(st);
  }
  function pencere(id, ik, baslik, icerik){
    stil();
    var el = document.getElementById(id);
    if(!el){ el = document.createElement('div'); el.id = id; document.body.appendChild(el); }
    el.className = 'sd-ort'; el.style.display = 'flex';
    el.innerHTML = '<div class="sd-kart" role="dialog" aria-modal="true"><div class="sd-bas"><span class="sd-ik">' + ik + '</span><b>' + esc(baslik) + '</b>'
      + '<button type="button" class="sd-kapat" aria-label="Kapat">×</button></div><div class="sd-gov">' + icerik + '</div></div>';
    var kapat = function(){ el.style.display = 'none'; el.innerHTML = ''; };
    el.querySelector('.sd-kapat').onclick = kapat;
    el.onclick = function(ev){ if(ev.target === el) kapat(); };
    el._kapat = kapat;
    return el;
  }
  function kategori(n){
    var t = String(n || '').toLocaleLowerCase('tr');
    if(/düzeltildi|hata|sorun|bozuk|çalışmıyor|kaybol/.test(t)) return { ik:IK.hata, ad:'Hata Düzeltmesi', r:'#f87171' };
    if(/tasarım|görünüm|renk|stil|ikon/.test(t)) return { ik:IK.tasarim, ad:'Tasarım', r:'#a78bfa' };
    if(/eklendi|sistemi|özelliği/.test(t)) return { ik:IK.yeni, ad:'Yeni Özellik', r:'#4ade80' };
    return { ik:IK.iyi, ad:'İyileştirme', r:'#60a5fa' };
  }
  var _Y = null;
  function detay(i){
    var o = _Y || {}, V = o.surumler || [], x = V[i]; if(!x) return;
    var g = '<div class="sd-ust"><span class="sd-v">' + esc(x.v) + '</span><span class="sd-t">' + esc(x.date || '') + (i === 0 ? ' · güncel sürüm' : '') + '</span></div>'
      + '<ul class="sd-liste">' + (x.notes || []).map(function(n){ var k = kategori(n);
        return '<li><span class="sd-kat" style="color:' + k.r + '">' + k.ik + '</span><span><span class="sd-kat-et" style="color:' + k.r + '">' + k.ad + '</span>' + esc(n) + '</span></li>'; }).join('') + '</ul>'
      + (V.length > 1 ? '<button type="button" class="sd-dug ikincil" data-sd="liste">Bütün sürümler</button>' : '');
    var el = pencere('sahaDestekYenilik', IK.yeni, 'Yenilikler', g);
    var b = el.querySelector('[data-sd="liste"]'); if(b) b.onclick = function(){ yenilikler(o); };
  }
  function yenilikler(o){
    _Y = o = o || {};
    var V = o.surumler || [];
    var g = V.length ? '<div class="sd-aciklama">Bir sürüme dokunarak güncelleme notlarını gör.</div>' + V.map(function(x, i){
        return '<button type="button" class="sd-satir" data-i="' + i + '"><span class="sd-v">' + esc(x.v) + '</span><span class="sd-ad">'
          + (i === 0 ? 'En son sürüm' : esc((x.date || '') + ' sürümü')) + '</span><span class="sd-ok">›</span></button>'; }).join('')
      : '<div class="sd-bosk">' + IK.bos + ' Henüz sürüm notu eklenmemiş.<br><small>Yeni özellikler ve düzeltmeler burada listelenecek.</small></div>';
    if(o.geriBildirim) g += '<button type="button" class="sd-dug" data-sd="gb">' + IK.gb + ' Geri Bildirim Gönder</button>';
    g += (o.ek || '') + (o.yuklu ? '<div class="sd-surum">Yüklü sürüm: <b>' + esc(o.yuklu) + '</b></div>' : '');
    var el = pencere('sahaDestekYenilik', IK.yeni, 'Yenilikler', g);
    el.querySelectorAll('.sd-satir[data-i]').forEach(function(b){ b.onclick = function(){ detay(+b.getAttribute('data-i')); }; });
    var gb = el.querySelector('[data-sd="gb"]'); if(gb) gb.onclick = function(){ el._kapat(); o.geriBildirim(); };
    try{ if(o.acildi) o.acildi(el); }catch(e){}
    return el;
  }
  var GB = { foto:null, video:null, yuk:0, tur:'bug', o:null };
  function medyaCiz(){
    var k = document.getElementById('sdMedya'); if(!k) return;
    k.querySelectorAll('.sd-med').forEach(function(x){ x.remove(); });
    var h = '';
    if(GB.foto) h += '<div class="sd-med"><img src="' + esc(GB.foto) + '" alt=""><button type="button" data-sil="foto" aria-label="Kaldır">×</button></div>';
    if(GB.video) h += '<div class="sd-med"><video src="' + esc(GB.video) + '" muted playsinline></video><button type="button" data-sil="video" aria-label="Kaldır">×</button></div>';
    k.insertAdjacentHTML('afterbegin', h);
    k.querySelectorAll('[data-sil]').forEach(function(b){ b.onclick = function(){ GB[b.getAttribute('data-sil')] = null; medyaCiz(); }; });
  }
  function yukle(input, tur){
    var f = input.files && input.files[0]; input.value = ''; if(!f) return;
    var k = document.getElementById('sdMedya'); if(!k || !window.SahaYukleme) return;
    var sid = 'sdy' + Date.now();
    k.insertAdjacentHTML('beforeend', '<div class="sd-ilerle" id="' + sid + '"><span>' + esc((f.name || (tur === 'foto' ? 'Fotoğraf' : 'Video')).slice(0, 34)) + '</span><i><b style="width:0%"></b></i><em>%0</em></div>');
    var cub = function(o){ var e = document.getElementById(sid); if(!e) return; var y = Math.round(o * 100); e.querySelector('b').style.width = y + '%'; e.querySelector('em').textContent = o >= 1 ? 'kaydediliyor…' : '%' + y; };
    GB.yuk++;
    var is = tur === 'foto' ? SahaYukleme.resim(f, GB.o.klasor, { maxDim:900, quality:.78, maxMB:(window.SahaMedya ? SahaMedya.limit('fotoMB') : 15), ilerleme:cub }) : SahaYukleme.video(f, GB.o.klasor, { maxMB:(window.SahaMedya ? SahaMedya.limit('videoMB') : 50), maxSn:180, ilerleme:cub });
    is.then(function(u){ GB[tur] = u; }).catch(function(e){ bildir((tur === 'foto' ? 'Fotoğraf' : 'Video') + ' yüklenemedi: ' + ((e && e.message) || 'hata')); })
      .then(function(){ GB.yuk--; var e = document.getElementById(sid); if(e) e.remove(); medyaCiz(); });
  }
  function bildir(m){ try{ (GB.o && GB.o.bildir) ? GB.o.bildir(m) : alert(m); }catch(e){} }
  function gecmisHtml(L){
    L = L || [];
    if(!L.length) return '<div class="sd-bosk" style="padding:10px">Henüz geri bildirim göndermedin.</div>';
    var ad = { bug:'Hata', suggestion:'Öneri', other:'Diğer' }, ik = { bug:IK.hata, suggestion:IK.oneri, other:IK.diger };
    return L.slice(0, 20).map(function(x){
      var t = x.ts ? new Date(x.ts).toLocaleString('tr-TR', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' }) : '';
      return '<div class="sd-gecmis"><div class="sd-g-ust"><b>' + (ik[x.type] || IK.diger) + ' ' + (ad[x.type] || 'Diğer') + '</b><span>' + t + '</span>'
        + '<em class="' + (x.adminReply ? 'yan' : (x.status === 'reviewed' ? 'inc' : '')) + '">' + (x.adminReply ? 'Yanıtlandı' : (x.status === 'reviewed' ? 'İncelendi' : 'Bekliyor')) + '</em></div>'
        + (x.text ? '<div class="sd-g-metin">' + esc(x.text) + '</div>' : '')
        + ((x.photo || x.video) ? '<div class="sd-g-ek">' + (x.photo ? IK.foto + ' Fotoğraf' : '') + (x.photo && x.video ? ' · ' : '') + (x.video ? IK.video + ' Video' : '') + '</div>' : '')
        + (x.adminReply ? '<div class="sd-g-yanit"><b>Yönetici:</b> ' + esc(x.adminReply.text || '') + '</div>' : '') + '</div>';
    }).join('');
  }
  function geriBildirim(o){
    GB.o = o = o || {}; GB.foto = null; GB.video = null; GB.tur = 'bug';
    var g = '<div class="sd-aciklama">' + esc(o.aciklama || 'Bir hata mı buldun, yoksa bir öneri mi var? Yaz; istersen fotoğraf ya da video (en fazla 50 MB, 3 dakika) ekle. Yönetici gönderdiğini görüp inceler, yanıtı burada görünür.') + '</div>'
      + '<div class="sd-et">Konu</div><div class="sd-turler" id="sdTur">'
      + [['bug','Hata',IK.hata],['suggestion','Öneri',IK.oneri],['other','Diğer',IK.diger]].map(function(x, i){ return '<button type="button" class="sd-cip' + (i ? '' : ' on') + '" data-t="' + x[0] + '">' + x[2] + ' ' + x[1] + '</button>'; }).join('') + '</div>'
      + '<div class="sd-et">Mesajın</div><textarea id="sdMetin" class="sd-metin" rows="5" maxlength="1500" placeholder="Ne oldu, ne görmek istersin..."></textarea>'
      + '<div class="sd-ekle"><button type="button" class="sd-dug ikincil" data-sd="foto">' + IK.foto + ' Fotoğraf ekle</button><button type="button" class="sd-dug ikincil" data-sd="video">' + IK.video + ' Video ekle</button></div>'
      + '<input type="file" id="sdFotoInp" accept="image/*,.heic,.heif" class="sd-gizli"><input type="file" id="sdVideoInp" accept="video/*" class="sd-gizli">'
      + '<div id="sdMedya" class="sd-medya"></div>'
      + '<button type="button" class="sd-dug" id="sdGonder">' + IK.gonder + ' Gönder</button>'
      + '<div class="sd-et" style="margin-top:16px">Geri bildirimlerim</div><div id="sdGecmis"><div class="sd-bosk" style="padding:10px">Yükleniyor…</div></div>';
    var el = pencere('sahaDestekGb', IK.gb, 'Geri Bildirim Gönder', g);
    var tr = el.querySelector('#sdTur');
    tr.onclick = function(ev){ var b = ev.target.closest('button[data-t]'); if(!b) return; GB.tur = b.getAttribute('data-t'); tr.querySelectorAll('button').forEach(function(x){ x.classList.toggle('on', x === b); }); };
    el.querySelector('[data-sd="foto"]').onclick = function(){ el.querySelector('#sdFotoInp').click(); };
    el.querySelector('[data-sd="video"]').onclick = function(){ el.querySelector('#sdVideoInp').click(); };
    el.querySelector('#sdFotoInp').onchange = function(){ yukle(this, 'foto'); };
    el.querySelector('#sdVideoInp').onchange = function(){ yukle(this, 'video'); };
    var gon = el.querySelector('#sdGonder');
    gon.onclick = function(){
      var metin = String(el.querySelector('#sdMetin').value || '').trim();
      if(GB.yuk > 0) return bildir('Dosya yükleniyor, bitince gönder.');
      if(!metin && !GB.foto && !GB.video) return bildir('Bir mesaj yaz ya da fotoğraf/video ekle.');
      gon.disabled = true; gon.textContent = 'Gönderiliyor…';
      var v = { type:GB.tur, text:metin, ts:Date.now(), status:'pending' }; if(GB.foto) v.photo = GB.foto; if(GB.video) v.video = GB.video;
      Promise.resolve().then(function(){ return o.gonder(v); })
        .then(function(){ bildir('Geri bildirimin gönderildi, teşekkürler!'); el._kapat(); })
        .catch(function(e){ gon.disabled = false; gon.innerHTML = IK.gonder + ' Gönder'; bildir('Gönderilemedi: ' + ((e && e.message) || 'bilinmeyen hata')); });
    };
    gecmisYenile();
    return el;
  }
  function gecmisYenile(L){
    var k = document.getElementById('sdGecmis'); if(!k) return;
    if(L){ k.innerHTML = gecmisHtml(L); return; }
    try{ Promise.resolve(GB.o && GB.o.gecmis ? GB.o.gecmis() : []).then(function(x){ var kk = document.getElementById('sdGecmis'); if(kk) kk.innerHTML = gecmisHtml(x || []); },
      function(){ var kk = document.getElementById('sdGecmis'); if(kk) kk.innerHTML = gecmisHtml([]); }); }catch(e){}
  }
  return { yenilikler:yenilikler, detay:detay, geriBildirim:geriBildirim, gecmisYenile:gecmisYenile, pencere:pencere, ikon:IK, acikMi:function(id){ var e = document.getElementById(id); return !!(e && e.style.display !== 'none'); } };
})();
/* ═══ DOĞAL SPİKER SESİ (2026-10-31-A, kullanıcı: "hem insan sesi sunan hem de pozisyonu doğru okuyacak bir sistem geliştir").
   Anlatım metni oyundaki olaydan kurulur (pozisyon doğru), cihazın robot sesi yerine Piper sinir ağı sesiyle (Türkçe, insan sesine
   yakın) seslendirilir. Ses her cihazda aynıdır; sentez ayrı iş parçacığında yapılır (bkz. ortak/ses/ses-isci.js). Model bir kez
   indirilir (ses başına ~14 MB, önbellekte kalır). Hazır olana kadar ya da desteklenmeyen cihazda cihaz sesi kullanılır.
   SahaSes.cal(metin, rol, {duzey}) → Promise (bitince) · SahaSes.tampon(metin, rol) → Promise<AudioBuffer> · SahaSes.hazirla(rol) */
var SahaSes = (function(){
  var SESLER = { fahrettin:'Fahrettin', dfki:'Deniz', fettah:'Fettah' };
  var ROL = { spiker:'fahrettin', yorumcu:'dfki', anons:'fettah' }, HIZ = { spiker:1.08, yorumcu:0.94, anons:1 };   // anons: stat spikeri (2026-10-31-F, robot ses kaldırıldı)
  var isci = null, hazir = {}, yuk = {}, bek = {}, n = 0, ctx = null, yuzde = {}, hata = '', dinleyici = [], calan = null, disBaglam = null, indir = 0;
  var ON = {}, ONS = [], OLC = { adet:0, oran:null, son:null, hiz:null };   // hiz: işçinin saf üretim süresi / ses süresi (ortalama)   // OLC: üretim hızı (oran: üretim süresi / ses süresi; 1'in üstü cihaz yetişemiyor)   // üretilmiş sesler (aynı cümle tekrar üretilmez: özet, gol videosu, tekrar)
  function kok(){ try{ return new URL((window.ORTAK_TABAN || 'ortak/') + 'ses/', location.href).href; }catch(e){ return 'ortak/ses/'; } }
  function destek(){ try{ return !!(window.Worker && window.WebAssembly && window.caches && typeof BigInt64Array !== 'undefined'); }catch(e){ return false; } }
  function haber(){ dinleyici.forEach(function(f){ try{ f(); }catch(e){} }); }
  function baslat(){
    if(isci || !destek()) return !!isci;
    try{
      isci = new Worker(kok() + 'ses-isci.js?v=3');
      isci.onmessage = function(e){ var v = e.data || {};
        if(v.tip === 'ilerleme'){ yuzde[v.ses] = v.yuzde; haber(); return; }
        if(v.tip === 'hazir'){ hazir[v.ses] = true; yuzde[v.ses] = 100; indir = Math.max(0, indir - 1); var b = bek['y' + v.ses]; if(b){ delete bek['y' + v.ses]; b.c(); } haber(); return; }
        if(v.tip === 'hata' && v.ses && !v.id){ hata = v.mesaj; indir = Math.max(0, indir - 1); var b2 = bek['y' + v.ses]; if(b2){ delete bek['y' + v.ses]; b2.r(new Error(v.mesaj)); } yuk[v.ses] = null; haber(); return; }
        var w = bek[v.id]; if(!w) return; delete bek[v.id];
        if(v.tip === 'ses'){ try{ if(v.ms){ var hh = v.ms / 1000 / Math.max(0.3, v.pcm.length / v.hz); OLC.hiz = OLC.hiz == null ? hh : +(OLC.hiz * 0.6 + hh * 0.4).toFixed(2); } }catch(e){} w.c({ pcm:v.pcm, hz:v.hz }); }
        else w.r(new Error(v.mesaj || 'ses üretilemedi'));
      };
      isci.onerror = function(e){ hata = (e && e.message) || 'ses işçisi çalışmadı'; haber(); };
    }catch(e){ isci = null; hata = e.message; }
    return !!isci;
  }
  function sesAdi(rol){ return ROL[rol] || ROL.spiker; }
  function hazirla(rol){
    var s = sesAdi(rol);
    if(hazir[s]) return Promise.resolve();
    if(!baslat()) return Promise.reject(new Error('Bu cihaz doğal sesi desteklemiyor'));
    if(!yuk[s]){ indir++; yuk[s] = new Promise(function(c, r){ bek['y' + s] = { c:c, r:r }; isci.postMessage({ tip:'yukle', ses:s }); }); }
    return yuk[s];
  }
  function hazirMi(rol){ return !!hazir[sesAdi(rol)]; }
  /* HEYECAN (2026-10-31-B, kullanıcı: "gol, kırmızı kart gibi anlarda daha gerçekçi bağırmalı, pozisyonları normal insanlar gibi
     heyecanlı anlatmalı"). KÖK SEBEP: her cümle aynı sakin ayarla (aynı hız, aynı ton, aynı düzey) üretiliyordu; "Gol!" ile
     "Taç atışı" aynı tonda okunuyordu. ŞİMDİ üç düzey: 0 sakin anlatım, 1 heyecanlı pozisyon (şut, kafa, kurtarış, direk, tehlike),
     2 bağırış (gol, kırmızı kart, penaltı kararı). Düzey yükseldikçe: konuşma hızlanır, ses modeli daha değişken (dalgalı) vurgu
     üretir, ses tonu yükselir, ses gücü artar, "basınçlı" bağırma tınısı (orta tiz yükseltme + hafif doyma) eklenir, sıkıştırıcı
     bağırışı patlatmadan öne çıkarır. Gol çığlığı uzatılır ("Gooooool!"). Düzey verilmezse cümleden anlaşılır. */
  var HEY = [ { hiz:1, gr:1, gw:1, oran:1, kaz:1, tiz:0, doy:0 },
              { hiz:1.07, gr:1.12, gw:1.12, oran:1.04, kaz:1.18, tiz:3, doy:0 },
              { hiz:1.12, gr:1.3, gw:1.3, oran:1.09, kaz:1.5, tiz:7, doy:1.8 } ];
  function heyecanBul(metin, rol){
    var m = String(metin || ''), k = m.toLocaleLowerCase('tr-TR');
    if(rol !== 'yorumcu' && /(^|[^a-zçğıöşü])(go+l+(?![a-zçğıöşü])|golü (buldu|attı)|ağlar|file havaland|kırmızı|penaltı!|penaltı kararı|beyaz noktayı gösterdi|kendi kalesine gol|maç sona eriyor|son düdük)/.test(k)) return 2;
    if(/!/.test(m) || /(şut|kafa|direk|kurtar|tehlike|çalım|ceza sahas|kaçtı|son anda|inanılmaz|müthiş|penaltı|nefes)/.test(k)) return 1;
    return 0;
  }
  /* OKUNUŞ (2026-10-31-F, kullanıcı: "spiker stadyum ismini doğru telaffuz etmiyor"). KÖK SEBEP: ses birimlerini çıkaran motor (espeak)
     Türkçede ünlü + i/ı yan yana gelince ikisini tek hece (İngilizcedeki gibi kayan ünlü) okuyor: "Naimspor Stadı" → "Naym-spor".
     Türkçede iki ünlü ayrı hece olduğundan araya hafif bir "y" konur ("Na-yim"). Tamamı büyük harfle yazılmış adlar (ör. yöneticinin
     girdiği "ŞÜKRÜ SARACOĞLU") kısaltma gibi harf harf okunmasın diye normal yazıma çevrilir; "&", "/", "_" gibi işaretler okunur hale gelir. */
  function okunus(m){
    m = String(m || '').replace(/[’`´]/g, "'").replace(/\s*&\s*/g, ' ve ').replace(/[_/]+/g, ' ').replace(/\b(Std|Stad)\./gi, 'Stadı');
    m = m.replace(/[A-ZÇĞİÖŞÜ]{2,}/g, function(w){ return w.length <= 3 && /^(TV|VAR|FC|SK)$/.test(w) ? w : w.charAt(0) + w.slice(1).toLocaleLowerCase('tr-TR'); });
    return m.replace(/([aeıioöuüAEIİOÖUÜ])([iı])/g, '$1y$2');
  }
  function metniHazirla(metin, h){
    var m = okunus(metin);
    if(h >= 2){
      m = m.replace(/\b(Go+l+|GO+L+)!/g, 'Gooooool!').replace(/\bGol gol gol!/gi, 'Gol! Gol! Gooooool!').replace(/^Ve gol!/, 'Ve gooool!')
           .replace(/^İşte gol!/, 'İşte gooool!').replace(/^Kırmızı kart!/, 'Kırmızı kart! Kırmızı!');
    }
    if(h >= 1) m = m.replace(/\.\s*$/, '!');
    return m;
  }
  function istek(mt, s, hz, gr, gw, ids){
    var id = 'u' + (++n); if(ids) ids.push(id);
    return new Promise(function(c, r){ bek[id] = { c:c, r:r }; isci.postMessage({ tip:'soyle', id:id, metin:mt, ses:s, hiz:hz, gurultu:gr, gw:gw });
      setTimeout(function(){ if(bek[id]){ delete bek[id]; r(new Error('ses zamanında üretilemedi')); } }, 20000); });
  }
  /* GOL ÇIĞLIĞI (2026-10-31-C, kullanıcı: "heyecanı biraz daha gerçekçi yap"). Gerçek spiker "Gol" demez; "Goooooool!" diye uzun, yükselen
     bir çığlık atar, sonra nefes alıp golü anlatır. Ses modeli tek cümleyi tek tempoda okuduğu için çığlık kısa kalıyordu. ŞİMDİ cümlenin
     başındaki gol çığlığı ayrı ve çok yavaş (uzatılmış) üretilir, çalarken tonu sonuna doğru yükselir (bkz. cal), kısa bir nefes arasından
     sonra cümlenin geri kalanı heyecanlı tempoyla gelir. Çığlıkta tekrarlar ("Gol! Gol!") çığlıktan sonra hızlı söylenir. */
  function cigliBol(mt){
    var m = /^((?:Ve |İşte |Ve vurdu, ve )?)((?:Go+l+!\s*)+)(.*)$/i.exec(mt); if(!m) return null;
    var adet = (m[2].match(/Go+l+!/gi) || []).length;
    return { on:m[1].trim(), tekrar:adet > 1 ? 'Gol! Gol! Gol!' : '', geri:m[3].trim() };
  }
  function uret(metin, rol, h){
    h = h == null ? heyecanBul(metin, rol) : Math.max(0, Math.min(2, h | 0));
    var s = sesAdi(rol), H = HEY[h], hz = (HIZ[rol] || 1) * H.hiz, mt = metniHazirla(metin, h), an = s + '|' + h + '|' + mt;
    if(ON[an]) return ON[an];
    var t0 = 0, cb = (h >= 2 && rol !== 'yorumcu') ? cigliBol(mt) : null, ids = [];
    var p = hazirla(rol).then(function(){ t0 = Date.now();
      if(!cb) return istek(mt, s, hz, H.gr, H.gw, ids);
      var parca = [];
      if(cb.on) parca.push(istek(cb.on, s, hz, H.gr, H.gw, ids));
      parca.push(istek('Goooooool!', s, hz * 0.42, H.gr * 1.15, H.gw * 0.7, ids));
      if(cb.tekrar) parca.push(istek(cb.tekrar, s, hz * 1.05, H.gr, H.gw, ids));
      if(cb.geri) parca.push(istek(cb.geri, s, hz, H.gr, H.gw, ids));
      return Promise.all(parca).then(function(L){
        var hzx = L[0].hz, bosluk = Math.round(hzx * 0.14), top = 0, cIx = cb.on ? 1 : 0, cBas = 0, cSon = 0;
        L.forEach(function(x, i){ top += x.pcm.length + (i < L.length - 1 ? bosluk : 0); });
        var o = new Float32Array(top), k = 0;
        L.forEach(function(x, i){ if(i === cIx) cBas = k; o.set(x.pcm, k); k += x.pcm.length; if(i === cIx) cSon = k; if(i < L.length - 1) k += bosluk; });
        return { pcm:o, hz:hzx, cig:[cBas / hzx, cSon / hzx] };
      });
    }).then(function(x){ x.h = h; try{ var sn = x.pcm.length / x.hz; OLC.son = { ms:Date.now() - t0, sn:+sn.toFixed(2) }; OLC.oran = +((Date.now() - t0) / 1000 / Math.max(0.3, sn)).toFixed(2); OLC.adet++; }catch(e){} return x; });
    p._ids = ids; p.then(function(){ p._bitti = true; }, function(){ p._bitti = true; });
    ON[an] = p; ONS.push(an); if(ONS.length > 60) delete ON[ONS.shift()];
    p.catch(function(){ delete ON[an]; });
    return p;
  }
  /* İPTAL (2026-10-31-D): geç kalıp okunmayacak cümlenin üretimi, sırada bekliyorsa hiç başlamaz (telefonun vakti boşa gitmez). */
  function birak(metin, rol, h, ic){
    try{ if(!ic){ var pp = parcala(metin); if(pp.length > 1) pp.forEach(function(x){ birak(x, rol, h, true); }); } h = h == null ? heyecanBul(metin, rol) : Math.max(0, Math.min(2, h | 0));
      var an = sesAdi(rol) + '|' + h + '|' + metniHazirla(metin, h), p = ON[an];
      if(p && !p._bitti){ (p._ids || []).forEach(function(id){ try{ isci.postMessage({ tip:'iptal', id:id }); }catch(e){} }); delete ON[an]; } }catch(e){}
  }
  /* HAZIR ÇIĞLIKLAR (2026-10-31-D, kullanıcı: "gizli sekmede yeni spiker çalışıyor fakat beraberinde robot da konuşuyor"). Teşhis kartı: bu telefonda
     sinir ağı sesi, 3B oyun çalışırken cümleyi okuma süresinin 1-3 katında üretebiliyor - canlı anlatıma yetişemiyordu; geç kalan cümleler cihaz
     sesiyle (robot) okunduğu için iki ses karışıyordu. ŞİMDİ: gol, kırmızı kart ve penaltı çığlıkları ses hazır olur olmaz bir kez önceden üretilir
     ve olay anında BEKLEMEDEN çalar; cümlenin geri kalanı (oyuncu adı, skor) çığlık sürerken üretilir ve arkasından gelir. */
  var BANKA = {}, BANKA_METIN = { gol:'Gooool! Gol gol gol!', kirmizi:'Kırmızı kart! Kırmızı!', penalti:'Penaltı! Penaltı!' };
  /* ANINDA TEPKİ (2026-10-31-H, kullanıcı: "gol pozisyonları başta olmak üzere spikerler pozisyonlarda gerekli tepkiyi göstermiyor ve pozisyonlar
     biraz geç anlatılıyor"). KÖK SEBEP: her pozisyon cümlesi olay anında sıfırdan üretiliyordu; telefonda ilk parçanın üretimi 1-2 sn sürdüğü için
     spiker pozisyondan sonra konuşuyordu. Hazır çığlık yalnızca "Gol!/Kırmızı!/Penaltı!" ile BAŞLAYAN cümlelerde kullanılıyordu; gol cümlelerinin
     çoğu ("Ve top ağlarda!", "Ağlar havalandı!"…) bu kalıba uymadığı için gol de bekletiliyor, çığlıksız okunuyordu. ŞİMDİ pozisyonların kısa
     ünlemleri (Şut! Kurtarış! Direk! Kafa vuruşu! Ofsayt! Faul! Korner! Az farkla!) ses hazır olur olmaz bir kez üretilip saklanır; pozisyon
     anında ünlem BEKLEMEDEN çalar, cümlenin kalanı ünlem sürerken üretilir. Gol, kırmızı kart ve penaltıda cümle hangi kalıpla başlarsa başlasın
     önce hazır çığlık çalar. Cümle ünlemle aynı sözle başlıyorsa söz tekrarlanmaz. */
  var BANKA_EK = { sut:['Şut!', /^(Ve )?şut!\s*/i], kurtaris:['Kurtarış!', /^(Ve )?kurtarış!\s*/i], direk:['Direk!', /^(Ve )?direk!\s*/i],
    kafa:['Kafa vuruşu!', /^(Ve )?kafa( vuruşu)?!\s*/i], ofsayt:['Ofsayt!', /^(Ve )?ofsayt!\s*/i], faul:['Faul!', /^(Ve )?faul!\s*/i],
    korner:['Korner!', /^(Ve )?korner!\s*/i], kacti:['Aaah, az farkla!', /^(Ah+|A+h+),?\s*(az farkla!|olmadı!)?\s*/i] };
  function bankaHazirla(rol){
    if(rol === 'yorumcu') return; var s = sesAdi(rol);
    Object.keys(BANKA_METIN).forEach(function(k){ var a = s + '|' + k; if(!BANKA[a]){ BANKA[a] = tampon(BANKA_METIN[k], rol, 2); BANKA[a].then(function(b){ BANKA[a]._b = b; }, function(){ delete BANKA[a]; }); } });
    Object.keys(BANKA_EK).forEach(function(k){ var a = s + '|' + k; if(!BANKA[a]){ BANKA[a] = tampon(BANKA_EK[k][0], rol, 1); BANKA[a].then(function(b){ BANKA[a]._b = b; }, function(){ delete BANKA[a]; }); } });
  }
  // Cümlenin önüne çalınacak hazır ünlem: {k, geri} ya da null. ek: anlatım türü (sut, gol…), yalnızca spikerde.
  function onEkBul(metin, rol, h, ek){
    var ob = onEkBol(metin, rol, h); if(ob) return ob;
    if(!ek || rol === 'yorumcu' || !BANKA[sesAdi(rol) + '|' + ek]) return null;
    var mt = metniHazirla(metin, h), geri = mt;
    if(BANKA_EK[ek]) geri = mt.replace(BANKA_EK[ek][1], '');
    else if(ek === 'gol') geri = mt.replace(/^(Ve |İşte )?(Go+l+!\s*)+/i, '');
    else if(ek === 'kirmizi') geri = mt.replace(/^(Ve )?Kırmızı( kart)?!\s*/i, '');
    else if(ek === 'penalti') geri = mt.replace(/^(Ve )?Penaltı!\s*/i, '');
    return { k:ek, geri:geri.trim() };
  }
  function onEkBol(metin, rol, h){
    if(rol === 'yorumcu' || h < 2) return null;
    var mt = metniHazirla(metin, h), m;
    if((m = /^(?:Ve |İşte |Ve vurdu, ve |Ne vuruş, ne gol! )?(?:Go+l+!\s*)+(.*)$/i.exec(mt))) return { k:'gol', geri:m[1] };
    if((m = /^(?:Ve )?Kırmızı(?: kart)?!(?:\s*Kırmızı!)?\s*(.*)$/i.exec(mt))) return { k:'kirmizi', geri:m[1] };
    if((m = /^(?:Ve )?Penaltı!(?:\s*Penaltı!)?\s*(.*)$/i.exec(mt))) return { k:'penalti', geri:m[1] };
    return null;
  }
  function tampon(metin, rol, h){
    return uret(metin, rol, h).then(function(x){
      // Ses düzeyi eşitlenir: sesler (Fahrettin, Deniz…) farklı yükseklikte kaydedilmiş; yorumcu spikerin yarısı kadar kısık duyuluyordu.
      var d = x.pcm, t = 0, pk = 0, i; if(!x.esit){ for(i = 0; i < d.length; i++){ var a = d[i]; t += a * a; if(a > pk) pk = a; else if(-a > pk) pk = -a; }
        var rms = Math.sqrt(t / Math.max(1, d.length)), k = rms > 1e-4 ? Math.min(0.11 / rms, 0.95 / Math.max(pk, 1e-4)) : 1; if(Math.abs(k - 1) > 0.02) for(i = 0; i < d.length; i++) d[i] *= k; x.esit = true; }
      var b = new AudioBuffer({ length:Math.max(1, d.length), sampleRate:x.hz, numberOfChannels:1 });
      b.copyToChannel(d, 0); b._h = x.h; b._cig = x.cig || null; return b;
    });
  }
  /* TEK SES MOTORU (2026-10-31-B, kullanıcı: "saha uygulamasında arka plan müziği ve yeni eklenen spiker çalışmıyor"). KÖK SEBEP: doğal ses
     kendi ses motorunu (AudioContext) açıyordu - üstelik sayfadaki İLK dokunuşta, spiker hiç konuşmadan. Uygulamanın müzik ve maç
     motorlarının yanında üçüncü/dördüncü motor oluyordu; telefonlarda (özellikle iPhone) aynı anda açık motorlar ses oturumunu
     birbirinden alabiliyor, arka plandan dönünce bu motoru kimse uyandırmadığı için de "askıda" kalıp spiker SESSİZ çalıyordu.
     ŞİMDİ: sayfa kendi motorunu verir (SahaSes.baglamVer); motor yalnızca gerçekten konuşulacağı an istenir; motor çalışmıyorsa
     ses sessizce "çalınmış" sayılmaz, hata verilir ve cihaz sesine geçilir. */
  function baglam(){
    try{ if(disBaglam){ var d = disBaglam(); if(d && d.state !== 'closed') return d; } }catch(e){}
    if(!ctx){ var C = window.AudioContext || window.webkitAudioContext; if(!C) return null; ctx = new C(); }
    if(ctx.state !== 'running'){ try{ ctx.resume(); }catch(e){} }
    return ctx;
  }
  // Dokunuş: tarayıcı sesi yalnızca dokunuşla açar. Kendi motoru ancak doğal ses kullanılmaya başladıysa (indiriliyor/hazır) ve sayfa motor vermiyorsa kurulur.
  try{ document.addEventListener('pointerdown', function(){ try{
    if(ctx){ if(ctx.state !== 'running') ctx.resume(); return; }
    if(!disBaglam && (indir > 0 || Object.keys(hazir).length)){ var C = window.AudioContext || window.webkitAudioContext; if(C){ ctx = new C(); } }
  }catch(e){} }, { capture:true, passive:true }); }catch(e){}
  function calisir(c){
    if(c.state === 'running') return Promise.resolve(c);
    try{ c.resume(); }catch(e){}
    return new Promise(function(coz, red){ var t0 = Date.now(), b = function(){ if(c.state === 'running') return coz(c); if(Date.now() - t0 > 600) return red(new Error('ses motoru askıda')); setTimeout(b, 60); }; b(); });
  }
  var _egri = null;
  function egri(){ if(_egri) return _egri; var N = 1024, a = new Float32Array(N); for(var i = 0; i < N; i++){ var x = i / (N - 1) * 2 - 1; a[i] = Math.tanh(1.8 * x) / Math.tanh(1.8); } return (_egri = a); }
  function calB(b, o){
    return Promise.resolve(b).then(function(b){
      var c0 = baglam(); if(!c0) throw new Error('ses çalınamıyor');
      return calisir(c0).then(function(c){ return new Promise(function(coz){
        if(o._d0 != null && o._d0 !== DONEM) return coz();          // (2026-10-31-G) çalmaya hazırlanırken susturuldu: hiç başlamaz
        var H = HEY[b._h || 0], k = c.createBufferSource(), son0 = c.createGain();
        k.buffer = b;
        // Her cümlede ton biraz değişir (insan aynı cümleyi hep aynı tonda söylemez); gol çığlığında ton çığlık boyunca yükselir, sonra iner.
        var oran = H.oran * (o._sap || 1), t = c.currentTime + 0.02, pr = k.playbackRate;
        pr.setValueAtTime(oran, t);
        if(b._cig){ var cb0 = b._cig[0] / oran, cb1 = b._cig[1] / (oran * 1.06);
          pr.setValueAtTime(oran * 0.97, t + cb0); pr.linearRampToValueAtTime(oran * 1.16, t + cb1); pr.linearRampToValueAtTime(oran, t + cb1 + 0.12); }
        var uc = k;
        if(H.tiz){ var eq = c.createBiquadFilter(); eq.type = 'peaking'; eq.frequency.value = 2600; eq.Q.value = 0.9; eq.gain.value = H.tiz; uc.connect(eq); uc = eq;
          var alt = c.createBiquadFilter(); alt.type = 'highpass'; alt.frequency.value = 140; uc.connect(alt); uc = alt; }
        if(H.doy){ var ws = c.createWaveShaper(); ws.curve = egri(); ws.oversample = '2x'; uc.connect(ws); uc = ws; }
        // Güç önce verilir, sıkıştırıcı en sonda sınırlayıcıdır: bağırış öne çıkar ama cızırtı (kırpılma) olmaz.
        var cmp = c.createDynamicsCompressor(); cmp.threshold.value = -14; cmp.knee.value = 8; cmp.ratio.value = 8; cmp.attack.value = 0.003; cmp.release.value = 0.15;
        son0.gain.value = Math.min(2.2, (o.duzey == null ? 1 : o.duzey) * H.kaz);
        uc.connect(son0); son0.connect(cmp); cmp.connect(o.hedef || c.destination);
        var bitti = false, son = function(){ if(bitti) return; bitti = true; if(calan === k) calan = null; try{ cmp.disconnect(); }catch(e){} coz(); };
        k.onended = son; setTimeout(son, b.duration / H.oran * 1000 + 2000);
        calan = k; k.start(t);
      }); });
    });
  }
  /* PARÇA PARÇA OKUMA (2026-10-31-E, kullanıcı: "spiker sesleri biraz geriden geliyor"). KÖK SEBEP: cümle BÜTÜNÜYLE üretilmeden çalmaya
     başlanmıyordu; telefonda (teşhis kartı: üretim, okuma süresinin ~0,7 katı - maçta daha fazla) 4 saniyelik bir cümle için 3-5 sn
     sessiz bekleniyordu. ŞİMDİ cümle noktalama yerlerinden kısa parçalara bölünür; ilk parça hazır olur olmaz çalmaya başlar, sonraki
     parçalar o çalarken üretilir. Gecikme bütün cümlenin değil yalnızca ilk kısa parçanın üretim süresi kadardır. */
  function parcala(metin){
    var L = String(metin || '').split(/(?<=[!?.;:…])\s+|(?<=,)\s+(?=\S{3,})/), o = [];
    L.forEach(function(x){ x = x.trim(); if(!x) return;
      if(o.length && (o[o.length - 1].length < 14 || x.length < 8) && !/^Go+l/i.test(x) && !/^Go+l/i.test(o[o.length - 1])) o[o.length - 1] += ' ' + x; else o.push(x); });
    // çok uzun parça virgülsüz ise olduğu gibi kalır
    return o.length ? o : [String(metin || '')];
  }
  /* SUSTURMA DÖNEMİ (2026-10-31-G, kullanıcı: "spikerlerden biri konuşurken diğeri de konuşuyor"). KÖK SEBEP: sustur() yalnızca o an çalan
     PARÇAYI durduruyordu; cümle parça parça okunduğu için (bkz. PARÇA PARÇA OKUMA) durdurulan parçanın ardından aynı cümlenin sonraki
     parçaları çalmaya devam ediyor, yeni cümleyle üst üste biniyordu. ŞİMDİ her sustur() dönemi bir artırır; çalmakta olan cümle bir
     sonraki parçaya geçmeden dönemi denetler, değiştiyse durur ve kalan parçaların üretimini iptal eder. */
  var DONEM = 0;
  function calSira(parcalar, rol, h, o, d0){
    var P = parcalar.map(function(x){ return tampon(x, rol, h); });     // hepsi sıraya girer (işçi sırayla üretir)
    var i = 0, durdu = false, ilkCalan = null; if(d0 == null) d0 = DONEM;
    var bir = function(){
      if(!durdu && d0 !== DONEM){ durdu = true; for(var k = i; k < parcalar.length; k++) birak(parcalar[k], rol, h); }
      if(durdu || i >= P.length) return Promise.resolve();
      var j = i++;
      return Promise.race([P[j], new Promise(function(z, red){ setTimeout(function(){ red(new Error('geç')); }, j === 0 ? 20000 : 6000); })])
        .then(function(b){ if(durdu || d0 !== DONEM) return bir(); return calB(b, o).then(bir); }, function(){ durdu = true; for(var k = j; k < parcalar.length; k++) birak(parcalar[k], rol, h); });
    };
    return bir();
  }
  function cal(metin, rol, o){
    o = o || {}; o._sap = 1 + (Math.random() * 2 - 1) * 0.015;   // cümlenin bütün parçaları aynı tonda
    var h = o.heyecan == null ? heyecanBul(metin, rol) : Math.max(0, Math.min(2, o.heyecan | 0)), ob = onEkBul(metin, rol, h, o.ek), bk = ob && BANKA[sesAdi(rol) + '|' + ob.k];
    var d0 = DONEM; o._d0 = d0;
    if(bk && bk._b){
      var gp = ob.geri ? parcala(ob.geri) : [];
      if(gp.length) tampon(gp[0], rol, h).catch(function(){});           // çığlık çalarken geri kalanın ilk parçası üretilir
      return calB(bk._b, o).then(function(){ if(gp.length) return calSira(gp, rol, h, o, d0); });
    }
    return calSira(parcala(metin), rol, h, o, d0);
  }
  function hazirBekle(metin, rol, h, ek){   // çalmaya başlamaya hazır mı: hazır çığlık/ünlem ya da cümlenin ilk parçası
    h = h == null ? heyecanBul(metin, rol) : h; var ob = onEkBul(metin, rol, h, ek), bk = ob && BANKA[sesAdi(rol) + '|' + ob.k];
    if(bk && bk._b){ if(ob.geri) tampon(parcala(ob.geri)[0], rol, h).catch(function(){}); return Promise.resolve(true); }   // kalanın ilk parçası şimdiden üretilir
    return tampon(parcala(metin)[0], rol, h).then(function(){ return true; });
  }
  function sustur(){ DONEM++; try{ if(calan){ var k = calan; calan = null; k.stop(); } }catch(e){} }
  function ayarla(v){ v = v || {}; if(v.spiker && SESLER[v.spiker]) ROL.spiker = v.spiker; if(v.yorumcu && SESLER[v.yorumcu]) ROL.yorumcu = v.yorumcu; haber(); }
  /* KAYITLI SES (2026-10-31-I, kullanıcı: "şimdilik denemek amaçlı bu dosyaları ekle, diğer spiker sistemini de tamamen kaldır").
     Üretilen sesler (Fahrettin, Deniz, Fettah) KALDIRILDI: ses modelleri silindi, hiçbir cihazda indirilmez ve konuşma üretilmez.
     Spiker ve yorumcu yalnızca kaydedilmiş insan sesini çalar: ortak/ses/kayit/liste.json'daki klipler (metin, rol, anlatım türü).
     Oyun bir olayda o türün kaydı varsa onu seçer (bkz. saha.html KAYITLI ANLATIM); izleyici/konuk cihazlara giden metin aynı kaydın
     metnidir, orada da metinden aynı klip bulunur. Kaydı olmayan cümle çalınmaz (sessiz geçer).
     Not: Piper motoru (aşağıdaki üretim kodu ve ses/ klasöründeki çalışma dosyaları) silinmedi, KULLANILMIYOR; kullanıcının kendi kayıtlarıyla
     eğitilecek spiker/yorumcu modeli aynı motorla çalışacak. */
  var KY = null, KY_P = null, KB = {};
  /* SİLİNEN KAYITLAR (2026-11-01-D, kullanıcı: "sesler spiker, yorumcu ve diyalog şeklinde ayrı ayrı listelenmeli; admin bunları tek tek
     veya toplu olarak silebilmeli"). Klip dosyaları depoda kalır; admin panelinde silinen kaydın kimliği sahaGorunum/ses/kayitSilinen'e
     yazılır ve burada hiçbir yoldan (olay seçimi, metinle eşleme, stadyum, maç önü diyalog) çalınmaz. Geri alınınca yeniden çalınır. */
  var GIZ = {};
  // (2026-11-01-F) Silinmeden SONRA eklenen kayıt (liste.json'da t: eklenme zamanı, yeniden kaydedilip gönderilen cümle) gizlenmez.
  function gz(k){ var g = k && GIZ[k.id]; return !!g && !(k.t && k.t > +g); }
  function kyNorm(m){ return String(m || '').toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü0-9]+/g, ' ').trim(); }
  function kyYukle(){
    if(KY_P) return KY_P;
    KY_P = fetch(kok() + 'kayit/liste.json?t=' + Math.floor(Date.now() / 600000), { cache:'no-cache' }).then(function(r){ return r.ok ? r.json() : null; })
      .then(function(j){ var L = (j && j.klipler) || []; if(!L.length){ KY = null; return null; }
        KY = { L:L, m:{} }; L.forEach(function(k){ KY.m[k.rol + '|' + kyNorm(k.m)] = k; }); haber(); return KY; })
      .catch(function(){ KY_P = null; return null; });
    return KY_P;
  }
  try{ kyYukle(); }catch(e){}
  function kyBul(metin, rol){ if(!KY) return null; var k = KY.m[(rol === 'yorumcu' ? 'yorumcu' : (rol === 'anons' ? 'anons' : 'spiker')) + '|' + kyNorm(metin)] || null; return gz(k) ? null : k; }
  function kyTampon(k){
    if(KB[k.id]) return KB[k.id];
    KB[k.id] = fetch(kok() + 'kayit/' + k.d).then(function(r){ if(!r.ok) throw new Error('kayıt indirilemedi'); return r.arrayBuffer(); })
      .then(function(b){ var c = baglam(); if(!c) throw new Error('ses çalınamıyor'); return new Promise(function(coz, red){ c.decodeAudioData(b, coz, red); }); })
      .then(function(b){ b._h = 0; return b; });
    KB[k.id].catch(function(){ delete KB[k.id]; });
    return KB[k.id];
  }
  function kyYok(){ var e = new Error('kayıt yok'); e.kayitYok = true; return e; }
  // Oyunun seçtiği tür için kayıt: tur (gol, direk, kurtarisY…), o.dk (maç dakikası, dkMax koşulu), o.haric (son çalınanlar).
  /* SIRAYLA KULLANIM (2026-11-08, kullanıcı: "sistem ilgili anlar için sürekli aynı kelimeyi söylememeli; aynı pozisyon için birden fazla kayıt
     varsa onlar da bir sonraki olayda kullanılmalı"). KÖK SEBEP: kayıt rastgele seçiliyordu; yalnızca son 45 sn'de çalınan dışlanıyordu - aynı
     kayıt art arda maçlarda (hatta aynı maçta birkaç dakika arayla) defalarca gelebiliyor, bazı kayıtlar hiç çalınmıyordu. ŞİMDİ o an için
     uygun kayıtlar arasından EN UZUN SÜREDİR çalınmamış olan seçilir (hiç çalınmamışlar önce; eşitse rastgele) - bütün kayıtlar sırayla
     döner. Son çalınma zamanları cihazda saklanır, sıra maçtan maça sürer. Kayıt gerçekten çalındığında kayitKullan(id) ile işaretlenir. */
  var KSON = (function(){ try{ return JSON.parse(localStorage.getItem('sahaKayitSon') || '{}') || {}; }catch(e){ return {}; } })(), _ksZ = 0;
  function kayKullan(id){ if(!id) return; KSON[id] = Date.now(); if(_ksZ) return; _ksZ = setTimeout(function(){ _ksZ = 0; try{ var k = Object.keys(KSON);
    if(k.length > 4000){ k.sort(function(a, b){ return KSON[a] - KSON[b]; }).slice(0, k.length - 3000).forEach(function(x){ delete KSON[x]; }); }
    localStorage.setItem('sahaKayitSon', JSON.stringify(KSON)); }catch(e){} }, 2000); }
  function enEski(L, ad){ var en = Infinity; L.forEach(function(k){ var t = KSON[ad(k)] || 0; if(t < en) en = t; }); var A = L.filter(function(k){ return (KSON[ad(k)] || 0) === en; }); return A[Math.floor(Math.random() * A.length)]; }
  function kaySec(rol, tur, o){
    if(!KY || !tur) return null; o = o || {};
    var L = KY.L.filter(function(k){ return !gz(k) && k.rol === rol && k.tur.indexOf(tur) >= 0 && !(k.dkMax && o.dk != null && o.dk > k.dkMax) && !(k.sira && !o.sirali) && !(k.enAz && (o.say || 0) < k.enAz); });
    if(!L.length) return null;
    var yeni = L.filter(function(k){ return !(o.haric && o.haric.indexOf(k.id) >= 0); });
    if(!yeni.length) return null;                                     // az önce çalınan kayıt hemen tekrarlanmaz (o an sessiz geçer)
    return enEski(yeni, function(k){ return k.id; });                 // bkz. SIRAYLA KULLANIM
  }
  function kayStad(ad){ if(!KY || !ad) return null; var n = kyNorm(ad), L = KY.L.filter(function(k){ return !gz(k) && k.stad && kyNorm(k.stad) === n; });
    return L.length ? L[Math.floor(Math.random() * L.length)] : null; }
  /* (2026-11-02) Aynı türde birden çok diyalog olabilir (iki "Final", iki "Lig açılışı"): satırlar diyaloğa göre gruplanır, biri rastgele seçilir
     (o.haric: yakında çalınan diyaloglar), seçilenin satırları sırayla döner. Eskiden bütün diyalogların satırları sıra numarasına göre karışıyordu. */
  function kayDizi(tur, o){
    if(!KY) return []; o = o || {}; var G = {}, ad = [];
    KY.L.forEach(function(k){ if(gz(k) || k.tur.indexOf(tur) < 0 || !k.sira) return; var g = k.dlg || (String(k.id).match(/^dlg_\d+/) || [k.id])[0];
      if(!G[g]){ G[g] = []; ad.push(g); } G[g].push(k); });
    var ser = ad.filter(function(g){ return !(o.haric && o.haric.indexOf(g) >= 0); }); if(!ser.length) ser = o.haric ? [] : ad;
    if(!ser.length) return [];
    var sec = enEski(ser, function(g){ return 'dlg:' + g; }); kayKullan('dlg:' + sec);   // diyaloglar da sırayla (bkz. SIRAYLA KULLANIM)
    return G[sec].sort(function(a, b){ return a.sira - b.sira; });
  }
  var _bos = function(){ return Promise.resolve(); };
  return { destek:function(){ return !!(window.AudioContext || window.webkitAudioContext); },
    hazirla:function(){ return kyYukle().then(function(k){ if(!k) throw new Error('Kayıtlı ses bulunamadı'); }); },
    hazirMi:function(){ return !!KY; },
    cal:function(metin, rol, o){ o = o || {}; var k = kyBul(metin, rol); if(!k) return kyYukle().then(function(){ var k2 = kyBul(metin, rol); if(!k2) throw kyYok(); return kyTampon(k2); }).then(function(b){ o._d0 = DONEM; o._sap = 1; return calB(b, o); });
      o._d0 = DONEM; o._sap = 1; return kyTampon(k).then(function(b){ return calB(b, o); }); },
    tampon:function(metin, rol){ var k = kyBul(metin, rol); return k ? kyTampon(k) : Promise.reject(kyYok()); },
    hazirBekle:function(metin, rol){ var k = kyBul(metin, rol); return k ? kyTampon(k).then(function(){ return true; }) : Promise.reject(kyYok()); },
    sustur:sustur, ayarla:function(){}, sesler:{ kayit:'Kayıtlı insan sesi (deneme)' },
    rolSesi:function(){ return 'kayit'; }, parcala:parcala, yuzde:function(){ return KY ? 100 : 0; }, hata:function(){ return KY ? '' : 'kayıtlı ses yok'; },
    dinle:function(f){ dinleyici.push(f); }, baglam:baglam, birak:function(){}, bankaHazirla:function(){}, baglamVer:function(f){ disBaglam = typeof f === 'function' ? f : null; },
    heyecan:heyecanBul, heyecanAyar:function(h){ return HEY[Math.max(0, Math.min(2, h | 0))]; }, indiriyor:function(){ return false; }, olcum:function(){ return {}; },
    kayitModu:function(){ return true; }, kayitHazir:function(){ return !!KY; }, kayitSec:kaySec, kayitKullan:kayKullan, kayitDizi:kayDizi, kayitStad:kayStad, kayitVar:function(m, r){ return !!kyBul(m, r); },
    kayitListe:function(){ return KY ? KY.L.filter(function(k){ return !gz(k); }) : []; }, kayitYukle:kyYukle,
    kayitTum:function(){ return KY ? KY.L.map(function(k){ return Object.assign({ gizli:gz(k) }, k); }) : []; },
    // (2026-11-01-E) Diyalog: açılış kaydı seçilince kalan parçaları (sira) sırayla - silinmişler hariç.
    kayitDiyalog:function(d){ return (KY && d) ? KY.L.filter(function(k){ return !gz(k) && k.dlg === d; }).sort(function(a, b){ return (a.sira || 1) - (b.sira || 1); }) : []; },
    kayitGizle:function(m){ GIZ = (m && typeof m === 'object') ? m : {}; haber(); },
    kayitCal:function(id, o){ var k = KY && KY.L.find(function(x){ return x.id === id; }); if(!k) return Promise.reject(kyYok()); o = o || {}; o._d0 = DONEM; o._sap = 1; return kyTampon(k).then(function(b){ return calB(b, o); }); } };
})();
/* VERİTABANI İZİN REDDİ YOLU (2026-11-15-D, SAHA test raporu: maç sonunda aynı saniyede 9 kez "Uncaught (in promise) Error: PERMISSION_DENIED"; hata
   mesajı HANGİ yola yazılmak istendiğini söylemiyor). Veritabanı yazma işlemleri (set, update, push, remove, transaction) sarmalanır: reddedilen
   yazmanın yolu (kullanıcı kimliği gizlenerek) ve işlem türü teşhis kaydına yazılır; aynı yol oturumda bir kez yazılır. Davranış değişmez. */
(function _fbYazmaIzle(){
  function _uygAd(){ var p = location.pathname; return /saha\.html/.test(p) ? 'saha' : (/admin/.test(p) ? 'admin' : 'puan'); }
  try{
    var R = window.firebase && firebase.database && firebase.database.Reference && firebase.database.Reference.prototype;
    if(!R){ setTimeout(_fbYazmaIzle, 1500); return; }
    if(R.__sahaIzli) return; R.__sahaIzli = true;
    var gor = {};
    /* (2026-11-15-N) OKUMA REDDİ: raporlarda Google ile girişten hemen sonra 10-14 kez "Uncaught (in promise) PERMISSION_DENIED"
       görülüyordu; yazma reddi sayacı 0 olduğu için bunların okuma (once) olduğu anlaşıldı ama yolu bilinmiyordu. Artık reddedilen
       her okuma yolu bir kez kaydedilir ve hata yakalandığı için konsolu doldurmaz. */
    try{
      var Q = firebase.database.Query && firebase.database.Query.prototype;
      if(Q && !Q.__sahaOkuIzli && typeof Q.once === 'function'){ Q.__sahaOkuIzli = true; var orjOnce = Q.once;
        Q.once = function(){ var sonuc = orjOnce.apply(this, arguments), ref = this;
          try{ if(sonuc && typeof sonuc.then === 'function') sonuc.then(null, function(e){ try{ var m = String((e && (e.code || e.message)) || e); if(!/PERMISSION_DENIED|permission/i.test(m)) return;
            var yol = String(ref.toString()).replace(/^https?:\/\/[^/]+\//, '').replace(/[A-Za-z0-9]{20,}/g, '<id>').slice(0, 120), an = 'oku|' + yol; if(gor[an]) return; gor[an] = 1;
            var u = null; try{ u = firebase.auth().currentUser; }catch(_){}
            var dev = null; try{ dev = localStorage.getItem('diag_deviceId'); }catch(_){}
            (typeof fbDb !== 'undefined' && fbDb ? fbDb : firebase.database()).ref('diagnostics/logs').push({ app:_uygAd(), appLabel:_uygAd(), mod:'veritabani', modLabel:'Veritabanı', kind:'uyari',
              title:'okumaReddedildi: ' + yol, detail:JSON.stringify({ surum:window.APP_BUILD || '?', yol:yol, oturum:u ? (u.isAnonymous ? 'anonim' : 'hesap') : 'yok' }), ts:Date.now(), ua:String(navigator.userAgent || '').slice(0, 140), dev:dev }).catch(function(){});
          }catch(_x){} }); }catch(_y){}
          return sonuc; };
      }
    }catch(_q){}
    ['set', 'update', 'push', 'remove', 'transaction', 'setWithPriority'].forEach(function(ad){
      var orj = R[ad]; if(typeof orj !== 'function') return;
      R[ad] = function(){
        var sonuc = orj.apply(this, arguments), ref = this;
        try{ var pr = sonuc && (typeof sonuc.then === 'function' ? sonuc : null);
          if(pr) pr.then(null, function(e){ try{ var m = String((e && (e.code || e.message)) || e);
            if(!/PERMISSION_DENIED|permission/i.test(m)) return;
            var yol = String(ref.toString()).replace(/^https?:\/\/[^/]+\//, '').replace(/[A-Za-z0-9]{20,}/g, '<id>').slice(0, 120);
            var an = ad + '|' + yol; if(gor[an]) return; gor[an] = 1;
            // Teşhis bayraklarından bağımsız (her zaman) yazılır - bkz. MAÇ RAPORU.
            try{ (typeof fbDb !== 'undefined' && fbDb ? fbDb : firebase.database()).ref('diagnostics/logs').push({ app:_uygAd(), appLabel:_uygAd(), mod:'veritabani', modLabel:'Veritabanı', kind:'uyari',
              title:'yazmaReddedildi: ' + ad + ' ' + yol, detail:JSON.stringify({ surum:window.APP_BUILD || '?', islem:ad, yol:yol, giris:!!(window.firebase && firebase.auth && firebase.auth().currentUser && !firebase.auth().currentUser.isAnonymous),
              ekran:(function(){ try{ var a = document.querySelector('#shellMenu .sh-tab.on, .ni.active, .nav-btn.active'); return a ? String(a.getAttribute('data-s') || a.textContent || '').trim().slice(0, 30) : ''; }catch(e){ return ''; } })(), mac:(function(){ try{ return typeof sahaMacSuruyorMu === 'function' ? sahaMacSuruyorMu() : null; }catch(e){ return null; } })() }),
              ts:Date.now(), ua:String(navigator.userAgent || '').slice(0, 140) }).catch(function(){}); }catch(_d){}
            try{ window._mrOlay && window._mrOlay('izin-reddi', ad + ' ' + yol); }catch(_m){}
          }catch(_x){} });
        }catch(_y){}
        return sonuc;
      };
    });
  }catch(e){ setTimeout(_fbYazmaIzle, 3000); }
})();


/* ═══ MEDYA KAPISI İSTEMCİSİ (2026-11-19-A, kullanıcı: "kotası dolan otomatik olarak sonraki sunucuya geçecek") ═══════════════
   Bütün yüklemeler (Puan Tablosu, Admin, SAHA) Cloudflare'deki medya kapısına gider; kapı dosyayı iki farklı depoya yazar
   (Backblaze B2, ImageKit, Supabase - dolan atlanır) ve "ana-adres#yedek=yedek-adres" biçiminde tek bir adres döndürür.
   - Kapı adresi ortak/medya-ayar.json'dan okunur (kurulum işi yazar). Adres yoksa ya da kapıya hiç ulaşılamazsa yükleme
     ESKİ YOLDAN (doğrudan Supabase) yapılır - kurulum tamamlanana kadar hiçbir şey değişmez.
   - YEDEĞE GEÇİŞ: sayfadaki herhangi bir <img>/<video>/<audio>/<source> ana adresten açılamazsa (depo kotası doldu, depo
     kapandı) aynı dosya "#yedek=" adresinden yüklenir. Tek bir yerde, bütün ekranlar için.
   - Test sayfaları (…/test/…) dosyaları "test/" klasörüne yükler (kapının günlük test sınırı var). */
var SahaMedya = (function(){
  var _kapi = null, _bekle = null;
  function testMi(){ try{ return /\/test\//.test(location.pathname); }catch(e){ return false; } }
  function kapiAl(){
    if(_kapi !== null) return Promise.resolve(_kapi);
    if(_bekle) return _bekle;
    try{ var k = localStorage.getItem('sahaMedyaKapi'); if(k) _kapi = k; }catch(e){}
    _bekle = fetch((window.ORTAK_TABAN || 'ortak/') + 'medya-ayar.json?t=' + Math.floor(Date.now() / 600000), { cache:'no-store' })
      .then(function(r){ return r.ok ? r.json() : {}; }).catch(function(){ return {}; })
      .then(function(j){
        var u = (j && typeof j.kapi === 'string' && /^https:\/\//.test(j.kapi)) ? j.kapi.replace(/\/+$/, '') : '';
        _kapi = u; try{ u ? localStorage.setItem('sahaMedyaKapi', u) : localStorage.removeItem('sahaMedyaKapi'); }catch(e){}
        _bekle = null; return _kapi;
      });
    return _kapi ? Promise.resolve(_kapi) : _bekle;
  }
  try{ kapiAl(); }catch(e){}
  function token(){
    try{
      var a = window.firebase && firebase.auth && firebase.auth(), u = a && a.currentUser;
      if(u) return u.getIdToken();
      if(a && a.signInAnonymously) return a.signInAnonymously().then(function(c){ return c.user.getIdToken(); });
    }catch(e){}
    return Promise.reject(new Error('oturum yok'));
  }
  // KAPI_YOK hatası: çağıran eski yoldan yükler. Diğer hatalar kullanıcıya gösterilir.
  function yukle(blob, yol, tur, ilerleme){
    return kapiAl().then(function(kapi){
      if(!kapi){ var e0 = new Error('kapı kurulmadı'); e0.kapiYok = true; throw e0; }
      return token().then(function(tk){
        return new Promise(function(coz, red){
          var x = new XMLHttpRequest(), bitti = false;
          var son = function(e, u){ if(bitti) return; bitti = true; clearTimeout(z); e ? red(e) : coz(u); };
          var z = setTimeout(function(){ try{ x.abort(); }catch(e){} son(new Error('sunucu yanıt vermedi, tekrar dene')); }, 300000);
          x.open('POST', kapi + '/yukle', true);
          x.setRequestHeader('Authorization', 'Bearer ' + tk);
          x.setRequestHeader('Content-Type', tur || blob.type || 'application/octet-stream');
          x.setRequestHeader('X-Yol', (testMi() ? 'test/' : '') + String(yol).replace(/^\/+/, ''));
          if(x.upload && ilerleme){
            x.upload.onprogress = function(e){ if(e.lengthComputable) try{ ilerleme(e.loaded, e.total, false); }catch(_e){} };
            x.upload.onloadend = function(){ try{ ilerleme(blob.size || 0, blob.size || 0, true); }catch(_e){} };
          }
          x.onload = function(){
            var j = null; try{ j = JSON.parse(x.responseText); }catch(e){}
            if(x.status >= 200 && x.status < 300 && j && j.ok && j.url) return son(null, j.url);
            if(x.status === 429 && j && j.sinir){ try{ sinirUyari(j); }catch(_e){} }
            var m = (j && j.hata) || ('Yükleme başarısız (HTTP ' + x.status + ')'), er = new Error(m); er.durum = x.status; er.sinir = !!(j && j.sinir); son(er);
          };
          // Kapıya hiç ulaşılamadı (ağ engeli, kapı kapalı): eski yola düşülür.
          x.onerror = function(){ var e1 = new Error('kapıya ulaşılamadı'); e1.kapiYok = true; son(e1); };
          x.onabort = function(){ son(new Error('yükleme iptal edildi')); };
          x.send(blob);
        });
      });
    });
  }
  /* GÜNLÜK SINIR UYARISI (2026-11-19-E, kullanıcı: "sınır dolunca çıkan uyarı popup bilgi mesajını yeniden oluştur; kullanıcı Tamam
     butonuna dokunmadan kaybolmasın, kalan süreyi gün, saat, dakika ve saniye olarak geri sayım şeklinde göstersin"). Kapı günlük
     paylaşım sınırı dolunca yenilenme zamanını (Türkiye gece yarısı) bildirir; pencere yalnızca Tamam ile kapanır. */
  function sinirUyari(j){
    var es = document.getElementById('sahaSinirUyari'); if(es) es.remove();
    var bitis = +j.yenilenme || 0, tur = j.tur === 'video' ? 'video' : 'fotoğraf';
    var ov = document.createElement('div'); ov.id = 'sahaSinirUyari';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit';
    ov.innerHTML = '<div role="alertdialog" aria-modal="true" aria-labelledby="ssuB" style="width:100%;max-width:360px;background:var(--s1,#1e1b2e);color:var(--tx,#f1f5f9);border:1px solid var(--br,rgba(255,255,255,.12));border-radius:18px;padding:20px 18px 16px;box-shadow:0 20px 50px rgba(0,0,0,.5);text-align:center">'
      + '<div style="font-size:34px;line-height:1;margin-bottom:8px">⏳</div>'
      + '<div id="ssuB" style="font-size:16px;font-weight:800;margin-bottom:6px">Günlük ' + tur + ' sınırı doldu</div>'
      + '<div style="font-size:13px;line-height:1.5;opacity:.85;margin-bottom:14px">Bugün en fazla <b>' + (+j.adet || 0).toLocaleString('tr-TR') + '</b> ' + tur + ' paylaşabilirsin. Yeni paylaşım hakkın:</div>'
      + '<div id="ssuSay" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:16px"></div>'
      + '<button type="button" id="ssuTamam" style="width:100%;min-height:46px;border:0;border-radius:12px;background:var(--ac,#7c3aed);color:#fff;font-size:15px;font-weight:800;cursor:pointer">Tamam</button></div>';
    (document.body || document.documentElement).appendChild(ov);
    var kutu = function(n, ad){ return '<div style="background:rgba(127,127,127,.16);border-radius:10px;padding:8px 2px"><div style="font-size:20px;font-weight:800;font-variant-numeric:tabular-nums">' + String(n).padStart(2, '0') + '</div><div style="font-size:11px;opacity:.75">' + ad + '</div></div>'; };
    var say = ov.querySelector('#ssuSay'), z = null;
    var ciz = function(){
      var k = Math.max(0, Math.floor((bitis - Date.now()) / 1000));
      say.innerHTML = kutu(Math.floor(k / 86400), 'gün') + kutu(Math.floor(k % 86400 / 3600), 'saat') + kutu(Math.floor(k % 3600 / 60), 'dakika') + kutu(k % 60, 'saniye');
      if(!k && z){ clearInterval(z); z = null; }
    };
    ciz(); z = setInterval(ciz, 1000);
    ov.querySelector('#ssuTamam').onclick = function(){ if(z) clearInterval(z); ov.remove(); };
    // Arka plana dokunmak ya da geri tuşu pencereyi KAPATMAZ (yalnızca Tamam).
    ov.addEventListener('click', function(e){ if(e.target === ov) e.stopPropagation(); });
  }
  /* supabase-js ile AYNI biçimde çalışan depo nesnesi (admin'deki .storage.from(kova).upload/getPublicUrl/remove çağrıları için).
     Kapı varsa kapıya, yoksa ya da ulaşılamazsa gerçek Supabase'e gider; getPublicUrl, yükleme hangi yoldan yapıldıysa onun adresini verir. */
  var _depolar = {};
  function depo(sb, kova){
    if(_depolar[kova]) return _depolar[kova];
    var adres = {};
    var gercek = function(){ return sb && sb.storage && sb.storage.from(kova); };
    return (_depolar[kova] = {
      upload: function(yol, blob, o){
        return yukle(blob, yol, (o && o.contentType) || blob.type).then(function(u){ adres[yol] = u; return { data:{ path:yol }, error:null }; },
          function(e){
            if(!e || !e.kapiYok) return { data:null, error:e };
            var g = gercek(); if(!g) return { data:null, error:new Error('Yükleme servisi şu an kullanılamıyor') };
            return g.upload(yol, blob, Object.assign({}, o, { cacheControl:'31536000' }));
          });
      },
      getPublicUrl: function(yol){ if(adres[yol]) return { data:{ publicUrl:adres[yol] } }; var g = gercek(); return g ? g.getPublicUrl(yol) : { data:{ publicUrl:'' } }; },
      remove: function(yollar){ var g = gercek(); return g ? g.remove(yollar) : Promise.resolve({ data:[], error:null }); }
    });
  }
  /* Yedek adrese geçiş: hata olayı kabarcıklanmaz, bu yüzden yakalama (capture) aşamasında dinlenir. */
  function yedekAl(u){ var i = String(u || '').indexOf('#yedek='); return i < 0 ? '' : decodeURIComponent(u.slice(i + 7)); }
  try{
    document.addEventListener('error', function(e){
      var el = e.target; if(!el || !el.tagName || !/^(IMG|VIDEO|AUDIO|SOURCE)$/.test(el.tagName)) return;
      var src = el.getAttribute('src') || el.currentSrc || '', y = yedekAl(src);
      if(!y || el.dataset.medyaYedek === '1') return;
      el.dataset.medyaYedek = '1';
      if(el.tagName === 'SOURCE'){ el.src = y; var p = el.parentNode; if(p && p.load) p.load(); }
      else { var t = el.currentTime || 0; el.src = y; if(el.tagName !== 'IMG'){ try{ el.load(); if(t) el.currentTime = t; }catch(_e){} } }
    }, true);
  }catch(e){}
  /* (2026-11-19-D) PAYLAŞIM SINIRLARI: yöneticinin admin kartından ayarladığı fotoğraf/video boyutu (MB) ve günlük sayı.
     medyaAyar/_sinir herkese açık okunur (Firebase REST; test sayfaları da GERÇEK ayarı okur - depolar ortak). */
  var SINIR = { fotoMB:15, videoMB:50, gunlukFoto:1e10, gunlukVideo:1e10 }, _sinirBek = null;
  try{ var _ls = JSON.parse(localStorage.getItem('sahaMedyaSinir') || 'null'); if(_ls) Object.assign(SINIR, _ls); }catch(e){}
  function sinirAl(){
    if(_sinirBek) return _sinirBek;
    return (_sinirBek = fetch('https://superlig-208e3-default-rtdb.europe-west1.firebasedatabase.app/medyaAyar/_sinir.json', { cache:'no-store' })
      .then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; }).then(function(a){
        a = a || {}; var s = function(v, alt, ust, d){ v = Math.floor(+v); return v >= alt && v <= ust ? v : d; };
        SINIR = { fotoMB:s(a.fotoMB, 1, 100, 15), videoMB:s(a.videoMB, 1, 95, 50), gunlukFoto:s(a.gunlukFoto, 1, 1e10, 1e10), gunlukVideo:s(a.gunlukVideo, 1, 1e10, 1e10) };
        try{ localStorage.setItem('sahaMedyaSinir', JSON.stringify(SINIR)); }catch(e){}
        try{ document.dispatchEvent(new CustomEvent('sahaMedyaSinir', { detail:SINIR })); }catch(e){}
        return SINIR;
      }));
  }
  try{ sinirAl(); }catch(e){}
  return { yukle:yukle, depo:depo, kapi:kapiAl, yedekAl:yedekAl, testMi:testMi, sinir:sinirAl, limit:function(t){ return SINIR[t]; }, sinirUyari:sinirUyari };
})();

/* ═══ YÜKLENEN MEDYA İNDİRİLEMEZ / PAYLAŞILAMAZ (2026-11-19-A, kullanıcı: "kullanıcı video ve fotoğraf indiremez ve paylaşamaz") ═══
   Kullanıcıların YÜKLEDİĞİ fotoğraf ve videolar (depo adresleri: Supabase, Backblaze B2, ImageKit) için bütün ekranlarda:
   uzun basma menüsü ("resmi indir / paylaş"), sürükleyip bırakma ve tarayıcı oynatıcısının "İndir" düğmesi kapalıdır.
   Uygulamanın KENDİ ürettiği görseller (maç kartı, sezon özeti, profil kartı, gol klibi - data:/blob: adresleri) BİLEREK
   serbesttir (kullanıcı: "onlar kalsın"). Tek yerde: Puan Tablosu, Admin ve SAHA bu dosyayı yükler. */
(function(){
  var DEPO = /^https:\/\/([a-z0-9-]+\.supabase\.co\/storage\/|[a-z0-9.-]+\.backblazeb2\.com\/|ik\.imagekit\.io\/|[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev\/b2\/)/i;
  function korunanMi(el){
    if(!el || !el.tagName) return false;
    var t = el.tagName;
    if(t === 'SOURCE' && el.parentNode) el = el.parentNode, t = el.tagName;
    if(!/^(IMG|VIDEO|AUDIO)$/.test(t)) return false;
    var u = el.currentSrc || el.getAttribute('src') || '';
    if(!u && t !== 'IMG'){ var s = el.querySelector && el.querySelector('source'); u = s ? (s.getAttribute('src') || '') : ''; }
    return DEPO.test(u);
  }
  function engelle(e){ if(korunanMi(e.target)){ e.preventDefault(); e.stopPropagation(); return false; } }
  try{
    document.addEventListener('contextmenu', engelle, true);
    document.addEventListener('dragstart', engelle, true);
    var st = document.createElement('style');
    st.textContent = 'img[src*="supabase.co/storage/"],img[src*="backblazeb2.com/"],img[src*="ik.imagekit.io/"],img[src*=".workers.dev/b2/"],video{-webkit-touch-callout:none;-webkit-user-drag:none}';
    (document.head || document.documentElement).appendChild(st);
    // Tarayıcının kendi oynatıcısında "İndir" düğmesi: depo videolarına controlslist=nodownload eklenir.
    var isle = function(v){ try{ if(v.tagName === 'VIDEO' && korunanMi(v) && v.controlsList && !v.controlsList.contains('nodownload')) v.controlsList.add('nodownload'); }catch(e){} };
    document.addEventListener('loadstart', function(e){ isle(e.target); }, true);   // medya olayları kabarcıklanmaz: yakalama aşaması
    document.addEventListener('play', function(e){ isle(e.target); }, true);
  }catch(e){}
})();

/* ═══ İNDİRME ÖLÇÜMÜ (2026-11-19-B, kullanıcı: "aylık ne kadar kota kaldığını güncel olarak göstersin, fotoğraf ve video ayrı") ═══
   Servis çalışanı depolardan ağ üzerinden inen her dosyanın boyutunu bildirir (cihazdaki kopyadan verilenler sayılmaz). Burada
   biriktirilip 20 sn'de bir Firebase'deki günlük sayaca eklenir: medyaIndirme/<gün>/<depo>/<foto|video|ses> (bayt). Admin'deki
   "Medya depoları" kartı bu sayaçları deponun dönemine göre toplar. Test sayfaları kendi test/ dalına yazar; kart ikisini de toplar. */
(function(){
  var bek = {}, z = null;
  function yaz(){
    z = null; var k = bek; bek = {};
    try{
      var g = new Date().toISOString().slice(0, 10), db = firebase.database(), inc = firebase.database.ServerValue.increment;
      Object.keys(k).forEach(function(y){ db.ref('medyaIndirme/' + g + '/' + y).set(inc(k[y])).catch(function(){}); });
    }catch(e){}
  }
  try{
    if(navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function(e){
      var m = e.data; if(!m || m.tip !== 'medyaIndi' || !/^(b2|imagekit|supabase)$/.test(m.depo) || !/^(foto|video|ses)$/.test(m.tur)) return;
      var y = m.depo + '/' + m.tur; bek[y] = (bek[y] || 0) + (+m.b || 0);
      if(!z) z = setTimeout(yaz, 20000);
    });
    document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'hidden' && z){ clearTimeout(z); yaz(); } });
  }catch(e){}
})();
