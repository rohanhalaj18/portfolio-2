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
const erenCard=document.querySelector('.eren-card'),erenDialog=document.querySelector('#eren-dialog'),erenClose=document.querySelector('.eren-close'),erenLoad=document.querySelector('.eren-load'),erenFrame=document.querySelector('.eren-frame'),erenPlaceholder=document.querySelector('.eren-viewer-placeholder');
function resetEren(){erenCard.style.setProperty('--eren-rx','0deg');erenCard.style.setProperty('--eren-ry','0deg')}
erenCard.addEventListener('pointermove',e=>{if(reduced.matches||e.pointerType==='touch')return;const box=erenCard.getBoundingClientRect();const x=clamp((e.clientX-box.left)/box.width,0,1),y=clamp((e.clientY-box.top)/box.height,0,1);erenCard.style.setProperty('--eren-rx',((.5-y)*15).toFixed(2)+'deg');erenCard.style.setProperty('--eren-ry',((x-.5)*22).toFixed(2)+'deg')});
erenCard.addEventListener('pointerleave',resetEren);erenCard.addEventListener('blur',resetEren);erenCard.addEventListener('click',()=>{resetEren();erenDialog.showModal();erenClose.focus()});
erenClose.addEventListener('click',()=>erenDialog.close());erenDialog.addEventListener('click',e=>{if(e.target===erenDialog)erenDialog.close()});
erenLoad.addEventListener('click',()=>{const spin=reduced.matches?'0':'0.15';erenFrame.src='https://sketchfab.com/models/bbab678c69694edfa93e223573cc44f7/embed?autostart=1&autospin='+spin+'&hint=2&animation_autoplay=0&dnt=1';erenFrame.hidden=false;erenPlaceholder.hidden=true;erenFrame.focus()});
erenDialog.addEventListener('close',()=>{erenFrame.removeAttribute('src');erenFrame.hidden=true;erenPlaceholder.hidden=false;erenCard.focus()});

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
