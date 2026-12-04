/* SAHA FUTBOLCU SİSTEMİ (2026-11-06): admin editörü ve oyun AYNI kodu kullanır. Görünüm ayarları oyuncuHavuzu/{id}/gorunum
   altında yalnızca varsayılandan farklı değerler olarak durur. Vücut ve yüz değişimi tek bir uzay deformasyonudur: ten, forma,
   şort, krampon, saç ve kemikler aynı alandan geçtiği için katmanlar birbirinden ayrılmaz. */
(function(){'use strict';
function _cekirdek(){
const cl=(a,b,x)=>x<a?a:x>b?b:x,sst=(a,b,x)=>{let t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t)},bump=(a,b,c,d,x)=>x<=a||x>=d?0:x<b?sst(a,b,x):x>c?1-sst(c,d,x):1;
const G=(dx,dy,dz,sx,sy,sz)=>Math.exp(-(dx*dx/(sx*sx)+dy*dy/(sy*sy)+dz*dz/(sz*sz)));
function deform(p,x,y,z,o){
 const ax=x<0?-x:x,s=x<0?-1:1;let dx=0,dy=0,dz=0,w;
 if(y>1.42&&ax<.2){const hy=y-1.66,hz=z;
  /*TEMEL*/{const kv=sst(.03,.105,hy);dy+=kv*.016;
  w=bump(.02,.06,.09,.125,hy)*sst(-.02,.05,hz)*(1-sst(.045,.085,ax));dz+=w*.012;
  w=sst(-.16,-.10,hy)*(1-sst(-.07,.035,hy))*sst(-.10,.02,hz);dx-=x*w*.15;
  w=G(ax,hy+.115,hz-.06,.06,.022,.05);dx-=x*w*.10;
  w=G(ax-.0312,hy-.009,hz-.08,.022,.016,.02);dz-=w*.0028;}
  if(hz>-.05||hy<0){
  w=G(ax-.055,hy+.065,hz-.02,.05,.03,.07);dx+=s*w*.014*p.jawW;
  w=G(ax-.052,hy+.058,hz+.015,.03,.03,.04);dy+=-w*.012*p.jawH;
  w=G(ax,hy+.10,hz-.07,.05,.028,.05);dy-=w*.013*p.chinL;dz+=w*.012*(p.chinF+.5);dx+=x*w*.4*p.chinW;
  w=G(ax-.05,hy+.012,hz-.058,.028,.026,.03);dx+=s*w*.007*p.cheek;dz+=w*.005*p.cheek;
  w=G(ax-.052,hy+.04,hz-.04,.03,.03,.035);dx+=s*w*.009*p.cheekF;
  w=G(ax-.035,hy-.034,hz-.085,.045,.016,.03);dz+=w*.006*p.brow;
  w=G(ax,hy+.012,hz-.105,.024,.036,.03);dy-=w*.007*p.noseL;
  w=G(ax,hy+.03,hz-.11,.02,.016,.022);dy-=w*.006*p.noseL;dy+=w*.005*p.noseT;dz+=w*.010*p.noseZ;
  w=G(ax-.01,hy+.033,hz-.10,.018,.012,.02);dx+=x*w*.55*p.noseW;
  w=G(ax,hy-.0,hz-.095,.014,.03,.02);dz+=w*.007*p.noseB;
  const ex=ax-.0312,ey=hy-.009,ez=hz-.08,we=G(ex,ey,ez,.020,.014,.018);
  dx+=s*we*.005*p.eyeD;dy+=we*.005*p.eyeY;dz+=we*.0045*p.eyeZ;dx+=s*ex*we*.32*p.eyeS;dy+=ey*we*.32*p.eyeS;dy+=ex*we*.22*p.eyeA;
  w=G(ax-.018,hy+.06,hz-.095,.026,.015,.022);dx+=x*w*.42*p.mouthW;
  w=G(ax,hy+.0605,hz-.10,.032,.0095,.016);dy+=(hy+.0605)*w*.8*p.lipT;dz+=w*.0035*p.lipT;
  w=G(ax,hy+.06,hz-.09,.042,.018,.03);dy+=w*.006*p.mouthY;dz+=w*.006*(p.mouthZ-.5);}
  const ew=G(ax-.086,hy,hz+.02,.022,.042,.032);if(ew>.01){dx+=s*ew*.010*(p.earO-.45)+(ax-.078)*s*ew*.35*p.earS;dy+=hy*ew*.35*p.earS;dz+=(hz+.02)*ew*.35*p.earS}
  w=sst(.02,.09,hy);dy+=w*.012*p.foreH;
  const hw=sst(1.52,1.60,y);dx+=x*hw*.09*p.headW;dz+=z*hw*.10*p.headD;dy+=sst(1.54,1.62,y)*(y-1.60)*.11*p.headH;
  const hs=sst(1.50,1.57,y)*.10*p.headS;dx+=x*hs;dy+=(y-1.56)*hs;dz+=z*hs;
  w=bump(1.44,1.49,1.545,1.60,y)*(1-sst(.09,.13,ax));dx+=x*w*.20*p.neckT;dz+=(z+.02)*w*.20*p.neckT;
 }
 if(ax>.66&&y>1.3){const q=1+sst(.665,.69,ax)*.16*p.handS;dx+=s*(ax-.681)*(q-1);dy+=(y-1.42)*(q-1);dz+=(z+.04)*(q-1)}
 if(y>1.25&&ax>.19){let u=bump(.20,.26,.40,.47,ax)*.28*p.armU;dy+=(y-1.42)*u;dz+=(z+.03)*u;u=bump(.45,.50,.60,.68,ax)*.28*p.armF;dy+=(y-1.42)*u;dz+=(z+.04)*u}
 if(y>.8&&y<1.5&&ax<.33){const am=1-sst(.20,.26,ax);
  w=bump(1.14,1.28,1.36,1.46,y)*am;dx+=x*w*.13*p.chest;dz+=z*w*.17*p.chest;
  w=bump(.96,1.08,1.14,1.26,y)*am;dx+=x*w*.17*p.waist;dz+=(z-.02)*w*.15*p.waist;if(z>0)dz+=z*w*.45*Math.max(0,p.belly)+z*w*.25*Math.min(0,p.belly);
  w=bump(.80,.90,.97,1.05,y)*am;dx+=x*w*.13*p.hips;dz+=z*w*.08*p.hips;
  w=bump(.76,.86,.95,1.02,y)*sst(.02,-.05,z);dz+=z*w*.5*p.glute;
 }
 if(y<.92&&ax<.3){const cx=y>.519?.125-.0955*(y-.519):.125+.0525*(.519-y),cz=y>.519?-.002+.059*(y-.519):-.002-.085*(.519-y),rx=ax-cx,rz=z-cz;
  let u=bump(.50,.60,.80,.90,y)*.24*(p.thigh+.25);dx+=s*rx*u;dz+=rz*u;u=bump(.13,.28,.44,.53,y)*.24*(p.calf+.45);dx+=s*rx*u;dz+=rz*u;
  if(y<.15){const k=(1-sst(.105,.15,y))*.16*p.footS;dx+=s*(ax-.15)*k;dz+=(z+.03)*k;dy+=y*k*.6}
 }
 const sh=sst(1.26,1.36,y)*sst(.07,.20,ax)*.032*p.shoulder;dx+=s*sh;
 let nx=x+dx,ny=y+dy,nz=z+dz;
 if(ax>.2&&y>1.28){const a=(cl(.2,.68,ax)-.2)*.13*p.armL;nx+=s*a}
 const L=(cl(.13,.875,y)-.13)*.11*p.legL,T=(cl(.95,1.44,y)-.95)*.10*p.torsoL,N=(cl(1.46,1.56,y)-1.46)*.45*p.neckL;ny+=L+T+N;
 o[0]=nx;o[1]=ny;o[2]=nz;
}

var EPS=.004;
function ag(p,p0,n0,po,no,nor){var o=[0,0,0],a=[0,0,0],b=[0,0,0];for(var i=0,n=p0.length/3;i<n;i++){var j=i*3,x=p0[j],y=p0[j+1],z=p0[j+2];deform(p,x,y,z,o);po[j]=o[0];po[j+1]=o[1];po[j+2]=o[2];
 if(nor){var nx=n0[j],ny=n0[j+1],nz=n0[j+2],tx=ny-nz*.3,ty=-nx+nz*.2,tz=nx*.3-ny*.2,l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;var bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx;deform(p,x+tx*EPS,y+ty*EPS,z+tz*EPS,a);deform(p,x+bx*EPS,y+by*EPS,z+bz*EPS,b);var ax=a[0]-o[0],ay=a[1]-o[1],az=a[2]-o[2],qx=b[0]-o[0],qy=b[1]-o[1],qz=b[2]-o[2],cx=ay*qz-az*qy,cy=az*qx-ax*qz,cz=ax*qy-ay*qx;if(cx*nx+cy*ny+cz*nz<0){cx=-cx;cy=-cy;cz=-cz}l=Math.hypot(cx,cy,cz)||1;no[j]=cx/l;no[j+1]=cy/l;no[j+2]=cz/l}}}
/* saç kartları: kök sabit, boy ve hacim; sonuç baş kemiği yerel uzayında */
function kart(p,p0,st,L,Vv,Ri,hx,hy,hz,po){var o=[0,0,0],off=0;for(var s=0;s<st.length;s++){var cnt=st[s][0],w=st[s][1];for(var i=off;i<off+cnt;i+=w){var rx=(p0[i*3]+p0[i*3+3])/2,ry=(p0[i*3+1]+p0[i*3+4])/2,rz=(p0[i*3+2]+p0[i*3+5])/2;
 for(var j=i;j<i+w;j++){var q=j*3,x=rx+(p0[q]-rx)*L,y=ry+(p0[q+1]-ry)*L,z=rz+(p0[q+2]-rz)*L;if(Vv!==1){var v=Vv-1;x+=x*v*.14;y+=(y-1.68)*v*.24;z+=(z+.01)*v*.14}deform(p,x,y,z,o);var dx=o[0]-hx,dy=o[1]-hy,dz=o[2]-hz;po[q]=Ri[0]*dx+Ri[1]*dy+Ri[2]*dz;po[q+1]=Ri[3]*dx+Ri[4]*dy+Ri[5]*dz;po[q+2]=Ri[6]*dx+Ri[7]*dy+Ri[8]*dz}}off+=cnt}}
/* ten dokusu: taban × ten rengi, varsa yüz fotoğrafı, sonra sakal/saç/kaş maskeleri */
function ten(p,sak,W,base,m1,m2,har,fo,D){function h(c){return[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]}
 var R=h(p.ten),H=h(p.sac),d=p.beardD,bd=p.browD,sd=p.scalp,tr=R[0]/201,tg=R[1]/155,tb=R[2]/120,n=W*W*4,yg=p.yuzG==null?1:p.yuzG,fw=fo?fo.w:0,fh=fo?fo.h:0,fd=fo?fo.d:null,i,yX=(p.yuzX||0)*.012,yY=(p.yuzY||0)*.012,yS=1+(p.yuzS||0)*.12,yR=(p.yuzR||0)*.14,yc=Math.cos(yR),ys=Math.sin(yR);
 for(i=0;i<n;i+=4){var a=base[i]*tr,g=base[i+1]*tg,b=base[i+2]*tb;
  var w0=0;if(fd){w0=har[i+2]/255*yg;if(w0>.01){if(w0>1)w0=1;var hx=har[i]/255*.2-.1-yX,hy=har[i+1]/255*.24-.14+.03-yY,qx=(hx*yc+hy*ys)/yS,qy=(-hx*ys+hy*yc)/yS-.03,fx=(qx+.075)/.15,fy=(.065-qy)/.19;if(fx>=0&&fx<1&&fy>=0&&fy<1){var k=((fy*fh|0)*fw+(fx*fw|0))*4,L=(base[i]*.3+base[i+1]*.59+base[i+2]*.11)/164,sh=L<.6?.6:L>1.05?1.05:L;a+=(fd[k]*sh-a)*w0;g+=(fd[k+1]*sh-g)*w0;b+=(fd[k+2]*sh-b)*w0}}}
  var fb=har[i+2];if(fb>2){var X=har[i]/255*.2-.1,Y=har[i+1]/255*.24-.14,AX=X<0?-X:X,wf=fb/255*(fd?1-(w0>1?1:w0<0?0:w0)*.8:1),u1,u2;
   u1=(AX-.0312)/.025;u2=(Y-.015)/.017;var so=Math.exp(-(u1*u1+u2*u2));
   u1=(AX-.014)/.007;u2=(Y+.004)/.02;var ny=Math.exp(-(u1*u1+u2*u2));
   u1=(AX-.011)/.011;u2=(Y+.039)/.006;var bn=Math.exp(-(u1*u1+u2*u2));
   u1=X/.03;u2=(Y+.079)/.007;var da=Math.exp(-(u1*u1+u2*u2));
   u1=(AX-.05)/.022;u2=(Y+.024)/.02;var ya=Math.exp(-(u1*u1+u2*u2))*wf;
   var gl=1-wf*(so*.2+ny*.1+bn*.17+da*.12);a=a*gl+ya*5;g=g*gl-ya*2;b=b*gl-ya*3}
  var be=(m1[i]*sak[1]+m1[i+1]*sak[2]+m1[i+2]*sak[3])*d/255;if(be>.004){var k1=Math.pow(be>1?1:be,.6)*.9;a+=(H[0]*.8-a)*k1;g+=(H[1]*.8-g)*k1;b+=(H[2]*.8-b)*k1}
  var f=m2[i+1]*sd/255;if(f>.004){var k2=Math.pow(f>1?1:f,.7)*.93;a+=(H[0]*.85-a)*k2;g+=(H[1]*.85-g)*k2;b+=(H[2]*.85-b)*k2}
  var br=m2[i]*bd/255;if(br>.004){var k3=br>1?1:br;k3=k3*k3*(3-2*k3)*.86;a+=(H[0]*.7-a)*k3;g+=(H[1]*.7-g)*k3;b+=(H[2]*.7-b)*k3}
  D[i]=a;D[i+1]=g;D[i+2]=b;D[i+3]=255}}
return{deform:deform,ag:ag,kart:kart,ten:ten,sst:sst,cl:cl}}
var C=_cekirdek();
const S=(k,l,g,min=-1,max=1,d=0,st=.02,bi='')=>({k,l,g,min,max,d,st,bi});
const AYAR={
Yüz:[S('headS','Baş boyutu','Baş'),S('headW','Baş genişliği','Baş'),S('headH','Baş uzunluğu','Baş'),S('headD','Baş derinliği','Baş'),S('foreH','Alın yüksekliği','Baş'),S('brow','Kaş kemiği','Baş'),
S('jawW','Çene genişliği','Çene ve yanak'),S('jawH','Çene köşesi','Çene ve yanak'),S('chinL','Çene ucu boyu','Çene ve yanak'),S('chinF','Çene ucu öne','Çene ve yanak'),S('chinW','Çene ucu eni','Çene ve yanak'),S('cheek','Elmacık','Çene ve yanak'),S('cheekF','Yanak dolgunluğu','Çene ve yanak'),
S('noseL','Burun boyu','Burun'),S('noseW','Burun genişliği','Burun'),S('noseZ','Burun çıkıntısı','Burun'),S('noseT','Burun ucu','Burun'),S('noseB','Burun köprüsü','Burun'),
S('eyeD','Göz arası','Gözler'),S('eyeS','Göz büyüklüğü','Gözler'),S('eyeY','Göz yüksekliği','Gözler'),S('eyeZ','Göz derinliği','Gözler'),S('eyeA','Göz eğimi','Gözler'),
S('mouthW','Ağız genişliği','Ağız'),S('lipT','Dudak kalınlığı','Ağız'),S('mouthY','Ağız yüksekliği','Ağız'),S('mouthZ','Ağız çıkıntısı','Ağız'),
S('earS','Kulak boyutu','Kulaklar'),S('earO','Kulak açıklığı','Kulaklar')],
Saç:[S('hairL','Saç boyu','Saç',.4,1.8,1),S('hairV','Saç hacmi','Saç',.6,1.6,1),S('scalp','Yan solma','Saç',0,1,.95),S('browD','Kaş yoğunluğu','Kaşlar',0,1.4,1)],
Sakal:[S('beardD','Yoğunluk','Sakal',0,1.4,.75),S('beardL','Uzunluk','Sakal',0,4,0)],
Vücut:[S('boy','Boy','Genel',160,205,182,1,'cm'),
S('shoulder','Omuz genişliği','Üst gövde'),S('chest','Göğüs','Üst gövde'),S('waist','Bel','Üst gövde'),S('belly','Karın','Üst gövde'),S('hips','Kalça','Üst gövde'),S('glute','Popo','Üst gövde'),S('torsoL','Gövde boyu','Üst gövde'),
S('neckT','Boyun kalınlığı','Boyun'),S('neckL','Boyun boyu','Boyun'),
S('armL','Kol boyu','Kollar'),S('armU','Üst kol','Kollar'),S('armF','Ön kol','Kollar'),S('handS','El boyutu','Kollar'),
S('legL','Bacak boyu','Bacaklar'),S('thigh','Uyluk','Bacaklar'),S('calf','Baldır','Bacaklar'),S('footS','Ayak boyutu','Bacaklar')]};
const VAR={saçStil:'kisa',sakal:'kisa',ten:'#c99b78',sac:'#2a1d16',goz:'#4a2c17',forma:'#b30d15',sort:'#eaeaea',tozluk:'#b30d15',krampon:'#d3360c',klip:'Atak_Bekleme'};
const SACLAR=[['kazima','Kazıma'],['uc','Üç numara'],['kisa','Kısa'],['daginik','Dağınık'],['ustuzun','Üstü uzun'],['percem','Perçemli'],['yukari','Yukarı taralı'],['sivri','Dik'],['mohawk','Mohawk'],['yana','Yana taralı'],['arkaya','Arkaya taralı'],['kivircik','Kıvırcık'],['afro','Afro'],['uzun','Uzun']];
/* TÜREV SAÇ STİLLERİ (2026-11-10-C): yeni stiller mevcut saç kartlarından üretilir (ek dosya indirilmez). t: taban stil; sec(kökX,kökY,kökZ):
   hangi teller kalır; bic(o,kökX,kökY,kökZ): telin köke göre konumunu (o[0..2]) yerinde değiştirir. */
function _yon(o,ax,ay,az,k,L){var l=Math.hypot(o[0],o[1],o[2]);if(l<1e-6)return;var n=Math.hypot(ax,ay,az),x=o[0]/l*(1-k)+ax/n*k,y=o[1]/l*(1-k)+ay/n*k,z=o[2]/l*(1-k)+az/n*k,m=Math.hypot(x,y,z)||1;l*=L;o[0]=x/m*l;o[1]=y/m*l;o[2]=z/m*l}
const TUREV={
 uc:{t:['kisa'],bic:function(o){o[0]*=.26;o[1]*=.26;o[2]*=.26}},
 ustuzun:{t:['daginik','yukari','kisa'],sec:function(x,y){return y>1.739},bic:function(o){o[0]*=1.1;o[1]*=1.1;o[2]*=1.1}},
 percem:{t:['daginik'],bic:function(o,x,y,z){if(z>.015&&y>1.715)_yon(o,x*2,-.6,.8,.72,1.35)}},
 sivri:{t:['yukari'],bic:function(o,x,y){if(y>1.735)_yon(o,x*.6,1,.12,.8,.95)}},
 mohawk:{t:['yukari','daginik','kisa'],sec:function(x,y){return(x<0?-x:x)<.03&&y>1.70},bic:function(o,x){_yon(o,x*.3,1,-.15,.5,1.25)}},
 arkaya:{t:['yana'],bic:function(o,x,y,z){if(y>1.725&&z>-.035)_yon(o,x*.5,.25,-1,.62,1)}},
 afro:{t:['kivircik'],bic:function(o,x,y,z){_yon(o,x,(y-1.70)*1.1,z+.02,.18,1.5)}}};
function _kod(u){var b='',i=0,n=u.length;for(;i<n;i+=8192)b+=String.fromCharCode.apply(null,u.subarray(i,Math.min(n,i+8192)));return btoa(b)}
function _cozB(t){var b=atob(t),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function turet(sac){for(var ad in TUREV){var T=TUREV[ad];if(sac[ad]||!T.t.every(function(k){return sac[k]&&sac[k].st[0][1]===sac[T.t[0]].st[0][1]}))continue;
 var w=sac[T.t[0]].st[0][1],tut=[],c,j,o=[0,0,0],kay=T.t.map(function(k){var K=sac[k];return{v:new Float32Array(_cozB(K.v).buffer),n:new Int8Array(_cozB(K.n).buffer),u:new Uint16Array(_cozB(K.u).buffer)}});
 kay.forEach(function(S,si){var v=S.v,kn=v.length/3/w;for(c=0;c<kn;c++){var i=c*w*3,rx=(v[i]+v[i+3])/2,ry=(v[i+1]+v[i+4])/2,rz=(v[i+2]+v[i+5])/2;if(!T.sec||T.sec(rx,ry,rz))tut.push([c,rx,ry,rz,si])}});
 if(tut.length*w>65000)tut.length=Math.floor(65000/w);
 var N=tut.length,V2=new Float32Array(N*w*3),N2=new Int8Array(N*w*3),U2=new Uint16Array(N*w*2),fk=(w-2)*3,F2=new Uint16Array(N*fk);
 for(c=0;c<N;c++){var q=tut[c],S=kay[q[4]],v=S.v,n=S.n,u=S.u,s0=q[0]*w,d0=c*w;for(j=0;j<w;j++){var a=(s0+j)*3,b=(d0+j)*3;o[0]=v[a]-q[1];o[1]=v[a+1]-q[2];o[2]=v[a+2]-q[3];if(T.bic&&j>1)T.bic(o,q[1],q[2],q[3]);V2[b]=q[1]+o[0];V2[b+1]=q[2]+o[1];V2[b+2]=q[3]+o[2];N2[b]=n[a];N2[b+1]=n[a+1];N2[b+2]=n[a+2];U2[(d0+j)*2]=u[(s0+j)*2];U2[(d0+j)*2+1]=u[(s0+j)*2+1]}
  for(j=0;j<w-2;j+=2){var e=c*fk+j*3,g=d0+j;F2[e]=g;F2[e+1]=g+1;F2[e+2]=g+3;F2[e+3]=g;F2[e+4]=g+3;F2[e+5]=g+2}}
 sac[ad]={v:_kod(new Uint8Array(V2.buffer)),n:_kod(new Uint8Array(N2.buffer)),u:_kod(new Uint8Array(U2.buffer)),f:_kod(new Uint8Array(F2.buffer)),st:[[N*w,w]]}}return sac}
const SAKALLAR={yok:['Yok',0,0,0],kirli:['Kirli sakal',.5,.5,.5],kisa:['Kısa sakal',1,1,1],hat:['Çene hattı',.8,.75,0],keci:['Keçi',0,1,1],biyik:['Bıyık',0,0,1],top:['Top sakal',0,1,0],favori:['Favori',1,0,0],favbiyik:['Favori + bıyık',1,0,1],kirlibiyik:['Kirli sakal + bıyık',.45,.45,1],hafif:['Hafif gölge',.28,.28,.28]};
const TENLER=['#f0cfb4','#e2b692','#c99b78','#a97650','#7f5337','#553524'];
const SACR=['#0f0c0b','#2a1d16','#4a3020','#7a5230','#b08a50','#d9bf8a','#8c3a1c','#8f8f8f'];
const GOZR=['#4a2c17','#6b4422','#3f6b3a','#3a6f93','#6f7f88','#16100c'];
const KLIP={Atak_Bekleme:'Bekleme',Kosu:'Koşu',Kosu_Geri:'Geri koşu',Top_Surme:'Top sürme',Pas:'Pas',Sut_1:'Şut 1',Sut_2:'Şut 2',Kosarak_Sut:'Koşarak şut',Kafa_1:'Kafa',Top_Karsilama:'Top karşılama',Kayarak_Mudahale_1:'Kayarak müdahale',Tac_Atisi:'Taç',Faul_Dusme:'Faul düşme',Ayaga_Kalkma:'Ayağa kalkma',Sevinc_Yumruk:'Yumruklu sevinç',Sevinc_Kollar_Havada:'Kollar havada',Sevinc_Genis_Durus:'Geniş duruş',Hayal_Kirikligi:'Başa el',Kaleci_Bekleme:'Kaleci bekleme',Kaleci_Tutma_1:'Kaleci tutuş',Kaleci_Plonjon_1:'Plonjon 1',Kaleci_Plonjon_2:'Plonjon 2',Kaleci_Elle_Atis:'Kaleci atış',Kaleci_Top_Tutma:'Topu tutma'};
const TIP={İnce:{chest:-.5,waist:-.6,hips:-.3,armU:-.5,armF:-.4,thigh:-.5,calf:-.4,shoulder:-.3,neckT:-.4},Atletik:{},Güçlü:{chest:.7,waist:.2,shoulder:.6,armU:.7,armF:.5,thigh:.7,calf:.6,neckT:.6,hips:.2},Kısa_Tıknaz:{boy:170,legL:-.4,chest:.4,waist:.5,thigh:.5,neckT:.4,neckL:-.5}};

/* YÜZ MODELLERİ (2026-11-10-C): hazır yüz yapıları; seçilince yüz ayarları sıfırlanıp bu değerler yazılır, sonra kaydırıcılarla inceltilir. */
const YUZLER={Standart:{},Köşeli:{jawW:.7,jawH:.6,chinW:.5,brow:.4,cheek:.2,headW:.2},Oval:{jawW:-.6,cheekF:-.3,chinL:.3,headH:.3,headW:-.2},Yuvarlak:{cheekF:.7,jawW:.3,chinL:-.4,headW:.4,noseL:-.2,chinW:.3},
Kemikli:{cheek:.7,cheekF:-.7,brow:.5,noseB:.5,jawH:.3,eyeZ:-.4},Genç:{eyeS:.4,noseL:-.4,noseW:-.2,jawW:-.3,lipT:.4,brow:-.5,cheekF:.3},Sert:{brow:.8,eyeS:-.3,eyeA:-.3,jawW:.5,noseW:.4,lipT:-.4,chinF:.3,eyeZ:-.3},
Uzun:{headH:.6,chinL:.6,noseL:.4,headW:-.4,foreH:.4},Dolgun_dudak:{noseW:.8,noseZ:.3,lipT:.6,mouthW:.3,jawW:.2,brow:.2},İnce:{headW:-.5,jawW:-.5,cheekF:-.5,noseW:-.4,lipT:-.3,chinW:-.4},
Güçlü_çene:{jawW:.5,chinL:.5,chinF:.6,chinW:.4,jawH:.4,mouthW:.2},Çekik:{eyeA:.7,eyeS:-.2,eyeD:.2,cheek:.5,noseB:-.5,noseW:.3,brow:-.3}};
var FS={C:C,AYAR:AYAR,VAR:VAR,YUZLER:YUZLER,KAPSIZ:{kazima:1,uc:1,mohawk:1,ustuzun:1},SACLAR:SACLAR,SAKALLAR:SAKALLAR,TENLER:TENLER,SACR:SACR,GOZR:GOZR,KLIP:KLIP,TIP:TIP,TAB:(window.ORTAK_TABAN||(function(){try{var s=document.currentScript&&document.currentScript.src;if(s)return s.replace(/[^\/?#]*([?#].*)?$/,'')}catch(e){}return 'ortak/'})())};
FS.varsayilan=function(){var p={},t,i;for(var k in VAR)p[k]=VAR[k];for(t in AYAR)for(i=0;i<AYAR[t].length;i++)p[AYAR[t][i].k]=AYAR[t][i].d;delete p.klip;p.yuzG=1;p.yuzX=0;p.yuzY=0;p.yuzS=0;p.yuzR=0;return p};
FS.farki=function(p){var d=FS.varsayilan(),o={};for(var k in d)if(k!=='klip'&&p[k]!==d[k]&&p[k]!==undefined)o[k]=p[k];if(p.yuzUrl)o.yuzUrl=p.yuzUrl;return o};
FS.ac=function(g){var p=FS.varsayilan();if(g)for(var k in g)p[k]=g[k];return p};
/* ---- veri ---- */
var VS='ce773a24',_v=null;FS.GLBV='37fb90ae';FS.LODV='4de817ae';
function b64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function resim(src){return new Promise(function(c,r){var i=new Image;i.crossOrigin='anonymous';i.onload=function(){c(i)};i.onerror=function(){r(new Error('Görsel açılamadı'))};i.src=src})}
function piksel(i,W,H){var c=document.createElement('canvas');c.width=W;c.height=H||W;var g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,W,H||W);return g.getImageData(0,0,W,H||W).data}
FS.veri=function(){if(_v)return _v;_v=fetch(FS.TAB+'saha_ozel_veri.json?v='+VS).then(function(r){if(!r.ok)throw new Error('saha_ozel_veri.json indirilemedi');return r.json()}).then(function(d){try{turet(d.sac)}catch(e){}return Promise.all(['ten','m1','m2','har','sacg','tel'].map(function(k){return resim(d.res[k])})).then(function(I){d.img={ten:I[0],m1:I[1],m2:I[2],har:I[3],sacg:I[4],tel:I[5]};return d})});return _v};
FS.goz=function(W,hex){var T=W,D=new Uint8Array(T*T*4),E=[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)],iR=.238,pu=.092;for(var y=0;y<T;y++)for(var x=0;x<T;x++){var dx=x-T/2+.5,dy=y-T/2+.5,rr=Math.hypot(dx,dy)/(T/2),an=Math.atan2(dy,dx),v=[222,215,209],ra=(Math.sin(an*48)*.5+.5)*.35+(Math.sin(an*19+1)*.5+.5)*.3,sh=(.7+ra*1.1)*(1.25-.55*rr/iR),m=C.cl(0,1,(iR-rr)/.012),ri=Math.exp(-(((rr-iR)/.022)*((rr-iR)/.022))),k=(y*T+x)*4,hl=Math.exp(-(((x-T*.535)/(T/85))*((x-T*.535)/(T/85))+((y-T*.46)/(T/85))*((y-T*.46)/(T/85))));for(var i=0;i<3;i++){var c=v[i]*(1-m)+E[i]*sh*m;c*=1-ri*.75;var m2=C.cl(0,1,(pu-rr)/.012);c=c*(1-m2)+4*m2;c*=1-.42*C.cl(0,1,(.42-y/T)/.3);D[k+i]=Math.min(255,c+hl*150)}D[k+3]=255}return D};
/* ---- oyun: hesap çalışanı; ana iş parçacığı donmaz ---- */
var _is=null,_sira={},_no=0,_ini=null;
FS.isci=function(M,V){if(_ini)return _ini;_ini=Promise.resolve().then(function(){var kod='var C=('+_cekirdek.toString()+')();var G=null;onmessage=function(e){var m=e.data;if(m.t==="kur"){G=m;return}var p=m.p,out={pos:{},nor:{},id:m.id},tr=[];for(var k in G.ag){var a=G.ag[k],po=new Float32Array(a.p.length),no=new Float32Array(a.n.length);C.ag(p,a.p,a.n,po,no,true);out.pos[k]=po;out.nor[k]=no;tr.push(po.buffer,no.buffer)}var yo={},o=[0,0,0];for(var n in G.j){var q=G.j[n];C.deform(p,q[0],q[1],q[2],o);yo[n]=[o[0],o[1],o[2]]}out.j=yo;var H=yo.Head,W=G.W,R=new Uint8ClampedArray(W*W*4);C.ten(p,m.sak,W,G.base,G.m1,G.m2,G.har,m.fo,R);out.ten=R;tr.push(R.buffer);if(G.sac[p["sa\\u00e7Stil"]]){var s=G.sac[p["sa\\u00e7Stil"]],sp=new Float32Array(s.p.length);C.kart(p,s.p,s.st,p.hairL,p.hairV,G.Ri,H[0],H[1],H[2],sp);out.sac=sp;tr.push(sp.buffer)}if(p.beardL>.05){var b=G.sac._sakal,bp=new Float32Array(b.p.length);C.kart(p,b.p,b.st,p.beardL,1,G.Ri,H[0],H[1],H[2],bp);out.sakal=bp;tr.push(bp.buffer)}C.deform(p,0,1.785,.02,o);out.ust=o[1];postMessage(out,tr)};';
 var url=URL.createObjectURL(new Blob([kod],{type:'text/javascript'}));_is=new Worker(url);_is.onmessage=function(e){var c=_sira[e.data.id];delete _sira[e.data.id];if(c)c(e.data)};
 var ag={},j={};M.kok.traverse(function(o){if(o.isSkinnedMesh&&!(o.material.alphaTest>0)){ag[o.name]={p:o.geometry.attributes.position.array.slice(),n:o.geometry.attributes.normal.array.slice()};o.skeleton.bones.forEach(function(b,i){if(!j[b.name]){var B=new THREE.Matrix4().copy(o.skeleton.boneInverses[i]).invert(),e=B.elements;j[b.name]=[e[12],e[13],e[14]]}})}});
 var W=512,sac={};for(var k in V.sac){var o=V.sac[k];sac[k]={p:new Float32Array(b64(o.v).buffer),st:o.st}}
 var Rb=null;M.kok.traverse(function(o){if(!Rb&&o.isSkinnedMesh)o.skeleton.bones.forEach(function(b,i){if(b.name==='Head'){var e=o.skeleton.boneInverses[i].elements;Rb=[e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]]}})});
 _is.postMessage({t:'kur',ag:ag,j:j,W:W,sac:sac,Ri:Rb,base:piksel(V.img.ten,W),m1:piksel(V.img.m1,W),m2:piksel(V.img.m2,W),har:piksel(V.img.har,W)});return true});return _ini};
FS.hesapla=function(M,V,g){return FS.isci(M,V).then(function(){var p=FS.ac(g),sak=SAKALLAR[p.sakal]||SAKALLAR.yok,once=p.yuzUrl?resim(p.yuzUrl).then(function(i){return{d:piksel(i,192,240),w:192,h:240}}).catch(function(){return null}):Promise.resolve(null);return once.then(function(fo){return new Promise(function(c){var id=++_no;_sira[id]=c;_is.postMessage({t:'h',id:id,p:p,sak:sak,fo:fo})})}).then(function(s){s.p=p;return s})})};
FS.sacMesh=function(o,mt,hd,pos){var n8=new Int8Array(b64(o.n).buffer),u=new Uint16Array(b64(o.u).buffer),f=new Uint16Array(b64(o.f).buffer),g=new THREE.BufferGeometry,nn=new Float32Array(n8.length),uu=new Float32Array(u.length),i;for(i=0;i<nn.length;i++)nn[i]=n8[i]/127;for(i=0;i<uu.length;i++)uu[i]=u[i]/65535;g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setAttribute('uv',new THREE.BufferAttribute(uu,2));g.setIndex(new THREE.BufferAttribute(f,1));var m=new THREE.Mesh(g,mt);m.frustumCulled=false;hd.add(m);return m};
/* GEVŞEK EL (2026-11-10-B): klip parmakları oynatmıyorsa parmaklar dümdüz ve açık kalıyordu (kürek gibi el). Parmak kemikleri dinlenme
   duruşunda hafifçe kıvrılır; parmakları oynatan klipler (sevinçler, kaleci tutuşu) kendi değerlerini kullanmaya devam eder. */
FS.elGevset=function(kok){var e=new THREE.Vector3(1,0,0),q=new THREE.Quaternion;kok.traverse(function(o){if(o.isBone&&!o.userData.elG){var m=/Hand(Index|Middle|Ring|Pinky)([123])$/.exec(o.name);if(m){o.userData.elG=1;o.quaternion.multiply(q.setFromAxisAngle(e,(m[2]==='1'?.36:.5)*(m[1]==='Pinky'?1.2:m[1]==='Index'?.8:1)))}}})};
window.FutbolcuSistem=FS;
})();
