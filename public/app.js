// Mera Hissa, the app in the browser. Screens are plain functions of the state S.
import { sameName, plain, worst } from './names.js';
import { ADVICE, LANGS } from './advice.js';

/* ---------- engraved line work, all drawn by maths ---------- */
const TAU=Math.PI*2, f1=n=>n.toFixed(1);
const lace=(w,h,n=7,per=44,sw=.7)=>{let o='';for(let k=0;k<n;k++){let d='';for(let x=0;x<=w;x+=3)d+=(x?'L':'M')+x+' '+f1(h/2+(h/2-1)*Math.sin(TAU*x/per+k*Math.PI/n)*Math.cos(k*.42));o+=`<path d="${d}"/>`}
  return `<g fill="none" stroke="currentColor" stroke-width="${sw}">${o}</g>`};
const rosette=(cls,layers,sw=.6)=>{let o='';for(const [R,a,m,n] of layers)for(let k=0;k<n;k++){let d='';for(let i=0;i<=300;i++){const t=TAU*i/300,r=R*(1+a*Math.sin(m*t+TAU*k/n));d+=(i?'L':'M')+f1(100+r*Math.cos(t))+' '+f1(100+r*Math.sin(t))}o+=`<path d="${d}Z"/>`}
  return `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="${sw}">${o}</g></svg>`};
const BIG=rosette('big',[[84,.13,24,9],[62,.17,16,9],[40,.24,12,9],[19,.42,8,8]],.32);
const ROS=rosette('ros',[[80,.2,14,6],[56,.14,20,5]],1.1);
const TINT=`<svg class="tint" width="100%" height="100%" aria-hidden="true"><defs><pattern id="tp" width="88" height="22" patternUnits="userSpaceOnUse">${lace(88,22,5,44,.8)}</pattern></defs><rect width="100%" height="100%" fill="url(#tp)"/></svg>`;

const CORNER=(()=>{let o='';for(let k=0;k<4;k++){let d='';for(let i=0;i<=90;i++){const t=TAU*i/90,q=7*(1+.42*Math.sin(8*t+TAU*k/4));d+=(i?'L':'M')+f1(q*Math.cos(t))+' '+f1(q*Math.sin(t))}o+=`<path d="${d}Z"/>`}return o})();
/* A frame walks the perimeter. gaps = [{at:0..1, ok, fresh}] leaves breaks, or redraws them. */
function frame(w,h,gaps=[]){
  const m=13,W=w-2*m,H=h-2*m,P=2*(W+H),half=.034;
  const at=s=>{s=((s%P)+P)%P;if(s<W)return[m+s,m,0,-1];s-=W;if(s<H)return[m+W,m+s,1,0];s-=H;if(s<W)return[m+W-s,m+H,0,1];s-=W;return[m,m+H-s,-1,0]};
  const rep=Math.round(P/34);
  const strand=(k,a,b)=>{let d='';for(let s=a,e=0;!e;s+=2.5){if(s>=b){s=b;e=1}const[x,y,nx,ny]=at(s),o=8*Math.sin(TAU*rep*s/P+k*TAU/6);d+=(d?'L':'M')+f1(x+nx*o)+' '+f1(y+ny*o)}return d};
  const cuts=[...gaps].sort((a,b)=>a.at-b.at);let runs=[],from=0;
  for(const g of cuts){runs.push([from,(g.at-half)*P]);from=(g.at+half)*P}runs.push([from,P]);
  let o='',r='',mend='';
  for(let k=0;k<6;k++)for(const[a,b]of runs)o+=`<path d="${strand(k,a,b)}"/>`;
  for(const g of cuts){const a=(g.at-half)*P,b=(g.at+half)*P;
    if(g.ok)for(let k=0;k<6;k++)mend+=`<path ${g.fresh?'class="heal" pathLength="1" stroke-dasharray="1"':''} d="${strand(k,a,b)}"/>`;
    else{const[x1,y1]=at(a),[x2,y2]=at(b);r+=`<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}"/>`}}
  const pins=cuts.filter(g=>!g.ok).map(g=>{const[x,y]=at(g.at*P);return`<span class="pin" style="left:${f1(x/w*100)}%;top:${f1(y/h*100)}%">${g.no}</span>`}).join('');
  const i=24,cor=[[m,m],[w-m,m],[m,h-m],[w-m,h-m]].map(([x,y])=>`<g transform="translate(${x} ${y})"><rect x="-11" y="-11" width="22" height="22" fill="#fff9e8"/>${CORNER}</g>`).join('');
  return `<svg class="frame" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".75">${o}<g stroke="#1d5b41" stroke-width="1">${mend}</g><rect x="${i}" y="${i}" width="${w-2*i}" height="${h-2*i}"/>${cor}</g><g stroke="#c4231a" stroke-width="1.4" stroke-dasharray="2 4">${r}</g></svg>${pins}`;
}

/* ---------- sums: ordinary code, ITC figures from NSE, 23 December 2026 close ---------- */
const PRICE=303.9, BONUS=[[2010,2,'one free for each held'],[2016,1.5,'one free for every two']];
const DIV=[[2008,3.5,0],[2009,3.7,0],[2010,10,0],[2011,4.45,1],[2012,4.5,1],[2013,5.25,1],[2014,6,1],[2015,6.25,1],[2016,8.5,1],[2017,4.75,2],[2018,5.15,2],[2019,5.75,2],[2020,10.15,2],[2021,10.75,2],[2022,11.5,2],[2023,15.5,2],[2024,13.75,2],[2025,14.35,2],[2026,14.5,2]];
const COIN={coins5:473,coins10:561,coins15:585}; // picture widths, all at one scale
const inr=(n,p=0)=>'₹'+n.toLocaleString('en-IN',{minimumFractionDigits:p,maximumFractionDigits:p});
function worth(shares,year){
  let n=shares;const steps=[[year,n,'on your certificate']];
  for(const[y,x,t]of BONUS)if(y>year){n=Math.floor(n*x);steps.push([y,n,t])}
  let d=0;for(const[y,v,b]of DIV)if(y>year){let h=shares;for(const[by,x]of BONUS.slice(0,b))if(by>year)h=Math.floor(h*x);d+=h*v}
  return{n,steps,value:n*PRICE,div:d};
}

/* ---------- name comparison ---------- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const words=s=>s.trim().split(/\s+/).filter(Boolean), low=plain;
const names=S=>S.whose==='died'?[S.name,S.death]:[S.name,S.pan,S.demat];
const LABEL=S=>S.whose==='died'?['the share certificate','the death certificate']:['the share certificate','the PAN card','the demat account'];
/* wait: a name is missing. same: ordinary code sees no difference. ask: they differ, and the person has to say how. Otherwise the kind of difference. */
function judge(S){
  const v=names(S);if(v.some(x=>!plain(x)))return'wait';
  if(v.every(x=>sameName(x,v[0])))return'same';
  return S.kind||(S.check?'ask':'unchecked');
}
const inked=(s,S)=>s.split(/(\s+)/).map(w=>/\S/.test(w)&&names(S).some(n=>n.trim()&&!words(n).some(x=>x.toLowerCase()===w.toLowerCase()))?`<em>${esc(w)}</em>`:esc(w)).join('');

/* ---------- gaps in the claim ---------- */
const PAPERS=[['cert','The original share certificate','','Original certificate not found yet','A lost certificate needs extra papers, and a police report if the shares are worth over ₹5 lakh.'],
 ['id','Copies of PAN and Aadhaar','','No PAN and Aadhaar copies yet','Sign the copies. They go to the company, never to us.'],
 ['cml','Client master list','Your broker can give you this','No client master list yet','Ask your broker for it. It proves the demat account is yours.'],
 ['chq','A cancelled cheque','','No cancelled cheque yet','Use the account where dividends should be paid. Draw two lines across it and write “cancelled”.']];
const DONE={name:'Proof for the names',sign:'New signature confirmed',heir:'Proof for the heir',cert:'Original certificate',id:'PAN and Aadhaar copies',cml:'Client master list',chq:'Cancelled cheque'};
const PLACE=n=>n<5?[.143,.393,.643,.893]:n<6?[.095,.19,.393,.643,.893]:[.095,.19,.393,.595,.69,.893];
function gaps(S){
  const g=[],j=judge(S);
  if(ADVICE[j])g.push(['name',ADVICE[j].title,ADVICE[j].say]);
  if(S.sign==='yes')g.push(['sign','Your signature has changed','Ask your bank to confirm your new signature on Form ISR-2.']);
  if(S.whose==='died')g.push(['heir','The owner has died','You’ll need the death certificate and proof that you are an heir. Ask the company which proof it accepts.']);
  for(const p of PAPERS)if(!S.have[p[0]])g.push([p[0],p[3],p[4]]);
  return g.map((x,i)=>({id:x[0],h:x[1],p:x[2],no:i+1,at:PLACE(g.length)[i],ok:!!S.closed[x[0]],fresh:S.fresh===x[0]}));
}

/* ---------- screens ---------- */
const art=(n,c='')=>`<img class="art ${n} ${c}" src="art/${n}.webp" alt="" decoding="sync">`;
const RAYS=`<svg class="rays" viewBox="-600 -600 1200 1200" aria-hidden="true">${Array.from({length:28},(_,i)=>{const a=TAU*i/28,b=a+TAU/56;return`<path fill="#f39a1c" opacity=".62" d="M0 0L${f1(900*Math.cos(a))} ${f1(900*Math.sin(a))}L${f1(900*Math.cos(b))} ${f1(900*Math.sin(b))}Z"/>`}).join('')}</svg>`;
const FLOW=['say','spell','worth','ask','names','papers','gaps','letter'];
const icon=(p,s=24,x='')=>`<svg ${x} width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">${p}</svg>`;
function top(id){
  const i=FLOW.indexOf(id),p=i<0?0:(i+1)/FLOW.length*100;
  return `<div class="top"><button class="back" data-back aria-label="Back">${icon('<path d="M15 4l-8 8 8 8"/>')}</button>${i<0?'':`<div class="prog" role="img" aria-label="Step ${i+1} of ${FLOW.length}"><svg viewBox="0 0 280 22" preserveAspectRatio="none" style="opacity:.22">${lace(280,22,6,35,.9)}</svg><svg viewBox="0 0 280 22" preserveAspectRatio="none" style="clip-path:inset(0 ${100-p}% 0 0)">${lace(280,22,6,35,1.1)}</svg></div>`}</div>`;
}
const page=(id,main,foot='',pic='')=>`<section class="scr ${id}">${TINT}${top(id)}<div class="main${pic?' pic':''}">${pic?`<div>${main}</div>${pic}`:main}</div>${foot?`<div class="foot">${foot}</div>`:''}</section>`;
const next=(t,to,off)=>`<button class="go" data-go="${to}" ${off?'disabled':''}>${t}</button>`;
const filled=S=>['name','company'].every(k=>S[k].trim());
const first=s=>words(s)[0]||'';

const IEPF='https://www.mca.gov.in/content/mca/global/en/mca/iepf-related-services/search-unclaimed-unpaid-amount-shares.html';
const OLD=y=>y&&y<=new Date().getFullYear()-7; // unpaid dividends move to the government fund after seven years
const about=h=>h.left?`It was on the ${h.left[0]} list but not the ${h.left[1]} one, so it may have been claimed. Ask the company.`:(h.both?`It was on both the ${h.both[0]} and ${h.both[1]} lists. `:'')+(/^Dividend money moved/.test(h.title)?'This money has already moved to the government fund. Ask the company how to claim it back.':OLD(h.year)?'This is an old list. If the money was never claimed, it has probably moved to the government fund. Ask the company to check.':'');
const isPdf=u=>/\.pdf$/i.test(u);
const MATCH={same:'Same name',spelling:'Similar spelling',short:'Shorter or longer form'};
const nice=n=>n===n.toUpperCase()?n.toLowerCase().replace(/(^|[\s.'-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()):n; // lists are printed in capitals
const micText=(S,a,b)=>({rec:['Listening','Tap again when you’ve finished.'],busy:['Writing it down','One moment.']}[S.mic]||[a,b]);
const micButton=(S,T)=>`<button class="mic ${S.mic==='rec'?'on':S.mic||''}" data-mic aria-live="polite"><i>${ROS}${art('mic')}</i><span><b>${T[0]}</b><small class="${S.heard&&!S.mic?'heard':''}">${T[1]}</small></span></button>`;
const KIND_ASK=[['spelling','Only the spelling is different'],['short','One is shorter, reordered or has initials'],['surname','The surname changed'],['person','They are two different people']];

const SCR={
start:()=>`<section class="scr start">${RAYS}${BIG}
  <div class="mark"><span>Mera Hissa</span><span lang="hi">मेरा हिस्सा</span></div>${art('trunk')}
  <div class="main"><h1>Old shares in the family?</h1>
    <p style="font-size:19px;line-height:1.35;margin-bottom:16px;max-width:30ch">Look for your family’s name in the lists of unclaimed shares. Then get the claim right the first time.</p>
    <div class="fact"><strong>55%</strong><span>of claims processed in the four years to March 2026 were rejected. In the last six months it was 25%.</span></div></div>
  <div class="foot">${next('Search by name','search')}<div class="two"><button class="quiet" data-go="say">I have a certificate</button><button class="quiet" data-sample>See a sample claim</button></div>
    <p class="vow">We never ask for PAN, Aadhaar or bank numbers.</p></div></section>`,

search:S=>{const ONLY=(S,r)=>r.more||S.only?`<label class="fld plain"><span>Company, if you remember it</span><input data-only value="${esc(S.only)}" autocomplete="off" spellcheck="false" maxlength="80" enterkeyhint="search"></label><button class="quiet" data-search>${S.searching?'Looking':'Show that company'}</button>`:'';
  const T=micText(S,S.q?'Say it again':'Say the name','In any language. Or tap the line and type.'),r=S.hits;
  return page('search',`<h1>Whose shares might they be?</h1>${r?'':'<p class="hint">Type the full name of the person who bought them.</p>'}
  <label class="fld plain"><span>Name</span><input data-q value="${esc(S.q)}" autocomplete="off" spellcheck="false" maxlength="80" enterkeyhint="search"></label>
  ${r?'':micButton(S,T)}${S.oops?`<p class="oops" role="alert">${S.oops}</p>`:''}
  ${!r?'':r.results.length?`<div role="status"><h2 class="count">${r.results.length===1?'One possible match':r.results.length+' possible matches'}</h2><p class="note">Other people can share a name. We looked through ${r.names.toLocaleString('en-IN')} entries from ${r.companies.length} ${r.companies.length===1?'company':'companies'}. Open the list to check the folio number or address before you go on.</p></div>
   ${ONLY(S,r)}
   ${r.results.map((h,i)=>`<div class="hit"><small>${MATCH[h.match]}</small><h2>${esc(nice(h.name))}</h2><p>${esc(h.company)}. ${esc(h.title)}${h.page?`, ${h.unit||'page'} ${h.page}`:''}.</p>${about(h)?`<p class="note">${about(h)}</p>`:''}<div class="act"><a href="${esc(h.url)}${isPdf(h.url)&&h.page?`#page=${h.page}`:''}" target="_blank" rel="noopener noreferrer">${isPdf(h.url)?'Open':'Download'} the list</a><button data-hit="${i}">This could be ours</button></div></div>`).join('')}${r.more?'<p class="note">There are more. Add the company above, or a middle name, to narrow it down.</p>':''}`
   :S.only?`${ONLY(S,r)}<div class="hit" role="status"><h2>Not under that company</h2><p>Check how the company is spelt, or clear it to see every match for this name.</p></div>`
   :`<div class="hit" role="status"><h2>No match in our lists yet</h2><p>That doesn’t mean there’s nothing. So far we’ve read lists from ${r.companies.length} ${r.companies.length===1?'company':'companies'}, and there are over a thousand more.</p><details><summary>Companies we’ve read</summary><p>${esc([...r.companies].sort().join(', '))}.</p></details><div class="act"><a href="${IEPF}" target="_blank" rel="noopener noreferrer">Search the government’s site (needs a login)</a></div></div>`}`,
  r?`<button class="go" data-again>Search another name</button><button class="quiet" data-go="say" data-carry>I know the company already</button>`:`<button class="go" data-search ${S.q.trim()&&!S.mic&&!S.searching?'':'disabled'}>${S.searching?'Looking':'Search the lists'}</button>`)},

say:S=>{const F=(k,l,x='')=>`<label class="fld"><span>${l}</span><input data-f="${k}" value="${esc(S[k])}" class="${S.inked?.includes(k)?'new':''}" autocomplete="off" maxlength="80" ${x}></label>`;
  const T=S.mic?micText(S):S.heard?['Say it again',`We heard “${esc(S.heard)}”`]:['Read it out','In any language. Or tap a line and type.'];
  return page('say',`<h1>${S.from?'Add what you know':'What does the certificate say?'}</h1>${S.sample?'<p class="sample">Made-up claim, so you can look around</p>':''}
  <div class="cert">${frame(342,306)}<div class="ttl">Share certificate</div>${F('name','Name on it')}${F('company','Company')}<div class="pair">${F('shares','Shares, if you know','inputmode="numeric"')}${F('year','Year, if you know','inputmode="numeric"')}</div></div>
  ${micButton(S,T)}
  ${S.oops?`<p class="oops" role="alert">${S.oops}</p>`:''}`,
  next('Check the spelling','spell',!filled(S)||S.mic))},

spell:S=>page('spell',`<h1>Is every letter right?</h1><p class="hint">One wrong letter can hold up a claim. Tap a box to fix it.</p>
  ${words(S.name).map((w,i)=>`<div class="word" role="group" aria-label="${esc(w)}">${[...w].map((c,j)=>`<input data-l="${i}-${j}" maxlength="1" value="${esc(c)}" aria-label="Letter ${j+1}" autocomplete="off">`).join('')}</div>`).join('')}
  <button class="hear" style="margin:0" data-hear="name">${icon('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/>')}<span>${{wait:'One moment',on:'Reading it out'}[S.playing]||'Read it back to me'}</span></button>${S.oops?`<p class="oops" role="alert">${S.oops}</p>`:''}`,
  next('Yes, that’s right',S.shares.trim()&&S.year.trim()?'worth':'ask'),art('inkpot','low')),

worth:S=>{const sh=parseInt(S.shares)||0,yr=parseInt(S.year)||0,known=/^itc\b/i.test(S.company.trim())&&sh>0&&yr>=2006&&yr<=2026;
  if(!known)return page('worth',`<h1>We can’t work out the value</h1><p class="hint">${yr&&yr<2006?'Records before 2006 have holes, so a figure could be badly wrong. The company can tell you how many shares there are today.':'So far we only have figures for ITC, from 2006 on. You can still check the claim.'}</p>`,next('Next','ask'));
  const w=worth(sh,yr),mx=w.n;
  return page('worth',`<p style="font-size:19px">Today this could be worth</p><p class="sum etch">${inr(w.value)}</p><p class="note">${w.n.toLocaleString('en-IN')} ITC shares at ₹303.90, the NSE closing price on 23 December 2026.</p>
  <ul class="stacks">${w.steps.map(([y,n,x],i)=>{const c=['coins5','coins10','coins15'][3-w.steps.length+i];return`<li style="--w:${COIN[c]}">${art(c)}<b>${n}</b><span>${y}, ${x}</span></li>`}).join('')}</ul>
  <div class="divs"><b>${inr(w.div,2)}</b><span>in dividends after ${yr}, if none were ever paid. Before tax.</span></div>
  <p class="note">This is an estimate. It leaves out ITC Hotels shares from the 2025 split. The company decides the final count.</p>`,next('Next','ask'))},

names:S=>{const j=judge(S),row=(k,l)=>`<div class="nm"><label for="${k}">${l}</label><div class="ink" aria-hidden="true">${inked(S[k],S)}</div><input id="${k}" data-n="${k}" value="${esc(S[k])}" autocomplete="off" spellcheck="false" maxlength="80"></div>`;
  const how=`<div class="kinds" role="group" aria-label="How the names differ">${KIND_ASK.map(([k,t])=>`<button data-kind="${k}" aria-pressed="${S.kind===k}">${t}</button>`).join('')}</div>`;
  const V=S.checking?`<div class="verdict"><h2>Comparing the names</h2></div>`:j==='wait'?`<div class="verdict"><h2>Type every name</h2></div>`:j==='unchecked'?`<div class="verdict"><h2>These are not written the same way</h2><p>We’ll look at how they differ.</p></div>`
   :j==='same'?`<div class="verdict good" role="status"><h2>The names match</h2><p>Nothing to fix here.</p></div>`
   :j==='ask'?`<div class="verdict" role="status"><h2>How do they differ?</h2><p>${S.check==='off'?'The name check isn’t working right now, so please tell us.':'We’re not sure, so please tell us.'}</p>${how}</div>`
   :`<div class="verdict bad" role="status"><h2>${ADVICE[j].title}</h2><p lang="${S.lang.slice(0,2)}">${esc(S.lang==='en-IN'?ADVICE[j].say:S.said[j+S.lang]||'Translating…')}</p>
   <div class="langs"><select data-lang aria-label="Language">${Object.entries(LANGS).map(([k,t])=>`<option value="${k}" lang="${k.slice(0,2)}" ${S.lang===k?'selected':''}>${t}</option>`).join('')}</select><button class="hear" data-hear="advice">${icon('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/>')}<span>${{wait:'One moment',on:'Stop'}[S.playing]||'Listen'}</span></button></div>
   ${S.asked?'<button class="quiet" style="text-align:left" data-rekind>Change my answer</button>':'<button class="quiet" style="text-align:left" data-rekind>That’s not right</button>'}</div>`;
  const oops=S.oops?`<p class="oops" role="alert">${S.oops}</p>`:'';
  return page('names',`<h1>Do the names match?</h1><p class="hint">Type each name exactly as it’s printed. Sarvam compares them. We don’t save them.</p><div class="idcard">${row('name',S.from?'On the company’s list':'On the share certificate')}${S.whose==='died'?row('death','On the death certificate'):row('pan','On the PAN card')+row('demat','On the demat account')}<div data-verdict>${V}${oops}</div></div>`,
   j==='unchecked'||S.checking?`<button class="go" data-compare ${S.checking?'disabled':''}>Compare the names</button>`:next('Next','papers',j==='wait'||j==='ask'))},

ask:S=>page('ask',`<h1 style="margin-bottom:26px">Whose shares are they?</h1><div class="who" role="group">${[['me','Mine'],['rel','A living relative’s'],['died','Someone who has died']].map(([v,x])=>`<button data-yn="whose:${v}" aria-pressed="${S.whose===v}">${x}</button>`).join('')}</div>
  ${S.whose==='died'?'<p class="note">We’re sorry. The family can still claim, with a few more papers.</p>':S.whose?`<div class="q"><h2>Has ${S.whose==='me'?'your':esc(first(S.name))+'’s'} signature changed since ${esc(S.year)||'the shares were bought'}?</h2><div class="yn" role="group">${[['no','No'],['yes','Yes']].map(([v,x])=>`<button data-yn="sign:${v}" aria-pressed="${S.sign===v}">${x}</button>`).join('')}</div></div><p class="note">The company compares it with the old one it has on file.</p>`:''}`,next('Compare the names','names',!S.whose||(S.whose!=='died'&&!S.sign)),art('specs','low')),

papers:S=>page('papers',`<h1>What do you have at home?</h1><p class="hint">Just tick. Please don’t photograph anything.</p>
  ${PAPERS.map(p=>`<button class="tick" role="checkbox" aria-checked="${!!S.have[p[0]]}" data-tick="${p[0]}"><span class="bx"><svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="4.5"><path pathLength="1" d="M8 24l10 11L38 7"/></svg></span><span>${p[1]}${p[2]?`<small>${p[2]}</small>`:''}</span></button>`).join('')}`,next('Find the gaps','gaps'),art('file','low')),

gaps:S=>{const g=gaps(S),open=g.filter(x=>!x.ok).length;
  return page('gaps',`<div class="cert gapcert">${frame(342,262,g)}<div class="in" role="status">${open?`<span class="n">${open}</span><span class="t">${open===1?'gap':'gaps'} to close before you file</span>`:`${art('lotus')}<span class="t" style="font-size:33px;color:var(--green)">No gaps left</span><p class="note" style="margin-top:4px">The company and the IEPF Authority still decide.</p>`}</div></div>
  ${g.length?'<div class="todo">':''}${g.map(x=>`<div class="gap ${x.ok?'ok':''}"><span class="no">${x.ok?icon('<path d="M5 12l5 5 9-11"/>',18,'style="margin-top:-2px"'):x.no}</span><div><h2>${x.ok?DONE[x.id]:x.h}</h2><p>${x.p}</p><button data-close="${x.id}">${x.ok?'Undo':'I have this now'}</button></div></div>`).join('')}${g.length?'</div>':''}`,next('Write to the company','letter'))},

letter:S=>{const L=letter(S);return page('letter',`<div class="head"><h1>Your letter is ready</h1><p class="hint">Fill in the red blanks yourself. We never see them.</p>${art('postbox')}</div><div class="ltr">${L.map(p=>`<p>${esc(p).replace(/\[(.+?)\]/g,'<span class="fill">$1</span>').replace(/\n/g,'<br>')}</p>`).join('')}</div>`,
  `<button class="go" data-copy>${S.copied||'Copy the letter'}</button><button class="quiet" data-go="gaps">Back to the gaps</button>`)}
};
const PROVE=['spelling','short','surname']; // differences where both names are one person's
function letter(S){
  const j=judge(S),dead=S.whose==='died',rel=S.whose==='rel';
  return [`To: The Nodal Officer (IEPF)\n${S.company}`,`Subject: Unclaimed shares in the name of ${S.name}`,
  `${dead?`I am a family member of the late ${S.name}, who held`:rel?`I am writing for ${S.name}, who holds`:'I hold'} ${S.shares.trim()?`${S.shares} shares`:'shares'} of ${S.company}${S.year.trim()?`, bought in or around ${S.year}`:''}. The folio number is [folio number, if you know it].`,
  ...(S.from&&S.from.company===S.company&&sameName(S.from.name,S.name)?[`This name is on ${S.from.page?`${S.from.unit||'page'} ${S.from.page} of `:''}your published list, “${S.from.title}”.`]:[]),
  `I believe these shares may have been moved to the Investor Education and Protection Fund. Please tell me in writing:`,
  `1. whether they were moved, and when\n2. how many shares there are today, with any bonus shares\n3. which dividends are unpaid\n4. which papers you need to confirm ${rel?'the':'my'} entitlement`,
  ...(!dead&&PROVE.includes(j)?[`The shares are in the name of ${S.name}. ${low(S.pan)===low(S.demat)?`My PAN card and demat account say ${S.pan}.`:`My PAN card says ${S.pan} and my demat account says ${S.demat}.`} ${rel?'Both names belong to the same person.':'Both names are mine.'} Please tell me what proof you accept.`]:[]),
  ...(dead&&PROVE.includes(j)?[`The death certificate says ${S.death}. Both names belong to the same person. Please tell me what proof you accept.`]:[]),
  ...(!dead&&S.sign==='yes'?[`${rel?'The':'My'} signature has changed since then. Please tell me how to update it.`]:[]),
  `[your name]\n[phone number]\n[signature and date]`];
}

/* ---------- state and wiring ---------- */
const fresh=()=>({at:'start',name:'',company:'',shares:'',year:'',pan:'',demat:'',death:'',whose:'',sign:'',have:{},closed:{},
  q:'',only:'',hits:null,searching:false,from:null,mic:'',heard:'',inked:null,oops:'',lang:'en-IN',said:{},kind:'',check:'',checking:false,asked:false,playing:''});
const SAMPLE={name:'Sunita Sharma',company:'ITC Limited',shares:'50',year:'2007',pan:'Sunita Verma',demat:'Sunita Verma',death:'Sunita Sharma',sample:true};
let S=fresh(),trail=[];
const root=document.getElementById('root');
function fit(){root.querySelectorAll('.low').forEach(i=>i.style.visibility=i.clientHeight<120?'hidden':'')} // hide a picture the phone is too short for
addEventListener('resize',fit);document.fonts.ready.then(fit);
function draw(keep){
  const m=root.querySelector('.main'),y=keep&&m?m.scrollTop:0;
  root.innerHTML=`<main class="walk"><div class="phone">${SCR[S.at](S)}</div></main>`;
  root.querySelector('.main').scrollTop=y;fit();
}
const refocus=q=>root.querySelector(q)?.focus({preventScroll:true});
function leave(){quiet();drop();Object.assign(S,{oops:'',inked:null,fresh:null,copied:null,searching:false})}
function go(to){leave();trail.push(S.at);S.at=to;draw();history.pushState(trail.length,'')}
addEventListener('popstate',()=>{leave();S.at=trail.pop()||'start';draw()});

/* ---------- talking to our server ---------- */
const SAY={no_key:'Voice and name checks aren’t set up on this server yet.',too_many:'That’s a lot of checks. Please wait ten minutes and try again.',one_word:'Please add a surname or an initial. One word matches too many people.',no_sound:'We didn’t hear anything.',bad_audio:'This browser records in a format we can’t read.'};
async function ask(path,body,type='application/json'){
  let r;try{r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':type},body:type==='application/json'?JSON.stringify(body):body,signal:AbortSignal.timeout(45000)})}
  catch{throw Error('You seem to be offline.')}
  if(!r.ok)throw Error(SAY[(await r.json().catch(()=>({}))).error]||'That didn’t work just now.');
  return r.headers.get('Content-Type').startsWith('audio')?r.blob():r.json();
}

/* ---------- microphone: records, then the server turns it into four lines ---------- */
let rec=null,turn=0;
function drop(){turn++;if(rec){rec.onstop=null;if(rec.state!=='inactive')rec.stop();rec.stream.getTracks().forEach(t=>t.stop());rec=null}S.mic=''}
async function record(){
  if(S.mic==='busy')return;
  if(S.mic==='rec')return rec?.stop();
  quiet();S.oops=S.heard='';S.inked=null;
  const mine=++turn,fail=m=>{if(mine===turn){S.mic='';S.oops=m;draw(1);refocus('[data-mic]')}};
  if(!navigator.mediaDevices||!window.MediaRecorder)return fail('This browser can’t record. Please type instead.');
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,noiseSuppression:true}})}
  catch{return fail('We can’t use the microphone. Allow it in your browser settings, or type instead.')}
  if(mine!==turn)return stream.getTracks().forEach(t=>t.stop());
  const type=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t)),parts=[];
  rec=new MediaRecorder(stream,type?{mimeType:type}:{});
  rec.ondataavailable=e=>parts.push(e.data);
  const stopAt=setTimeout(()=>rec?.state==='recording'&&rec.stop(),28000); // Saaras takes 30 seconds at most
  rec.onstop=async()=>{
    clearTimeout(stopAt);stream.getTracks().forEach(t=>t.stop());const kind=rec.mimeType||type;rec=null;
    S.mic='busy';draw(1);
    try{
      const r=await ask('certificate',new Blob(parts,{type:kind}),kind);if(mine!==turn)return;
      const got=Object.entries(r.fields||{}).filter(([,v])=>v);
      if(!got.length)return fail(r.heard?'We heard you, but not the details of a certificate. Try again, or type them.':'We didn’t hear anything. Try again, or type it.');
      if(S.at==='search'){if(!r.fields.name)return fail('We heard you, but not a name. Try again, or type it.');Object.assign(S,{q:r.fields.name,mic:'',heard:r.heard,hits:null});return draw(1)}
      for(const[k,v]of got)S[k]=v;
      Object.assign(S,{mic:'',heard:r.heard,inked:got.map(g=>g[0]),kind:'',check:'',sample:false});draw(1);
      const gap=!filled(S);if(gap){S.oops='We missed the name or the company. Say it again, or type it.';draw(1)}
      S.inked=null;
    }catch(e){fail(e.message+' You can type it instead.')}
  };
  rec.start();S.mic='rec';draw(1);refocus('[data-mic]');
}

/* ---------- sound ---------- */
let sound=null,play=0;
function quiet(){play++;if(sound){sound.pause();URL.revokeObjectURL(sound.src);sound=null}S.playing=''}
async function hear(what){
  const was=S.playing;quiet();if(was){draw(1);return refocus('[data-hear]')}
  const mine=play;S.oops='';S.playing='wait';draw(1);refocus('[data-hear]');
  const end=m=>{if(mine===play){quiet();S.oops=m||'';draw(1);refocus('[data-hear]')}};
  try{
    const b=await ask('speak',what==='name'?{name:S.name}:{kind:judge(S),lang:S.lang});if(mine!==play)return;
    sound=new Audio(URL.createObjectURL(b));sound.onended=()=>end();await sound.play();S.playing='on';draw(1);refocus('[data-hear]');
  }catch(e){end(e.name==='NotAllowedError'?'Tap again to play the sound.':e.message)}
}
async function translate(){
  const j=judge(S),k=j+S.lang;if(S.lang==='en-IN'||S.said[k]||!ADVICE[j])return;
  const lang=S.lang;
  try{S.said[k]=(await ask('advice',{kind:j,lang})).text}
  catch(e){if(S.lang===lang){S.lang='en-IN';S.oops=e.message+' Showing English.'}}
  if(S.at==='names')draw(1);
}

/* ---------- names ---------- */
async function compare(){
  const list=names(S),now=JSON.stringify(list);S.checking=true;S.oops='';draw(1);
  let kind='',check='off';
  try{const{pairs}=await ask('names',{names:list});check='on';if(pairs.every(p=>p.sure))kind=worst(pairs.map(p=>p.kind))}
  catch(e){console.warn(e.message)}
  S.checking=false;if(JSON.stringify(names(S))!==now)return S.at==='names'&&draw(1);
  Object.assign(S,{kind,check,asked:!kind});
  if(S.at==='names'){draw(1);root.querySelector('.verdict')?.scrollIntoView({block:'nearest'});translate()}
}
async function find(){
  if(!S.q.trim()||S.searching)return;
  drop();S.searching=true;S.oops='';draw(1);const q=S.q;
  try{const r=await ask('search',{name:q,...(S.only.trim()&&{company:S.only})});if(S.q!==q||S.at!=='search')return;S.hits=r}
  catch(e){S.oops=e.message}
  finally{S.searching=false;if(S.at==='search'){draw();S.hits&&root.querySelector('.go').focus({preventScroll:true})}}
}
const unjudge=()=>Object.assign(S,{kind:'',check:'',asked:false,oops:''});

document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if('sample'in d){S=Object.assign(fresh(),SAMPLE);return go('say')}
  if('carry'in d&&!S.name)S.name=S.q.trim();
  if(d.go)return go(d.go);
  if('back'in d)return history.back();
  if('mic'in d)return record();
  if(d.hear)return hear(d.hear);
  if('compare'in d)return compare();
  if('search'in d)return find();
  if('again'in d){Object.assign(S,{hits:null,q:'',only:'',heard:'',oops:''});draw();return refocus('[data-q]')}
  if(d.hit){const h=S.hits.results[d.hit],keep={at:'search',q:S.q,hits:S.hits};S=Object.assign(fresh(),keep,{name:nice(h.name),company:h.company,from:{name:h.name,company:h.company,title:h.title,page:h.page,unit:h.unit}});return go('say')}
  if('rekind'in d){quiet();Object.assign(S,{kind:'',check:'on',asked:true});return draw(1)}
  if(d.kind){S.kind=d.kind;S.closed.name=false;draw(1);return translate()}
  if(d.yn){const[k,v]=d.yn.split(':');if(S[k]!==v&&k==='whose')unjudge();S[k]=v;if(k==='whose'&&v==='died')S.sign='';draw(1);return refocus(`[data-yn="${d.yn}"]`)}
  if(d.tick){S.have[d.tick]=!S.have[d.tick];b.setAttribute('aria-checked',S.have[d.tick]);return}
  if(d.close){S.closed[d.close]=!S.closed[d.close];S.fresh=S.closed[d.close]?d.close:null;draw(1);if(S.fresh)root.querySelector('.main').scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return refocus(`[data-close=${d.close}]`)}
  if('copy'in d){const t=letter(S).join('\n\n').replace(/\[(.+?)\]/g,'________ ($1)');
    const done=m=>{S.copied=m;draw(1);refocus('[data-copy]')};
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>done('Letter copied'),()=>done('Couldn’t copy. Select the text instead'));}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&('q'in e.target.dataset||'only'in e.target.dataset)){e.preventDefault();find()}});
document.addEventListener('change',e=>{if('lang'in e.target.dataset){quiet();S.lang=e.target.value;S.oops='';draw(1);refocus('[data-lang]');translate()}});
document.addEventListener('input',e=>{
  const t=e.target,d=t.dataset;
  if('only'in d)return S.only=t.value;
  if('q'in d){S.q=t.value;S.only='';S.oops='';if(S.hits){S.hits=null;draw(1);const i=root.querySelector('[data-q]');i.focus();i.setSelectionRange(i.value.length,i.value.length)}else root.querySelector('.go').disabled=!S.q.trim()||!!S.mic}
  if(d.f){S[d.f]=t.value;S.sample=false;if(d.f==='name')unjudge();root.querySelector('.go').disabled=!filled(S)||!!S.mic}
  if(d.l){S.name=[...root.querySelectorAll('.word')].map(w=>[...w.querySelectorAll('input')].map(i=>i.value).join('')).filter(Boolean).join(' ');unjudge();if(t.value)(t.nextElementSibling||t).focus()}
  if(d.n){S[d.n]=t.value;unjudge();quiet();
    // swap only the parts around the field, so the phone keyboard stays put
    const n=document.createElement('div');n.innerHTML=SCR.names(S);
    const a=root.querySelectorAll('.ink'),b=n.querySelectorAll('.ink');a.forEach((x,i)=>x.innerHTML=b[i].innerHTML);
    root.querySelector('[data-verdict]').innerHTML=n.querySelector('[data-verdict]').innerHTML;
    root.querySelector('.foot').innerHTML=n.querySelector('.foot').innerHTML}
});
draw();
