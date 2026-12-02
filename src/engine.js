const $=s=>document.querySelector(s),st=$('#stage'),L=$('#L'),IN=$('#IN'),OR=$('#OR'),bgE=$('#bg'),fl=$('#fl'),cx=$('#cv').getContext('2d');
const H=.3125,B=.625,INTRO=30,INT=[0,.7,.6,.35,.3,.12,.5,.8,.7,.2];
const TH={0:['#000','#000','#fff'],1:['#10243f','#03060d','#9fd0ff'],2:['#3a1d3f','#0b0510','#f0c987'],3:['#4a1226','#12030a','#ff7a9c'],4:['#16323a','#050b0d','#8fc1c8'],5:['#3a0c0c','#050000','#d45a5a'],6:['#3d2a14','#0a0806','#f2b36b'],7:['#3b4f78','#0a0d18','#ffe6a0'],8:['#2b1d5c','#07041a','#b9a2ff'],9:['#161616','#000','#ffffff']};
let paused=false,PT=0,vol=.9,ctlTimer,AN,FD=new Uint8Array(128),kick=0,bassAvg=0,lastT=0,lastSec=-1,EQ=Array(64).fill(0),Q,qi,T0,run=false,ended=false,chap=0,ACC='160,200,255',density=0,pulse=0,AC,MG,BUF,SRC,muted=false,TW=[],HK=[],ORW=[],SEG=[],lastSeg=[];
const ORB={a:0,r:230,y:760,ex:1};
const CH={};EV.filter(e=>e[2]==='ch').forEach(e=>CH[e[4]]=e[3]);
const FA=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const mmss=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0');$('#dur').textContent=mmss(TOT);
function fit(){st.style.transform=`translate(-50%,-50%) scale(${Math.min(innerWidth/1080,innerHeight/1920)})`}fit();addEventListener('resize',fit);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const now=()=>(performance.now()-T0)/1000;
const at=(t,f)=>Q.push([t,f]);
const ease={out:x=>1-Math.pow(1-x,3),io:x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,expo:x=>x>=1?1:1-Math.pow(2,-10*x)};
function tw(o,k,to,dur,e='out',delay=0){TW.push({o,k,to,t0:now()+delay,d:dur,e:ease[e]})}
function flash(){fl.style.animation='none';void fl.offsetWidth;fl.style.animation='flash .4s ease-out'}
function shake(){[IN,OR,L].forEach(x=>{x.classList.remove('shk');void x.offsetWidth;x.classList.add('shk')})}

/* ---------- جهت و فونت متن (فارسی RTL، لاتین LTR) ---------- */
const MA=/[\u{1D400}-\u{1D7FF}]/gu;               // حروف تزئینی ریاضی → حروف معمولی (روی همه دستگاه‌ها درست دیده شوند)
const norm=s=>s.replace(MA,c=>c.normalize('NFKC'));
const AR=/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g,LA=/[A-Za-z\u0400-\u04FF]/g;
function dirOf(s){const a=(s.match(AR)||[]).length,l=(s.match(LA)||[]).length;return a>0&&a*2>=l?'rtl':'ltr'}
const isLat=s=>!(AR.test(s)&&!(AR.lastIndex=0))&&/[A-Za-z]/.test(s);
const segs=s=>window.Intl&&Intl.Segmenter?[...new Intl.Segmenter().segment(s)].length:[...s].length;
const TAIL=/^([\s\S]*?\S)\s*((?:[\p{Extended_Pictographic}\u200d\ufe0f\u{1F3FB}-\u{1F3FF}]\s*)+)$/u;

/* ---------- فصل‌ها ---------- */
function chapter(n){const c=TH[n];bgE.style.setProperty('--c1',c[0]);bgE.style.setProperty('--c2',c[1]);st.style.setProperty('--acc',c[2]);
 const h=c[2].slice(1);ACC=[0,2,4].map(i=>parseInt(h.substr(i,2),16)).join(',');chap=n;
 if(n>0){
  $('#hn').textContent=FA(n);$('#ht').textContent=CH[n];
  const cc=$('#cc');cc.innerHTML=`<b>${FA('0'+n)}</b><span>${esc(CH[n])}</span>`;
  [cc,$('#hch')].forEach(x=>{x.classList.remove('go');void x.offsetWidth;x.classList.add('go')});
  $('#hud').classList.add('on');flash();shake()}}

/* ---------- نمایش متن‌های اصلی ---------- */
function render(e){
 const [s,d,k,tx0,n,v]=e;L.innerHTML='';
 if(k==='ch'){chapter(n);return}
 if(k==='e'||k==='.'){flash();const c=segs(tx0);L.innerHTML=`<div class="e${k==='.'?' dot':''}" style="--s:${Math.min(420,Math.round(900/c*1.05))}px">${esc(tx0)}</div>`;return}
 const o=(d-.4).toFixed(2);
 if(k==='g'){
  const items=tx0.map(norm),cnt=items.length,base=cnt>=5?64:cnt===4?72:cnt===3?84:96;
  L.innerHTML=`<div class="m" style="gap:${cnt>=5?30:40}px;--o:${o}s">`+items.map((x,i)=>{const dr=dirOf(x),lt=isLat(x)?' lat':'';const f=Math.round(base*(x.length>26?.8:1)*(lt?1.16:1));
   return `<div class="t v-rise ${dr}${lt}" dir="${dr}" style="font-size:${f}px;animation-delay:${(i*2*H).toFixed(3)}s,var(--o)">${esc(x)}</div>`}).join('')+'</div>';return}
 const tx=norm(tx0),dr=dirOf(tx),lt=isLat(tx)?' lat':'';
 const c=tx.length,sz=Math.round((c<=12?150:c<=30?112:c<=60?86:c<=100?70:60)*(lt?1.16:1));
 let main=tx,tail='',dl=0;const m=tx.match(TAIL);if(m&&m[1]){main=m[1];tail=m[2];dl=Math.round(Math.min(1.25,Math.max(H,d-.9))/H)*H;setTimeout(flash,dl*1000)}
 const body=v==='words'?main.split(' ').map((w,i)=>`<span class="w" style="animation-delay:${(i*.14).toFixed(2)}s">${esc(w)}</span>`).join(' '):esc(main);
 L.innerHTML=`<div class="m" style="--d:${d}s;--o:${o}s"><div class="t v-${v} ${dr}${lt}" dir="${dr}" style="font-size:${sz}px">${body}${tail?` <span class="em" style="--dl:${dl}s">${esc(tail)}</span>`:''}</div><i class="rl"></i></div>`;
}

/* ---------- بوم: ذرات، حلقه ضرب، کره‌ی جهان ---------- */
const P=Array.from({length:110},()=>({x:Math.random()*1080,y:Math.random()*1920,z:Math.random()*.9+.1,s:Math.random()*6.28}));
function drawOrb(t){
 const a=ORB.a;if(a<.004)return;
 const R=Math.max(1,ORB.r*(1+pulse*.06)),x=540,y=ORB.y,TAU=6.2832;
 let g=cx.createRadialGradient(x,y,R*.3,x,y,R*2.8);g.addColorStop(0,`rgba(${ACC},${.30*a})`);g.addColorStop(1,`rgba(${ACC},0)`);cx.fillStyle=g;cx.fillRect(x-R*3,y-R*3,R*6,R*6);
 g=cx.createRadialGradient(x-R*.4,y-R*.45,R*.05,x,y,R);g.addColorStop(0,`rgba(255,255,255,${.95*a})`);g.addColorStop(.28,`rgba(${ACC},${.75*a})`);g.addColorStop(1,`rgba(4,8,20,${.96*a})`);
 cx.fillStyle=g;cx.beginPath();cx.arc(x,y,R,0,TAU);cx.fill();
 cx.save();cx.beginPath();cx.arc(x,y,R,0,TAU);cx.clip();cx.lineWidth=1.6;cx.strokeStyle=`rgba(255,255,255,${.22*a})`;
 for(let k=0;k<6;k++){const rx=Math.max(.5,Math.abs(Math.cos(t*.45+k*Math.PI/6))*R);cx.beginPath();cx.ellipse(x,y,rx,R,0,0,TAU);cx.stroke()}
 for(const la of [-.6,-.3,0,.3,.6]){const rr=R*Math.sqrt(1-la*la);cx.beginPath();cx.ellipse(x,y+R*la,rr,rr*.2,0,0,TAU);cx.stroke()}
 cx.restore();
 cx.strokeStyle=`rgba(${ACC},${.9*a})`;cx.lineWidth=3;cx.beginPath();cx.arc(x,y,R,0,TAU);cx.stroke();
 cx.strokeStyle=`rgba(255,255,255,${.35*a})`;cx.lineWidth=2;cx.beginPath();cx.ellipse(x,y,R*1.55,R*.32,-.16,0,TAU);cx.stroke()}
function draw(t){cx.clearRect(0,0,1080,1920);
 P.forEach((p,i)=>{if(i/110>density)return;p.y-=.3*p.z*(1+kick*5);p.x+=Math.sin(t*.3+p.s)*.25*p.z;if(p.y<-12)p.y=1932;
  const a=Math.min(1,(.15+.5*p.z*(.6+.4*Math.sin(t*1.3+p.s)))*(1+pulse)),r=(1.2+p.z*4)*3,g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
  g.addColorStop(0,`rgba(${ACC},${a})`);g.addColorStop(1,`rgba(${ACC},0)`);cx.fillStyle=g;cx.beginPath();cx.arc(p.x,p.y,r,0,6.28);cx.fill()});
 if(t>=INTRO&&!ended){const ph=((t-INTRO)%2.5)/2.5;cx.strokeStyle=`rgba(${ACC},${(1-ph)*(.09+.06*(INT[chap]||0))})`;cx.lineWidth=2+(1-ph)*3;cx.beginPath();cx.arc(540,960,240+ph*820,0,6.2832);cx.stroke()}
 if(kick>.05&&t>=1.25){cx.strokeStyle=`rgba(${ACC},${kick*.22})`;cx.lineWidth=3+kick*6;cx.beginPath();cx.arc(540,t<INTRO?ORB.y:960,200+(1-kick)*620,0,6.2832);cx.stroke()}
 drawOrb(t);drawEQ(t)}
function drawEQ(t){
 if(t<1.25)return;
 const N=32,w=360,x0=540-w/2,bw=w/N,base=1672,al=Math.min(1,(t-1.25)/1.5)*.75;
 cx.fillStyle=`rgba(${ACC},${al})`;
 for(let i=0;i<N;i++){
  const bin=Math.min(110,1+Math.round(Math.pow(i/N,1.5)*105));
  let v=(window.__OFFLINE||(AN&&BUF))?FD[bin]/255:(.3+.25*Math.sin(t*3+i*.5));
  v=Math.pow(v,1.3)*(1+(i/N)*.5);
  EQ[i]+=(v-EQ[i])*(v>EQ[i]?.55:.14);
  const hh=4+EQ[i]*40;
  cx.beginPath();cx.roundRect?cx.roundRect(x0+i*bw+bw*.3,base-hh/2,bw*.4,hh,2):cx.rect(x0+i*bw+bw*.3,base-hh/2,bw*.4,hh);cx.fill()}}

/* ---------- کلمه‌های در حال چرخش دور کره ---------- */
function spawnOrbit(list,t0,gap,kind){
 list.forEach((txt,i)=>{
  const ring=i%3,el=document.createElement('div');el.className='ow'+(isLat(txt)?' lat':'');el.textContent=txt;
  const fs=kind==='em'?60+(i%3)*10:34+(i%4)*5;el.style.fontSize=fs+'px';OR.appendChild(el);
  const o={el,a0:(i*2.399963)+(kind==='em'?1:0),sp:(ring%2?-1:1)*(.34+.09*ring)*(kind==='em'?1.15:1),rx:[250,320,380][ring],ry:[90,125,165][ring],tl:[-.16,.10,-.05][ring],al:0,s:1};
  ORW.push(o);tw(o,'al',1,1.2,'out',t0+i*gap)})}
function stepOrbit(t){
 const ex=ORB.ex,fade=Math.max(0,1-(ex-1)/1.2);
 for(const o of ORW){
  const ang=o.a0+o.sp*t,dx=o.rx*Math.cos(ang),dy=o.ry*Math.sin(ang),ct=Math.cos(o.tl),sn=Math.sin(o.tl);
  const x=dx*ct-dy*sn,y=dx*sn+dy*ct,d=(Math.sin(ang)+1)/2,sc=.62+.5*d;
  o.el.style.opacity=(o.al*(.2+.8*d)*fade).toFixed(3);
  o.el.style.transform=`translate3d(${540+x*ex}px,${ORB.y+y*ex}px,0) translate(-50%,-50%) scale(${sc.toFixed(3)})`}}

/* ---------- موزیک ---------- */
async function audioInit(){
 if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=muted?0:vol;AN=AC.createAnalyser();AN.fftSize=256;AN.smoothingTimeConstant=.78;AN.connect(MG);MG.connect(AC.destination);
  try{BUF=await AC.decodeAudioData(Uint8Array.from(atob(MUSIC),c=>c.charCodeAt(0)).buffer)}catch(e){BUF=null}}
 if(AC.state==='suspended')await AC.resume();
 if(SRC)try{SRC.stop()}catch(e){}
 if(BUF){SRC=AC.createBufferSource();SRC.buffer=BUF;SRC.connect(AN);SRC.start(AC.currentTime+.15)}}

/* ---------- اینترو (۳۰ ثانیه، روی ضرب ۹۶ BPM) ---------- */
const WS=(txt,step=.14,d0=0)=>txt.split(' ').map((w,i)=>{const g=w[0]==='*';if(g)w=w.slice(1,-1);const dl=(d0+i*step).toFixed(2);return `<span class="iw${g?' gl':''}" style="animation-delay:${dl}s,${dl}s">${esc(w)}</span>`}).join(' ');
const ih=(html,o={})=>IN.insertAdjacentHTML('beforeend',`<div class="ih ${o.c||''}" ${o.id?`id="${o.id}"`:''} style="top:${o.top}px;font-size:${o.fs}px">${html}</div>`);
const kill=sel=>IN.querySelectorAll(sel).forEach(x=>{x.classList.add('x');setTimeout(()=>x.remove(),700)});
const pass=(i,sp,SN,EM)=>{const x=i%2?SN[(i*3)%SN.length]:EM[(i*5)%EM.length];IN.insertAdjacentHTML('beforeend',`<div class="ps" style="top:${300+Math.random()*1300}px;font-size:${60+Math.random()*90}px;animation-duration:${sp}s">${esc(x||'')}</div>`)};
const titleHTML='<div class="ti"><div id="n5">0</div><div class="so">SOULS</div></div>';
function buildIntro(){
 const SN=EV.filter(e=>e[2]==='t'&&e[3].length<=16&&e[4]>=1).map(e=>norm(e[3])).filter((_,i)=>i%2===0).slice(0,15),
       EM=[...new Set(EV.filter(e=>e[2]==='e').map(e=>e[3]))].filter(x=>segs(x)<=3).slice(0,8);
 at(.2,()=>{IN.innerHTML='<i id="ln"></i>'});
 // ۱) جرقه‌ی اول: کره‌ی جهان روشن می‌شود و جمله‌ی اصلی می‌آید
 at(1.25,()=>{flash();kill('#ln');ORB.a=0;ORB.r=40;tw(ORB,'a',1,1.4,'out');tw(ORB,'r',230,2,'expo');
  ih(`<div>${WS('هر آدم،',.2)}</div><div>${WS('یک *جهان* است...',.2,.45)}</div>`,{top:1120,fs:124,id:'h1'})});
 // ۲) کلمه‌ها مثل سیاره دور جهان می‌چرخند
 at(5,()=>{kill('#h1');ih(`<div>${WS('جهانی که گاهی فقط در چند کلمه خودش را نشان می‌دهد...',.18)}</div>`,{top:1130,fs:62,id:'c2'});spawnOrbit(SN,0,.25,'w')});
 at(10,()=>{flash();kill('#c2');ih(`<div>${WS('گاهی در یک جمله،',.16)}</div>`,{top:1110,fs:68,id:'c3'})});
 at(12.5,()=>{$('#c3')&&$('#c3').insertAdjacentHTML('beforeend',`<div>${WS('گاهی در یک خاطره،',.16)}</div>`)});
 at(15,()=>{flash();$('#c3')&&$('#c3').insertAdjacentHTML('beforeend',`<div>${WS('و گاهی حتی در یک *ایموجی...*',.16)}</div>`);spawnOrbit(EM,0,.2,'em')});
 for(let i=0;i<4;i++)at(15+i*B,()=>{ORB.r=230+(i%2)*6});
 // ۳) انفجار: بدون چهره، بدون عکس
 at(17.5,()=>{flash();shake();kill('#c3');tw(ORB,'ex',3.2,.9,'out');tw(ORB,'a',0,.8,'io');ih('بدون چهره.',{top:640,fs:200,c:'bold slam'})});
 at(18.75,()=>{flash();ih('بدون عکس.',{top:930,fs:200,c:'bold slam acc'})});
 at(21.25,()=>{kill('.ih')});
 at(21.875,()=>{ih(`<div>${WS('فقط کلمه‌هایی که',.28)}</div><div>${WS('*خودشان* نوشته‌اند.',.28,.9)}</div>`,{top:740,fs:108,id:'c5'})});
 // ۴) ساخت تنش تا عنوان
 at(25,()=>{kill('#c5');ORB.ex=1;ORB.y=700;ORB.r=60;tw(ORB,'a',1,1.2,'out');tw(ORB,'r',150,2.4,'io');ih(`<div>${WS('اینجا قرار است آدم‌ها را از دریچه کلماتشان بشناسیم.',.14)}</div>`,{top:1090,fs:60,id:'c6'})});
 for(let i=0;i<8;i++)at(25+i*H,()=>pass(i,1.2,SN,EM));
 // ۵) عنوان
 at(27.5,()=>{flash();shake();tw(ORB,'a',0,.25);tw(ORB,'r',6,.25,'out');IN.querySelectorAll('.ps,.ih').forEach(x=>x.remove());IN.insertAdjacentHTML('beforeend',titleHTML);
  const t0=now();HK.push(t=>{const p=Math.min(1,(t-t0)/1.1),el=$('#n5');if(el)el.textContent=Math.round(250*ease.expo(p));return p>=1})});
 at(28.75,()=>{flash();IN.insertAdjacentHTML('beforeend','<i class="sw"></i><div class="sub">پشت هر کلمه، یک آدم است.</div>')});
 at(29.375,()=>kill('.ti,.sub,.sw'));
 at(INTRO,()=>{IN.innerHTML='';OR.innerHTML='';ORW=[];flash()})}

/* ---------- پایان ---------- */
function buildEnd(){const E=EV[EV.length-1],te=E[0]+E[1];
 at(te,()=>{L.innerHTML='';ended=true;pulse=0;chapter(0);$('#hud').classList.remove('on')});
 at(te+1.9,()=>{IN.innerHTML=titleHTML;$('#n5').textContent='250'});
 at(te+3.1,()=>IN.insertAdjacentHTML('beforeend','<div class="sub">پشت هر کلمه، یک آدم است.</div>'));
 at(te+6.3,()=>kill('.ti,.sub'));
 at(te+8.2,()=>{run=false;document.body.classList.remove('live');$('#go').textContent='▶ پخش دوباره';$('#ui').classList.remove('off')})}

/* ---------- حلقه‌ی اصلی ---------- */
function pulseK(t){if(t>=INTRO)return ended?0:INT[chap]||0;return t<1.25?0:t<17.5?.45:t<25?0:t<27.5?.8:0}
function loop(){if(!run)return;if(paused){requestAnimationFrame(loop);return}const t=now();
 while(qi<Q.length&&Q[qi][0]<=t)Q[qi++][1]();
 TW=TW.filter(w=>{if(t<w.t0)return true;if(w.f===undefined)w.f=w.o[w.k];const p=Math.min(1,(t-w.t0)/w.d);w.o[w.k]=w.f+(w.to-w.f)*w.e(p);return p<1});
 HK=HK.filter(h=>!h(t));
 const dt=Math.min(.1,t-lastT);lastT=t;
 if(window.__OFFLINE||(AN&&BUF)){if(window.__OFFLINE){if(window.__fd)FD.set(window.__fd)}else AN.getByteFrequencyData(FD);const b=(FD[1]+FD[2]+FD[3]+FD[4])/(4*255);if(b>.5&&b>bassAvg*1.18&&kick<.5)kick=1;bassAvg+=(b-bassAvg)*.12}
 else kick=Math.max(kick,(((t%B)/B)<.06)?1:0);
 kick=Math.max(0,kick-dt*4.5);
 density=Math.min(1,t/6);pulse=Math.max(0,1-(((t>=INTRO?t-INTRO:t))%B)/B*3)*pulseK(t);
 if(t>=1.25&&!ended)pulse=Math.max(pulse,kick*.85);
 const sec=Math.floor(Math.min(t,TOT));if(sec!==lastSec){lastSec=sec;$('#tm').textContent=mmss(sec)+' / '+mmss(TOT)}
 $('#tbar').firstChild.style.transform=`scaleX(${Math.min(1,t/TOT).toFixed(4)})`;
 bgE.style.filter=`brightness(${1+pulse*.25})`;st.style.setProperty('--pz',(1+pulse*.022).toFixed(4));
 stepOrbit(t);draw(t);
 SEG.forEach((s,i)=>{const p=Math.max(0,Math.min(1,(t-s[0])/(s[1]-s[0]))).toFixed(3);if(lastSeg[i]!==p){lastSeg[i]=p;s[2].style.transform=`scaleX(${p})`}});
 $('#pg').style.width=Math.min(100,t/TOT*100)+'%';requestAnimationFrame(loop)}
async function play(){
 run=false;paused=false;st.classList.remove('paused');$('#pp').textContent='⏸';document.body.classList.remove('live');$('#go').textContent='در حال آماده‌سازی…';L.innerHTML='';IN.innerHTML='';OR.innerHTML='';ORW=[];TW=[];HK=[];ended=false;chap=0;pulse=0;
 ORB.a=0;ORB.r=230;ORB.y=760;ORB.ex=1;$('#hud').classList.remove('on');
 bgE.style.setProperty('--c1','#07090f');bgE.style.setProperty('--c2','#000');st.style.setProperty('--acc','#9fd0ff');ACC='160,200,255';
 if(!window.__OFFLINE)await audioInit();$('#ui').classList.add('off');T0=performance.now()+150;
 const te=EV[EV.length-1][0]+EV[EV.length-1][1],cs=EV.filter(e=>e[2]==='ch');
 lastSec=-1;kick=0;bassAvg=0;lastT=0;EQ.fill(0);$('#hseg').innerHTML=cs.map(()=>'<div class="sg"><i></i></div>').join('');lastSeg=[];
 SEG=cs.map((e,i)=>[e[0],i<cs.length-1?cs[i+1][0]:te,$('#hseg').children[i].firstChild]);
 Q=[];buildIntro();EV.forEach(e=>at(e[0],()=>render(e)));buildEnd();Q.sort((a,b)=>a[0]-b[0]);qi=0;run=true;document.body.classList.add('live');showCtl();loop()}
$('#go').onclick=play;
$('#fs').onclick=()=>goFull();
const applyVol=()=>{if(MG)MG.gain.value=muted?0:vol;$('#mu').textContent=muted||vol===0?'🔇':'🔊'};
function showCtl(){const c=$('#ctl');c.classList.add('show');clearTimeout(ctlTimer);if(!paused)ctlTimer=setTimeout(()=>c.classList.remove('show'),2600)}
function togglePause(){if(!run)return;
 if(!paused){paused=true;PT=performance.now();st.classList.add('paused');if(AC)AC.suspend();$('#pp').textContent='▶'}
 else{paused=false;T0+=performance.now()-PT;st.classList.remove('paused');if(AC)AC.resume();$('#pp').textContent='⏸'}
 showCtl()}
const goFull=()=>{const d=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else(d.requestFullscreen||d.webkitRequestFullscreen||(()=>{})).call(d)};
$('#pp').onclick=togglePause;
$('#mu').onclick=()=>{muted=!muted;applyVol();showCtl()};
$('#vol').oninput=ev=>{vol=+ev.target.value;muted=false;applyVol();showCtl()};
$('#rs').onclick=()=>{if(AC&&AC.state==='suspended')AC.resume();play()};
$('#fs2').onclick=goFull;
st.onclick=()=>{togglePause()};
['mousemove','touchstart','keydown'].forEach(n=>addEventListener(n,()=>{if(run)showCtl()},{passive:true}));
addEventListener('keydown',ev=>{if(ev.code==='Space'){ev.preventDefault();togglePause()}
 else if(ev.key==='m'||ev.key==='M'){muted=!muted;applyVol()}
 else if(ev.key==='f'||ev.key==='F')goFull()
 else if(ev.key==='ArrowUp'){vol=Math.min(1,vol+.1);$('#vol').value=vol;muted=false;applyVol()}
 else if(ev.key==='ArrowDown'){vol=Math.max(0,vol-.1);$('#vol').value=vol;applyVol()}});
</script>
</body></html>
