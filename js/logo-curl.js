/* The Wrapline W for every loading screen: a straight line bends, crosses itself and settles into the logo. Plays once, then the real logo shape stays.
   Runs straight after the loader's <svg class="pl-mark">, so it starts with the first paint. A slow moment while the page loads only pauses it, it never skips.
   WLCurl.done(fn) calls fn when the drawing has finished (at once if nothing is playing), so a loader never lifts halfway through. */
(()=>{
if(window.WLCurl)return;
const NS='http://www.w3.org/2000/svg',W=39.8,HALO=1.603,N=200,MID=N/2,HA=Math.round(N*.585),R1=57.6,R2=48.8,Q=.573;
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
const path=(p,a,b)=>{a=Math.max(0,a);b=Math.min(N,b);if(b-a<.001)return'';const at=f=>{const i=Math.min(N-1,Math.floor(f)),k=f-i;return(p[i][0]+(p[i+1][0]-p[i][0])*k).toFixed(1)+' '+(p[i][1]+(p[i+1][1]-p[i][1])*k).toFixed(1);};let s='M'+at(a);for(let i=Math.floor(a)+1;i<b;i++)s+='L'+p[i][0].toFixed(1)+' '+p[i][1].toFixed(1);return s+'L'+at(b);};
const seg=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),io=v=>v<.5?8*v*v*v*v:1-Math.pow(-2*v+2,4)/2,soft=v=>.5-Math.cos(Math.PI*v)/2;
/* eases in with a small lean the other way, and settles with a small overshoot */
const spring=k=>{const q=2*k;return k<.5?q*q*(2.35*q-1.35)/2:((q-2)*(q-2)*(2.35*(q-2)+1.35)+2)/2;};
const LEN=1.72;let busy=0,queue=[],uid=0;
const flush=()=>{if(busy)return;const q=queue;queue=[];q.forEach(f=>f());};
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e;};
function play(svg,full){
 const logo=svg&&svg.querySelector('.pl-w');if(!logo||svg.dataset.curl)return;svg.dataset.curl='1';
 const still=()=>{logo.style.animation='none';logo.style.opacity='1';};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){still();return;}
 let g=null,ended=false;
 const end=()=>{if(ended)return;ended=true;still();g&&g.remove();busy--;flush();};
 busy++;setTimeout(end,3200);
 try{
  if(!P)build();
  /* the full pace on the first page of a visit, a quicker one on the next pages */
  let pace=1;if(!full)try{if(sessionStorage.getItem('wl.curl'))pace=1.55;else WLCurl.first=performance.now();sessionStorage.setItem('wl.curl','1');}catch(e){}
  logo.style.animation='none';logo.style.opacity='0';
  g=el('g',{fill:'none',stroke:'#fff','stroke-linecap':'round','stroke-linejoin':'round'},svg);
  const id='wlc'+(uid++),m=el('mask',{id,maskUnits:'userSpaceOnUse',x:-60,y:-60,width:632,height:632},g);
  el('rect',{x:-60,y:-60,width:632,height:632,fill:'#fff',stroke:'none'},m);
  const halo=el('path',{stroke:'#000','stroke-linecap':'butt'},m),under=el('path',{},el('g',{mask:'url(#'+id+')'},g)),over=el('path',{},g);
  let t=0,last=0;
  const frame=n=>{if(ended)return;if(last)t+=Math.min(.034,(n-last)/1000)*pace;last=n;
   if(t>=LEN){end();return;}
   const r=MID*io(seg(t,.1,.56)),k=seg(t,.42,1.68),p=bend(spring(k)),w=15+(W-15)*soft(seg(t,.7,1.26));
   under.setAttribute('d',path(p,MID-r,Math.min(MID+r,MID+.5)));over.setAttribute('d',path(p,MID,MID+r));halo.setAttribute('d',path(p,HA,MID+r));
   under.setAttribute('stroke-width',w);over.setAttribute('stroke-width',w);halo.setAttribute('stroke-width',w*HALO);
   requestAnimationFrame(frame);};
  requestAnimationFrame(frame);
 }catch(e){end();}
}
window.WLCurl={play,done(f){queue.push(f);flush();},first:0};
document.querySelectorAll('.pl-mark').forEach(play);
})();
