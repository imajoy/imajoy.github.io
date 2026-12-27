/* Saves invoices as real PDF files (no print dialog). The text is read from the same invoice paper the customer sees,
   so the PDF always matches the screen. pdf-lib is loaded only when a download is clicked. */
let lib;
function load(){
  if(window.PDFLib)return Promise.resolve(window.PDFLib);
  return lib||(lib=new Promise((res,rej)=>{const s=document.createElement('script');s.src='/js/vendor/pdf-lib.min.js?v=1';s.onload=()=>res(window.PDFLib);s.onerror=()=>{lib=null;rej(new Error('pdf'));};document.head.append(s);}));
}
const T=n=>(n?.textContent||'').replace(/\s+/g,' ').trim();
/* the standard PDF fonts cannot draw the rupee sign, so it is drawn by hand; anything else outside Latin-1 becomes a plain look-alike */
const plain=s=>String(s).replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\u00a0/g,' ').replace(/[\u2013\u2014]/g,'-').replace(/[^\x20-\x7e\u00a0-\u00ff\u20ac\u2022\u20b9]/g,'?');
export async function invoicesToPdf(docs){
  const {PDFDocument,StandardFonts,rgb,LineCapStyle}=await load();
  const pdf=await PDFDocument.create(),reg=await pdf.embedFont(StandardFonts.Helvetica),bold=await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink=rgb(.08,.09,.16),mute=rgb(.4,.43,.5),line=rgb(.86,.88,.92),blue=rgb(.24,.55,1);
  const W=595.28,H=841.89,M=48;
  const width=(t,f,s)=>{let w=0;for(const part of plain(t).split('\u20b9')){w+=f.widthOfTextAtSize(part.replace(/\u20b9/g,''),s);}return w+(plain(t).split('\u20b9').length-1)*s*.62;};
  for(const doc of docs){
    const paper=doc.querySelector('.iv-paper');if(!paper)continue;
    const page=pdf.addPage([W,H]);let y=H-M;
    const text=(t,x,yy,{f=reg,s=10,c=ink,right=false}={})=>{
      const str=plain(t),w=width(str,f,s);let cx=right?x-w:x;
      const parts=str.split('\u20b9');
      parts.forEach((p,i)=>{
        if(p){page.drawText(p,{x:cx,y:yy,size:s,font:f,color:c});cx+=f.widthOfTextAtSize(p,s);}
        if(i<parts.length-1){ /* hand-drawn rupee sign */
          const g=s*.62,h=s*.7,x0=cx+g*.06,top=yy+h,w=Math.max(.7,s*.075);
          const bar=yy2=>page.drawLine({start:{x:x0,y:yy2},end:{x:x0+g*.86,y:yy2},thickness:w,color:c});
          bar(top);bar(top-h*.21);
          /* bowl: leaves the top bar, curves round and returns on the left; then the diagonal leg */
          page.drawSvgPath('M0 0 H'+(g*.3)+' C'+(g*.9)+' 0 '+(g*.9)+' '+(h*.5)+' '+(g*.3)+' '+(h*.5)+' H0',{x:x0,y:top,borderColor:c,borderWidth:w,borderLineCap:LineCapStyle.Butt});
          page.drawLine({start:{x:x0+g*.08,y:top-h*.5},end:{x:x0+g*.7,y:yy},thickness:w,color:c});
          cx+=g;
        }
      });
    };
    const wrap=(t,f,s,max)=>{const out=[];let cur='';for(const w of plain(t).split(' ')){const n=cur?cur+' '+w:w;if(width(n,f,s)>max&&cur){out.push(cur);cur=w;}else cur=n;}if(cur)out.push(cur);return out;};
    const rule=yy=>page.drawLine({start:{x:M,y:yy},end:{x:W-M,y:yy},thickness:.7,color:line});
    /* header: brand + seller (left), title and key facts (right) */
    /* the real Wrapline mark (assets/logo-mark.svg), scaled from its 512-unit box to 24pt */
    const mk={x:M,y:y+4,scale:.046875};
    page.drawSvgPath('M116 0H396Q512 0 512 116V396Q512 512 396 512H116Q0 512 0 396V116Q0 0 116 0Z',{...mk,color:blue,borderWidth:0});
    page.drawSvgPath('M314.3 231.9L317.6 226L321.4 216.6L323.9 206.8L324.6 200.4L324.8 193.3L323.8 183.2L321.2 173.4L318.9 167.4L315.9 161.4L310.4 153.2L306.1 148.1L298.6 141.3L289.6 135.3L281.1 131.2L270.8 128.1L264.4 127L257.7 126.5L247.9 127L241.2 128.1L231.5 131L219.4 137L213.4 141.3L208.5 145.5L201.7 153L195.7 162.2L192.4 169.1L189.7 177L188 184.8L187.2 193L187.4 200.7L188.5 208.9L190.7 216.9L193.3 223.8L197.7 231.9L273.5 349.8L278.6 356.8L284.7 363.5L291.2 369.2L301.7 376L309.6 379.8L321.1 383.4L330.1 385L342.5 385.4L353.7 384.1L363 381.7L372.3 378L383.1 371.7L390.9 365.5L397.9 358.4L402.6 352.2L407.8 343.7L412.7 332.2L414.7 325L416.1 316.7L416.6 308.9L416.6 171.6L415.7 165.8L412.8 160L409.3 156.2L403.6 152.9L397.9 151.7L391.4 152.3L386 154.7L382.9 157.1L380.4 160L377.7 165.2L376.6 171.6L376.6 307.7L376.2 313.2L374.3 320.9L370.8 327.9L365.5 334.5L359.9 339.1L355.7 341.6L347.8 344.5L341.8 345.4L335.7 345.4L327.4 343.8L322.4 341.7L317.1 338.6L312.5 334.8L307.1 328.1L231.8 211L229.5 206.8L228.2 203.2L227.1 196L227.3 192.1L228.5 186.5L232.7 178.2L236.3 174.2L240.6 170.9L245.4 168.5L251 166.9L256.4 166.5L261.8 167L265.1 167.9L270.4 170.3L274.8 173.4L277.6 176.1L281 180.8L284.2 189.1L284.9 195.2L284 202.5L280.7 210.3L263 237.7L286.8 274.7ZM95.6 169L96.5 165.2L98.1 161.7L100.4 158.5L103.2 155.8L106.6 153.7L110.2 152.3L114.1 151.7L118 151.8L124.2 153.7L129.5 157.5L132.4 161.1L133.9 164L135.2 169L135.4 309.6L136.1 315L137.5 320.3L139.7 325.3L142.5 329.9L146.9 335L151.6 338.8L156.8 341.8L163.1 344.2L169 345.3L176.9 345.4L181.7 344.6L187.4 342.7L191.8 340.6L195.8 337.9L199.5 334.8L202.4 331.6L225.2 296.6L249 333.5L237.2 351.8L231.6 358.9L222.7 367.6L212.5 374.8L203.6 379.3L196.9 381.8L188.1 384L174.8 385.5L161.1 384.6L147.8 381.3L141.7 378.9L133.1 374.4L122.7 367L117.5 362.1L112.5 356.5L105.4 345.9L102 339.2L99.4 332.5L96.4 320.1L95.5 310.1Z',{...mk,color:rgb(1,1,1),borderWidth:0});
    text('WRAPLINE',M+34,y-9,{f:bold,s:13});
    let ly=y-38;
    [...paper.querySelectorAll('.iv-from>span')].forEach((s,i)=>{text(T(s),M,ly,{f:i?reg:bold,s:9,c:i?mute:ink});ly-=12;});
    text(T(paper.querySelector('.iv-title h3')),W-M,y-6,{f:bold,s:22,right:true});
    /* key facts: labels line up in one column, values line up on the right edge */
    let ry=y-34;const lx=W-M-210;
    [...paper.querySelectorAll('.iv-facts>div')].forEach(r=>{const k=T(r.querySelector('dt')),v=T(r.querySelector('dd'));text(k,lx,ry,{s:8.5,c:mute});text(v,W-M,ry,{f:bold,s:9.5,right:true});ry-=17;});
    /* status as a small pill */
    const stamp=T(paper.querySelector('.iv-paid'));
    if(stamp){const good=/PAID|DONE|ACTIVE|CONFIRMED/.test(stamp),col=good?rgb(.11,.6,.42):mute,sw=width(stamp,bold,8.5)+22,ph=20,px=W-M-sw,py=ry-11;
      page.drawSvgPath('M10 0H'+(sw-10)+'Q'+sw+' 0 '+sw+' 10Q'+sw+' '+ph+' '+(sw-10)+' '+ph+'H10Q0 '+ph+' 0 10Q0 0 10 0Z',{x:px,y:py+ph,color:good?rgb(.91,.97,.94):rgb(.95,.96,.97),borderColor:col,borderWidth:.7});
      text(stamp,px+11,py+6.5,{f:bold,s:8.5,c:col});ry=py-10;}
    y=Math.min(ly,ry)-18;rule(y);y-=24;
    /* billed to */
    text('BILLED TO',M,y,{f:bold,s:8,c:mute});y-=14;
    [...paper.querySelectorAll('.iv-parties>div>*')].filter(n=>n.tagName!=='H4').forEach((n,i)=>{
      for(const l of wrap(T(n),n.tagName==='B'?bold:reg,n.tagName==='SMALL'?8:10,W-2*M)){text(l,M,y,{f:n.tagName==='B'?bold:reg,s:n.tagName==='SMALL'?8:10,c:n.tagName==='SPAN'||n.tagName==='SMALL'?mute:ink});y-=13;}
    });
    y-=12;
    /* items */
    const cols=[...paper.querySelectorAll('.iv-table thead th')].map(T),x=[M,W-M-250,W-M-150,W-M];
    page.drawRectangle({x:M,y:y-12,width:W-2*M,height:26,color:rgb(.955,.965,.985)});
    cols.forEach((c,i)=>text(c.toUpperCase(),i===3?x[3]-8:x[i]+(i?0:8),y-3,{f:bold,s:8,c:mute,right:i===3}));
    y-=24;y-=8;
    const cells=[...paper.querySelectorAll('.iv-table tbody tr:first-child td')];
    const desc=[...cells[0].children].map(T);let dy=y;
    desc.forEach((d,i)=>{for(const l of wrap(d,i?reg:bold,i?9:10,x[1]-M-22)){text(l,M+8,dy,{f:i?reg:bold,s:i?9:10,c:i?mute:ink});dy-=14;}});
    text(T(cells[1]),x[1],y,{s:9.5});text(T(cells[2]),x[2],y,{s:9.5});text(T(cells[3]),x[3]-8,y,{f:bold,s:10,right:true});
    y=dy-8;rule(y);y-=26;
    /* totals */
    [...paper.querySelectorAll('.iv-totals>div')].forEach(r=>{const big=r.classList.contains('iv-grand');if(big){page.drawLine({start:{x:W-M-170,y:y+15},end:{x:W-M,y:y+15},thickness:.7,color:line});y-=4;}text(T(r.querySelector('dt')),W-M-170,y,{f:big?bold:reg,s:big?12:9.5,c:big?ink:mute});text(T(r.querySelector('dd')),W-M,y,{f:big?bold:reg,s:big?13:9.5,right:true});y-=big?24:18;});
    y-=10;
    /* notes */
    [...paper.querySelectorAll('.iv-notes p')].forEach(p=>{for(const l of wrap(T(p),reg,9,W-2*M)){text(l,M,y,{s:9,c:mute});y-=12;}y-=4;});
    /* footer */
    rule(M+30);
    [...paper.querySelectorAll('.iv-foot span')].forEach((s,i)=>text(T(s),i?W-M:M,M+14,{s:8,c:mute,right:!!i}));
  }
  return pdf.save();
}
export async function downloadInvoices(docs,name){
  const bytes=await invoicesToPdf(docs);
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  const a=document.createElement('a');a.href=url;a.download=(name||'Wrapline-invoice')+'.pdf';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);
}
