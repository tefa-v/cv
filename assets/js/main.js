(function(){
"use strict";
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer=matchMedia('(hover:hover) and (pointer:fine)').matches;
const hasGsap=typeof window.gsap!=='undefined';

/* theme */
try{ if(localStorage.getItem('tefa-theme')==='dark') document.body.classList.add('dark'); }catch(e){}
$('#themeBtn').addEventListener('click',()=>{
  const dark=document.body.classList.toggle('dark');
  try{ localStorage.setItem('tefa-theme',dark?'dark':'light'); }catch(e){}
  burst($('#themeBtn'), dark?'#ff8a94':'#e60012');
});

/* loader */
const hideLoader=()=>$('#loader').classList.add('done');
addEventListener('load',()=>setTimeout(hideLoader,350));
setTimeout(hideLoader,1600);

/* rotating role */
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

/* star burst */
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
$('#starBtn').addEventListener('click',e=>burst(e.currentTarget));

/* custom cursor + magnetic */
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

/* hero stage parallax */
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

/* spotlight cards */
if(finePointer) $$('.spotlight').forEach(card=>{
  card.addEventListener('pointermove',e=>{
    const r=card.getBoundingClientRect();
    card.style.setProperty('--px',((e.clientX-r.left)/r.width*100)+'%');
    card.style.setProperty('--py',((e.clientY-r.top)/r.height*100)+'%');
  },{passive:true});
});

/* type lab */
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

/* contact -> WhatsApp */
$('#contactForm').addEventListener('submit',e=>{
  e.preventDefault();
  const name=$('#fName').value.trim(), type=$('#fType').value.trim(), msg=$('#fMsg').value.trim();
  const text=`أهلًا تيفاا، أنا ${name}.\nنوع المشروع: ${type}\nتفاصيل الفكرة: ${msg}`;
  open('https://wa.me/201007753783?text='+encodeURIComponent(text),'_blank','noopener');
});

/* progress, to-top, active nav */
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



/* ===== V3: one idea — the Code Mask (Venom × Python) =====
   Masked by default. Its eyes follow your cursor (eye contact).
   Bring the cursor near the face and the mask dissolves,
   revealing the real Tefaa. Leave, and the code grows back. */
(function(){
  const hero=$('#home'), fig=$('#stagePhoto'), mask=$('#codeMask'), hint=$('#maskHint');
  if(!hero||!fig||!mask) return;
  const canvas=$('#codeRain'), ctx=canvas.getContext('2d');
  const glyphs='def AI {} </> 01 λ π # return import class True False ✦ بنها'.split(' ');
  let cols=[], raf=null, visible=true;
  function sizeCanvas(){
    const r=mask.getBoundingClientRect();
    canvas.width=Math.max(60,r.width); canvas.height=Math.max(60,r.height);
    cols=Array.from({length:Math.floor(canvas.width/15)},()=>({y:Math.random()*canvas.height,s:.7+Math.random()*1.7}));
  }
  function rain(){
    if(!visible||reduced){ raf=null; return; }
    ctx.fillStyle='rgba(7,8,12,.24)'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.font='700 12px "Space Grotesk",monospace';
    cols.forEach((c,i)=>{
      const g=glyphs[Math.floor(Math.random()*glyphs.length)];
      ctx.fillStyle=Math.random()>.82?'#ffffff':'rgba(255,36,56,.9)';
      ctx.fillText(g,i*15,c.y);
      c.y+=c.s*2.1;
      if(c.y>canvas.height+20){ c.y=-10; c.s=.7+Math.random()*1.7; }
    });
    raf=requestAnimationFrame(rain);
  }
  sizeCanvas();
  if(!reduced) raf=requestAnimationFrame(rain);
  new IntersectionObserver(en=>{
    visible=en[0].isIntersecting;
    if(visible&&!raf&&!reduced){ sizeCanvas(); raf=requestAnimationFrame(rain); }
  }).observe(hero);
  addEventListener('resize',sizeCanvas,{passive:true});

  let revealed=false, revealTimer=null;
  function setReveal(px,py,radius,opacity){
    mask.style.setProperty('--mx',px+'%');
    mask.style.setProperty('--my',py+'%');
    mask.style.setProperty('--reveal',radius+'px');
    mask.style.opacity=opacity;
  }
  function fullReveal(holdMs){
    revealed=true;
    mask.style.transition='opacity .7s';
    mask.style.opacity=0;
    hint.classList.add('hide');
    clearTimeout(revealTimer);
    revealTimer=setTimeout(()=>{
      revealed=false;
      mask.style.opacity=1;
      setReveal(50,50,0,1);
    },holdMs||2600);
  }
  if(finePointer && !reduced){
    addEventListener('pointermove',e=>{
      const fr=fig.getBoundingClientRect(), mr=mask.getBoundingClientRect();
      const faceCx=mr.left+mr.width/2, faceCy=mr.top+mr.height/2;
      const dx=e.clientX-faceCx, dy=e.clientY-faceCy;
      const dist=Math.hypot(dx,dy);
      /* eye contact: pupils track the cursor */
      const ang=Math.atan2(dy,dx), pull=Math.min(1,dist/420);
      mask.style.setProperty('--px',(Math.cos(ang)*7*pull)+'px');
      mask.style.setProperty('--py',(Math.sin(ang)*5*pull)+'px');
      if(revealed) return;
      /* proximity dissolve */
      const near=gsapFreeClamp(1-dist/(mr.width*1.55));
      const radius=near*mr.width*.95;
      setReveal(((e.clientX-mr.left)/mr.width*100),((e.clientY-mr.top)/mr.height*100),
                radius, String(1-near*.88));
      hint.classList.toggle('hide',near>.35);
      if(dist<mr.width*.58) fullReveal(2800);
    },{passive:true});
    hero.addEventListener('pointerleave',()=>{
      if(!revealed){ setReveal(50,50,0,1); hint.classList.remove('hide'); }
      mask.style.setProperty('--px','0px'); mask.style.setProperty('--py','0px');
    });
  }
  function gsapFreeClamp(v){ return Math.max(0,Math.min(1,v)); }
  fig.addEventListener('click',()=>{
    burst(fig,'#e60012');
    fullReveal(3200);
    if(hasGsap&&!reduced) gsap.fromTo(fig,{scale:.97},{scale:1,duration:.9,ease:'elastic.out(1,.45)'});
  });
  /* story beat: after the rise, real face flashes, then mask grows */
  if(!reduced) setTimeout(()=>fullReveal(1900),2100);
  else { mask.style.opacity=0; hint.classList.add('hide'); }
})();

/* cursor star trail */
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

/* project filter */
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

/* FAQ accordion */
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

/* sticky WhatsApp CTA */
const stickyWa=$('#stickyWa');
addEventListener('scroll',()=>stickyWa.classList.toggle('show',scrollY>innerHeight*.85),{passive:true});

/* counters + skills (final state helper) */
function finishStats(){
  $$('[data-count]').forEach(el=>el.textContent=el.dataset.count);
  $$('.skill-fill').forEach(el=>el.style.width=el.dataset.percent+'%');
}

/* GSAP choreography */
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
  const intro=gsap.timeline({delay:.15});
  intro.fromTo('.giant-line>span',{yPercent:118,rotate:4},
      {yPercent:0,rotate:0,duration:1.15,stagger:.14,ease:'power4.out'})
    .fromTo('#stagePhoto',{yPercent:64,scale:.94},
      {yPercent:0,scale:1,duration:1.55,ease:'expo.out'},'-=.75')
    .fromTo('.hero-top',{y:-26,opacity:0},{y:0,opacity:1,duration:.8,ease:'power3.out'},'-=1.1')
    .fromTo('.float-chip',{y:34,opacity:0,scale:.85},
      {y:0,opacity:1,scale:1,duration:.8,stagger:.13,ease:'back.out(1.7)'},'-=.7')
    .fromTo('.hero-bottom',{y:52,opacity:0,filter:'blur(8px)'},
      {y:0,opacity:1,filter:'blur(0px)',duration:.95,ease:'power3.out',clearProps:'filter'},'-=.55')
    .fromTo('#maskHint',{opacity:0,y:14},{opacity:1,y:0,duration:.6,ease:'power2.out'},'-=.35');
  gsap.to('.float-chip',{y:-11,duration:2.6,ease:'sine.inOut',yoyo:true,repeat:-1,stagger:.45});
  gsap.to('.stage-ring',{y:-10,duration:3.4,ease:'sine.inOut',yoyo:true,repeat:-1});
  gsap.to('#stagePhoto',{yPercent:7,ease:'none',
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


  /* V2 scroll choreography everywhere */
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
  gsap.to('#stagePhoto',{scale:.93,rotate:-1.6,ease:'none',
    scrollTrigger:{trigger:'#home',start:'top top',end:'bottom top',scrub:1}});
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
