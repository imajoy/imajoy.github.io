/* Sound and haptics for a few moments that matter: a download starts, a payment is confirmed, sign-in works, a message is sent, the theme changes, something went wrong.
   Off until the visitor turns it on: a small notice asks once (never on checkout, payment or the confirmation page), and the choice can be changed in the profile menu or the footer.
   Every sound is made in the browser, so there is nothing to download. Phones that can vibrate do so; touchpads and mice with haptics join in where the browser has navigator.playHaptics.
   window.WLFeel { on(), set(bool), label, play(name) } */
(()=>{
if(window.WLFeel)return;
const KEY='wl-feel',ASKED='wl-feel-asked',root=document.documentElement;
const get=k=>{try{return localStorage.getItem(k);}catch(e){return null;}},put=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
const canFeel=typeof navigator.playHaptics==='function'||(!!navigator.vibrate&&matchMedia('(hover:none) and (pointer:coarse)').matches);
const label=canFeel?'Sound and haptics':'Sound';
const on=()=>get(KEY)==='on';
const LV={logo:3.4,download:2.6,success:3,sent:6,theme:6,error:3.1,tap:4.2,close:6,landing:3.1,payment:2.9,signin:3,coupon:3.2,attach:4.2,copy:5,open:6.5,plan:5,signout:3.4};
/* late and pace: the logo sound follows the drawing, so notes whose moment has passed are left out and the rest stay in time */
const synth=(c,bus,name,t,late=0,pace=1)=>{const when=at=>at/pace-late;const out=c.createGain();out.gain.value=LV[name];out.connect(bus);
 const tone=(f,at,d,g,o={})=>{at=when(at);if(at<-.03)return;at=Math.max(0,at);const e=c.createGain(),b=c.createBiquadFilter();b.type='lowpass';b.frequency.value=o.lp||3200;e.gain.setValueAtTime(0,t+at);e.gain.linearRampToValueAtTime(g,t+at+(o.a||.008));e.gain.exponentialRampToValueAtTime(.0001,t+at+d);b.connect(e).connect(out);
  [[1,1],[2,o.h??.18],[3.01,o.h3??.05]].forEach(([m,v])=>{const w=c.createOscillator(),k=c.createGain();k.gain.value=v;w.frequency.setValueAtTime(f*m,t+at);if(o.to)w.frequency.exponentialRampToValueAtTime(o.to*m,t+at+(o.gl||d));w.connect(k).connect(b);w.start(t+at);w.stop(t+at+d+.02);});};
 const air=(at,d,f0,f1,g)=>{at=when(at);d/=pace;if(at<-.03)return;at=Math.max(0,at);const n=Math.ceil(c.sampleRate*d),u=c.createBuffer(1,n,c.sampleRate),x=u.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=c.createBufferSource(),b=c.createBiquadFilter(),e=c.createGain();s.buffer=u;b.type='bandpass';b.Q.value=1.1;b.frequency.setValueAtTime(f0,t+at);b.frequency.exponentialRampToValueAtTime(f1,t+at+d);e.gain.setValueAtTime(0,t+at);e.gain.linearRampToValueAtTime(g,t+at+d*.55);e.gain.linearRampToValueAtTime(0,t+at+d);s.connect(b).connect(e).connect(out);s.start(t+at);};
 const tap=()=>tone(210,0,.055,.16,{to:95,a:.002,h:.3,h3:.12,lp:2400});
 ({logo(){air(.5,.62,420,2100,.11);tone(196,.62,.5,.07,{to:392,gl:.42,a:.12,lp:1400});tone(659.3,1.12,.9,.13);tone(987.8,1.24,1.2,.12);},
 download(){tap();tone(783.99,0,.22,.13);tone(523.25,.09,.5,.17);tone(130.8,.1,.22,.2,{to:87,h:.05,h3:0});},
 success(){tap();[523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,i*.085,.55+i*.17,.13));},
 sent(){tap();air(0,.3,700,3200,.1);tone(587.33,.1,.3,.1,{to:880,gl:.12});tone(1174.7,.24,.55,.08);},
 theme(){tone(1318.5,0,.07,.09,{lp:5000});tone(329.6,.012,.13,.13,{h:.08,h3:0});},
 error(){tap();tone(233.08,0,.2,.2,{lp:1100});tone(185,.13,.36,.2,{lp:1000});},
 tap(){tone(360,0,.11,.1,{to:215,gl:.05,a:.002,h:.28,h3:.08,lp:2400});tone(1250,0,.03,.03,{lp:5000});},
 close(){air(0,.17,1500,420,.05);tone(466.16,.01,.2,.06,{to:311.13,gl:.11,a:.006,lp:1700});},
 landing(){tone(1174.7,.03,.3,.06);tone(98,.1,2.2,.12,{a:.7,h:.35,h3:.12,lp:700});air(.2,1.5,260,2600,.09);[293.66,369.99,440,587.33].forEach((f,i)=>tone(f,.6+i*.2,1.3-i*.1,.06,{a:.03,lp:2000}));tone(146.83,1.62,1.7,.13,{h:.3,lp:1200});tone(739.99,1.62,1.5,.09);tone(1174.7,1.66,1.7,.08);},
 payment(){tap();tone(130.81,.02,1.2,.12,{h:.3,lp:900});[392,523.25,659.25].forEach((f,i)=>tone(f,.02+i*.1,.5,.1));[783.99,1046.5,1318.5].forEach(f=>tone(f,.38,1.5,.075,{a:.012}));tone(2093,.52,.9,.025);},
 signin(){tap();tone(440,0,.35,.12);tone(659.25,.13,.8,.13);},
 coupon(){tap();[1046.5,1318.5,1568].forEach((f,i)=>tone(f,i*.06,.28+i*.12,.085));},
 attach(){tone(260,0,.05,.12,{to:140,a:.002,lp:1800});tone(520,.07,.2,.09,{to:660,gl:.05});},
 copy(){tone(1046.5,0,.05,.07,{lp:4200});tone(1396.9,.07,.12,.07,{lp:4200});},
 open(){air(0,.2,500,1700,.05);tone(349.23,.03,.22,.05,{to:440,gl:.1,a:.02,lp:1600});},
 plan(){tone(740,0,.05,.08,{lp:3600});tone(293.66,.008,.1,.1,{h:.1,h3:0});},
 signout(){tone(659.25,0,.3,.1);tone(440,.12,.6,.11,{lp:2200});}})[name]();
};
const makeBus=c=>{const m=c.createGain(),z=c.createDynamicsCompressor(),r=c.createConvolver(),w=c.createGain(),n=Math.round(c.sampleRate*.9),b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const x=b.getChannelData(k);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.6);}r.buffer=b;z.threshold.value=-9;z.knee.value=8;z.ratio.value=8;z.attack.value=.003;z.release.value=.16;w.gain.value=.14;m.gain.value=.8;m.connect(z);m.connect(r).connect(w).connect(z);z.connect(c.destination);return m;};
/* effect name, strength, vibration pattern */
const TOUCH={logo:['align',.8,12],download:['tick',1,14],success:['success',1,[14,50,24]],sent:['align',.9,12],theme:['tick',.7,8],error:['error',1,[28,60,28]],payment:['success',1,[14,50,14,50,30]],signin:['success',.8,[12,40,16]],signout:['align',.6,10],coupon:['success',.8,[10,36,14]],attach:['align',.8,12],copy:['tick',.7,9],plan:['tick',.7,8],close:['tick',.6,8]};
let ctx=null,bus=null;const lastAt={};
const feel=n=>{const [name,power,beat]=TOUCH[n]||[];if(!name)return;try{if(navigator.playHaptics){try{navigator.playHaptics(name,power);}catch(e){navigator.playHaptics('align',power);}}else if(canFeel)navigator.vibrate(beat);}catch(e){}};
/* opened early, so the first sound of a page is not lost while the speakers wake up */
function wake(){if(!on())return false;try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();bus=makeBus(ctx);}if(ctx.state!=='running'){const p=ctx.resume();if(p&&p.catch)p.catch(()=>{});}return true;}catch(e){return false;}}
/* opt.start: the wall-clock moment the logo drawing began; opt.pace: how fast it runs */
function play(name,opt){
 if(!on()||!(name in LV)||document.hidden)return;
 const asked=performance.now(),o=opt||{};if(asked-(lastAt[name]??-1e9)<(name==='tap'?90:500))return;lastAt[name]=asked;
 if(!o.quiet)feel(name);if(!wake())return;
 const go=()=>{if(ctx.state!=='running')return false;const late=o.start?Math.max(0,(performance.timeOrigin+performance.now()-o.start)/1000):0;
  if(!o.start&&performance.now()-asked>1500)return true;try{synth(ctx,bus,name,ctx.currentTime+.015,late,o.pace||1);}catch(e){}return true;};
 /* a browser may hold sound back until the first click or tap on a page; it then plays as soon as it is let through */
 if(!go()){const f=()=>{if(go())ctx.removeEventListener('statechange',f);};ctx.addEventListener('statechange',f);setTimeout(()=>ctx.removeEventListener('statechange',f),1600);}
}
const subs=[];
function set(v){put(KEY,v?'on':'off');put(ASKED,'1');if(v)play('success');subs.forEach(f=>f());}
window.WLFeel={on,set,label,play};

/* ---- the moments ---- */
let touched=-1e9,clicked=-1e9;
const touch=()=>{touched=performance.now();wake();};
['pointerdown','pointerup','touchend','keydown'].forEach(k=>addEventListener(k,touch,{capture:true,passive:true}));
const CLOSE='[data-x],[data-close],.acct-close,.guest-close,.offer-close,.coffee-x-btn,.bc-x,.sd-x,.pmx-x,.ot-x,.ob-x,.lng-x,[aria-label^="Close"],[aria-label^="Dismiss"]';
let pressed=null;const since=n=>performance.now()-(lastAt[n]??-1e9);
document.addEventListener('click',e=>{clicked=performance.now();const t=e.target;if(!t||!t.closest)return;pressed=t;
 if(t.closest('[data-pi-dl],[data-mcp-dl],a[download]')){play('download');return;}
 if(!e.isTrusted)return;
 const b=t.closest('button,a[href],summary,[role=button],[role=tab],[role=menuitem],.btn');if(!b||b.disabled||b.getAttribute('aria-disabled')==='true')return;
 if(b.matches(CLOSE)){play('close');return;}
 /* these have a sound of their own */
 if(b.matches('.pmx-btn,[data-theme-set],[data-feel-set],[data-bill],.wlf-y,.wlf-foot'))return;
 play('tap');},true);
/* plan and billing choices */
document.addEventListener('click',e=>{const b=e.isTrusted&&e.target.closest&&e.target.closest('[data-bill][aria-pressed=false]');if(b)play('plan');},true);
document.addEventListener('change',e=>{const n=e.target;if(!n.matches)return;
 if(n.matches('input[type=file]')){if(n.files&&n.files.length)added();}else if(e.isTrusted&&n.matches('input[type=radio],select')&&/plan|bill/i.test(n.name||n.id))play('plan');else if(e.isTrusted&&n.matches('input[type=radio],input[type=checkbox],select'))play('tap');},true);
/* a file that is turned down only gets the error sound */
const added=()=>setTimeout(()=>{if(performance.now()-(lastAt.error??-1e9)>400)play('attach');},90);
document.addEventListener('drop',e=>{if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length&&e.target.closest&&e.target.closest('form'))added();},true);
try{const C=Clipboard.prototype,w=C.writeText;C.writeText=function(...a){const p=w.apply(this,a);p.then(()=>play('copy'),()=>{});return p;};}catch(e){}
let theme=root.getAttribute('data-theme')||'light';
new MutationObserver(l=>{const now=performance.now();
 for(const m of l){const n=m.target;
  if(m.attributeName==='data-theme'){if(n===root){const v=root.getAttribute('data-theme')||'light';if(v!==theme){theme=v;if(now-clicked<1500)play('theme');}}}
  else if(m.attributeName==='open'){if(n.nodeName==='DIALOG'){if(n.open){if(now-touched<3000)play('open');}else if(now-touched<1200&&Math.min(since('signin'),since('signout'),since('success'),since('open'))>900)play('close');}}
  else if(m.attributeName==='aria-expanded'){if(n.matches('.pmx-btn')&&now-touched<900){if(n.getAttribute('aria-expanded')==='true')play('open');else if(!(pressed&&pressed.closest('.pmx-item')))play('close');}}
  else if(m.attributeName==='data-state'){if(n.dataset.state==='sent'&&n.matches('button'))play('sent');}
  else if(m.attributeName==='aria-invalid'){if(n.getAttribute('aria-invalid')==='true'&&now-touched<30000&&n.getClientRects().length)play('error');}
  else if(m.attributeName==='data-error'){if(n.dataset.error==='false'&&/coupon/i.test(n.id)&&now-touched<30000)setTimeout(()=>{if(/applied/i.test(n.textContent)&&!/^no\b|removed/i.test(n.textContent.trim()))play('coupon');},30);if(n.dataset.error==='true'&&now-touched<30000)setTimeout(()=>{if(n.isConnected&&n.dataset.error==='true'&&n.textContent.trim()&&n.getClientRects().length)play('error');},30);}
  else if(m.attributeName==='data-ty-state'){if(n.dataset.tyState==='confirmed')paid();}
 }}).observe(root,{subtree:true,attributes:true,attributeFilter:['data-theme','data-state','data-error','data-ty-state','aria-invalid','open','aria-expanded']});
/* payment confirmed: once per order */
function paid(){const k='wl.paid:'+location.search;if(!/[?&]provider=/.test(location.search))return;try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');}catch(e){}const go=()=>play('payment');window.WLCurl?WLCurl.done(go):go();}
const signedIn=()=>{try{return !!JSON.parse(localStorage.getItem('ajoy.acct')||'null');}catch(e){return false;}};
let was=signedIn();addEventListener('ajoy-account-change',()=>{const s=signedIn();const now=performance.now();if(s&&!was&&now-touched<60000)play('signin');else if(!s&&was&&now-clicked<5000)play('signout');was=s;foot();});
/* the logo: starts with the drawing itself (js/logo-curl.js), or joins in if this file arrives a little later */
/* right after a payment the logo stays silent, so the payment sound is heard on its own */
let justPaid=false;try{justPaid=/[?&]provider=/.test(location.search)&&/thank-you/.test(location.pathname)&&!sessionStorage.getItem('wl.paid:'+location.search);}catch(e){}
let sung=0;const sing=()=>{const l=window.WLCurl&&WLCurl.live;if(!l||l.at===sung||justPaid)return;sung=l.at;play(l.sound||'logo',{start:l.at,pace:l.pace,quiet:true});};
if(on())wake();addEventListener('wl-logo',sing);sing();

/* ---- a small switch in the footer, only on pages without the profile menu ---- */
let sw=null;
function foot(){
 const f=document.querySelector('footer');if(!f)return;
 const want=get(KEY)!==null&&!document.querySelector('.pmx');
 if(!want){if(sw)sw.hidden=true;return;}
 if(!sw){sw=document.createElement('button');sw.type='button';sw.className='wlf-foot';sw.addEventListener('click',()=>set(!on()));f.append(sw);}
 sw.hidden=false;sw.setAttribute('aria-pressed',String(on()));sw.textContent=label+(on()?': on':': off');
}
subs.push(foot);

/* ---- the notice ---- */
const css=document.createElement('style');css.textContent=`
.wlf{position:fixed;left:50%;top:var(--wlf-top,92px);z-index:900;width:min(352px,calc(100vw - 28px));box-sizing:border-box;display:flex;gap:14px;padding:16px 18px 16px 16px;border-radius:22px;border:1px solid var(--line,#dfe3ec);background:var(--card,#fff);color:var(--ink,#0e1220);box-shadow:0 24px 60px -24px rgba(14,18,32,.38);font-family:inherit;text-align:left;opacity:0;visibility:hidden;transform:translate(-50%,-34px) scale(.96);transform-origin:50% 0;transition:transform .75s cubic-bezier(.16,1,.3,1),opacity .35s ease-out,visibility 0s}
.wlf.in{opacity:1;visibility:visible;transform:translate(-50%,0)}
.wlf.out{opacity:0;visibility:hidden;transform:translate(-50%,-26px) scale(.97);transition:transform .4s cubic-bezier(.5,0,.8,.4),opacity .3s ease-in,visibility 0s .4s}
html[data-theme=dark] .wlf{background:#17181d;border-color:rgba(255,255,255,.12);color:#f3f5fb;box-shadow:0 24px 60px -20px #000}
.wlf .pl-mark{width:44px;height:44px;flex:none;margin-top:1px}.wlf .pl-tile{animation:none}.wlf .pl-w{animation:none;opacity:1}
.wlf-t{flex:1;min-width:0}
.wlf p{margin:0;font-size:13.5px;line-height:1.5;color:var(--mute,#586072);white-space:nowrap;max-width:none}
html[data-theme=dark] .wlf p{color:#a9b2c8}
.wlf p.wlf-h{font-size:15.5px;font-weight:600;letter-spacing:-.01em;color:inherit}html[data-theme=dark] .wlf p.wlf-h{color:#f3f5fb}
.wlf-b{display:grid;grid-template-rows:1fr;transition:grid-template-rows .5s cubic-bezier(.16,1,.3,1),opacity .25s}.wlf-b>div{overflow:hidden;display:flex;gap:8px;min-height:0}
.wlf.ok .wlf-b{grid-template-rows:0fr;opacity:0;pointer-events:none}
.wlf button{all:unset;box-sizing:border-box;margin:12px 0 3px;height:38px;padding:0 18px;border-radius:999px;font-size:13.5px;font-weight:600;white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center;border:1px solid var(--line,#dfe3ec);transition:transform .45s cubic-bezier(.16,1,.3,1),background-color .3s}
.wlf button.wlf-y{background:var(--ink,#0e1220);color:var(--bg,#fff);border-color:transparent}html[data-theme=dark] .wlf button{border-color:rgba(255,255,255,.2)}html[data-theme=dark] .wlf button.wlf-y{background:#f3f5fb;color:#0e1220}
@media(hover:hover){.wlf button:hover{transform:scale(1.045)}}.wlf button:active{transform:scale(.94);transition-duration:.08s}
.wlf button:focus-visible,.wlf-foot:focus-visible{outline:2px solid #3d8bff;outline-offset:2px}
.wlf-foot{all:unset;display:block;width:max-content;max-width:100%;margin:18px auto 0;padding:8px 14px;font-size:13px;line-height:1.3;color:var(--mute,#586072);cursor:pointer;border-radius:999px;transition:color .3s,transform .45s cubic-bezier(.16,1,.3,1);grid-column:1/-1;flex-basis:100%;text-align:center}
.wlf-foot[hidden]{display:none}@media(hover:hover){.wlf-foot:hover{color:var(--ink,#0e1220);transform:translateY(-1px)}}.wlf-foot:active{transform:scale(.96)}
@media(prefers-reduced-motion:reduce){.wlf,.wlf.out{transform:translate(-50%,0);transition:opacity .2s,visibility 0s}.wlf-b,.wlf button,.wlf-foot{transition:none}}
@media print{.wlf,.wlf-foot{display:none}}`;document.head.append(css);
const start=()=>{if(document.querySelector('[data-ty-state=confirmed]'))paid();addEventListener('load',()=>setTimeout(foot,900));document.addEventListener('ajoy:profile-menu',foot);ask();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else setTimeout(start,0);
function ask(){
const path=location.pathname.replace(/\.html$/,'');
if(get(ASKED)||get(KEY)!==null||/\/(checkout|payment|thank-you)$/.test(path))return;
let card=null;WLFeel.asking=true;
const seen=q=>[...document.querySelectorAll(q)].some(e=>{const c=getComputedStyle(e);return e.getClientRects().length&&c.visibility!=='hidden'&&+c.opacity>.05;});
const clear=()=>!document.hidden&&!root.classList.contains('lx-intro-on')&&!root.classList.contains('pg-wait')&&!document.getElementById('lx-intro')&&!seen('dialog[open],.offer-toast,.pmx-menu,.pg-skel,.coffee');
/* every line stays on one line in every language: the text shrinks a little when it has to */
const fit=()=>card&&card.querySelectorAll('.wlf-t>p').forEach(e=>{e.style.fontSize='';let s=parseFloat(getComputedStyle(e).fontSize);while(e.scrollWidth>e.clientWidth+1&&s>9){s-=.5;e.style.fontSize=s+'px';}});
function show(){
 put(ASKED,'1');card=document.createElement('div');card.className='wlf';card.setAttribute('role','region');card.setAttribute('aria-label',label);
 card.innerHTML='<svg class="pl-mark" viewBox="0 0 512 512" width="72" height="72"><rect class="pl-tile" width="512" height="512" rx="116" fill="#3D8BFF"/><path class="pl-w" fill="#fff" d="M314.3 231.9L317.6 226L321.4 216.6L323.9 206.8L324.6 200.4L324.8 193.3L323.8 183.2L321.2 173.4L318.9 167.4L315.9 161.4L310.4 153.2L306.1 148.1L298.6 141.3L289.6 135.3L281.1 131.2L270.8 128.1L264.4 127L257.7 126.5L247.9 127L241.2 128.1L231.5 131L219.4 137L213.4 141.3L208.5 145.5L201.7 153L195.7 162.2L192.4 169.1L189.7 177L188 184.8L187.2 193L187.4 200.7L188.5 208.9L190.7 216.9L193.3 223.8L197.7 231.9L273.5 349.8L278.6 356.8L284.7 363.5L291.2 369.2L301.7 376L309.6 379.8L321.1 383.4L330.1 385L342.5 385.4L353.7 384.1L363 381.7L372.3 378L383.1 371.7L390.9 365.5L397.9 358.4L402.6 352.2L407.8 343.7L412.7 332.2L414.7 325L416.1 316.7L416.6 308.9L416.6 171.6L415.7 165.8L412.8 160L409.3 156.2L403.6 152.9L397.9 151.7L391.4 152.3L386 154.7L382.9 157.1L380.4 160L377.7 165.2L376.6 171.6L376.6 307.7L376.2 313.2L374.3 320.9L370.8 327.9L365.5 334.5L359.9 339.1L355.7 341.6L347.8 344.5L341.8 345.4L335.7 345.4L327.4 343.8L322.4 341.7L317.1 338.6L312.5 334.8L307.1 328.1L231.8 211L229.5 206.8L228.2 203.2L227.1 196L227.3 192.1L228.5 186.5L232.7 178.2L236.3 174.2L240.6 170.9L245.4 168.5L251 166.9L256.4 166.5L261.8 167L265.1 167.9L270.4 170.3L274.8 173.4L277.6 176.1L281 180.8L284.2 189.1L284.9 195.2L284 202.5L280.7 210.3L263 237.7L286.8 274.7ZM95.6 169L96.5 165.2L98.1 161.7L100.4 158.5L103.2 155.8L106.6 153.7L110.2 152.3L114.1 151.7L118 151.8L124.2 153.7L129.5 157.5L132.4 161.1L133.9 164L135.2 169L135.4 309.6L136.1 315L137.5 320.3L139.7 325.3L142.5 329.9L146.9 335L151.6 338.8L156.8 341.8L163.1 344.2L169 345.3L176.9 345.4L181.7 344.6L187.4 342.7L191.8 340.6L195.8 337.9L199.5 334.8L202.4 331.6L225.2 296.6L249 333.5L237.2 351.8L231.6 358.9L222.7 367.6L212.5 374.8L203.6 379.3L196.9 381.8L188.1 384L174.8 385.5L161.1 384.6L147.8 381.3L141.7 378.9L133.1 374.4L122.7 367L117.5 362.1L112.5 356.5L105.4 345.9L102 339.2L99.4 332.5L96.4 320.1L95.5 310.1Z"/></svg><div class="wlf-t"><p class="wlf-h" aria-live="polite"></p><p class="wlf-d"></p><div class="wlf-b"><div><button type="button" class="wlf-y">Turn on</button><button type="button" class="wlf-n">Not now</button></div></div></div>';
 const h=card.querySelector('.wlf-h'),d=card.querySelector('.wlf-d');h.textContent='Turn on '+label.toLowerCase()+'?';d.textContent='For downloads, payments and more.';
 const bar=[...document.querySelectorAll('.pillbar,header')].map(e=>e.getBoundingClientRect()).filter(r=>r.height>30&&r.height<130&&r.bottom>0&&r.bottom<170).map(r=>r.bottom);
 card.style.setProperty('--wlf-top',Math.round((bar.length?Math.max(...bar):0)+14)+'px');
 document.body.append(card);fit();new MutationObserver(fit).observe(card.querySelector('.wlf-t'),{childList:true,subtree:true,characterData:true});
 let timer=0;const leave=()=>{clearTimeout(timer);card.classList.remove('in');card.classList.add('out');setTimeout(()=>{card.remove();WLFeel.asking=false;},700);},rest=ms=>{clearTimeout(timer);timer=setTimeout(()=>card.matches(':hover,:focus-within')&&!card.classList.contains('ok')?rest(4000):leave(),ms);};
 card.querySelector('.wlf-n').onclick=()=>{put(KEY,'off');subs.forEach(f=>f());leave();};
 card.querySelector('.wlf-y').onclick=()=>{if(card.classList.contains('ok'))return;put(KEY,'on');subs.forEach(f=>f());card.classList.add('ok');h.textContent=canFeel?'Sound and haptics are on':'Sound is on';d.textContent=document.querySelector('.pmx')?'Change it in your profile menu.':'Change it at the bottom of the page.';
  if(window.WLCurl&&WLCurl.play)WLCurl.play(card.querySelector('.pl-mark'),{full:true});play('logo');rest(4600);};
 requestAnimationFrame(()=>requestAnimationFrame(()=>card.classList.add('in')));rest(16000);
}
/* a calm moment: a few seconds after the page is open, and never together with another pop-up */
let calm=0;const tick=setInterval(()=>{if(get(ASKED)){clearInterval(tick);WLFeel.asking=false;return;}calm=clear()?calm+1:0;if(calm>=6){clearInterval(tick);show();}},500);
}
})();
