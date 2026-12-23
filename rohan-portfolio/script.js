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
plate.addEventListener('keydown',e=>{const directions={ArrowLeft:[-.7,0],ArrowRight:[.7,0],ArrowUp:[0,-.7],ArrowDown:[0,.7]};if(directions[e.key]){e.preventDefault();tilt(...directions[e.key]);}else if(e.key==='Escape')reset();});plate.addEventListener('blur',reset);
reduced.addEventListener('change',reset);
const filters=document.querySelectorAll('[data-filter]');
const projects=document.querySelectorAll('[data-category]');
filters.forEach(b=>b.addEventListener('click',()=>{filters.forEach(other=>{const active=other===b;other.classList.toggle('active',active);other.setAttribute('aria-pressed',String(active));});projects.forEach(p=>{p.hidden=b.dataset.filter!=='all'&&p.dataset.category!==b.dataset.filter;});}));

const doc=document.documentElement,nav=document.querySelector('.nav'),hero=document.querySelector('.manga-hero'),scene=document.querySelector('.skills-section'),gallery=document.querySelector('.projects'),metric=document.querySelector('.metric'),count=document.querySelector('.gallery-count'),prevButton=document.querySelector('.gallery-prev'),nextButton=document.querySelector('.gallery-next'),ticker=document.querySelector('.ticker'),tickerButton=document.querySelector('.ticker-toggle');
doc.classList.add('motion-enhanced');
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const sections=[...document.querySelectorAll('section[id]'),document.querySelector('footer[id]')].filter(Boolean);
const navLinks=[...document.querySelectorAll('.nav nav a')];
let scrollFrame=0;
function paintScroll(){scrollFrame=0;const y=window.scrollY,view=innerHeight,total=Math.max(1,doc.scrollHeight-view);doc.style.setProperty('--reading',(y/total).toFixed(4));nav.classList.toggle('is-scrolled',y>28);
let active=sections[0];for(const s of sections){if(s.getBoundingClientRect().top<view*.36)active=s}navLinks.forEach(a=>{let on=a.hash==='#'+active.id;a.classList.toggle('is-current',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
if(!reduced.matches){const hr=hero.getBoundingClientRect();hero.style.setProperty('--hero-scroll',clamp(-hr.top/hr.height,0,1).toFixed(3));const sr=scene.getBoundingClientRect();scene.style.setProperty('--scene-shift',clamp((view*.5-sr.top-sr.height*.5)/view,-1,1).toFixed(3));for(const p of projects){if(p.hidden)continue;const a=p.getBoundingClientRect();p.style.setProperty('--art-shift',clamp((view*.5-a.top-a.height*.5)/view,-1,1).toFixed(3));}}}
function onScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(paintScroll)}
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll,{passive:true});onScroll();
if(!reduced.matches&&'IntersectionObserver' in window){const targets=[...document.querySelectorAll('.section-head h2,.about h2,.proof h2,.footer h2,.skills-heading h2,.archive-head h3,.proof-copy,.metric,.about-copy,.project-info,.archive-row,.award-entry,.milestone,.contact-links,.project-art,.skill-panel')];const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target);}}),{threshold:.09});
targets.forEach((el,i)=>{el.classList.add(el.matches('h2,.archive-head h3')?'motion-wipe':el.matches('.project-art')?'ink-wipe':'motion-reveal');el.style.setProperty('--delay',(i%3*65)+'ms');observer.observe(el);});
const countObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(!e.isIntersecting)return;e.target.dataset.counted='true';countObserver.unobserve(e.target);}),{threshold:.3});countObserver.observe(metric);
reduced.addEventListener('change',e=>{if(e.matches){observer.disconnect();countObserver.disconnect();targets.forEach(el=>el.classList.add('revealed'));}});}
function visibleProjects(){return [...projects].filter(p=>!p.hidden);}
function updateGallery(){const list=visibleProjects(),left=gallery.getBoundingClientRect().left;let index=0;let best=Infinity;list.forEach((p,i)=>{const dist=Math.abs(p.getBoundingClientRect().left-left);if(dist<best){best=dist;index=i}});count.textContent=String(index+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0');prevButton.disabled=gallery.scrollLeft<=2;nextButton.disabled=gallery.scrollLeft>=gallery.scrollWidth-gallery.clientWidth-2;}
function moveGallery(dir){const p=visibleProjects()[0];if(!p)return;const gap=parseFloat(getComputedStyle(gallery).columnGap)||0;gallery.scrollBy({left:dir*(p.getBoundingClientRect().width+gap),behavior:reduced.matches?'instant':'smooth'});}
prevButton.addEventListener('click',()=>moveGallery(-1));nextButton.addEventListener('click',()=>moveGallery(1));gallery.addEventListener('scroll',updateGallery,{passive:true});window.addEventListener('resize',updateGallery);filters.forEach(b=>b.addEventListener('click',()=>{gallery.scrollTo({left:0,behavior:'instant'});requestAnimationFrame(updateGallery)}));gallery.addEventListener('keydown',e=>{if(e.target!==gallery)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();moveGallery(e.key==='ArrowRight'?1:-1)}});updateGallery();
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
 let raf=0,visible=false,x=0,y=0,tx=0,ty=0,mouseX=0,mouseY=0,pressed=false;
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
  if(raf){cancelAnimationFrame(raf);raf=0;}
 }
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
  mouseX=e.clientX;mouseY=e.clientY;updateTarget();
 },{passive:true});
 window.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){hide();return;}if(visible){pressed=true;halo.classList.add('is-pressed');}},{passive:true});
 window.addEventListener('pointerup',()=>{pressed=false;halo.classList.remove('is-pressed');},{passive:true});
 window.addEventListener('pointercancel',hide,{passive:true});
 document.documentElement.addEventListener('pointerleave',hide,{passive:true});
 window.addEventListener('blur',hide);
 window.addEventListener('keydown',hide);
 document.addEventListener('selectionchange',()=>{if(!window.getSelection()?.isCollapsed)hide();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();});
 window.addEventListener('scroll',()=>{if(visible&&!pressed)updateTarget();},{passive:true});
 supported.addEventListener('change',hide);
})();

/* Show a progressive, dismissible walkthrough on a visitor's first visit. */
(()=>{
 const guide=document.getElementById('quest-guide'),replay=document.getElementById('guide-replay');
 const storageKey='rohan-portfolio-explorer-v1';
 const isFine=matchMedia('(any-hover: hover) and (any-pointer: fine)');
 const steps=[
  {icon:'↓',title:'Scroll to explore',copy:'Start your journey. Scroll down to discover my work.'},
  {icon:'+',title:'Open a skill',copy:()=>isFine.matches?'Hover over a skill banner to reveal more.':'Tap a skill banner to reveal more.'},
  {icon:'↔',title:'Explore the cards',copy:()=>isFine.matches?'Use the arrows to browse projects. Select a card link for the code.':'Swipe sideways or use the arrows to browse projects.'},
  {icon:'↗',title:'Unlock the archive',copy:'Choose “Explore all 14 projects” to see the rest.'}
 ];
 const sectionIds=['focus','work','archive'];
 const stageIndicator=document.getElementById('quest-step'),title=document.getElementById('quest-title'),copy=document.getElementById('quest-copy');
 const icon=guide.querySelector('.quest-icon'),body=guide.querySelector('.quest-body'),progress=[...guide.querySelectorAll('.quest-progress i')],done=guide.querySelector('.quest-done');
 let active=false,current=-1,scheduled=0;
 function markSeen(){try{localStorage.setItem(storageKey,'1');}catch(_){}}
 function alreadySeen(){try{return localStorage.getItem(storageKey)==='1';}catch(_){return false;}}
 function stop(){active=false;guide.hidden=true;markSeen();if(scheduled){cancelAnimationFrame(scheduled);scheduled=0;}}
 function render(index){
  const s=steps[index];current=index;guide.dataset.stage=String(index);
  stageIndicator.textContent=String(index+1).padStart(2,'0')+' / 04';
  icon.textContent=s.icon;title.textContent=s.title;copy.textContent=typeof s.copy==='function'?s.copy():s.copy;
  progress.forEach((el,i)=>{el.classList.toggle('is-done',i<index);el.classList.toggle('is-current',i===index);});
  done.hidden=index!==steps.length-1;
  body.classList.remove('quest-enter');void body.offsetWidth;body.classList.add('quest-enter');
 }
 function check(){
  scheduled=0;if(!active)return;
  const line=window.innerHeight*.76;
  if(document.getElementById('about').getBoundingClientRect().top<window.innerHeight*.5){stop();return;}
  let next=0;sectionIds.forEach((id,i)=>{if(document.getElementById(id).getBoundingClientRect().top<=line)next=i+1;});
  if(next>current)render(next);
 }
 function queue(){if(active&&!scheduled)scheduled=requestAnimationFrame(check);}
 function start(reset=false){
  if(reset)window.scrollTo({top:0,behavior:'instant'});
  current=-1;active=true;guide.hidden=false;markSeen();check();
 }
 guide.querySelector('.quest-skip').addEventListener('click',stop);done.addEventListener('click',stop);
 replay.hidden=false;replay.addEventListener('click',()=>start(true));
 window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue,{passive:true});
 isFine.addEventListener('change',()=>{if(active&&current>=0)render(current);});
 window.addEventListener('keydown',e=>{if(active&&e.key==='Escape')stop();});
 if(!alreadySeen()||new URLSearchParams(location.search).get('guide')==='1')start();
})();
