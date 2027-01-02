/* Wrapline MCP for Maya page: scroll reveals, icon tilt and the animated install guide. */
(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const root=document.documentElement;
 // reveal on scroll
 if(!reduce&&'IntersectionObserver' in window){
  const sel='.mm-q,.mm-facts>div,.mm-note,.mm-sh,.mm-guide,.mm-row,.mm-pc,.mm-good,.mm-pv>div,.mm-steps>li,.mm-fig-wide,.mm-shot,.mm-items>div,.mm-vt';
  const els=[...document.querySelectorAll(sel)];
  // headings: words rise out of a mask, one after another
  // headings fade up with their section as plain text, so the page translator always sees whole sentences and every heading stays on one line
  // in other languages a heading can come out longer than in English: keep it on one line by shrinking its size only as much as needed
  (()=>{const hs=[...document.querySelectorAll('.mm-sh h2')];let t=0;
   const fit=()=>{const en=(document.documentElement.lang||'en').slice(0,2)==='en';hs.forEach(h=>{h.style.fontSize='';h.style.whiteSpace='';if(en)return;h.style.whiteSpace='nowrap';const box=h.parentElement.clientWidth;let fs=parseFloat(getComputedStyle(h).fontSize);while(h.scrollWidth>box+1&&fs>12){fs-=1;h.style.fontSize=fs+'px';}});};
   const later=()=>{clearTimeout(t);t=setTimeout(fit,250);setTimeout(fit,1800);setTimeout(fit,4500);};
   if(window.AjoyLang&&AjoyLang.onChange)AjoyLang.onChange(later);/* a translation can arrive late: fit again each time a heading's words change */if(window.MutationObserver){let q=0;const mo=new MutationObserver(()=>{clearTimeout(q);q=setTimeout(fit,120);});hs.forEach(h=>mo.observe(h,{childList:true,characterData:true,subtree:true}));}addEventListener('resize',later,{passive:true});later();})();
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
  const L={win:{zip:'Wrapline_MCP_for_Maya_Windows.zip',start:'1_START_HERE_Windows.bat',rd:'READ_ME_Windows.txt'},mac:{zip:'Wrapline_MCP_for_Maya_Mac.zip',start:'1_START_HERE_Mac.command',rd:'READ_ME_Mac.txt'}}[main];
  document.querySelectorAll('[data-os-unzip]').forEach(e=>e.textContent=main==='mac'?'Double-click the zip to unzip it.':'Right-click the zip and choose Extract All.');
  document.querySelectorAll('[data-os-zip]').forEach(e=>e.textContent=L.zip);
  document.querySelectorAll('[data-os-start]').forEach(e=>e.textContent=L.start);
  document.querySelectorAll('[data-os-read]').forEach(e=>e.textContent=L.rd);})();
 // release data: version, date, download links and "What's new" come from one small file on GitHub; the page already holds the same values, so nothing jumps if the file is slow or missing
 (()=>{const URL_='https://raw.githubusercontent.com/imajoy/wrapline-maya-mcp/main/version.json',OK='https://github.com/imajoy/wrapline-maya-mcp/',KEY='mm-release-v1',TTL=5*60e3;
  const str=(v,n)=>typeof v==='string'&&v.length>0&&v.length<=n?v.trim():'';
  const link=v=>{const u=str(v,300);return u.indexOf(OK)===0&&!/[\s"'<>]/.test(u)?u:'';};
  function clean(d){if(!d||typeof d!=='object')return null;const o={};
   const ver=str(d.version,20);o.version=/^\d+\.\d+\.\d+$/.test(ver)?ver:'';
   const up=str(d.updated,10);o.updated=/^\d{4}-\d{2}-\d{2}$/.test(up)&&!isNaN(Date.parse(up))?up:'';
   o.windows=link(d.windows);o.mac=link(d.mac);o.release=link(d.release);
   o.whatsNew=Array.isArray(d.whatsNew)?d.whatsNew.map(x=>str(x,260)).filter(Boolean).slice(0,14):[];return o;}
  function apply(o){
   if(o.version)document.querySelectorAll('[data-mcp-v]').forEach(e=>{if(e.textContent!==o.version)e.textContent=o.version;});
   if(o.updated){const t=new Date(o.updated+'T00:00:00Z'),txt='Updated '+t.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});document.querySelectorAll('[data-mcp-date]').forEach(e=>{if(e.textContent!==txt)e.textContent=txt;});}
   document.querySelectorAll('[data-mcp-dl]').forEach(a=>{const u=o[a.dataset.mcpDl];if(u&&a.dataset.url!==u)a.dataset.url=u;});
   const rl=document.querySelector('[data-mcp-release]');if(rl&&o.release&&rl.getAttribute('href')!==o.release)rl.setAttribute('href',o.release);
   const ul=document.querySelector('[data-mcp-new]');
   if(ul&&o.whatsNew.length){const now=[...ul.children].map(li=>li.textContent.trim());
    if(now.length!==o.whatsNew.length||now.some((t,i)=>t!==o.whatsNew[i])){const fr=document.createDocumentFragment();o.whatsNew.forEach(t=>{const li=document.createElement('li');li.textContent=t;fr.appendChild(li);});ul.replaceChildren(fr);}}}
   // download buttons carry their address in data-url (no link address shows on hover); a click starts the download
  document.addEventListener('click',e=>{const bt=e.target.closest&&e.target.closest('[data-mcp-dl]');if(!bt)return;const u=bt.dataset.url;if(u&&u.indexOf(OK)===0)location.assign(u);});
 let cached=null;try{cached=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){}
  if(cached&&cached.d&&Date.now()-cached.t<TTL){apply(clean(cached.d)||{whatsNew:[]});return;}
  if(!window.fetch)return;
  const ac=window.AbortController?new AbortController():null,tm=setTimeout(()=>ac&&ac.abort(),5000);
  fetch(URL_,ac?{signal:ac.signal}:{}).then(r=>r.ok?r.json():Promise.reject()).then(d=>{clearTimeout(tm);const o=clean(d);if(!o)return;apply(o);try{localStorage.setItem(KEY,JSON.stringify({t:Date.now(),d:d}));}catch(e){}}).catch(()=>{});})();
 // 3D scroll: sections tilt up out of depth as they arrive and lean back as they leave; the video panel tips away as you scroll past it. Everything is flat again whenever it sits in the middle of the screen
 (()=>{if(reduce)return;if(window.CSS&&CSS.supports&&CSS.supports('animation-timeline:view()'))return;const items=[...document.querySelectorAll('.mm-main .mm-sec,.mm-main .mm-band>.mm-wrap,.mm-main .mm-foot,.mm-main .mm-tilt')].map(el=>({el,y:0,h:0,k:'',hero:el.classList.contains('mm-tilt')}));if(!items.length)return;
  let vh=innerHeight,small=innerWidth<=700,raf=0;
  const measure=()=>{vh=innerHeight;small=innerWidth<=700;items.forEach(it=>{it.el.style.transform='';it.k='';const r=it.el.getBoundingClientRect();it.y=r.top+scrollY;it.h=r.height;});draw();};
  const ease=t=>t*t*(3-2*t),clamp=t=>Math.max(0,Math.min(1,t)),r1=v=>Math.round(v*100)/100;
  function draw(){raf=0;const sy=scrollY,doc=document.documentElement.scrollHeight,atEnd=sy>=doc-vh-6,amp=small?10:18,depth=small?80:170,out=small?6:11;
   items.forEach(it=>{let rx=0,tz=0,sc=1,org='50% 0',on=false;
    if(it.hero){const u=clamp((sy-it.y*.2)/(vh*.9));if(u>0){on=true;org='50% 100%';const e=ease(u);rx=-e*out*1.4;tz=-e*depth*.45;sc=1-e*.05;}}
    else{const t=atEnd?1:clamp((sy+vh*1.02-it.y)/(vh*.95));if(t<1){on=true;const e=ease(t);rx=(1-e)*amp;tz=-(1-e)*depth;sc=1-(1-e)*.05;}
     else if(!atEnd){const u=clamp((sy+vh*.35-(it.y+it.h))/(vh*.65));if(u>0){on=true;org='50% 100%';const e=ease(u);rx=-e*out;tz=-e*depth*.4;sc=1-e*.04;}}}
    const k=on?r1(rx)+'|'+Math.round(tz)+'|'+r1(sc)+'|'+org:'';if(k===it.k)return;it.k=k;
    if(!on){it.el.style.transform='';it.el.style.transformOrigin='';return;}
    it.el.style.transformOrigin=org;it.el.style.transform='perspective(1300px) translate3d(0,0,'+Math.round(tz)+'px) rotateX('+r1(rx)+'deg) scale('+r1(sc)+')';});}
  const tick=()=>{if(!raf)raf=requestAnimationFrame(draw);};
  addEventListener('scroll',tick,{passive:true});
  let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(measure,150);},{passive:true});
  addEventListener('load',()=>setTimeout(measure,300));if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>setTimeout(measure,100));
  if(window.ResizeObserver){let last=document.body.scrollHeight;new ResizeObserver(()=>{const h=document.body.scrollHeight;if(Math.abs(h-last)>40){last=h;clearTimeout(rt);rt=setTimeout(measure,200);}}).observe(document.body);}
  measure();})();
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
  /* the last step shows two scenes: Maya connecting by itself, then the chat */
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
/* arriving from /maya-mcp-2025 and the like: scroll to the versions, then keep the address clean */
if(location.hash==='#versions')addEventListener('load',()=>setTimeout(()=>{const e=document.getElementById('versions');if(e&&scrollY<200)e.scrollIntoView();history.replaceState(history.state,'',location.pathname+location.search);},900),{once:true});
