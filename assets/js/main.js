(function(){
"use strict";
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer=matchMedia('(hover:hover) and (pointer:fine)').matches;
const hasGsap=typeof window.gsap!=='undefined';

try{ if(localStorage.getItem('tefa-theme')==='dark') document.body.classList.add('dark'); }catch(e){}
$('#themeBtn').addEventListener('click',()=>{
  const dark=document.body.classList.toggle('dark');
  try{ localStorage.setItem('tefa-theme',dark?'dark':'light'); }catch(e){}
  burst($('#themeBtn'), dark?'#ff8a94':'#e60012');
});

(function(){
  const loader=$('#loader'), cv=$('#splashCanvas');
  let started=false;
  const startHero=()=>{ if(!started){ started=true; if(window.__startIntro) window.__startIntro(); } };
  if(reduced||!cv){ loader.classList.add('done'); startHero(); return; }
  const ctx=cv.getContext('2d');
  const T=[
    'XXXXX.XXXXX.XXXXX..XXX..',
    '..X...X.....X.....X...X.',
    '..X...X.....X.....X...X.',
    '..X...XXXX..XXXX..XXXXX.',
    '..X...X.....X.....X...X.',
    '..X...X.....X.....X...X.',
    '..X...XXXXX.X.....X...X.'];
  let W,H,cell,cols,rows,cells=[],t0=performance.now(),skipAt=0,done=false;
  function build(){
    const dpr=Math.min(1.6,devicePixelRatio||1);
    W=innerWidth; H=innerHeight;
    cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    cell=Math.max(16,Math.min(52,Math.min(W/27,H/11)));
    cols=Math.ceil(W/cell)+1; rows=Math.ceil(H/cell)+1;
    const tw=T[0].length, th=T.length;
    const ox=(cols-tw)/2, oy=(rows-th)/2-1.1;
    cells=[];
    let seed=7; const rnd=()=> (seed=(seed*16807)%2147483647)/2147483647;
    for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
      const li=Math.round(i-ox), lj=Math.round(j-oy);
      const letter=lj>=0&&lj<th&&li>=0&&li<tw&&T[lj][li]==='X';
      cells.push({x:i*cell,y:j*cell,i,j,letter,r:rnd(),
        dist:Math.hypot(i-cols/2,(j-rows/2)*1.15)});
    }
  }
  build(); addEventListener('resize',build);
  const clamp01=v=>Math.max(0,Math.min(1,v));
  const smooth=v=>{v=clamp01(v);return v*v*(3-2*v);};
  const back=v=>{v=clamp01(v);const y=v-1;return 1+2.2*y*y*y+1.2*y*y;};
  function frame(now){
    if(done) return;
    let t=(now-t0)/1000;
    if(skipAt) t=2.05+(now-skipAt)/1000*1.6;
    ctx.fillStyle='#141416'; ctx.fillRect(0,0,W,H);
    const maxDist=Math.hypot(cols/2,rows/2);
    for(const c of cells){
      const start=.18+1.05*(c.i/cols)+c.r*.14;
      const rise=c.letter?back((t-start)/.55):0;
      const go=2.05+(c.dist/maxDist)*.55+c.r*.1;
      const fall=clamp01((t-go)/.6);
      if(fall>=1) continue;
      const drop=fall*fall*H*.95;
      const size=cell*(1+rise*.34)*(1-fall*.25);
      const cx=c.x+cell/2, cy=c.y+cell/2+drop;
      const x=cx-size/2+1.5, y=cy-size/2+1.5, w=size-3;
      const idle=.05*Math.sin(c.i*1.05+t*2.2)*Math.sin(c.j*1.25-t*1.6)*(1-smooth((t-1.5)/.7));
      const lift=rise+idle;
      ctx.globalAlpha=1-fall*.85;
      if(c.letter&&rise>0){
        ctx.shadowColor='rgba(230,0,18,.75)';
        ctx.shadowBlur=26*rise;
        ctx.shadowOffsetY=14*rise;
      } else { ctx.shadowBlur=0; ctx.shadowOffsetY=0; }
      const g=ctx.createLinearGradient(x,y,x,y+w);
      if(c.letter){
        const k=smooth(rise);
        g.addColorStop(0,`rgb(${52+150*k},${52+148*k},${58+150*k})`);
        g.addColorStop(1,`rgb(${30+70*k},${30+68*k},${36+72*k})`);
      }else{
        const v=30+lift*36+c.r*7;
        g.addColorStop(0,`rgb(${v+9},${v+9},${v+13})`);
        g.addColorStop(1,`rgb(${v-7},${v-7},${v-3})`);
      }
      ctx.fillStyle=g;
      ctx.beginPath(); ctx.roundRect(x,y,w,w,Math.min(9,w*.16)); ctx.fill();
      ctx.shadowBlur=0; ctx.shadowOffsetY=0;
      if(c.letter&&rise>.15){
        ctx.strokeStyle=`rgba(255,36,56,${.55*smooth(rise)*(1-fall)})`;
        ctx.lineWidth=1.6;
        ctx.beginPath(); ctx.roundRect(x+.8,y+.8,w-1.6,w-1.6,Math.min(9,w*.16)); ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
    if(t>=2.05) startHero();
    if(t>=3.35){ done=true; loader.classList.add('done');
      setTimeout(()=>loader.remove(),650); return; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  const skip=()=>{ if(!skipAt&&(performance.now()-t0)>420) skipAt=performance.now(); };
  ['pointerdown','wheel','touchmove','keydown'].forEach(n=>addEventListener(n,skip,{passive:true,once:false}));
  setTimeout(startHero,4200);
})();

const roles=['ذكاء اصطناعي','أتمتة أنظمة','بوتات تيليجرام','واجهات حية','حلول متكاملة'];
let roleIdx=0; const roleEl=$('#roleSwap');
if(!reduced) setInterval(()=>{
  roleIdx=(roleIdx+1)%roles.length;
  if(hasGsap){
    gsap.to(roleEl,{y:-14,opacity:0,filter:'blur(6px)',duration:.32,ease:'power2.in',onComplete(){
      roleEl.textContent=roles[roleIdx];
      gsap.fromTo(roleEl,{y:16,opacity:0,filter:'blur(6px)'},{y:0,opacity:1,filter:'blur(0px)',duration:.45,ease:'power3.out'});
    }});
  } else roleEl.textContent=roles[roleIdx];
},2600);

function burst(el,color){
  if(reduced) return;
  const r=el.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  for(let i=0;i<16;i++){
    const p=document.createElement('span');
    p.textContent='✦';
    p.style.cssText=`position:fixed;left:${cx}px;top:${cy}px;z-index:250;pointer-events:none;color:${color||'#e60012'};font-size:${10+Math.random()*14}px;transform:translate(-50%,-50%)`;
    document.body.appendChild(p);
    const a=(i/16)*Math.PI*2+Math.random()*.4, d=56+Math.random()*80;
    p.animate([
      {transform:'translate(-50%,-50%) scale(.4) rotate(0deg)',opacity:1},
      {transform:`translate(${Math.cos(a)*d-10}px,${Math.sin(a)*d-10}px) scale(1.15) rotate(${180+Math.random()*180}deg)`,opacity:0}
    ],{duration:750+Math.random()*450,easing:'cubic-bezier(.17,.84,.44,1)'}).onfinish=()=>p.remove();
  }
}

/* Radio — stations & stream routes identical to Noor (tefa-noor-quran-radio) */
const radioStations=[
  {name:'إذاعة القرآن الكريم من القاهرة',sub:'البث المباشر · 98.2 FM',emblem:'ق',live:true,urls:['https://quran.yousefheiba.com/api/radio','https://n0a.radiojar.com/0tpy1h0kxtzuv']},
  {name:'محمد صديق المنشاوي',sub:'مرتل · تلاوة متواصلة',emblem:'م',slug:'mohammed_siddiq_alminshawi'},
  {name:'محمد صديق المنشاوي — مجوّد',sub:'مجوّد · تلاوة متواصلة',emblem:'م',slug:'mohammed_siddiq_alminshawi_mojawwad'},
  {name:'محمود خليل الحصري',sub:'تلاوة متواصلة',emblem:'ح',slug:'mahmoud_khalil_alhussary'},
  {name:'عبد الباسط عبد الصمد',sub:'مجوّد · تلاوة متواصلة',emblem:'ع',slug:'abdulbasit_abdulsamad_mojawwad'},
  {name:'مصطفى إسماعيل',sub:'تلاوة متواصلة',emblem:'م',slug:'mustafa_ismail'},
  {name:'محمود علي البنا',sub:'تلاوة متواصلة',emblem:'ب',slug:'mahmoud_ali__albanna'},
  {name:'محمد الطبلاوي',sub:'تلاوة متواصلة',emblem:'ط',slug:'mohammad_altablaway'},
  {name:'ماهر المعيقلي',sub:'تلاوة متواصلة',emblem:'م',slug:'maher'},
  {name:'عبد الرحمن السديس',sub:'تلاوة متواصلة',emblem:'س',slug:'abdulrahman_alsudaes'},
  {name:'سعود الشريم',sub:'تلاوة متواصلة',emblem:'ش',slug:'saud_alshuraim'},
  {name:'ياسر الدوسري',sub:'تلاوة متواصلة',emblem:'د',slug:'yasser_aldosari'},
  {name:'مشاري راشد العفاسي',sub:'تلاوة متواصلة',emblem:'ع',slug:'mishary_alafasi'},
  {name:'ناصر القطامي',sub:'تلاوة متواصلة',emblem:'ق',slug:'nasser_alqatami'}
];
const radioAudio=$('#radioAudio'),disc=$('#disc'),tonearm=$('#tonearm'),
  stationName=$('#stationName'),stationState=$('#stationState'),liveDot=$('#liveDot'),
  radioPlay=$('#radioPlay'),stationList=$('#stationList');
let stationIdx=0,urlIdx=0,radioOn=false,radioGen=0,stallTimer=null;
const stationUrls=st=>st.urls||['https://qurango.net/radio/'+st.slug,'https://backup.qurango.net/radio/'+st.slug];
radioStations.forEach((st,i)=>{
  const b=document.createElement('button');b.type='button';b.className='station-row'+(i===0?' active':'');
  b.setAttribute('role','option');b.setAttribute('aria-selected',i===0?'true':'false');
  b.innerHTML='<span class="station-emblem" aria-hidden="true">'+st.emblem+'</span>'+
    '<span class="station-meta"><strong>'+st.name+'</strong><small>'+st.sub+'</small></span>'+
    (st.live?'<span class="station-live">مباشر</span>':'')+
    '<span class="station-eq" aria-hidden="true"><i></i><i></i><i></i></span>'+
    '<span class="station-play" aria-hidden="true">▶</span>';
  b.addEventListener('click',()=>{
    if(i===stationIdx&&radioOn){stopRadio();return;}
    selectStation(i);startRadio();
  });
  stationList.appendChild(b);
});
function selectStation(i){
  stationIdx=i;urlIdx=0;
  stationName.textContent=radioStations[i].name;
  [...stationList.children].forEach((c,k)=>{c.classList.toggle('active',k===i);c.setAttribute('aria-selected',k===i?'true':'false');});
}
function setRadioUI(on,msg){
  radioOn=on;
  disc.classList.toggle('spinning',on);
  tonearm.classList.toggle('on',on);
  liveDot.classList.toggle('on',on);
  radioPlay.textContent=on?'أوقف البث':'شغّل البث';
  stationState.textContent=msg;
  [...stationList.children].forEach((c,k)=>c.classList.toggle('playing',on&&k===stationIdx));
}
function tryRoute(gen){
  if(gen!==radioGen)return;
  const urls=stationUrls(radioStations[stationIdx]);
  if(urlIdx>=urls.length){setRadioUI(false,'البث مش متاح دلوقتي، جرّب محطة تانية');return;}
  radioAudio.src=urls[urlIdx];
  stationState.textContent='بيتصل بالبث…';
  clearTimeout(stallTimer);
  stallTimer=setTimeout(()=>{ /* no first sound in 4s -> next route, like Noor */
    if(gen===radioGen&&radioAudio.paused){urlIdx++;tryRoute(gen);}
  },4000);
  radioAudio.play().then(()=>{
    if(gen!==radioGen)return;
    clearTimeout(stallTimer);
    setRadioUI(true,radioStations[stationIdx].live?'بث مباشر دلوقتي · 98.2 FM':'تلاوة متواصلة دلوقتي');
  }).catch(()=>{
    if(gen!==radioGen)return;
    clearTimeout(stallTimer);urlIdx++;tryRoute(gen);
  });
}
function startRadio(){
  const gen=++radioGen;urlIdx=0;radioOn=true;
  radioAudio.pause();
  tryRoute(gen);
}
function stopRadio(){
  radioGen++;clearTimeout(stallTimer);
  radioAudio.pause();radioAudio.removeAttribute('src');radioAudio.load();
  setRadioUI(false,'البث واقف');
}
radioPlay.addEventListener('click',()=>radioOn?stopRadio():startRadio());
document.querySelector('.disc-wrap').addEventListener('click',()=>radioOn?stopRadio():startRadio());
radioAudio.addEventListener('error',()=>{
  if(radioOn){clearTimeout(stallTimer);urlIdx++;tryRoute(radioGen);}
});
$('#radioVolume').addEventListener('input',e=>radioAudio.volume=e.target.value/100);
radioAudio.volume=.85;
$('#starBtn').addEventListener('click',e=>{
  burst(e.currentTarget);
  document.querySelector('#radio').scrollIntoView({behavior:reduced?'auto':'smooth'});
  if(!radioOn) setTimeout(startRadio,650);
});

if(finePointer && !reduced){
  document.body.classList.add('custom-cursor');
  const dot=$('.cursor-dot'), ring=$('.cursor-ring'), label=$('.cursor-ring span');
  let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
  addEventListener('pointermove',e=>{
    mx=e.clientX;my=e.clientY;
    dot.style.opacity=ring.style.opacity=1;
    dot.style.transform=`translate(${mx}px,${my}px) translate(-50%,-50%)`;
  },{passive:true});
  (function loop(){
    rx+=(mx-rx)*.16; ry+=(my-ry)*.16;
    ring.style.transform=`translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  })();
  $$('a,button,input,textarea,[data-cursor]').forEach(el=>{
    el.addEventListener('pointerenter',()=>{
      const text=el.getAttribute('data-cursor');
      if(text){ label.textContent=text; ring.classList.add('is-label'); }
      else ring.classList.add('is-hover');
    });
    el.addEventListener('pointerleave',()=>ring.classList.remove('is-hover','is-label'));
  });
  $$('.magnetic').forEach(el=>{
    el.addEventListener('pointermove',e=>{
      const r=el.getBoundingClientRect();
      const x=e.clientX-r.left-r.width/2, y=e.clientY-r.top-r.height/2;
      el.style.transform=`translate(${x*.22}px,${y*.3}px)`;
    });
    el.addEventListener('pointerleave',()=>{ el.style.transform=''; });
  });
}

const stage=$('#heroStage'), photo=$('#stagePhoto'), heroSec=$('#home');
if(finePointer && !reduced && stage){
  const layers=$$('[data-depth]',stage).map(el=>({el,d:+el.dataset.depth,
    xTo:hasGsap?gsap.quickTo(el,'x',{duration:.7,ease:'power3'}):null,
    yTo:hasGsap?gsap.quickTo(el,'y',{duration:.7,ease:'power3'}):null}));
  const photoRotY=hasGsap?gsap.quickTo(photo,'rotationY',{duration:.8,ease:'power3'}):null;
  const photoRotX=hasGsap?gsap.quickTo(photo,'rotationX',{duration:.8,ease:'power3'}):null;
  const photoX=hasGsap?gsap.quickTo(photo,'x',{duration:.9,ease:'power3'}):null;
  heroSec.addEventListener('pointermove',e=>{
    const r=heroSec.getBoundingClientRect();
    const nx=(e.clientX-r.left)/r.width-.5, ny=(e.clientY-r.top)/r.height-.5;
    layers.forEach(({el,d,xTo,yTo})=>{
      if(xTo){xTo(nx*d);yTo(ny*d*.7);}
      else el.style.transform=`translate(${nx*d}px,${ny*d*.7}px)`;
    });
    if(photoRotY){photoRotY(nx*10);photoRotX(-ny*7);photoX(nx*-16);}
  });
  heroSec.addEventListener('pointerleave',()=>{
    layers.forEach(({el,xTo,yTo})=>{ if(xTo){xTo(0);yTo(0);} else el.style.transform=''; });
    if(photoRotY){photoRotY(0);photoRotX(0);photoX(0);}
  });
}

if(finePointer) $$('.spotlight').forEach(card=>{
  card.addEventListener('pointermove',e=>{
    const r=card.getBoundingClientRect();
    card.style.setProperty('--px',((e.clientX-r.left)/r.width*100)+'%');
    card.style.setProperty('--py',((e.clientY-r.top)/r.height*100)+'%');
  },{passive:true});
});

const labWord=$('#labWord');
function syncLab(){
  const size=+$('#labSize').value, weight=+$('#labWeight').value, stretch=+$('#labStretch').value;
  labWord.style.fontSize=size+'px';
  labWord.style.fontWeight=weight;
  labWord.style.transform=`scaleX(${stretch/100})`;
  labWord.style.textShadow=stretch>112?'0 14px 34px rgba(230,0,18,.28)':'none';
  $('#labSizeOut').textContent=size;
  $('#labWeightOut').textContent=weight;
  $('#labStretchOut').textContent=stretch+'%';
}
['labSize','labWeight','labStretch'].forEach(id=>$('#'+id).addEventListener('input',syncLab));
syncLab();

$('#contactForm').addEventListener('submit',e=>{
  e.preventDefault();
  const name=$('#fName').value.trim(), type=$('#fType').value.trim(), msg=$('#fMsg').value.trim();
  const text=`أهلًا تيفاا، أنا ${name}.\nنوع المشروع: ${type}\nتفاصيل الفكرة: ${msg}`;
  open('https://wa.me/201007753783?text='+encodeURIComponent(text),'_blank','noopener');
});

const progress=$('#progress'), toTop=$('#toTop');
function onScroll(){
  const max=document.documentElement.scrollHeight-innerHeight;
  progress.style.width=(max>0?(scrollY/max)*100:0)+'%';
  toTop.classList.toggle('show',scrollY>700);
}
addEventListener('scroll',onScroll,{passive:true}); onScroll();
toTop.addEventListener('click',()=>scrollTo({top:0,behavior:reduced?'auto':'smooth'}));
const navLinks=$$('.side-nav nav a');
const io=new IntersectionObserver(entries=>{
  entries.forEach(en=>{
    if(en.isIntersecting){
      navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+en.target.id));
    }
  });
},{rootMargin:'-38% 0px -52% 0px'});
$$('main section[id]').forEach(s=>io.observe(s));

const venomState={burn:0,glow:1,ready:false};
(function(){
  const fig=$('#stagePhoto'), canvas=$('#venomCanvas');
  if(!fig||!canvas) return;
  const img=fig.querySelector('img');
  const VENOM_SRC='assets/img/tefa-venom.webp';
  const LOOK={l:'assets/img/tefa-look-left.webp',r:'assets/img/tefa-look-right.webp',
    u:'assets/img/tefa-look-up.webp',d:'assets/img/tefa-look-down.webp',
    ul:'assets/img/tefa-look-up-left.webp',ur:'assets/img/tefa-look-up-right.webp',
    dl:'assets/img/tefa-look-down-left.webp',dr:'assets/img/tefa-look-down-right.webp'};
  const load=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src;});
  Promise.all([load(img.getAttribute('src')),load(VENOM_SRC),load(LOOK.l),load(LOOK.r),load(LOOK.u),load(LOOK.d),load(LOOK.ul),load(LOOK.ur),load(LOOK.dl),load(LOOK.dr)]).then(([real,venom,lookL,lookR,lookU,lookD,lookUL,lookUR,lookDL,lookDR])=>{
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:false});
    if(!gl){ venomState.burn=1; return; }
    const VS=`#version 300 es
      layout(location=0) in vec2 p; out vec2 uv;
      void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
    const FS=`#version 300 es
      precision highp float;
      in vec2 uv; out vec4 o;
      uniform sampler2D real,venom,trail,lookL,lookR,lookU,lookD,lookUL,lookUR,lookDL,lookDR;
      uniform float burn,glow,blink,time;
      uniform vec2 gaze;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ return noise(p)*.55+noise(p*2.3)*.3+noise(p*5.1)*.15; }
      void main(){
        vec2 u=uv;
        float n=fbm(u*vec2(13.,17.))+fbm(u*vec2(34.,44.))*.22;
        float gx=gaze.x;
        float gy=gaze.y;
        vec4 Rc=texture(real,u);
        vec4 rowC=gx<0.?mix(Rc,texture(lookL,u),-gx):mix(Rc,texture(lookR,u),gx);
        vec4 rowU=gx<0.?mix(texture(lookU,u),texture(lookUL,u),-gx)
                        :mix(texture(lookU,u),texture(lookUR,u),gx);
        vec4 rowD=gx<0.?mix(texture(lookD,u),texture(lookDL,u),-gx)
                        :mix(texture(lookD,u),texture(lookDR,u),gx);
        vec4 turned=gy<0.?mix(rowC,rowD,-gy):mix(rowC,rowU,gy);
        float headMask=smoothstep(.46,.60,u.y);
        vec4 R=mix(Rc,turned,headMask);
        vec4 V=texture(venom,u);
        float r=distance((u-vec2(.505,.76))*vec2(1.15,1.),vec2(0.));
        float a=burn*1.55-r-(n-.5)*.30;
        float front=1.-smoothstep(-.008,.018,a);
        float m=texture(trail,u).r;
        float b=m-.42-(n-.5)*.40;
        float trailM=smoothstep(-.02,.09,b)*step(.999,burn);
        float M=max(front,trailM);
        vec4 c=mix(R,V,M);
        float edge=exp(-abs(a)*52.)*step(.001,burn)*step(burn,.999)
                  +exp(-abs(b)*15.)*smoothstep(.05,.35,m)*step(.999,burn);
        c.rgb+=vec3(.9,.05,.1)*edge*c.a*(.55+.45*glow);
        c.rgb+=vec3(.25,.02,.05)*pow(edge,3.)*c.a;
        o=c;
      }`;
    function shader(type,src){ const sh=gl.createShader(type); gl.shaderSource(sh,src); gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; }
    const prog=gl.createProgram();
    gl.attachShader(prog,shader(gl.VERTEX_SHADER,VS));
    gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,FS));
    gl.linkProgram(prog); gl.useProgram(prog);
    const buf=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    const U={}; ['real','venom','trail','lookL','lookR','lookU','lookD','lookUL','lookUR','lookDL','lookDR','burn','glow','blink','time','gaze']
      .forEach(k=>U[k]=gl.getUniformLocation(prog,k));
    const MW=260,MH=362;
    const mask=document.createElement('canvas'); mask.width=MW; mask.height=MH;
    const mx=mask.getContext('2d'); mx.fillStyle='#000'; mx.fillRect(0,0,MW,MH);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    [real,venom,mask,lookL,lookR,lookU,lookD,lookUL,lookUR,lookDL,lookDR].forEach((src,i)=>{
      const t=gl.createTexture();
      gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D,t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i!==2);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    });
    gl.uniform1i(U.real,0); gl.uniform1i(U.venom,1); gl.uniform1i(U.trail,2);
    gl.uniform1i(U.lookL,3); gl.uniform1i(U.lookR,4); gl.uniform1i(U.lookU,5);
    gl.uniform1i(U.lookD,6); gl.uniform1i(U.lookUL,7); gl.uniform1i(U.lookUR,8);
    gl.uniform1i(U.lookDL,9); gl.uniform1i(U.lookDR,10);
    let gaze={x:0,y:0}, gazeT={x:0,y:0}, blink=0, nextBlink=performance.now()+2400, blinkT=0;
    const t0=performance.now();
    function size(){
      if(!canvas.clientWidth) return;
      const dpr=Math.min(2,devicePixelRatio||1);
      canvas.width=Math.floor(canvas.clientWidth*dpr);
      canvas.height=Math.floor(canvas.clientHeight*dpr);
      gl.viewport(0,0,canvas.width,canvas.height);
    }
    new ResizeObserver(size).observe(canvas); size();
    let trailLeft=0,lx=null,ly=0,visible=true;
    new IntersectionObserver(en=>{visible=en[0].isIntersecting;}).observe(fig);
    function dab(x,y){
      const g=mx.createRadialGradient(x,y,0,x,y,40);
      g.addColorStop(0,'rgba(255,255,255,.6)');
      g.addColorStop(.55,'rgba(255,255,255,.28)');
      g.addColorStop(1,'rgba(255,255,255,0)');
      mx.fillStyle=g; mx.fillRect(x-40,y-40,80,80);
    }
    const onGazePointer=e=>{
      const r=fig.getBoundingClientRect();
      const faceCx=r.left+r.width*.505, faceCy=r.top+r.height*.185;
      const dx=e.clientX-faceCx, dy=e.clientY-faceCy;
      const pull=Math.min(1,Math.hypot(dx,dy)/460);
      const ang=Math.atan2(dy,dx);
      gazeT.x=Math.cos(ang)*pull; gazeT.y=-Math.sin(ang)*pull;
      if(reduced||venomState.burn<1) return;
      const x=(e.clientX-r.left)/r.width*MW, y=(e.clientY-r.top)/r.height*MH;
      if(x<-50||x>MW+50||y<-50||y>MH+50){ lx=null; return; }
      if(lx===null){ lx=x; ly=y; }
      const steps=Math.max(1,Math.ceil(Math.hypot(x-lx,y-ly)/10));
      for(let i=1;i<=steps;i++) dab(lx+(x-lx)*i/steps,ly+(y-ly)*i/steps);
      lx=x; ly=y; trailLeft=220;
    };
    addEventListener('pointermove',onGazePointer,{passive:true});
    addEventListener('pointerdown',onGazePointer,{passive:true});
    fig.addEventListener('click',()=>{
      burst(fig,'#e60012');
      if(hasGsap&&!reduced&&venomState.burn>=1){
        gsap.timeline()
          .to(venomState,{burn:0,duration:1.15,ease:'power2.inOut'})
          .to(venomState,{burn:1,duration:3.2,ease:'power1.inOut',delay:.7});
      }
    });
    (function loop(now){
      requestAnimationFrame(loop);
      if(!visible) return;
      if(trailLeft>0){
        mx.fillStyle='rgba(0,0,0,.022)'; mx.fillRect(0,0,MW,MH);
        if(--trailLeft===0){ mx.fillStyle='#000'; mx.fillRect(0,0,MW,MH); }
        gl.activeTexture(gl.TEXTURE2);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mask);
      }
      if(!reduced&&now>nextBlink){ blinkT=now; nextBlink=now+2600+Math.random()*2600; }
      const bp=(now-blinkT)/240;
      blink=bp<1?Math.sin(bp*Math.PI):0;
      gl.uniform1f(U.burn,reduced?1:venomState.burn);
      gl.uniform1f(U.glow,venomState.glow);
      gl.uniform1f(U.blink,blink);
      gl.uniform1f(U.time,(now-t0)/1000);
      const snap=v=>Math.abs(v)<.32?0:Math.sign(v)*Math.min(1,(Math.abs(v)-.32)/.5);
      gaze.x+=(snap(gazeT.x)-gaze.x)*.30; gaze.y+=(snap(gazeT.y)-gaze.y)*.30;
      if(Math.abs(snap(gazeT.x)-gaze.x)<.012) gaze.x=snap(gazeT.x);
      if(Math.abs(snap(gazeT.y)-gaze.y)<.012) gaze.y=snap(gazeT.y);
      gl.uniform2f(U.gaze,gaze.x,gaze.y);
      gl.drawArrays(gl.TRIANGLES,0,3);
    })(performance.now());
    venomState.ready=true;
    img.style.opacity='0';
    if(reduced){ venomState.burn=1; }
  }).catch(()=>{ venomState.burn=1; });
})();

if(finePointer && !reduced){
  let lastTrail=0;
  addEventListener('pointermove',e=>{
    const now=performance.now();
    if(now-lastTrail<90) return; lastTrail=now;
    const t=document.createElement('span'); t.className='cursor-trail'; t.textContent='✦';
    t.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;font-size:${8+Math.random()*8}px;opacity:.75`;
    document.body.appendChild(t);
    t.animate([
      {transform:'translate(-50%,-50%) rotate(0deg)',opacity:.75},
      {transform:`translate(${Math.random()*36-28}px,${26+Math.random()*30}px) rotate(160deg) scale(.3)`,opacity:0}
    ],{duration:720,easing:'ease-out'}).onfinish=()=>t.remove();
  },{passive:true});
}

$$('.filter-bar button').forEach(btn=>btn.addEventListener('click',()=>{
  $$('.filter-bar button').forEach(b=>b.classList.toggle('active',b===btn));
  const f=btn.dataset.filter;
  $$('#allGrid .mini-project').forEach(card=>{
    const show=f==='all'||card.dataset.cat.split(' ').includes(f);
    if(show){
      card.style.display='';
      if(hasGsap&&!reduced) gsap.fromTo(card,{opacity:0,y:34,scale:.96,rotate:-1},{opacity:1,y:0,scale:1,rotate:0,duration:.55,ease:'power3.out'});
      else card.style.opacity=1;
    } else card.style.display='none';
  });
  if(hasGsap&&typeof ScrollTrigger!=='undefined') setTimeout(()=>ScrollTrigger.refresh(),80);
}));

$$('.faq').forEach(item=>{
  const btn=item.querySelector('button'), ans=item.querySelector('.answer');
  btn.addEventListener('click',()=>{
    const open=item.classList.contains('open');
    $$('.faq.open').forEach(o=>{o.classList.remove('open');o.querySelector('.answer').style.maxHeight='0';o.querySelector('button').setAttribute('aria-expanded','false');});
    if(!open){
      item.classList.add('open');
      ans.style.maxHeight=ans.scrollHeight+'px';
      btn.setAttribute('aria-expanded','true');
    }
    if(hasGsap&&typeof ScrollTrigger!=='undefined') setTimeout(()=>ScrollTrigger.refresh(),600);
  });
});

function finishStats(){
  $$('[data-count]').forEach(el=>el.textContent=el.dataset.count);
  $$('.skill-fill').forEach(el=>el.style.width=el.dataset.percent+'%');
}

if(hasGsap && !reduced){
  gsap.registerPlugin(ScrollTrigger);

  if(typeof window.Lenis!=='undefined'){
    const lenis=new Lenis({duration:1.15,smoothWheel:true});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
      const target=$(a.getAttribute('href'));
      if(target){ e.preventDefault(); lenis.scrollTo(target,{offset:-14,duration:1.25}); }
    }));
  }

  gsap.set('#stagePhoto',{xPercent:-50,x:0});
  const intro=gsap.timeline({paused:true});
  window.__startIntro=()=>intro.play();
  setTimeout(()=>intro.play(),4600);
  intro.fromTo('.giant-line>span',{yPercent:118,rotate:4},
      {yPercent:0,rotate:0,duration:1.15,stagger:.14,ease:'power4.out'})
    .fromTo('#stagePhoto',{yPercent:64,scale:.94},
      {yPercent:0,scale:1,duration:1.55,ease:'expo.out'},'-=.75')
    .fromTo('.hero-top',{y:-26,opacity:0},{y:0,opacity:1,duration:.8,ease:'power3.out'},'-=1.1')
    .fromTo('.float-chip',{y:34,opacity:0,scale:.85},
      {y:0,opacity:1,scale:1,duration:.8,stagger:.13,ease:'back.out(1.7)'},'-=.7')
    .fromTo('.hero-bottom',{y:52,opacity:0,filter:'blur(8px)'},
      {y:0,opacity:1,filter:'blur(0px)',duration:.95,ease:'power3.out',clearProps:'filter'},'-=.55')
    .to(venomState,{burn:1,glow:0,duration:3.4,ease:'power1.inOut'},'+=.35');
  gsap.to('.float-chip',{y:-11,duration:2.6,ease:'sine.inOut',yoyo:true,repeat:-1,stagger:.45});
  gsap.to('.stage-ring',{y:-10,duration:3.4,ease:'sine.inOut',yoyo:true,repeat:-1});
  gsap.fromTo('#stagePhoto',{yPercent:0,scale:1,rotate:0},
    {yPercent:6,scale:.94,rotate:-1.2,ease:'none',immediateRender:false,
    scrollTrigger:{trigger:'#home',start:'top top',end:'bottom top',scrub:1}});

  const track=$('#marqueeTrack');
  track.innerHTML+=track.innerHTML;
  gsap.to(track,{xPercent:-50,duration:26,ease:'none',repeat:-1});

  ScrollTrigger.batch('[data-reveal]',{
    start:'top 86%',
    onEnter:els=>gsap.fromTo(els,{y:52,opacity:0,filter:'blur(9px)'},
      {y:0,opacity:1,filter:'blur(0px)',duration:.95,stagger:.1,ease:'power3.out',overwrite:true,clearProps:'filter'})
  });
  $$('[data-reveal]').forEach(el=>{
    gsap.set(el,{opacity:0});
    ScrollTrigger.create({trigger:el,start:'top 92%',once:true,
      onEnter:()=>{ if(!gsap.isTweening(el)) gsap.to(el,{opacity:1,duration:.2}); }});
  });

  $$('[data-count]').forEach(el=>{
    const end=+el.dataset.count, obj={v:0};
    ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter(){
      gsap.to(obj,{v:end,duration:1.6,ease:'power2.out',
        onUpdate:()=>el.textContent=Math.round(obj.v)});
    }});
  });
  $$('.skill-fill').forEach(el=>{
    ScrollTrigger.create({trigger:el,start:'top 92%',once:true,onEnter(){
      gsap.to(el,{width:el.dataset.percent+'%',duration:1.4,ease:'power3.out'});
    }});
  });

  const mm=gsap.matchMedia();
  mm.add('(min-width: 821px)',()=>{
    const viewport=$('#projectsViewport'), pTrack=$('#projectsTrack'), bar=$('#projectsBar');
    const distance=()=>Math.max(0,pTrack.scrollWidth-viewport.clientWidth+80);
    const tween=gsap.to(pTrack,{x:()=>distance(),ease:'none',
      scrollTrigger:{
        trigger:'#projects',start:'top top',end:()=>'+='+distance(),
        pin:true,scrub:1,anticipatePin:1,invalidateOnRefresh:true,
        onUpdate:self=>{ bar.style.width=(12+self.progress*88)+'%'; }
      }});
    return ()=>{ tween.scrollTrigger&&tween.scrollTrigger.kill(); tween.kill(); gsap.set(pTrack,{x:0}); };
  });

  gsap.fromTo('#footerWord',{y:70,opacity:.25},{y:0,opacity:1,ease:'none',
    scrollTrigger:{trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:1}});

  
  $$('.section-title').forEach(title=>{
    const walk=(node)=>{
      [...node.childNodes].forEach(child=>{
        if(child.nodeType===3){
          const frag=document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part=>{
            if(!part.trim()){ frag.appendChild(document.createTextNode(part)); return; }
            const w=document.createElement('span'); w.className='split-word';
            const inner=document.createElement('span'); inner.textContent=part;
            w.appendChild(inner); frag.appendChild(w);
          });
          node.replaceChild(frag,child);
        } else if(child.nodeType===1 && child.tagName!=='BR') walk(child);
      });
    };
    walk(title);
    gsap.fromTo(title.querySelectorAll('.split-word>span'),
      {yPercent:115,rotate:5},
      {yPercent:0,rotate:0,duration:.95,stagger:.055,ease:'power4.out',
       scrollTrigger:{trigger:title,start:'top 88%',once:true}});
  });
  gsap.fromTo('#journeyLine',{scaleY:0},{scaleY:1,ease:'none',
    scrollTrigger:{trigger:'.journey',start:'top 75%',end:'bottom 55%',scrub:1}});
  $$('.mini-visual b,.project-visual .big').forEach(el=>{
    gsap.fromTo(el,{y:26},{y:-14,ease:'none',
      scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:1}});
  });
  $$('.service-icon,.step-num,.journey-dot').forEach(el=>{
    gsap.fromTo(el,{rotate:-10,scale:.9},{rotate:0,scale:1,ease:'none',
      scrollTrigger:{trigger:el,start:'top 95%',end:'top 55%',scrub:1}});
  });
  $$('.tech-strip .chip').forEach((chip,i)=>{
    gsap.fromTo(chip,{y:i%2?26:-18,rotate:i%2?3:-3},{y:0,rotate:0,ease:'none',
      scrollTrigger:{trigger:chip,start:'top bottom',end:'top 62%',scrub:1}});
  });
  ScrollTrigger.create({
    onUpdate:self=>{
      const v=gsap.utils.clamp(-7,7,self.getVelocity()/-260);
      gsap.to('#marqueeTrack',{skewX:v,duration:.35,ease:'power2.out',overwrite:'auto'});
    }
  });

  addEventListener('load',()=>ScrollTrigger.refresh());
} else {
  finishStats();
}
})();
