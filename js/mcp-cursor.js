/* Wrapline MCP for Maya page: a cursor that moves like a hand. It works the menu picture and the delete pop-up, and the setup guide.
   Paths are gentle curves with a soft start and stop; targets are measured on every frame, so it always lands on the control. Runs only while on screen. */
(()=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
 const ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l15 9-6.5 1.6L9 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg><i></i>';
 const ease=t=>t*t*t*(10+t*(6*t-15)); // the speed curve of a real hand: slow, fast, slow
 function Cursor(box,el){
  let x=0,y=0,run=0;const put=()=>{el.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;};
  const at=(t,fx,fy)=>{const b=box.getBoundingClientRect(),r=t.getBoundingClientRect();return[r.left-b.left+r.width*fx,r.top-b.top+r.height*fy];};
  const self={
   stop(){run++;el.classList.remove('show','press');},
   token(){return run;},
   wait:ms=>{const me=run;return new Promise((ok,no)=>setTimeout(()=>me===run?ok():no(0),ms));},
   place(t,fx,fy){[x,y]=at(t,fx,fy);put();el.classList.add('show');},
   hide(){el.classList.remove('show');},
   go(t,fx=.5,fy=.5,bend=.14){const me=run,sx=x,sy=y,t0=performance.now(),[ex,ey]=at(t,fx,fy),dist=Math.hypot(ex-sx,ey-sy),ms=Math.min(1250,Math.max(430,300+165*Math.log2(1+dist/16)));
    return new Promise((ok,no)=>{(function f(now){if(me!==run)return no(0);const k=Math.min(1,Math.max(0,(now-t0)/ms)),e=ease(k),[gx,gy]=at(t,fx,fy),dx=gx-sx,dy=gy-sy,s=Math.sin(Math.PI*e)*bend;
     x=sx+dx*e-dy*s;y=sy+dy*e+dx*s;put();k<1?requestAnimationFrame(f):ok();})(t0);});},
   async click(){el.classList.remove('press');void el.offsetWidth;el.classList.add('press');await self.wait(130);},
  };return self;}
 /* on screen and the tab in view: play; otherwise stop */
 function whileSeen(box,play,stop,part){let seen=false,on=false;const upd=()=>{const want=seen&&!document.hidden;if(want===on)return;on=want;on?play():stop();};
  new IntersectionObserver(es=>{seen=es[es.length-1].isIntersecting;upd();},{threshold:part}).observe(box);document.addEventListener('visibilitychange',upd);}

 /* ---- the menu section ---- */
 (()=>{const ui=document.querySelector('.mm-ui');if(!ui)return;const menu=ui.querySelector('.mm-shot:not(.mm-shot-q)'),pop=ui.querySelector('.mm-shot-q'),items=[...ui.querySelectorAll('.mm-items>div')];if(!menu||!pop||items.length<4)return;
  const wrap=(fig,html)=>{const w=document.createElement('div');w.className='mm-live';const im=fig.querySelector('img');fig.insertBefore(w,im);w.appendChild(im);w.insertAdjacentHTML('beforeend',html);return w;};
  const m=wrap(menu,'<b class="mc-row" style="top:20.2%"></b><b class="mc-row" style="top:29.75%"></b><b class="mc-row" style="top:42.65%"></b><b class="mc-row" style="top:55.6%"></b><b class="mc-sw" style="top:31.5%"><i></i></b><b class="mc-sw on" style="top:44.43%"><i></i></b>');
  const q=wrap(pop,'<b class="mc-bt mc-keep"></b><b class="mc-bt mc-del"></b>');
  const rows=[...m.querySelectorAll('.mc-row')],sw=[...m.querySelectorAll('.mc-sw')],keep=q.querySelector('.mc-keep'),del=q.querySelector('.mc-del');
  const el=document.createElement('span');el.className='mc-cur';el.setAttribute('aria-hidden','true');el.innerHTML=ARROW;ui.appendChild(el);const c=Cursor(ui,el);
  const light=n=>{rows.forEach((r,k)=>r.classList.toggle('lit',k===n));items.forEach((d,k)=>d.classList.toggle('lit',k===n));ui.classList.toggle('mc-on',n>=0);};
  const reset=()=>{light(-1);sw[0].classList.remove('on');sw[1].classList.add('on');keep.classList.remove('lit','down');del.classList.remove('lit');q.classList.remove('gone');};
  async function round(){
   reset();c.place(m,.78,1.06);await c.wait(500);
   await c.go(rows[0],.42,.55);light(0);await c.wait(1250);
   await c.go(sw[0],.55,.6,-.12);light(1);await c.wait(320);await c.click();sw[0].classList.add('on');await c.wait(1500);
   await c.go(sw[1],.5,.6,.1);light(2);await c.wait(320);await c.click();sw[1].classList.remove('on');await c.wait(1100);await c.click();sw[1].classList.add('on');await c.wait(1250);
   await c.go(rows[3],.5,.55,-.16);light(3);await c.wait(1450);light(-1);
   /* side by side the cursor travels over to the pop-up; on smaller screens, where the pop-up is below, it appears there */
   const a=m.getBoundingClientRect(),b=q.getBoundingClientRect();
   if(b.left<a.right){c.hide();await c.wait(450);c.place(q,.5,1.12);await c.wait(300);}
   await c.go(del,.5,.62,.1);del.classList.add('lit');await c.wait(850);del.classList.remove('lit');
   await c.go(keep,.52,.6,-.18);keep.classList.add('lit');await c.wait(380);await c.click();keep.classList.add('down');await c.wait(160);keep.classList.remove('down');q.classList.add('gone');await c.wait(420);c.hide();await c.wait(700);
   q.classList.remove('gone');keep.classList.remove('lit');await c.wait(1100);}
  whileSeen(ui,async()=>{try{for(;;)await round();}catch(e){if(e!==0)throw e;}},()=>{c.stop();reset();},.25);
 })();

 /* ---- the setup guide: the cursor opens the start file, then the bridge ---- */
 (()=>{const stage=document.getElementById('mm-stage');if(!stage)return;
  const add=(sel,play)=>{const sc=stage.querySelector(sel);if(!sc)return;const box=sc.querySelector('.g-win');sc.querySelectorAll('.g-cur').forEach(e=>e.remove());
   const el=document.createElement('span');el.className='mc-cur mc-in';el.innerHTML=ARROW;box.appendChild(el);const c=Cursor(box,el);let was=false;
   const clean=()=>{c.stop();sc.querySelectorAll('.mc-hit').forEach(e=>e.classList.remove('mc-hit'));};
   const upd=()=>{const on=sc.classList.contains('on');clean();if(on)play(c,sc,box).catch(e=>{if(e!==0)throw e;});};
   new MutationObserver(upd).observe(sc,{attributes:true,attributeFilter:['class']});upd();};
  add('.g-sc1',async(c,sc,box)=>{const f=sc.querySelector('.g-f1');c.place(box,.2,.9);await c.wait(1700);await c.go(sc.querySelector('.g-zip'),.6,.6);await c.wait(250);await c.go(f,.6,.6,-.14);f.classList.add('mc-hit');await c.wait(260);await c.click();await c.wait(60);await c.click();});
  add('.g-sc4',async(c,sc,box)=>{const s=sc.querySelector('.g-hl');c.place(box,.7,.72);await c.wait(150);await c.go(sc.querySelector('.g-cl'),.5,.6,-.12);await c.click();sc.querySelector('.g-dd').classList.add('mc-hit');await c.wait(520);await c.go(s,.55,.6,.12);s.classList.add('mc-hit');await c.wait(200);await c.click();sc.querySelector('.g-stat').classList.add('mc-hit');});
 })();
})();
