/* Home page: use-case demo for Wrapline MCP for Maya. Loops while on screen, jumps when a use case is chosen. */
(()=>{
 const stage=document.getElementById('hu-stage'),list=document.getElementById('hu-list');
 if(!stage||!list)return;
 const sc=[...stage.querySelectorAll('.hu-s')],bt=[...list.querySelectorAll('button')],DUR=[6800,7400,8200];
 let i=-1,t=0,vis=false;
 function show(n){
  i=(n+sc.length)%sc.length;
  sc.forEach((s,k)=>{if(k!==i)s.classList.remove('on');});
  const s=sc[i];s.classList.remove('on');void s.offsetWidth;s.classList.add('on');
  bt.forEach((b,k)=>{b.classList.remove('cu');if(k===i){void b.offsetWidth;b.style.setProperty('--dur',DUR[i]+'ms');b.classList.add('cu');b.setAttribute('aria-current','true');}else b.removeAttribute('aria-current');});
  clearTimeout(t);if(vis)t=setTimeout(()=>show(i+1),DUR[i]);
 }
 bt.forEach((b,k)=>b.addEventListener('click',()=>show(k)));
 new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis){if(i<0)show(0);else{clearTimeout(t);show(i);}}else clearTimeout(t);},{threshold:.35}).observe(stage);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(t);else if(vis)show(i);});
 sc[0].classList.add('on');
})();

(()=>{
 const v=document.getElementById('hm-clip');if(!v)return;
 v.muted=true;
 /* phones and tablets get the lighter 854px copy of the clip (about 0.5 MB instead of 1.4 MB); it still starts only when scrolled to */
 if(matchMedia('(max-width:760px),(hover:none) and (pointer:coarse)').matches){const s=v.querySelector('source');if(s)v.src=s.getAttribute('src').replace('-demo.mp4','-demo-m.mp4');}
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){v.removeAttribute('autoplay');v.pause();return;}
 new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){v.preload='auto';const p=v.play();if(p&&p.catch)p.catch(()=>{});}else v.pause();}),{threshold:.25,rootMargin:'120px 0px'}).observe(v);
})();

(()=>{ /* clip follows the pointer with a soft tilt (mouse only) */
 const art=document.querySelector('.hm-art'),f=art&&art.querySelector('.hm-clip');
 if(!f||matchMedia('(prefers-reduced-motion:reduce)').matches||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
 let raf=0;
 art.addEventListener('pointermove',e=>{const r=art.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{f.style.transform=`perspective(1100px) rotateY(${(x*8).toFixed(2)}deg) rotateX(${(-y*8).toFixed(2)}deg) translateY(-4px) scale(1.012)`;});});
 art.addEventListener('pointerleave',()=>{cancelAnimationFrame(raf);f.style.transform='';});
})();
