/* Wrapline MCP for Maya page: scroll reveals, icon tilt and the animated install guide. */
(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const root=document.documentElement;
 // reveal on scroll
 if(!reduce&&'IntersectionObserver' in window){
  const sel='.mm-facts>div,.mm-note,.mm-sh,.mm-guide,.mm-row,.mm-pc,.mm-good,.mm-pv>div,.mm-steps>li,.mm-fig-wide';
  const els=[...document.querySelectorAll(sel)];
  // headings: words rise out of a mask, one after another
  document.querySelectorAll('.mm-sh h2').forEach(h=>{const t=h.textContent.trim().split(/\s+/);h.setAttribute('aria-label',t.join(' '));h.innerHTML=t.map((w,i)=>'<span class="mm-w" aria-hidden="true"><span style="--i:'+i+'">'+w+'</span></span>').join(' ');});
  els.forEach(e=>{e.dataset.mm='';const sib=[...e.parentElement.children].filter(c=>c.matches(sel));e.style.setProperty('--d',Math.min(sib.indexOf(e),5)*90+'ms');});
  root.classList.add('mm-js');
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
  els.forEach(e=>io.observe(e));
 }

 // download button leans toward the pointer a little
 (()=>{const dl=document.getElementById('mm-dl');if(!dl||reduce||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  const zone=dl.parentElement;zone.addEventListener('pointermove',e=>{const r=dl.getBoundingClientRect();const x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);const d=Math.hypot(x,y);if(d>150){dl.style.translate='';return;}dl.style.translate=(x*.22).toFixed(1)+'px '+(y*.3).toFixed(1)+'px';});
  zone.addEventListener('pointerleave',()=>{dl.style.translate='';});})();


 // scroll motion: progress line, hero panel settles as you leave it, ink panel grows in, back-to-top button
 (()=>{if(reduce)return;const bar=document.createElement('div');bar.className='mm-prog';bar.setAttribute('aria-hidden','true');
  const top=document.createElement('button');top.type='button';top.className='mm-top';top.setAttribute('aria-label','Back to top');top.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.append(bar,top);top.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
  const tilt=document.querySelector('.mm-tilt'),panel=document.querySelector('.mm-band>.mm-wrap');let t=0;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const run=()=>{t=0;const y=scrollY,H=document.documentElement.scrollHeight-innerHeight;
   bar.style.transform='scaleX('+(H>0?clamp(y/H,0,1):0)+')';
   top.classList.toggle('on',y>900);
   if(tilt){const sp=clamp(y/(innerHeight*.9),0,1);tilt.style.transform='translateY('+(sp*46).toFixed(1)+'px) scale('+(1-sp*.07).toFixed(4)+')';tilt.style.opacity=(1-sp*.25).toFixed(3);}
   if(panel){const r=panel.getBoundingClientRect(),k=clamp(1-(r.top-innerHeight*.35)/(innerHeight*.65),0,1);panel.style.transform='scale('+(.93+.07*k).toFixed(4)+')';}};
  addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(run)},{passive:true});addEventListener('resize',run);run();})();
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
 const DUR=[5600,7000,6200,6000,6600];
 let i=-1,timer=0,visible=false;
 function show(n){
  i=(n+scenes.length)%scenes.length;
  scenes.forEach((s,k)=>{if(k!==i)s.classList.remove('on');});
  const s=scenes[i];s.classList.remove('on');void s.offsetWidth;s.classList.add('on');
  btns.forEach((b,k)=>{b.classList.remove('cur2');if(k===i){void b.offsetWidth;b.style.setProperty('--dur',DUR[i]+'ms');b.classList.add('cur2');b.setAttribute('aria-current','step');}else b.removeAttribute('aria-current');});
  clearTimeout(timer);if(visible)timer=setTimeout(()=>show(i+1),DUR[i]);
 }
 btns.forEach((b,k)=>b.addEventListener('click',()=>show(k)));
 const io2=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible){if(i<0)show(0);else{clearTimeout(timer);show(i);}}else clearTimeout(timer);},{threshold:.35});
 io2.observe(stage);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);}else if(visible){show(i);}});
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
