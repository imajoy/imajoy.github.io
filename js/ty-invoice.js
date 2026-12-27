/* One plain black-and-white invoice, used for the confirmation page and for every saved invoice. Pure DOM (no HTML strings).
   Printing clones just the paper into its own print root, so the page prints exactly one A4 sheet (see css/thank-you-v3.css). */
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* "Nov 09, 2026 to Dec 09, 2026" for a monthly or yearly invoice. */
export function invoicePeriod(iso,billing){
 const t=Date.parse(iso);if(!Number.isFinite(t))return '';
 const a=new Date(t),b=new Date(t);if(/year/i.test(billing||''))b.setFullYear(b.getFullYear()+1);else b.setMonth(b.getMonth()+1);
 const f=d=>d.toLocaleDateString(undefined,{dateStyle:'medium'});return f(a)+' to '+f(b);
}
export function printDocs(docs){
 const papers=docs.map(d=>d.querySelector('.iv-paper')).filter(Boolean);if(!papers.length)return;
 document.getElementById('iv-print')?.remove();
 const root=el('div');root.id='iv-print';
 papers.forEach(paper=>{const copy=paper.cloneNode(true);copy.classList.add('is-print');root.append(copy);});
 document.body.append(root);
 const title=document.title,num=papers.length===1?papers[0].dataset.number:'';
 document.title=num?'Invoice '+num+' · Wrapline':'Wrapline invoices';
 document.body.classList.add('iv-printing');
 const done=()=>{document.body.classList.remove('iv-printing');root.remove();document.title=title;removeEventListener('afterprint',done);};
 addEventListener('afterprint',done);
 requestAnimationFrame(()=>requestAnimationFrame(()=>window.print()));
}
export function printDoc(doc){printDocs([doc]);}
/* o: {kind:'Invoice'|'Receipt', number, date, statusText, statusKind:'paid'|'free', test, email, provider, reference,
       orderId (short ORD-… ref), orderFull (full checkout ID), billed:{name,lines:[...]}, title, sub, seats, money(v)->string, total:number|null, coupon, totalLabel, note, seller} */
export function buildInvoiceDoc(o){
 const wrap=el('div','iv-wrap'),paper=el('article','iv-paper'),m=o.money,known=typeof o.total==='number'&&Number.isFinite(o.total);
 const seller=o.seller||'AJOY',kind=(o.kind||'Invoice').toUpperCase(),dash='—';
 if(o.number)paper.dataset.number=o.number;
 const price=v=>known?m(v):'As invoiced';
 const cc=o.currency&&/^[A-Z]{3}$/.test(o.currency)?' ('+o.currency+')':'';
 /* header: brand and seller on the left, the document's key facts on the right */
 const top=el('header','iv-top'),from=el('div','iv-from'),brand=el('div','iv-brand');
 const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 512 512');svg.setAttribute('width','30');svg.setAttribute('height','30');svg.setAttribute('aria-hidden','true');
 const node=(t,at)=>{const n=document.createElementNS(NS,t);for(const k in at)n.setAttribute(k,at[k]);return n;};
 svg.append(node('rect',{width:512,height:512,rx:116,fill:'#3D8BFF'}),node('path',{d:'M314.3 231.9L317.6 226L321.4 216.6L323.9 206.8L324.6 200.4L324.8 193.3L323.8 183.2L321.2 173.4L318.9 167.4L315.9 161.4L310.4 153.2L306.1 148.1L298.6 141.3L289.6 135.3L281.1 131.2L270.8 128.1L264.4 127L257.7 126.5L247.9 127L241.2 128.1L231.5 131L219.4 137L213.4 141.3L208.5 145.5L201.7 153L195.7 162.2L192.4 169.1L189.7 177L188 184.8L187.2 193L187.4 200.7L188.5 208.9L190.7 216.9L193.3 223.8L197.7 231.9L273.5 349.8L278.6 356.8L284.7 363.5L291.2 369.2L301.7 376L309.6 379.8L321.1 383.4L330.1 385L342.5 385.4L353.7 384.1L363 381.7L372.3 378L383.1 371.7L390.9 365.5L397.9 358.4L402.6 352.2L407.8 343.7L412.7 332.2L414.7 325L416.1 316.7L416.6 308.9L416.6 171.6L415.7 165.8L412.8 160L409.3 156.2L403.6 152.9L397.9 151.7L391.4 152.3L386 154.7L382.9 157.1L380.4 160L377.7 165.2L376.6 171.6L376.6 307.7L376.2 313.2L374.3 320.9L370.8 327.9L365.5 334.5L359.9 339.1L355.7 341.6L347.8 344.5L341.8 345.4L335.7 345.4L327.4 343.8L322.4 341.7L317.1 338.6L312.5 334.8L307.1 328.1L231.8 211L229.5 206.8L228.2 203.2L227.1 196L227.3 192.1L228.5 186.5L232.7 178.2L236.3 174.2L240.6 170.9L245.4 168.5L251 166.9L256.4 166.5L261.8 167L265.1 167.9L270.4 170.3L274.8 173.4L277.6 176.1L281 180.8L284.2 189.1L284.9 195.2L284 202.5L280.7 210.3L263 237.7L286.8 274.7ZM95.6 169L96.5 165.2L98.1 161.7L100.4 158.5L103.2 155.8L106.6 153.7L110.2 152.3L114.1 151.7L118 151.8L124.2 153.7L129.5 157.5L132.4 161.1L133.9 164L135.2 169L135.4 309.6L136.1 315L137.5 320.3L139.7 325.3L142.5 329.9L146.9 335L151.6 338.8L156.8 341.8L163.1 344.2L169 345.3L176.9 345.4L181.7 344.6L187.4 342.7L191.8 340.6L195.8 337.9L199.5 334.8L202.4 331.6L225.2 296.6L249 333.5L237.2 351.8L231.6 358.9L222.7 367.6L212.5 374.8L203.6 379.3L196.9 381.8L188.1 384L174.8 385.5L161.1 384.6L147.8 381.3L141.7 378.9L133.1 374.4L122.7 367L117.5 362.1L112.5 356.5L105.4 345.9L102 339.2L99.4 332.5L96.4 320.1L95.5 310.1Z',fill:'#fff'}));
 brand.append(svg,el('b',null,'WRAPLINE'));
 from.append(brand,el('span','iv-sel',seller),el('span',null,'Production tools for Autodesk Maya'),el('span',null,'wrapline.in'),el('span',null,'Support: wrapline.in/contact'));
 const ttl=el('div','iv-title');ttl.append(el('h3',null,kind));
 const facts=el('dl','iv-facts');
 const fact=(k,v)=>{if(!v)return;const r=el('div');r.append(el('dt',null,k),el('dd',null,v));facts.append(r);};
 fact('Invoice number',o.number?o.number+(o.test?' (TEST)':''):'');fact('Date issued',o.date);
 if(known)fact('Amount',m(o.total)+cc);
 fact('Next billing',o.nextBilling);fact('Order',o.orderId);fact('Paid with',o.provider);fact('Reference',o.reference);
 const paidTxt=o.statusKind==='paid'?'PAID':/trial/i.test(o.statusText||'')?'TRIAL ACTIVE':/payment done/i.test(o.statusText||'')?'PAYMENT DONE':'CONFIRMED';
 const paid=el('p','iv-paid',paidTxt);paid.dataset.kind=o.statusKind==='paid'?'paid':'free';
 ttl.append(facts,paid);
 top.append(from,ttl);
 /* billed to */
 const parties=el('div','iv-parties'),pt=el('div');
 pt.append(el('h4',null,'Billed to'));
 const bn=o.billed?.name;
 pt.append(el('b',null,bn||o.email||'Your account'));
 for(const l of o.billed?.lines||[])pt.append(el('span',null,l));
 pt.append(el('span',null,bn?(o.email||''):'Wrapline account holder'));
 if(o.orderFull)pt.append(el('small',null,'Checkout ID '+o.orderFull));
 parties.append(pt);
 /* line items */
 const table=el('table','iv-table'),cap=el('caption',null,'Items');cap.className='iv-sr';
 const thead=el('thead'),hr=el('tr');
 for(const [t,c] of [['Description','d'],['Price','u'],['Discount','x'],['Amount'+cc,'a']]){const th=el('th',c,t);th.scope='col';hr.append(th);}
 thead.append(hr);
 const tbody=el('tbody'),tr=el('tr'),d=el('td','d');
 d.append(el('b',null,o.title));if(o.sub)d.append(el('span',null,o.sub+' · '+o.seats+(o.seats===1?' license':' licenses')));if(o.period)d.append(el('small',null,o.period));
 tr.append(d,el('td','u',known&&o.seats>0?m(o.total/o.seats)+' × '+o.seats:price()),el('td','x',o.coupon?'Code '+o.coupon:'—'),el('td','a',known?m(o.total):'As invoiced'));
 for(const [td,l] of [[tr.children[1],'Price'],[tr.children[2],'Discount'],[tr.children[3],'Amount'+cc]]){td.dataset.label=l;if(/^[—-]$/.test(td.textContent.trim()))td.dataset.empty='';}
 tbody.append(tr);table.append(cap,thead,tbody);
 /* totals */
 const tot=el('dl','iv-totals');
 const line=(k,v,cls)=>{const r=el('div',cls);r.append(el('dt',null,k),el('dd',null,v));tot.append(r);};
 line('Total',known?m(o.total):'As invoiced','iv-grand');
 line('Paid',known?'('+m(o.statusKind==='paid'?o.total:0)+')':'—');
 line('Balance due'+cc,known?m(0):'—','iv-due');
 const below=el('div','iv-below'),notes=el('div','iv-notes');
 notes.append(el('p',null,o.note||'Thank you for choosing Wrapline.'));
 notes.append(el('p',null,'Amounts are in the currency you were charged. You can manage or stop automatic renewal at any time from your account.'));
 below.append(notes,tot);
 const foot=el('footer','iv-foot');
 foot.append(el('span',null,'This is a computer-generated document and is valid without a signature.'),el('span',null,seller+' · wrapline.in'));
 paper.append(top,parties,table,below,foot);
 /* The page is fed out of a slim slot, like a receipt leaving a printer; the small light is blue while it prints and green when it is done. */
 const slot=el('div','iv-slot'),feed=el('div','iv-feed');slot.setAttribute('aria-hidden','true');slot.append(el('i'));feed.append(paper);
 wrap.append(slot,feed);
 let started=false;
 const done=()=>wrap.classList.add('is-done');
 const go=()=>{if(started)return;started=true;paper.classList.add('is-in');wrap.classList.add('is-in');if(reduce())done();else{paper.addEventListener('animationend',e=>{if(e.target===paper)done();});setTimeout(done,2600);}};
 if('IntersectionObserver' in window&&!reduce()){const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){go();io.disconnect();}},{threshold:.05});queueMicrotask(()=>io.observe(wrap));}
 else go();
 wrap.go=go;
 return wrap;
}
