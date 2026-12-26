/* A short, deterministic entrance: four interests assemble the actual portrait.
   No new image or library; one local canvas exists only during the reveal. */
(() => {
  'use strict';
  const root = document.documentElement;
  const plate = document.querySelector('.manga-plate');
  const stage = plate?.closest('.portrait-stage');
  const portrait = plate?.querySelector('.portrait-cutout');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!plate || !stage || !portrait || reduce.matches || document.hidden ||
      navigator.connection?.saveData || (location.hash && !['#top','#main'].includes(location.hash))) return;
  let prepared = null, running = false, ended = false, raf = 0, guard = 0, observer;
  const duration = 1550;
  const clamp = (n,a=0,b=1) => Math.min(b,Math.max(a,n));
  let seed=264819;
  function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
  function sprite(kind){
    const icon=document.createElement('canvas');icon.width=64;icon.height=64;
    const c=icon.getContext('2d');
    if(!c)throw Error('canvas unavailable');
    c.strokeStyle=kind===2?'#102b24':kind===3?'#178d79':'#00815f';
    c.fillStyle=c.strokeStyle;c.lineWidth=3.7;c.lineCap='round';c.lineJoin='round';
    const path=(points)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
    if(kind===0){
      // Code: angle brackets and slash.
      path([[24,20],[11,32],[24,44]]);path([[40,20],[53,32],[40,44]]);path([[36,16],[28,48]]);
    }else if(kind===1){
      // AI: a compact neural graph.
      const nodes=[[12,16],[12,48],[32,32],[51,14],[51,50]];
      for(const i of [0,1])path([nodes[i],nodes[2]]);
      for(const i of [3,4])path([nodes[2],nodes[i]]);
      for(const [x,y] of nodes){c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill();}
    }else if(kind===2){
      // Science: three orbital paths and a nucleus.
      for(const a of [0,Math.PI/3,2*Math.PI/3]){c.beginPath();c.ellipse(32,32,25,10,a,0,Math.PI*2);c.stroke();}
      c.beginPath();c.arc(32,32,4.5,0,Math.PI*2);c.fill();
    }else{
      // Water: a droplet with a small reflective highlight.
      c.beginPath();c.moveTo(32,5);c.bezierCurveTo(24,20,13,31,13,42);c.bezierCurveTo(13,56,51,56,51,42);c.bezierCurveTo(51,31,40,20,32,5);c.closePath();c.stroke();
      c.beginPath();c.moveTo(22,39);c.quadraticCurveTo(19,46,29,49);c.stroke();
    }
    return icon;
  }
  function prepare(img){
    if(!img || ended || !root.classList.contains('skeleton-loading'))return null;
    const w=plate.clientWidth,h=plate.clientHeight;
    if(!w||!h||stage.getBoundingClientRect().bottom<=0||stage.getBoundingClientRect().top>=innerHeight)return null;
    const crop=portrait.viewBox.baseVal;
    const sw=40,sh=61, sample=document.createElement('canvas');sample.width=sw;sample.height=sh;
    const sc=sample.getContext('2d',{willReadFrequently:true});if(!sc)return null;
    sc.drawImage(img,crop.x,crop.y,crop.width,crop.height,0,0,sw,sh);
    const pixels=sc.getImageData(0,0,sw,sh).data;
    const scale=Math.min(w/crop.width,h/crop.height),pw=crop.width*scale,ph=crop.height*scale,ox=(w-pw)/2,oy=(h-ph)/2;
    const pool=[];
    for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
      const i=(y*sw+x)*4;if(pixels[i+3]<150)continue;
      pool.push({x:ox+(x+.5)*pw/sw,y:oy+(y+.5)*ph/sh,color:'rgb('+pixels[i]+','+pixels[i+1]+','+pixels[i+2]+')'});
    }
    if(pool.length<80)return null;
    // Shuffle uniformly, so face and suit are both represented.
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    const count=Math.min(pool.length,w<420?185:320);
    const particles=pool.slice(0,count).map((p,i)=>{
      const side=i%4,a=rand();
      const sx=side===0?w*(.04+.12*a):side===1?w*(.84+.12*a):w*rand();
      const sy=side===2?h*(.02+.12*a):side===3?h*(.84+.12*a):h*rand();
      return {...p,sx,sy,type:i%4,delay:rand()*.21,curve:(rand()-.5)*Math.min(w,h)*.35,size:12+rand()*11};
    });
    const canvas=document.createElement('canvas');canvas.className='portrait-assembly';canvas.setAttribute('aria-hidden','true');
    const dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    const ctx=canvas.getContext('2d');if(!ctx)return null;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    return {canvas,ctx,w,h,particles,icons:[0,1,2,3].map(sprite),cell:Math.max(3.5,Math.min(pw/sw,ph/sh)*1.05)};
  }
  function cleanup(){
    if(ended)return;ended=true;running=false;
    cancelAnimationFrame(raf);clearTimeout(guard);observer?.disconnect();
    plate.classList.remove('portrait-assembling');stage.classList.remove('portrait-entrance');
    plate.style.removeProperty('--portrait-reveal');
    prepared?.canvas.remove();
    document.removeEventListener('visibilitychange',onVisibility);
    window.removeEventListener('resize',cleanup);window.removeEventListener('pagehide',cleanup);
    reduce.removeEventListener?.('change',onMotion);
  }
  function onVisibility(){if(document.hidden)cleanup();}
  function onMotion(){if(reduce.matches)cleanup();}
  function paint(progress){
    const {ctx,w,h,particles,icons,cell}=prepared;
    ctx.clearRect(0,0,w,h);
    const reveal=clamp((progress-.51)/.45);
    plate.style.setProperty('--portrait-reveal',(reveal*reveal*(3-2*reveal)).toFixed(3));
    for(const p of particles){
      const t=clamp((progress-p.delay)/(.77-p.delay)),e=1-Math.pow(1-t,3);
      const dx=p.x-p.sx,dy=p.y-p.sy,arch=Math.sin(t*Math.PI)*p.curve;
      const x=p.sx+dx*e+.43*arch,y=p.sy+dy*e-arch;
      const symbolFade=1-clamp((t-.58)/.35);
      if(symbolFade>.01){
        const size=p.size*(1-.30*e);
        ctx.globalAlpha=(.40+.48*clamp(progress/.15))*symbolFade;
        ctx.drawImage(icons[p.type],x-size/2,y-size/2,size,size);
      }
      // The traveling glyphs become small fragments sampled from the real photo.
      const tile=clamp((t-.45)/.45)*(1-reveal);
      if(tile>.01){ctx.globalAlpha=tile*.94;ctx.fillStyle=p.color;ctx.fillRect(x-cell/2,y-cell/2,cell,cell);}
    }
    ctx.globalAlpha=1;
  }
  function start(){
    if(ended||running||!prepared||reduce.matches||document.hidden)return;
    running=true;
    try{
      plate.appendChild(prepared.canvas);plate.classList.add('portrait-assembling');stage.classList.add('portrait-entrance');
      paint(0);
      const begin=performance.now();
      const frame=(now)=>{
        if(ended)return;
        if(document.hidden){cleanup();return;}
        const progress=clamp((now-begin)/duration);
        if(progress>=1){cleanup();return;}
        try{paint(progress);raf=requestAnimationFrame(frame);}catch(_){cleanup();}
      };
      raf=requestAnimationFrame(frame);guard=setTimeout(cleanup,duration+350);
      if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)cleanup();},{threshold:.01});observer.observe(stage);}
      document.addEventListener('visibilitychange',onVisibility);
      window.addEventListener('resize',cleanup,{once:true});window.addEventListener('pagehide',cleanup,{once:true});
      reduce.addEventListener?.('change',onMotion);
    }catch(_){cleanup();}
  }
  const ready = window.__portfolioPortraitReady;
  if(!ready||typeof ready.then!=='function')return;
  ready.then(img=>{try{prepared=prepare(img);}catch(_){prepared=null;}});
  // The skeleton releases the hero, not decorative fonts/models. Never hide
  // an already-visible portrait to replay a late animation.
  window.addEventListener('portfolio:hero-ready',start,{once:true});
})();