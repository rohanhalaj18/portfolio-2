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
let scrollFrame=0;
function paintScroll(){scrollFrame=0;const y=window.scrollY,view=innerHeight,total=Math.max(1,doc.scrollHeight-view);doc.style.setProperty('--reading',(y/total).toFixed(4));nav.classList.toggle('is-scrolled',y>28);
let active=sections[0];for(const s of sections){if(s.getBoundingClientRect().top<view*.36)active=s}navLinks.forEach(a=>{let on=a.hash==='#'+active.id;a.classList.toggle('is-current',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
if(!reduced.matches){const hr=hero.getBoundingClientRect();hero.style.setProperty('--hero-scroll',clamp(-hr.top/hr.height,0,1).toFixed(3));const sr=scene.getBoundingClientRect();scene.style.setProperty('--scene-shift',clamp((view*.5-sr.top-sr.height*.5)/view,-1,1).toFixed(3));for(const p of projects){if(p.hidden)continue;const a=p.getBoundingClientRect();p.style.setProperty('--art-shift',clamp((view*.5-a.top-a.height*.5)/view,-1,1).toFixed(3));}}}
function onScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(paintScroll)}
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll,{passive:true});onScroll();
if(!reduced.matches&&'IntersectionObserver' in window){const targets=[...document.querySelectorAll('.section-head h2,.about h2,.proof h2,.footer h2,.notes-title h2,.notes-sheet,.lab-heading h2,.lab-card,.journey-heading h2,.skills-heading h2,.archive-head h3,.proof-copy,.metric,.about-copy,.project-info,.archive-row,.award-entry,.milestone,.contact-links,.project-art,.skill-panel')];const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target);}}),{threshold:.09});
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

/* The lab uses deterministic browser-only illustrations; no real messages or claims leave this page. */
(()=>{
 const mesh=document.getElementById('mesh-demo'),agent=document.getElementById('agent-demo');
 const relay=document.getElementById('mesh-relay'),meshRun=document.getElementById('mesh-run'),meshStatus=document.getElementById('mesh-status');
 const evidence=document.getElementById('agent-evidence'),agentRun=document.getElementById('agent-run'),agentStatus=document.getElementById('agent-status');
 if(!mesh||!agent||!relay||!meshRun||!evidence||!agentRun)return;
 const nodes=Object.fromEntries([...mesh.querySelectorAll('[data-node]')].map(node=>[node.dataset.node,node]));
 const checks=Object.fromEntries([...agent.querySelectorAll('[data-agent]')].map(node=>[node.dataset.agent,node]));
 function pathToDestination(online){
  const edges={A:['B'],B:['A','C'],C:['B','D'],D:['C']},queue=[['A']],visited=new Set(['A']);
  while(queue.length){const path=queue.shift(),last=path[path.length-1];if(last==='D')return path;for(const next of edges[last]){if(online.has(next)&&!visited.has(next)){visited.add(next);queue.push([...path,next]);}}}
  return null;
 }
 function scheduler(){
  let version=0,timers=[];
  return {cancel(){version++;timers.forEach(clearTimeout);timers=[];},run(tasks){const key=version;let offset=0;for(const [wait,work] of tasks){offset+=reduced.matches?0:wait;timers.push(setTimeout(()=>{if(key===version)work();},offset));}}};
 }
 const meshSchedule=scheduler(),agentSchedule=scheduler();
 function resetMesh(){
  meshSchedule.cancel();meshRun.disabled=false;
  Object.values(nodes).forEach(n=>n.classList.remove('is-active','is-sent','is-ack','is-offline'));
  nodes.C.classList.toggle('is-offline',!relay.checked);
  nodes.C.querySelector('.relay-label').textContent=relay.checked?'Relay':'Offline';
  meshStatus.textContent=relay.checked?'Ready. Send a sample message.':'Relay C is offline. Try sending a message.';
 }
 relay.addEventListener('change',resetMesh);
 meshRun.addEventListener('click',()=>{
  resetMesh();meshRun.disabled=true;
  const route=pathToDestination(new Set(relay.checked?['A','B','C','D']:['A','B','D']));
  nodes.A.classList.add('is-active');
  if(!route){meshSchedule.run([[400,()=>{meshStatus.textContent='No route to D. Message pending until a relay returns.';meshRun.disabled=false;}] ]);return;}
  meshStatus.textContent='Routing A → B → C → D…';
  const tasks=route.slice(1).map((id,i)=>[450,()=>{nodes[route[i]].classList.add('is-sent');nodes[id].classList.add('is-active');meshStatus.textContent=id==='D'?'Receiver got the message. Waiting for end-to-end ACK…':'Forwarded to relay '+id+'…';}]);
  tasks.push([500,()=>{Object.values(nodes).forEach(n=>n.classList.add('is-ack'));meshStatus.textContent='Delivered. Destination ACK received in this simulation.';meshRun.disabled=false;}]);
  meshSchedule.run(tasks);
 });
 function resetAgent(){
  agentSchedule.cancel();agentRun.disabled=false;
  Object.values(checks).forEach(n=>n.classList.remove('is-active','is-done','is-flagged'));
  agentStatus.textContent=evidence.checked?'Ready. Run a sample claim.':'Evidence missing. Run a sample claim.';
 }
 evidence.addEventListener('change',resetAgent);
 agentRun.addEventListener('click',()=>{
  resetAgent();agentRun.disabled=true;checks.input.classList.add('is-active');
  agentStatus.textContent='Sample claim entered into workflow…';
  const hasEvidence=evidence.checked;
  agentSchedule.run([
   [420,()=>{checks.input.classList.add('is-done');['documents','policy','evidence'].forEach(id=>checks[id].classList.add('is-active'));agentStatus.textContent='Parallel checks: documents, policy and evidence…';}],
   [750,()=>{['documents','policy'].forEach(id=>checks[id].classList.add('is-done'));checks.evidence.classList.remove('is-active');checks.evidence.classList.add(hasEvidence?'is-done':'is-flagged');checks.review.classList.add('is-active');agentStatus.textContent=hasEvidence?'Sample checks complete. Preparing review…':'Evidence missing. Flagging for human review…';}],
   [550,()=>{checks.review.classList.add('is-done');agentStatus.textContent=hasEvidence?'Ready for human review. No automated approval.':'Human review needed: missing evidence.';agentRun.disabled=false;}]
  ]);
 });
 resetMesh();resetAgent();
 const track=document.querySelector('.journey-track');
 if(track&&!reduced.matches&&'IntersectionObserver' in window){
  track.classList.add('journey-ready');
  [...track.querySelectorAll('.journey-stop')].forEach((el,i)=>el.style.setProperty('--journey-delay',Math.min(i*90,450)+'ms'));
  const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){track.classList.add('journey-visible');observer.disconnect();}},{threshold:.08});
  observer.observe(track);
  reduced.addEventListener('change',e=>{if(e.matches){track.classList.add('journey-visible');observer.disconnect();}});
 }
})();
