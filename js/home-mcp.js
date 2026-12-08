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
