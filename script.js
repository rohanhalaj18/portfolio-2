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
// Progressive enhancement: content is visible even with JavaScript disabled.
if (!reduced.matches && 'IntersectionObserver' in window) {
 const revealTargets=document.querySelectorAll('.project, .proof-inner, .about-copy, .milestone');
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target);}
 }),{threshold:.12});
 revealTargets.forEach(el=>{el.classList.add('reveal-ready');observer.observe(el);});
 reduced.addEventListener('change',e=>{if(e.matches){observer.disconnect();revealTargets.forEach(el=>el.classList.add('revealed'));}});
}
