/* The Wrapline logo while a page opens. Two drawings, both painted on their own thread so a busy, loading page can never make them stop or jump:
   - "w": a straight line bends, crosses itself and settles into the W (every loading screen and the sound notice),
   - "line": the long line and its two keys behind the name on the landing page.
   The same code runs twice: on the page it finds the logo and starts it, and as a worker (made from this very function, so nothing more is fetched) it does the painting. Browsers without that support paint on the page.
   WLCurl.done(fn) calls fn when the W is finished (at once if nothing is playing), so a loader never lifts halfway through. */
(function kit(){
const W=39.8,HALO=1.603,N=200,MID=N/2,HA=Math.round(N*.585),R1=57.6,R2=48.8,Q=.573,LEN=1.72;
let P=null,H,S;
const build=()=>{
 /* centre line of the logo, as one continuous stroke: stem, curve, diagonal, loop, diagonal, curve, stem */
 const parts=[['l',115.3,171.5,115.3,307.8],['a',172.9,307.8,R1,Math.PI,Q],['l',221.3,339,297,221.8],['a',256,195.3,R2,Q,-Math.PI-Q],['l',215,221.8,290.7,339],['a',339.1,307.8,R1,Math.PI-Q,0],['l',396.7,307.8,396.7,171.5]];
 const len=p=>p[0]==='l'?Math.hypot(p[3]-p[1],p[4]-p[2]):p[3]*Math.abs(p[5]-p[4]),T=parts.reduce((a,p)=>a+len(p),0);P=[];
 for(let i=0;i<=N;i++){let d=T*i/N,k=0;while(k<parts.length-1&&d>len(parts[k])){d-=len(parts[k]);k++;}const p=parts[k],f=Math.min(1,d/len(p));
  if(p[0]==='l')P.push([p[1]+(p[3]-p[1])*f,p[2]+(p[4]-p[2])*f]);else{const a=p[4]+(p[5]-p[4])*f;P.push([p[1]+p[3]*Math.cos(a),p[2]+p[3]*Math.sin(a)]);}}
 H=[];S=[];let q=null;
 for(let i=0;i<N;i++){const dx=P[i+1][0]-P[i][0],dy=P[i+1][1]-P[i][1];let h=Math.atan2(dy,dx);if(q!==null){while(h-q>Math.PI)h-=2*Math.PI;while(h-q<-Math.PI)h+=2*Math.PI;}q=h;H.push(h);S.push(Math.hypot(dx,dy));}
};
const bend=k=>{const a=[[0,0]];let x0=0,x1=0,y0=0,y1=0;for(let i=0;i<N;i++){const h=-Math.PI+(H[i]+Math.PI)*k,x=a[i][0]+Math.cos(h)*S[i],y=a[i][1]+Math.sin(h)*S[i];a.push([x,y]);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
 const z=Math.min(1,318/(x1-x0)),cx=(x0+x1)/2,cy=(y0+y1)/2;return a.map(q=>[256+(q[0]-cx)*z,256+(q[1]-cy)*z]);};
const seg=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),io=v=>v<.5?8*v*v*v*v:1-Math.pow(-2*v+2,4)/2,soft=v=>.5-Math.cos(Math.PI*v)/2,out=v=>1-Math.pow(1-v,4);
/* bends evenly from start to finish, then settles with a very small overshoot */
const spring=k=>soft(k)+.028*Math.sin(Math.PI*seg(k,.62,1))**2;
/* the same curves the page's own CSS uses */
const bez=(x1,y1,x2,y2)=>x=>{if(x<=0)return 0;if(x>=1)return 1;let a=0,b=1,t=x;for(let i=0;i<22;i++){const v=3*(1-t)*(1-t)*t*x1+3*(1-t)*t*t*x2+t*t*t;v<x?a=t:b=t;t=(a+b)/2;}return 3*(1-t)*(1-t)*t*y1+3*(1-t)*t*t*y2+t*t*t;};
const trace=(c,p,a,b)=>{a=Math.max(0,a);b=Math.min(N,b);if(b-a<.001)return false;const at=f=>{const i=Math.min(N-1,Math.floor(f)),k=f-i;return[p[i][0]+(p[i+1][0]-p[i][0])*k,p[i][1]+(p[i+1][1]-p[i][1])*k];};c.beginPath();c.moveTo(...at(a));for(let i=Math.floor(a)+1;i<b;i++)c.lineTo(p[i][0],p[i][1]);c.lineTo(...at(b));return true;};
const BLUE='#3D8BFF';
const scenes={
 w:{len:()=>LEN,paint(c,w,h,t){
  if(!P)build();const e=out(seg(t,0,.6)),z=.7+.3*e,s=w/512;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.globalAlpha=Math.min(1,e*1.4);c.setTransform(s*z,0,0,s*z,256*s*(1-z),256*s*(1-z));
  c.fillStyle=BLUE;c.beginPath();c.roundRect?c.roundRect(0,0,512,512,116):c.rect(0,0,512,512);c.fill();
  const r=MID*io(seg(t,.1,.56)),k=seg(t,.3,1.7),p=k>=1?P:bend(spring(k)),l=15+(W-15)*soft(seg(t,.7,1.26));
  c.lineJoin='round';c.lineCap='round';c.strokeStyle='#fff';c.lineWidth=l;if(trace(c,p,MID-r,Math.min(MID+r,MID+.5)))c.stroke();
  c.lineCap='butt';c.strokeStyle=BLUE;c.lineWidth=l*HALO;if(trace(c,p,HA,MID+r))c.stroke();
  c.lineCap='round';c.strokeStyle='#fff';c.lineWidth=l;if(trace(c,p,MID,MID+r))c.stroke();}},
 line:{len:o=>2.5*o.t,paint(c,w,h,t,o){
  const s=w/640,T=t/o.t,draw=(o.b1=o.b1||bez(.6,0,.2,1))(seg(T,.15,1.85)),ease=o.b2=o.b2||bez(.16,1,.3,1);
  c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,640,200);c.strokeStyle=c.fillStyle=o.color;c.lineWidth=3;c.lineCap='round';
  if(draw>0){if(!o.pts){o.pts=[];let L=0,q=[60,150];for(let i=0;i<=240;i++){const u=i/240,v=1-u,x=v*v*v*60+3*v*v*u*300+3*v*u*u*340+u*u*u*580,y=v*v*v*150+3*v*v*u*150+3*v*u*u*50+u*u*u*50;L+=Math.hypot(x-q[0],y-q[1]);q=[x,y];o.pts.push([x,y,L]);}}
   const end=o.pts[240][2]*draw;c.beginPath();c.moveTo(60,150);let a=o.pts[0];for(const b of o.pts){if(b[2]>end){const k=(end-a[2])/(b[2]-a[2]||1);c.lineTo(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k);break;}c.lineTo(b[0],b[1]);a=b;}c.stroke();}
  [[60,150,0],[580,50,1.6]].forEach(([x,y,d])=>{const e=ease(seg(T,d,d+.9));if(e<=0)return;c.save();c.translate(x,y);c.rotate(-Math.PI/2*(1-e));c.scale(e,e);c.beginPath();c.moveTo(0,-14);c.lineTo(14,0);c.lineTo(0,14);c.lineTo(-14,0);c.fill();c.restore();});}}
};
/* time only moves on with painted frames: a slow moment holds the drawing for a blink, it never skips ahead */
const wall=()=>performance.timeOrigin+performance.now();
function run(canvas,name,o,tell){
 const c=canvas.getContext('2d'),sc=scenes[name],len=sc.len(o),raf=self.requestAnimationFrame?f=>self.requestAnimationFrame(f):f=>setTimeout(()=>f(performance.now()),16);let t=0,last=0;
 const frame=n=>{if(last)t+=Math.min(.034,Math.max(0,(n-last)/1000))*(o.pace||1);else tell('start',wall());last=n;sc.paint(c,canvas.width,canvas.height,Math.min(t,len),o);t<len?raf(frame):tell('end');};raf(frame);
}
if(typeof document==='undefined'){
 let kit=null;self.onmessage=e=>{const d=e.data;if(d.canvas){kit=d;P||build();self.postMessage(['ready']);}else if(d.go&&kit)run(kit.canvas,kit.name,kit.o,(k,v)=>self.postMessage([k,v]));};return;
}
if(window.WLCurl)return;
const off=!!(window.Worker&&window.Blob&&HTMLCanvasElement.prototype.transferControlToOffscreen);let src='';
const thread=()=>new Worker(src=src||URL.createObjectURL(new Blob(['('+kit+')()'],{type:'text/javascript'})));
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
/* a page opened in a background tab waits: the drawing plays when the visitor actually looks at it */
const viewed=f=>{if(!document.hidden){f();return;}const g=()=>{if(document.hidden)return;document.removeEventListener('visibilitychange',g);f();};document.addEventListener('visibilitychange',g);};
/* paints a drawing on a canvas; begins only once the canvas is really on screen */
function paint(canvas,name,o,on){
 let over=false;const end=()=>{if(over)return;over=true;clearTimeout(cap);on('end');},shown=f=>requestAnimationFrame(()=>requestAnimationFrame(f));let cap=0;viewed(()=>{cap=setTimeout(end,4800);});
 const local=cv=>shown(()=>{try{run(cv,name,o,(k,v)=>k==='end'?end():on(k,v));}catch(e){end();}});
 if(!off){local(canvas);return()=>{};}
 let w=null;try{w=thread();const oc=canvas.transferControlToOffscreen();let ready=false,seen=false,gone=false;const go=()=>{if(ready&&seen&&!gone){gone=true;w.postMessage({go:1});}};
  w.onmessage=e=>{const [k,v]=e.data;if(k==='ready'){ready=true;go();}else if(k==='end')end();else on(k,v);};w.onerror=end;
  w.postMessage({canvas:oc,name,o},[oc]);shown(()=>{seen=true;go();});viewed(()=>setTimeout(()=>{if(!gone)end();},2200));
 }catch(e){end();}
 return()=>{w&&w.terminate();};
}
const sized=(cv,w,h)=>{const d=Math.min(3,devicePixelRatio||1);cv.width=Math.round(w*d);cv.height=Math.round(h*d);};
let busy=0,queue=[];const flush=()=>{if(busy)return;const q=queue;queue=[];q.forEach(f=>f());};
/* js/feel.js plays the logo sound in step with this */
const announce=(at,pace,sound='logo')=>{WLCurl.live={at,pace,sound};dispatchEvent(new Event('wl-logo'));};
function play(svg,opt){
 const logo=svg&&svg.querySelector('.pl-w'),tile=svg&&svg.querySelector('.pl-tile');if(!logo||svg.dataset.curl)return;svg.dataset.curl='1';
 const rest=()=>{logo.style.animation=tile.style.animation='none';logo.style.opacity=tile.style.opacity='1';svg.style.opacity='1';};
 if(still()){rest();return;}
 const {full=false,quiet=false}=opt||{};let pace=1;if(!full)try{if(sessionStorage.getItem('wl.curl'))pace=1.2;sessionStorage.setItem('wl.curl','1');}catch(e){}
 const box=document.createElement('span'),cv=document.createElement('canvas'),sz=+svg.getAttribute('width')||72,px=full?svg.getBoundingClientRect().width||sz:sz;
 box.style.cssText='display:grid;flex:none;width:'+px+'px;height:'+px+'px';cv.style.cssText=';grid-area:1/1;width:100%;height:100%;display:block';cv.setAttribute('aria-hidden','true');sized(cv,px,px);
 svg.before(box);svg.style.gridArea='1/1';svg.style.margin='0';svg.style.opacity='0';box.append(svg,cv);
 busy++;let stop=()=>{};
 stop=paint(cv,'w',{pace},(k,v)=>{if(k==='start'){if(!quiet&&!full)announce(v,pace);return;}
  rest();requestAnimationFrame(()=>requestAnimationFrame(()=>{cv.remove();stop();}));busy--;flush();});
}
/* the landing page's line; js/landing.js calls this when its intro starts */
function line(svg){
 if(!svg||still()||!off)return;const r=svg.getBoundingClientRect();if(!r.width)return;
 const cs=getComputedStyle(svg),t=parseFloat(cs.getPropertyValue('--t'))||1,color=getComputedStyle(svg.querySelector('.lx-ic-line')).stroke;
 const cv=document.createElement('canvas');cv.className=svg.getAttribute('class');cv.style.aspectRatio='640/200';cv.setAttribute('aria-hidden','true');sized(cv,r.width,r.width*200/640);
 svg.style.visibility='hidden';svg.after(cv);paint(cv,'line',{t,color},(k,v)=>{if(k==='start')announce(v,1/t,'landing');});
}
window.WLCurl={play,line,done(f){queue.push(f);flush();},live:null};
document.querySelectorAll('.pl-mark').forEach(s=>play(s));
})();
