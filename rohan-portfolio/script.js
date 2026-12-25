'use strict';
const plate=document.querySelector('[data-tilt]');
const stage=document.querySelector('.portrait-stage');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let frame=0;
function tilt(x,y){if(reduced.matches)return;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{plate.style.setProperty('--rx',(-y*13).toFixed(2)+'deg');plate.style.setProperty('--ry',(x*17).toFixed(2)+'deg');});}
function reset(){cancelAnimationFrame(frame);plate.classList.remove('dragging');plate.style.setProperty('--rx','0deg');plate.style.setProperty('--ry','0deg');}
stage.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=stage.getBoundingClientRect();tilt((e.clientX-r.left-r.width/2)/(r.width/2),(e.clientY-r.top-r.height/2)/(r.height/2));});
stage.addEventListener('pointerleave',reset);
plate.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){const r=plate.getBoundingClientRect();tilt((e.clientX-r.left-r.width/2)/(r.width/2),(e.clientY-r.top-r.height/2)/(r.height/2));plate.classList.add('dragging');}});
plate.addEventListener('pointerup',e=>{if(e.pointerType==='touch')setTimeout(reset,300);});plate.addEventListener('pointercancel',reset);
plate.addEventListener('keydown',e=>{const directions={ArrowLeft:[-.7,0],ArrowRight:[.7,0],ArrowUp:[0,-.7],ArrowDown:[0,.7]};if(directions[e.key]&&!reduced.matches){e.preventDefault();tilt(...directions[e.key]);}else if(e.key==='Escape')reset();});plate.addEventListener('blur',reset);
reduced.addEventListener('change',reset);
const filters=document.querySelectorAll('[data-filter]');
const projects=document.querySelectorAll('[data-category]');
filters.forEach(b=>b.addEventListener('click',()=>{filters.forEach(other=>{const active=other===b;other.classList.toggle('active',active);other.setAttribute('aria-pressed',String(active));});projects.forEach(p=>{p.hidden=b.dataset.filter!=='all'&&p.dataset.category!==b.dataset.filter;});}));

const doc=document.documentElement,nav=document.querySelector('.nav'),hero=document.querySelector('.manga-hero'),scene=document.querySelector('.skills-section'),gallery=document.querySelector('.projects'),metric=document.querySelector('.metric'),count=document.querySelector('.gallery-count'),prevButton=document.querySelector('.gallery-prev'),nextButton=document.querySelector('.gallery-next'),ticker=document.querySelector('.ticker'),tickerButton=document.querySelector('.ticker-toggle');
doc.classList.add('motion-enhanced');
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const sections=[...document.querySelectorAll('section[id]'),document.querySelector('footer[id]')].filter(Boolean);
const navLinks=[...document.querySelectorAll('.nav nav a')];
/* Keep layout reads local to the viewport and batch writes once per frame. */
const progressBar=document.querySelector('.reading-progress span'),work=document.querySelector('#work');
const deferred=[...document.querySelectorAll('.defer-stage')],nearStages=new Set();
let scrollFrame=0,activeId='',scrolledState=null,readingValue='';
let galleryFrame=0;
const hasObserver='IntersectionObserver' in window;
function paintScroll(){
 scrollFrame=0;
 const y=window.scrollY,view=innerHeight,total=Math.max(1,doc.scrollHeight-view);
 const bounds=sections.map(s=>s.getBoundingClientRect());
 let active=sections[0];
 for(let i=0;i<sections.length;i++){if(bounds[i].top<view*.36)active=sections[i];}
 const motion=[];
 if(!reduced.matches&&!document.hidden){
  const hr=bounds[sections.indexOf(hero)];
  if(hr&&hr.bottom>0&&hr.top<view)motion.push([hero,'--hero-scroll',clamp(-hr.top/Math.max(1,hr.height),0,1).toFixed(3)]);
  const sr=bounds[sections.indexOf(scene)];
  if(sr&&sr.bottom>0&&sr.top<view)motion.push([scene,'--scene-shift',clamp((view*.5-sr.top-sr.height*.5)/view,-1,1).toFixed(3)]);
  if(!hasObserver||nearStages.has(work)){
   const gr=gallery.getBoundingClientRect();
   if(gr.bottom>0&&gr.top<view){
    for(const p of projects){if(p.hidden)continue;const a=p.getBoundingClientRect();if(a.right>gr.left&&a.left<gr.right)motion.push([p,'--art-shift',clamp((view*.5-a.top-a.height*.5)/view,-1,1).toFixed(3)]);}
   }
  }
 }
 const reading=(y/total).toFixed(4);
 if(reading!==readingValue){readingValue=reading;progressBar.style.setProperty('--reading',reading);}
 const scrolled=y>28;if(scrolled!==scrolledState){scrolledState=scrolled;nav.classList.toggle('is-scrolled',scrolled);}
 if(active.id!==activeId){activeId=active.id;navLinks.forEach(a=>{const on=a.hash==='#'+activeId;a.classList.toggle('is-current',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
 for(const [el,key,value] of motion){if(el.style.getPropertyValue(key)!==value)el.style.setProperty(key,value);}
}
function onScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(paintScroll);}
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll,{passive:true});
if('ResizeObserver' in window){const sizeObserver=new ResizeObserver(onScroll);sections.forEach(s=>sizeObserver.observe(s));}
document.addEventListener('visibilitychange',()=>{doc.classList.toggle('page-background',document.hidden);if(!document.hidden)onScroll();});
function queueGalleryUpdate(){if(galleryFrame||hasObserver&&!nearStages.has(work))return;galleryFrame=requestAnimationFrame(()=>{galleryFrame=0;updateGallery();});}
if(hasObserver){
 const revealSelector='.section-head h2,.about h2,.proof h2,.footer h2,.notes-title h2,.notes-sheet,.journey-heading h2,.skills-heading h2,.archive-head h3,.proof-copy,.metric,.about-copy,.project-info,.archive-row,.award-entry,.milestone,.contact-links,.project-art,.skill-panel';
 const initialized=new WeakSet(),targets=new Set();
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target);}}),{threshold:.09});
 let motionEnabled=!reduced.matches;
 const countObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.dataset.counted='true';countObserver.unobserve(e.target);}}),{threshold:.3});
 function prepareStage(section){
  if(initialized.has(section)||!motionEnabled)return;
  initialized.add(section);
  section.querySelectorAll(revealSelector).forEach((el,i)=>{targets.add(el);el.classList.add(el.matches('h2,.archive-head h3')?'motion-wipe':el.matches('.project-art')?'ink-wipe':'motion-reveal');el.style.setProperty('--delay',(i%3*65)+'ms');observer.observe(el);});
  if(section.contains(metric))countObserver.observe(metric);
 }
 const stagingObserver=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
   const section=e.target;
   if(e.isIntersecting){nearStages.add(section);section.classList.add('stage-near');prepareStage(section);if(section===work)queueGalleryUpdate();}
   else{nearStages.delete(section);section.classList.remove('stage-near');}
  });onScroll();
 },{rootMargin:'400px 0px 400px 0px',threshold:0});
 deferred.forEach(s=>stagingObserver.observe(s));
 const motionObserver=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('motion-offscreen',!e.isIntersecting)),{threshold:0});
 hero.classList.add('motion-offscreen');ticker.classList.add('motion-offscreen');motionObserver.observe(hero);motionObserver.observe(ticker);
 reduced.addEventListener('change',e=>{if(e.matches){motionEnabled=false;observer.disconnect();countObserver.disconnect();targets.forEach(el=>el.classList.add('revealed'));}});
}else{deferred.forEach(s=>nearStages.add(s));}
onScroll();
function visibleProjects(){return [...projects].filter(p=>!p.hidden);}
function updateGallery(){const list=visibleProjects(),left=gallery.getBoundingClientRect().left;let index=0;let best=Infinity;list.forEach((p,i)=>{const dist=Math.abs(p.getBoundingClientRect().left-left);if(dist<best){best=dist;index=i}});count.textContent=String(index+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0');prevButton.disabled=gallery.scrollLeft<=2;nextButton.disabled=gallery.scrollLeft>=gallery.scrollWidth-gallery.clientWidth-2;}
function moveGallery(dir){const p=visibleProjects()[0];if(!p)return;const gap=parseFloat(getComputedStyle(gallery).columnGap)||0;gallery.scrollBy({left:dir*(p.getBoundingClientRect().width+gap),behavior:reduced.matches?'instant':'smooth'});}
prevButton.addEventListener('click',()=>moveGallery(-1));nextButton.addEventListener('click',()=>moveGallery(1));gallery.addEventListener('scroll',queueGalleryUpdate,{passive:true});window.addEventListener('resize',queueGalleryUpdate);filters.forEach(b=>b.addEventListener('click',()=>{gallery.scrollTo({left:0,behavior:'instant'});queueGalleryUpdate()}));gallery.addEventListener('keydown',e=>{if(e.target!==gallery)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();moveGallery(e.key==='ArrowRight'?1:-1)}});queueGalleryUpdate();
tickerButton.addEventListener('click',()=>{const paused=ticker.classList.toggle('is-paused');tickerButton.setAttribute('aria-pressed',String(paused));tickerButton.setAttribute('aria-label',paused?'Play moving ribbon':'Pause moving ribbon');tickerButton.textContent=paused?'▶':'Ⅱ';});

const focusPanels=[...document.querySelectorAll('.skill-panel')];focusPanels.forEach(panel=>panel.addEventListener('toggle',()=>{if(panel.open)focusPanels.forEach(other=>{if(other!==panel)other.open=false})}));document.querySelectorAll('.skill-ticket[href^="#focus-"]').forEach(link=>link.addEventListener('click',()=>{const detail=document.querySelector(link.hash);if(detail)detail.open=true;}));
/* The focus banners expand on intentional mouse hover. Touch and keyboard keep native disclosure behavior. */
const hoverEnabled=matchMedia('(any-hover: hover) and (any-pointer: fine)');
focusPanels.forEach(panel=>{
 const summary=panel.querySelector('summary');let timer=0,lastPointer='';
 const cancel=()=>{clearTimeout(timer);timer=0;};
 summary.addEventListener('pointermove',e=>{
  if(!hoverEnabled.matches||e.pointerType!=='mouse'||panel.open||timer)return;
  timer=setTimeout(()=>{timer=0;if(summary.matches(':hover'))panel.open=true;},115);
 });
 summary.addEventListener('pointerleave',cancel);
 summary.addEventListener('pointerdown',e=>{lastPointer=e.pointerType;cancel();});
 summary.addEventListener('pointercancel',()=>{lastPointer='';cancel();});
 summary.addEventListener('click',e=>{
  if(hoverEnabled.matches&&lastPointer==='mouse'&&e.detail!==0){e.preventDefault();panel.open=true;}
  lastPointer='';
 });
});

/* Keep the first six archive projects immediately visible; the full archive is one click away. */
const archiveToggle=document.querySelector('.archive-toggle'),archiveCards=[...document.querySelectorAll('.archive-card')];
if(archiveToggle&&archiveCards.length>6){
 const archiveLabel=archiveToggle.querySelector('span');
 function setArchive(expanded){
  archiveCards.forEach((card,index)=>{card.hidden=!expanded&&index>=6;});
  archiveToggle.setAttribute('aria-expanded',String(expanded));
  archiveLabel.textContent=expanded?'Show fewer projects':'Explore all '+archiveCards.length+' projects';
 }
 archiveToggle.hidden=false;setArchive(false);
 archiveToggle.addEventListener('click',()=>{const expanded=archiveToggle.getAttribute('aria-expanded')!=='true';setArchive(expanded);if(!expanded){document.querySelector('#archive').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});}});
}

/* Keep the OS pointer: this decorative halo never intercepts clicks or hides keyboard focus. */
(()=>{
 const supported=matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
 if(!window.PointerEvent)return;
 const halo=document.createElement('div');halo.className='pointer-halo';halo.setAttribute('aria-hidden','true');
 const ring=document.createElement('span');ring.className='pointer-halo-ring';halo.append(ring);document.body.append(halo);
 let raf=0,targetFrame=0,visible=false,x=0,y=0,tx=0,ty=0,mouseX=0,mouseY=0,pressed=false;
 const clampOffset=(value)=>Math.max(-13,Math.min(13,value));
 function animate(){
  raf=0;if(!visible)return;
  x+=(tx-x)*.24;y+=(ty-y)*.24;
  if(Math.abs(tx-x)<.2&&Math.abs(ty-y)<.2){x=tx;y=ty;}
  halo.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)';
  if(x!==tx||y!==ty)raf=requestAnimationFrame(animate);
 }
 function hide(){
  visible=false;pressed=false;halo.classList.remove('is-visible','is-pressed','is-interactive','is-portrait');
  if(raf){cancelAnimationFrame(raf);raf=0;}if(targetFrame){cancelAnimationFrame(targetFrame);targetFrame=0;}
 }
 function queueTarget(){if(!targetFrame)targetFrame=requestAnimationFrame(()=>{targetFrame=0;updateTarget();});}
 function updateTarget(){
  const under=document.elementFromPoint(mouseX,mouseY);
  if(!under||under.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])')||!window.getSelection()?.isCollapsed){hide();return;}
  const interactive=under.closest('a[href],button:not(:disabled),summary,[role="button"],[data-tilt]');
  const portrait=!!under.closest('.portrait-stage');
  halo.classList.toggle('is-interactive',Boolean(interactive));
  halo.classList.toggle('is-portrait',portrait);
  tx=mouseX;ty=mouseY;
  if(interactive&&!portrait){
   const b=interactive.getBoundingClientRect();
   if(b.width<=270&&b.height<=105){tx+=clampOffset((b.left+b.width/2-mouseX)*.25);ty+=clampOffset((b.top+b.height/2-mouseY)*.25);}
  }
  if(!visible){x=tx;y=ty;visible=true;halo.style.transform='translate3d('+x+'px,'+y+'px,0)';halo.classList.add('is-visible');}
  if(!raf)raf=requestAnimationFrame(animate);
 }
 window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!supported.matches){hide();return;}
  mouseX=e.clientX;mouseY=e.clientY;queueTarget();
 },{passive:true});
 window.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){hide();return;}if(visible){pressed=true;halo.classList.add('is-pressed');}},{passive:true});
 window.addEventListener('pointerup',()=>{pressed=false;halo.classList.remove('is-pressed');},{passive:true});
 window.addEventListener('pointercancel',hide,{passive:true});
 document.documentElement.addEventListener('pointerleave',hide,{passive:true});
 window.addEventListener('blur',hide);
 window.addEventListener('keydown',hide);
 document.addEventListener('selectionchange',()=>{if(!window.getSelection()?.isCollapsed)hide();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();});
 window.addEventListener('scroll',()=>{if(visible&&!pressed){halo.classList.remove('is-interactive','is-portrait');tx=mouseX;ty=mouseY;if(!raf)raf=requestAnimationFrame(animate);}},{passive:true});
 supported.addEventListener('change',hide);
})();


/* Timeline reveal: desktop chapters light up in sequence; on mobile, each chapter enters on scroll. */
(()=>{
 const track=document.querySelector('.journey-track'),section=document.querySelector('.journey');
 if(!track||!section||reduced.matches||!('IntersectionObserver' in window))return;
 const stops=[...track.querySelectorAll('.journey-stop')],narrow=matchMedia('(max-width: 760px)');
 let observer=null,started=false;
 function show(stop,i,delay){stop.style.setProperty('--chapter-in',delay+'ms');stop.classList.add('journey-revealed');section.classList.add('journey-activated');}
 function setup(){
  if(observer)observer.disconnect();
  if(reduced.matches){track.classList.remove('journey-ready');stops.forEach((stop,i)=>show(stop,i,0));return;}
  track.classList.add('journey-ready');
  if(narrow.matches){
   observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){const stop=entry.target;show(stop,stops.indexOf(stop),0);observer.unobserve(stop);}}),{threshold:.16});
   stops.forEach(stop=>{if(!stop.classList.contains('journey-revealed'))observer.observe(stop);});
  }else{
   observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){if(!started){started=true;stops.forEach((stop,i)=>show(stop,i,i*175));}else{stops.forEach((stop,i)=>show(stop,i,0));}observer.disconnect();}},{threshold:.12});
   observer.observe(track);
  }
 }
 setup();
 narrow.addEventListener('change',setup);reduced.addEventListener('change',setup);
 track.addEventListener('focusin',e=>{const stop=e.target.closest('.journey-stop');if(stop)show(stop,stops.indexOf(stop),0);});
})();
