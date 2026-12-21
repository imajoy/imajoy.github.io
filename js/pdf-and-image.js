/* PDF & Image page. Everything that changes between releases is read live; nothing about a version is written in the page.
   - latest release   : GitHub releases/latest  -> tag_name "build-N", name "PDF & Image 1.0 (build N)", published_at
   - what's new       : whatsnew.json in the app's repo
   Both answers are kept in sessionStorage for 10 minutes (so GitHub's request limit is never reached) and the last good answer is also kept in localStorage,
   so a failed request shows the last saved values and never an error. All text from the files goes in with textContent only. */
(()=>{
 'use strict';
 const REL='https://api.github.com/repos/imajoy/pdf-and-image/releases/latest';
 const NEW='https://raw.githubusercontent.com/imajoy/pdf-and-image/main/whatsnew.json';
 const DL_OK='https://github.com/imajoy/pdf-and-image/';
 const TTL=10*60*1000;
 const root=document.documentElement;
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const $=(s,r=document)=>r.querySelector(s);
 const $$=(s,r=document)=>[...r.querySelectorAll(s)];

 /* ---------- download: the address stays out of the browser's hover bar ---------- */
 document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-pi-dl]');if(!b)return;
  const u=b.dataset.url;if(u&&u.indexOf(DL_OK)===0)location.assign(u);
 });

 /* ---------- storage helpers (never throw) ---------- */
 const ss={get(k){try{return JSON.parse(sessionStorage.getItem(k));}catch(e){return null;}},set(k,v){try{sessionStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
 const ls={get(k){try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};

 /* ---------- validation: only plain, bounded values get through ---------- */
 const str=(v,max)=>typeof v==='string'&&v.length<=max?v:null;
 function cleanRelease(j){
  if(!j||typeof j!=='object')return null;
  const name=str(j.name,120),vm=name&&/(\d{1,3}(?:\.\d{1,3}){1,3})/.exec(name);
  const d=str(j.published_at,40),ok=d&&!isNaN(Date.parse(d));
  if(!vm)return null;return {version:vm[1],published:ok?d:''};
 }
 function cleanNotes(j){
  if(!j||typeof j!=='object'||!Array.isArray(j.notes))return null;
  const out=[];
  for(const n of j.notes.slice(0,40)){
   if(!n||typeof n!=='object')continue;const bn=Number.isInteger(n.build)&&n.build>=0&&n.build<=999999?n.build:0;
   const items=Array.isArray(n.items)?n.items.map(x=>str(x,320)).filter(Boolean).slice(0,12):[];
   const title=str(n.title,120)||'',date=str(n.date,20);
   out.push({build:bn,title,date:date&&/^\d{4}-\d{2}-\d{2}$/.test(date)?date:'',items});
  }
  out.sort((a,b)=>(b.date>a.date?1:b.date<a.date?-1:0)||b.build-a.build);
  return out.length?out:null;
 }

 /* ---------- fetch with a 10 minute cache and a last-good fallback ---------- */
 async function load(url,key,clean){
  const c=ss.get(key);
  if(c&&c.t&&Date.now()-c.t<TTL&&c.d)return c.d;
  try{
   const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),7000);
   const r=await fetch(url,{signal:ctl.signal});clearTimeout(t);
   if(!r.ok)throw new Error('http '+r.status);
   const d=clean(await r.json());if(!d)throw new Error('shape');
   ss.set(key,{t:Date.now(),d});ls.set(key,d);return d;
  }catch(e){
   if(c&&c.d)return c.d;
   return ls.get(key)||null;
  }
 }

 /* ---------- small DOM helpers ---------- */
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
 function fmtDate(iso){
  try{
   const d=new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso)?iso+'T12:00:00':iso);if(isNaN(d))return '';
   return new Intl.DateTimeFormat(navigator.language||undefined,{day:'numeric',month:'short',year:'numeric'}).format(d);
  }catch(e){return '';}
 }
 const label=r=>'Version '+r.version;

 /* ---------- hero line + sub line + structured data ---------- */
 function showRelease(r){
  const meta=$('[data-pi-meta]');
  if(!r){if(meta)meta.classList.add('none');return;}
  const date=r.published?fmtDate(r.published):'';
  const line=label(r)+(date?' · Updated '+date:'');
  if(meta){const real=$('.pi-real',meta);if(real)real.textContent=line;meta.classList.add('ready');}
  const sub=$('[data-pi-sub]');if(sub){sub.textContent=line;}
  const ld=$('#pi-ld');
  if(ld&&r.version){try{const j=JSON.parse(ld.textContent);const n=(j['@graph']||[j]).find(x=>x['@type']==='SoftwareApplication');if(n){n.softwareVersion=r.version;if(r.published)n.dateModified=r.published;ld.textContent=JSON.stringify(j);}}catch(e){}}
  fitAll();
 }

 /* ---------- what's new ---------- */
 function entry(n,isLatest){
  const art=el('article',isLatest?'pi-entry-latest':'pi-entry');
  const head=el('div','pi-entry-head');
  if(n.title)head.append(el('h3',null,n.title));
  const f=n.date?fmtDate(n.date):'';
  if(f){const t=el('time',null,f);t.dateTime=n.date;head.append(t);}
  art.append(head);
  if(n.items.length){const ul=el('ul','pi-list');n.items.forEach(x=>ul.append(el('li',null,x)));art.append(ul);}
  return art;
 }
 function swap(box,build){
  /* the box eases from its placeholder height to the real height, so nothing below it jumps */
  const from=box.offsetHeight;
  box.style.height=from+'px';box.style.overflow='hidden';
  build();
  const to=box.scrollHeight;
  if(reduce||from===to){box.style.height='';box.style.overflow='';return;}
  box.style.transition='height .8s cubic-bezier(.16,1,.3,1)';
  requestAnimationFrame(()=>{box.style.height=to+'px';});
  const done=()=>{box.style.transition='';box.style.height='';box.style.overflow='';box.removeEventListener('transitionend',done);};
  box.addEventListener('transitionend',done);setTimeout(done,1000);
 }
 function showNotes(notes){
  const card=$('[data-pi-card]'),wrap=$('[data-pi-new]');if(!card||!wrap)return;
  if(!notes){
   swap(card,()=>{card.replaceChildren(Object.assign(el('p','pi-fallback','Release notes are on '),{}));const p=card.firstChild;const a=el('a',null,'GitHub');a.href='https://github.com/imajoy/pdf-and-image/releases';a.rel='noopener';p.append(a,'.');});
   return;
  }
  swap(card,()=>{card.replaceChildren(entry(notes[0],true));});
  const older=notes.slice(1);
  if(!older.length)return;
  const btn=el('button','pi-more');btn.type='button';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','pi-older');
  btn.append(el('span',null,'Earlier updates'));
  btn.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>');
  const panel=el('div','pi-older');panel.id='pi-older';
  const inner=el('div');older.forEach(n=>inner.append(entry(n,false)));panel.append(inner);
  panel.setAttribute('aria-hidden','true');
  inner.querySelectorAll('a,button').forEach(x=>x.tabIndex=-1);
  btn.addEventListener('click',()=>{
   const open=btn.getAttribute('aria-expanded')!=='true';
   btn.setAttribute('aria-expanded',String(open));panel.classList.toggle('open',open);panel.setAttribute('aria-hidden',String(!open));
  });
  wrap.append(btn,panel);
 }

 /* ---------- one line per heading / short sentence, in every language ---------- */
 let ft=0;
 function fitOne(e){
  e.style.fontSize='';
  const en=(root.lang||'en').slice(0,2)==='en',small=matchMedia('(max-width:1024px)').matches;
  if(en&&!small)return;
  const box=e.clientWidth;if(!box)return;
  let fs=parseFloat(getComputedStyle(e).fontSize),n=0;
  while(e.scrollWidth>box+1&&fs>10&&n++<60){fs-=.5;e.style.fontSize=fs+'px';}
 }
 function fitAll(){
  $$('.pi-sh h2,.pi-det-head h2,.pi-det-list h3,.pi-sub,.pi-copy h1,.pi-small,.pi-help li,.pi-meta,.pi-soon').forEach(e=>{e.style.whiteSpace='nowrap';fitOne(e);});
  const one=matchMedia('(max-width:700px)').matches;
  $$('.pi-feats p').forEach(e=>{e.style.whiteSpace=one?'nowrap':'';e.style.fontSize='';if(one)fitOne(e);});
 }
 const later=()=>{clearTimeout(ft);ft=setTimeout(fitAll,220);setTimeout(fitAll,1800);setTimeout(fitAll,4500);setTimeout(fitAll,8000);};
 addEventListener('resize',later,{passive:true});
 if(window.AjoyLang&&AjoyLang.onChange)AjoyLang.onChange(later);
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitAll);
 try{let mt=0;new MutationObserver(()=>{clearTimeout(mt);mt=setTimeout(fitAll,120);}).observe(document.querySelector('.pi-main')||document.body,{childList:true,subtree:true,characterData:true});}catch(_){}

 /* ---------- motion ---------- */
 (()=>{
  const els=$$('[data-pi]');
  els.forEach(e=>{const sib=[...e.parentElement.children].filter(c=>c.hasAttribute('data-pi'));e.style.setProperty('--d',Math.min(sib.indexOf(e),8)*70+'ms');});
  root.classList.add('pi-js');
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}}),{rootMargin:'0px 0px -6% 0px',threshold:.06});
  els.forEach(e=>io.observe(e));
  /* the paper stack floats only while it is on screen */
  const art=$('.pi-art');
  if(art&&!reduce){new IntersectionObserver(es=>es.forEach(en=>art.classList.toggle('live',en.isIntersecting))).observe(art);}
  /* the download button leans a little toward the pointer */
  if(!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
   $$('.pi-dlcol').forEach(zone=>{const dl=$('.pi-dl',zone);if(!dl)return;
    zone.addEventListener('pointermove',e=>{const r=dl.getBoundingClientRect();if(!r.width)return;const x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);if(Math.hypot(x,y)>150){dl.style.translate='';return;}dl.style.translate=(x*.22).toFixed(1)+'px '+(y*.3).toFixed(1)+'px';});
    zone.addEventListener('pointerleave',()=>{dl.style.translate='';});});
  }
 })();

 /* ---------- start: after the page is shown, so the loader never waits on GitHub ---------- */
 function start(){
  fitAll();later();
  load(REL,'pi-rel-v1',cleanRelease).then(showRelease);
  load(NEW,'pi-new-v1',cleanNotes).then(showNotes);
 }
 if(root.classList.contains('pg-ready')||!document.getElementById('pg-skel'))start();
 else{let go=false;const once=()=>{if(go)return;go=true;start();};document.addEventListener('ajoy:page-shown',once,{once:true});setTimeout(once,6000);}
 /* No right-click menu, drag-out or long-press save on the app pictures and the download button. */
 (()=>{const hit=t=>t&&t.closest&&t.closest('.pi-art,.pi-shot,.pi-dl,.pi-main img');
  document.addEventListener('contextmenu',e=>{if(hit(e.target))e.preventDefault();},true);
  document.addEventListener('dragstart',e=>{if(hit(e.target))e.preventDefault();},true);
  document.querySelectorAll('.pi-main img').forEach(i=>{i.draggable=false;});})();
})();
