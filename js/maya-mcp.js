/* Wrapline MCP for Maya page: scroll reveals, icon tilt and the animated install guide. */
(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const root=document.documentElement;
 // reveal on scroll
 if(!reduce&&'IntersectionObserver' in window){
  const sel='.mm-q,.mm-facts>div,.mm-note,.mm-sh,.mm-guide,.mm-row,.mm-pc,.mm-good,.mm-pv>div,.mm-steps>li,.mm-fig-wide';
  const els=[...document.querySelectorAll(sel)];
  // headings: words rise out of a mask, one after another
  document.querySelectorAll('.mm-sh h2').forEach(h=>{const t=h.textContent.trim().split(/\s+/);h.setAttribute('aria-label',t.join(' '));h.innerHTML=t.map((w,i)=>'<span class="mm-w" aria-hidden="true"><span style="--i:'+i+'">'+w+'</span></span>').join(' ');});
  els.forEach(e=>{e.dataset.mm='';const sib=[...e.parentElement.children].filter(c=>c.matches(sel));e.style.setProperty('--d',Math.min(sib.indexOf(e),5)*90+'ms');});
  root.classList.add('mm-js');
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
  els.forEach(e=>io.observe(e));
 }

 // download button leans toward the pointer a little
 (()=>{if(reduce||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  document.querySelectorAll('.mm-actions .btn').forEach(dl=>{const zone=dl.parentElement;
   zone.addEventListener('pointermove',e=>{const r=dl.getBoundingClientRect();if(!r.width)return;const x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);if(Math.hypot(x,y)>150){dl.style.translate='';return;}dl.style.translate=(x*.22).toFixed(1)+'px '+(y*.3).toFixed(1)+'px';});
   zone.addEventListener('pointerleave',()=>{dl.style.translate='';});});})();
 // two downloads: the visitor's computer gets the main button, the other is a lighter button next to it (both always show)
 (()=>{const ua=navigator.userAgent||'',pf=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||'';
  const mac=(/Mac/i.test(pf)||/Macintosh/i.test(ua))&&!(navigator.maxTouchPoints>1&&/iPad|iPhone/i.test(ua+pf));
  const main=mac?'mac':'win',alt=mac?'win':'mac';
  document.querySelectorAll('.mm-actions [data-os]').forEach(e=>{e.hidden=false;const m=e.dataset.os===main;e.classList.toggle('btn-dark',m);e.classList.toggle('btn-light',!m);e.style.order=m?0:1;});
  const L={win:{zip:'Wrapline_MCP_for_Maya_Windows.zip',start:'1_START_HERE_Windows.bat',rm:'Remove_Windows.bat'},mac:{zip:'Wrapline_MCP_for_Maya_Mac.zip',start:'1_START_HERE_Mac.command',rm:'Remove_Mac.command'}}[main];
  document.querySelectorAll('[data-os-unzip]').forEach(e=>e.textContent=main==='mac'?'Double-click the zip to unzip it.':'Right-click the zip and choose Extract All.');
  document.querySelectorAll('[data-os-zip]').forEach(e=>e.textContent=L.zip);
  document.querySelectorAll('[data-os-start]').forEach(e=>e.textContent=L.start);
  document.querySelectorAll('[data-os-remove]').forEach(e=>e.textContent=L.rm);})();
 // clip tilt (mouse only)
 const art=document.querySelector('.mm-theater'),tilt=document.querySelector('.mm-hero-clip');
 if(art&&tilt&&!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  let raf=0;
  art.addEventListener('pointermove',e=>{const r=art.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{tilt.style.transform=`perspective(1400px) rotateY(${(x*5).toFixed(2)}deg) rotateX(${(-y*5).toFixed(2)}deg) translateY(-4px) scale(1.008)`;});});
  art.addEventListener('pointerleave',()=>{cancelAnimationFrame(raf);tilt.style.transform='';});
 }
 // guide
 const stage=document.getElementById('mm-stage'),list=document.getElementById('mm-steps');
 if(!stage||!list)return;
 const scenes=[...stage.querySelectorAll('.g-sc')],btns=[...list.querySelectorAll('button')];
 const DUR=[5600,7600,6200,10400];let sub=0;
 let i=-1,timer=0,visible=false;
 function show(n){
  i=(n+btns.length)%btns.length;clearTimeout(sub);
  scenes.forEach((s,k)=>{if(k!==i)s.classList.remove('on');});
  const s=scenes[i];s.classList.remove('on');void s.offsetWidth;s.classList.add('on');
  /* the last step shows two scenes: the menu, then the chat */
  if(i===3){scenes[4]&&scenes[4].classList.remove('on');sub=setTimeout(()=>{s.classList.remove('on');const c=scenes[4];if(c){void c.offsetWidth;c.classList.add('on');}},4300);}else if(scenes[4])scenes[4].classList.remove('on');
  btns.forEach((b,k)=>{b.classList.remove('cur2');if(k===i){void b.offsetWidth;b.style.setProperty('--dur',DUR[i]+'ms');b.classList.add('cur2');b.setAttribute('aria-current','step');}else b.removeAttribute('aria-current');});
  clearTimeout(timer);if(visible)timer=setTimeout(()=>show(i+1),DUR[i]);
 }
 btns.forEach((b,k)=>b.addEventListener('click',()=>show(k)));
 const io2=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible){if(i<0)show(0);else{clearTimeout(timer);show(i);}}else{clearTimeout(timer);clearTimeout(sub);}},{threshold:.35});
 io2.observe(stage);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);clearTimeout(sub);}else if(visible){show(i);}});
 // first frame so nothing is blank before it scrolls into view
 scenes[0].classList.add('on');

 // demo clip: autoplays muted and loops, only while it is on screen (no controls)
 const clip=document.getElementById('mm-clip');
 if(clip){
  clip.muted=true;
  /* phones and tablets get the lighter 854px copy of the clip (about 0.5 MB instead of 1.4 MB); it still starts only when scrolled to */
  if(matchMedia('(max-width:760px),(hover:none) and (pointer:coarse)').matches){const s=clip.querySelector('source');if(s)clip.src=s.getAttribute('src').replace('-demo.mp4','-demo-m.mp4');}
  if(reduce){clip.removeAttribute('autoplay');clip.pause();}
  else{
   /* the clip waits until the page itself has finished loading, so its download never competes with the styles and scripts */
   const arm=()=>{
    if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){const p=clip.play();if(p&&p.catch)p.catch(()=>{});}else clip.pause();}),{threshold:.2}).observe(clip);
    else{const p=clip.play();if(p&&p.catch)p.catch(()=>{});}
   };
   if(document.readyState==='complete')arm();else addEventListener('load',arm,{once:true});
  }
 }
})();
