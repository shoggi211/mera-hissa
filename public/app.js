// Mera Hissa, the app in the browser. Screens are plain functions of the state S.
import { sameName, plain, worst } from './names.js';
import { ADVICE, TODO, AFTER, LANGS, spokeIn } from './advice.js';
import { BIG as GIANTS, bigCompany } from './companies.js';
import { PAYMENTS, late, today, longDate, RBI_RULE, FAMILY, afterDeath, SCHEMES, schemesFor, PLACES, dateNote, CHECKED, PLACES_CHECKED, SOLAR, SOLAR_CHECKED } from './money.js';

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
const PAPERS=[['cert','The original share certificate',''],
 ['id','Copies of PAN and Aadhaar',''],
 ['cml','Client master list','Your broker can give you this'],
 ['chq','A cancelled cheque','']];
const DONE={name:'Proof for the names',sign:'New signature confirmed',heir:'Proof for the heir',cert:'Original certificate',id:'PAN and Aadhaar copies',cml:'Client master list',chq:'Cancelled cheque'};
const PLACE=n=>n<5?[.143,.393,.643,.893]:n<6?[.095,.19,.393,.643,.893]:[.095,.19,.393,.595,.69,.893];
function gaps(S){
  const g=[],j=judge(S);
  if(ADVICE[j])g.push(['name',ADVICE[j],j]);
  for(const k of[S.sign==='yes'&&'sign',S.whose==='died'&&'heir',...PAPERS.map(p=>!S.have[p[0]]&&p[0])])if(k)g.push([k,TODO[k],'p.'+k]);
  return g.map((x,i)=>({id:x[0],h:x[1].title,p:x[1].say,kind:x[2],no:i+1,at:PLACE(g.length)[i],ok:!!S.closed[x[0]],fresh:S.fresh===x[0]}));
}

/* ---------- screens ---------- */
const art=(n,c='')=>`<img class="art ${n} ${c}" src="art/${n}.webp" alt="" decoding="sync">`;
const RAYS=`<svg class="rays" viewBox="-600 -600 1200 1200" aria-hidden="true">${Array.from({length:28},(_,i)=>{const a=TAU*i/28,b=a+TAU/56;return`<path fill="#f39a1c" opacity=".62" d="M0 0L${f1(900*Math.cos(a))} ${f1(900*Math.sin(a))}L${f1(900*Math.cos(b))} ${f1(900*Math.sin(b))}Z"/>`}).join('')}</svg>`;
const FLOW=['say','spell','worth','ask','names','papers','gaps','letter'];
const icon=(p,s=24,x='')=>`<svg ${x} width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">${p}</svg>`;
const HOME_ICON='<path d="M3 11.5L12 4l9 7.5M5.5 10v10h13V10"/>';
function top(id){
  const i=FLOW.indexOf(id),p=i<0?0:(i+1)/FLOW.length*100;
  return `<div class="top"><button class="back" data-back aria-label="Back">${icon('<path d="M15 4l-8 8 8 8"/>')}</button>${i<0?'<span class="spacer"></span>':`<div class="prog" role="img" aria-label="Step ${i+1} of ${FLOW.length}"><svg viewBox="0 0 280 22" preserveAspectRatio="none" style="opacity:.22">${lace(280,22,6,35,.9)}</svg><svg viewBox="0 0 280 22" preserveAspectRatio="none" style="clip-path:inset(0 ${100-p}% 0 0)">${lace(280,22,6,35,1.1)}</svg></div>`}<button class="home" data-home aria-label="Home">${icon(HOME_ICON)}</button></div>`;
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
/* Which match is yours: the server opens each company's list and compares one clue, so nobody has to. */
const FIT={wait:['','Reading this list'],yes:['yes','This one fits'],no:['','A different PIN code'],blank:['','This list doesn’t show it'],unread:['','We couldn’t read this list just now']};
const fitOf=(S,i)=>S.fits&&(S.fits[i]?.fit??(S.checkingLists?'wait':'unread'));
const sorted=S=>{const all=S.hits.results.map((_,i)=>i);return S.fits?[['yes'],['wait'],['blank','unread'],['no']].map(g=>[g[0],all.filter(i=>g.includes(fitOf(S,i)))]):[['all',all]]};
const hit=(S,i)=>{const h=S.hits.results[i],f=fitOf(S,i),pg=S.fits?.[i]?.page||h.page;
  return`<div class="hit ${f?'f-'+f:''}"><small>${MATCH[h.match]}</small><h2>${esc(nice(h.name))}</h2><p>${esc(h.company)}. ${esc(h.title)}${pg?`, ${h.unit||'page'} ${pg}`:''}.</p>${f?`<p class="fit">${FIT[f][1]}</p>`:''}${f==='yes'?`<p class="note">“${esc(S.asked4)}” is printed beside this name.</p>`:f==='blank'||f==='unread'?'<p class="note">The company can tell you if it’s yours. We’ll write the letter.</p>':''}${about(h)?`<p class="note">${about(h)}</p>`:''}<div class="act"><button data-hit="${i}">${f==='yes'?'Claim this one':'This could be ours'}</button><a class="faint" href="${esc(h.url)}${isPdf(h.url)&&pg?`#page=${pg}`:''}" target="_blank" rel="noopener noreferrer">See the full list</a></div></div>`};
const bigCard=b=>`<div class="hit" role="status"><small>We haven’t read this company’s list</small><h2>${b.name}</h2><p>You can check on its own page. ${b.how}</p><p class="note">No number? Write to the company with the name, and ask.</p><div class="act"><button data-write="${b.name}">Write the letter</button><a href="${b.link}" target="_blank" rel="noopener noreferrer">Its official page</a></div></div>`;
const bigList=()=>`<div class="hit"><h2>Big companies to check yourself</h2><p>We haven’t read these yet. Each link opens the company’s own page.</p><ul class="bigs">${GIANTS.map(b=>`<li><a href="${b.link}" target="_blank" rel="noopener noreferrer">${b.name}</a><span>${b.how}</span></li>`).join('')}</ul></div>`;
const clueBox=S=>{const n=S.hits.results.length,k=S.fits?Object.values(S.fits):[],y=k.filter(x=>x.fit==='yes').length;
  return`<div class="clue"><h2>${n===1?'Is it yours?':'Which one is yours?'}</h2><p class="note">Type one thing about them. We’ll open ${n===1?'the list':`all ${n} lists`} and look for it beside the name.</p>
  <label class="fld plain"><span>Postal PIN code, town, or father’s or husband’s name</span><input data-clue value="${esc(S.clue)}" autocomplete="off" spellcheck="false" maxlength="60" enterkeyhint="search"></label>
  <p class="note">Use the address they had when they bought the shares.</p>
  ${S.checkingLists?'':`<div class="little">${micButton(S,micText(S,...S.clueHeard?['Say it again',`We heard “${esc(S.clueHeard)}”`]:['Or say it','“We lived in Pune.” Any language works.']))}${S.clueHeard?tongue(S):''}</div>`}${S.clueOops?`<p class="oops" role="alert">${S.clueOops}</p>`:''}
  ${S.fits?`<p class="tally" role="status">${S.checkingLists?`Read ${k.length} of ${n}. ${y?`${y} ${y===1?'fits':'fit'} so far.`:'This can take a minute or two.'}`:y?`${y} of ${n} ${y===1?'fits':'fit'}.`:k.every(x=>x.fit==='unread')?'We couldn’t read these lists just now. Please try again.':'None of these clearly fits. Try another clue, such as an older address.'}</p>`:''}</div>`};
const blanks=L=>L.join('\n\n').replace(/\[(.+?)\]/g,'________ ($1)');
const whatsapp=(intro,L)=>`<a class="alt send" href="https://wa.me/?text=${encodeURIComponent(`${intro}\n\n${blanks(L)}`)}" target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>`; // opens their own WhatsApp, where they choose who gets it
const micText=(S,a,b)=>({rec:['Listening','Tap again when you’ve finished.'],busy:['Writing it down','One moment.']}[S.mic]||[a,b]);
const micButton=(S,T)=>`<button class="mic ${S.mic==='rec'?'on':S.mic||''}" data-mic aria-live="polite"><i>${ROS}${art('mic')}</i><span><b>${T[0]}</b><small class="${S.heard&&!S.mic?'heard':''}">${T[1]}</small></span></button>`;
const KIND_ASK=[['spelling','Only the spelling is different'],['short','One is shorter, reordered or has initials'],['surname','The surname changed'],['person','They are two different people']];

const TICK='<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="4.5"><path pathLength="1" d="M8 24l10 11L38 7"/></svg>';
const SCR={
start:()=>`<section class="scr start">${RAYS}${BIG}
  <div class="mark"><span>Mera Hissa</span><span lang="hi">मेरा हिस्सा</span></div>${art('trunk')}
  <div class="main"><h1>Unclaimed shares or dividends?</h1>
    <p style="font-size:19px;line-height:1.35;margin-bottom:16px;max-width:30ch">Look for your family’s name in the lists companies publish. Then get the claim right the first time.</p>
    <div class="fact"><strong>55%</strong><span>of claims processed in the four years to March 2026 were rejected. In the last six months it was 25%.</span></div></div>
  <div class="foot">${next('Search by name','search')}<button class="alt" data-go="other">Other money you may be owed</button><div class="two"><button class="quiet" data-go="say">I have a certificate</button><button class="quiet" data-sample>See a sample claim</button></div>
    <p class="vow">We never ask for PAN, Aadhaar or bank numbers.</p></div></section>`,

search:S=>{const ONLY=(S,r)=>r.more||S.only?`<label class="fld plain"><span>Company, if you remember it</span><input data-only value="${esc(S.only)}" autocomplete="off" spellcheck="false" maxlength="80" enterkeyhint="search"></label><button class="quiet" data-search>${S.searching?'Looking':'Show that company'}</button>`:'';
  const T=micText(S,S.q?'Say it again':'Say the name','In any language. Or tap the line and type.'),r=S.hits;
  return page('search',`${r?.results.length?'':'<h1>Who might be owed shares or dividends?</h1>'}${r?'':'<p class="hint">Type the full name of the person who bought the shares.</p>'}
  <label class="fld plain"><span>Name</span><input data-q value="${esc(S.q)}" autocomplete="off" spellcheck="false" maxlength="80" enterkeyhint="search"></label>
  ${S.big?`<p class="note">That’s a company. We search by the name of a person.</p>${bigCard(S.big)}`:''}${r||S.big?'':micButton(S,T)+tongue(S)}${S.oops?`<p class="oops" role="alert">${S.oops}</p>`:''}
  ${!r?'':r.results.length?`<div role="status"><h1 class="count">${r.results.length===1?'One possible match':r.results.length+' possible matches'}</h1><p class="note">Other people can share a name. We looked through ${r.names.toLocaleString('en-IN')} entries from ${r.companies} ${r.companies===1?'company':'companies'}.</p></div>
   ${clueBox(S)}
   ${sorted(S).map(([t,l])=>!l.length?'':t==='no'?`<details class="nots"><summary>${l.length} with a different PIN code</summary>${l.map(i=>hit(S,i)).join('')}</details>`:l.map(i=>hit(S,i)).join('')).join('')}${r.more?'<p class="note" style="margin-bottom:12px">There are more matches than fit here. Add the company, or a middle name above, to see others.</p>':''}${ONLY(S,r)}`
   :S.only?`${ONLY(S,r)}<div class="hit" role="status"><h2>Not under that company</h2><p>Check how the company is spelt, or clear it to see every match for this name.</p></div>${bigCompany(S.only)?bigCard(bigCompany(S.only)):''}`
   :`<div class="hit" role="status"><h2>No match in our lists yet</h2><p>That doesn’t mean there’s nothing. So far we’ve read lists from ${r.companies} ${r.companies===1?'company':'companies'}, and there are over a thousand more.</p><details><summary>Companies we’ve read</summary><p>${esc((r.read??[]).join(', '))}.</p></details><div class="act"><a href="${IEPF}" target="_blank" rel="noopener noreferrer">Search the government’s site (needs a login)</a></div></div>${bigList()}`}`,
  r?`${r.results.length?`<button class="go" data-check ${S.clue.trim()&&!S.checkingLists&&!S.mic?'':'disabled'}>${S.checkingLists?'Reading the lists':r.results.length===1?'Check it for me':'Check them for me'}</button><button class="quiet" data-again>Search another name</button>`:'<button class="go" data-again>Search another name</button><button class="quiet" data-go="say" data-carry>I know the company already</button>'}`:`<button class="go" data-search ${S.q.trim()&&!S.mic&&!S.searching?'':'disabled'}>${S.searching?'Looking':'Search the lists'}</button>`)},

say:S=>{const F=(k,l,x='')=>`<label class="fld"><span>${l}</span><input data-f="${k}" value="${esc(S[k])}" class="${S.inked?.includes(k)?'new':''}" autocomplete="off" maxlength="80" ${x}></label>`;
  const T=S.mic?micText(S):S.heard?['Say it again',`We heard “${esc(S.heard)}”`]:['Read it out','In any language. Or tap a line and type.'];
  return page('say',`<h1>${S.from?'Add what you know':'What does the certificate say?'}</h1>${S.sample?'<p class="sample">Made-up claim, so you can look around</p>':''}
  <div class="cert">${frame(342,306)}<div class="ttl">Share certificate</div>${F('name','Name on it')}${F('company','Company')}<div class="pair">${F('shares','Shares, if you know','inputmode="numeric"')}${F('year','Year, if you know','inputmode="numeric"')}</div></div>
  ${micButton(S,T)}${tongue(S)}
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
  ${g.length?langPick(S)+oops(S)+'<div class="todo">':''}${g.map(x=>`<div class="gap ${x.ok?'ok':''}"><span class="no">${x.ok?icon('<path d="M5 12l5 5 9-11"/>',18,'style="margin-top:-2px"'):x.no}</span><div><h2>${x.ok?DONE[x.id]:x.h}</h2>${told(S,x.kind,x.p)}<div class="acts"><button data-close="${x.id}">${x.ok?'Undo':'I have this now'}</button>${x.ok?'':listen(S,x.kind)}</div></div></div>`).join('')}${g.length?'</div>':''}`,next('Write to the company','letter'))},

letter:S=>{const L=letter(S);return page('letter',`<div class="head"><h1>Your letter is ready</h1><p class="hint">Fill in the red blanks yourself. We never see them.${S.lang==='en-IN'?'':' It’s in English so the company can read it.'} What happens next is below the letter.</p>${art('postbox')}</div><div class="ltr">${L.map(p=>`<p>${esc(p).replace(/\[(.+?)\]/g,'<span class="fill">$1</span>').replace(/\n/g,'<br>')}</p>`).join('')}</div>${after(S)}`,
  `<button class="go" data-copy>${S.copied||'Copy the letter'}</button>${whatsapp(`Letter to ${S.company}, about shares in the name of ${S.name}. Please check it and fill in the blanks.`,L)}`)}
};
/* ---------- other money you may be owed ---------- */
const yn3=(k,q,note='')=>`<div class="q"><h2>${q}</h2>${note?`<p class="note" style="margin:-6px 0 10px">${note}</p>`:''}<div class="yn three" role="group" aria-label="${q}">${[['yes','Yes'],['no','No'],['unsure','Not sure']].map(([v,x])=>`<button data-yn="${k}:${v}" aria-pressed="${S[k]===v}">${x}</button>`).join('')}</div></div>`;
const FAMILY_ASKS=S=>['accident','job','cut436','jandhan'].concat(S.accident==='yes'?['cut20']:[]);
const shown=S=>S.at==='familyout'?afterDeath(S).map(k=>'f.'+k):S.at==='schemeout'?(schemesFor(S)||[]).map(k=>'s.'+k):S.at==='solar'?Object.keys(SOLAR).map(k=>'g.'+k):S.at==='gaps'?gaps(S).map(x=>x.kind):S.at==='letter'?Object.keys(AFTER).map(k=>'n.'+k):S.at==='names'&&ADVICE[judge(S)]?[judge(S)]:[]; // what the language and Listen buttons work on
const listenIcon=icon('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/>');
const langPick=(S,t='Read this in')=>`<div class="langs pick"><label for="lang">${t}</label><select id="lang" data-lang>${Object.entries(LANGS).map(([k,t])=>`<option value="${k}" lang="${k.slice(0,2)}" ${S.lang===k?'selected':''}>${t}</option>`).join('')}</select></div>`;
const tongue=S=>S.tongue&&!S.mic?langPick(S,'Advice in'):''; // shown once we have switched to the language someone spoke, so they can change it
const told=(S,id,say)=>`<p lang="${S.lang.slice(0,2)}">${esc(S.lang==='en-IN'?say:S.said[id+S.lang]||'Translating…')}</p>`;
const listen=(S,id)=>`<button class="hear" data-hear="${id}">${listenIcon}<span>${S.hearing===id&&{wait:'One moment',on:'Stop'}[S.playing]||'Listen'}</span></button>`;
const inDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return longDate(today(d))};
const after=S=>{const big=bigCompany(S.company),site=(u,t)=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`;
  const more={send:big?`<p class="note">For ${big.name}, the registrar is ${big.keeper}.</p>`:'',wait:`<p class="note">If you send it today, that’s ${inDays(30)}.</p>`,scores:'',fund:''};
  const to={send:big?site(big.link,'The company’s page'):'',scores:site('https://scores.sebi.gov.in/','Open SCORES'),fund:site('https://www.mca.gov.in/','Open the ministry’s site')};
  return`<section class="after"><h2 class="next">What happens next</h2>${langPick(S)}${oops(S)}<ol class="todo">${Object.entries(AFTER).map(([k,x],i)=>`<li class="gap"><span class="no">${i<2?i+1:'3'}</span><div>${i>1?`<small>${i>2?'Or':'Then'}</small>`:''}<h3>${x.title}</h3>${told(S,'n.'+k,x.say)}${more[k]}<div class="acts">${to[k]||''}${listen(S,'n.'+k)}</div></div></li>`).join('')}</ol></section>`};
const card=(S,id,x)=>`<div class="hit">${x.hurry?`<small class="hurry">${x.hurry}</small>`:x.pay?`<small>${x.pay}</small>`:''}<h2>${x.title}</h2><p class="amt">${x.sum}</p>${told(S,id,x.say)}
  <div class="act"><a href="${esc([].concat(x.link).at(-1))}" target="_blank" rel="noopener noreferrer">${Array.isArray(x.link)?x.link[0]:'Official site'}</a>${listen(S,id)}</div></div>`;
const oops=S=>S.oops?`<p class="oops" role="alert">${S.oops}</p>`:'';
function owed(S){
  const r=late(S.pay,S.paid,S.gone?'':S.back);
  if(!S.pay||!S.paid||!(S.back||S.gone)||!r)return'';
  if(r.wrong)return`<p class="oops" role="alert">${{future:'That date hasn’t come yet.',order:'The money can’t come back before you paid. Check the two dates.',old:'This rule began on 15 October 2019, so it doesn’t cover that payment.'}[r.wrong]}</p>`;
  if(!r.days)return`<div class="verdict good" role="status"><h2>${r.open?'The bank still has time':'It came back in time'}</h2><p>${r.open?`It has until ${longDate(r.by)}. If the money isn’t back by then, look here again.`:`The bank had until ${longDate(r.by)}, so nothing extra is owed.`}</p></div>`;
  return`<div role="status"><p style="font-size:19px">The bank may owe you</p><p class="sum etch">${inr(r.amount)}</p><p>${r.days} ${r.days===1?'day':'days'} late${r.open?' so far':''}, at ₹100 a day. The money had to be back by ${longDate(r.by)}.${r.open?' The bank must return the payment as well.':''}</p></div>`;
}
const lateFoot=S=>{const r=late(S.pay,S.paid,S.gone?'':S.back);return next('Write to the bank','bank',!(r&&r.days&&(S.back||S.gone)))};
const TICKS=[['land','I own farmland','Or my family does'],['baby','I’m pregnant or had a baby','In the last nine months'],['daughter','I have a daughter under 10',''],['college','Someone at home is in college','Or starting soon']];
Object.assign(SCR,{
other:S=>page('other',`<h1>Other money you may be owed</h1><p class="hint">No papers needed. Just a few questions.</p>
  <div class="picks">${[['late','A payment failed','UPI, card or ATM. The bank owes ₹100 a day for returning it late.'],['family','Someone in the family died','Insurance and PF money that families often don’t hear about.'],['scheme','Government schemes','Say a little about yourself and see what may fit.'],['solar','Solar panels and electric vehicles','What the government pays towards them, and what has closed.'],['places','More places to look','Old bank accounts, PF, Sahara and others.']].map(([to,h,p])=>`<button data-go="${to}"><b>${h}</b><span>${p}</span></button>`).join('')}</div>`,'',art('magnifier','low')),

late:S=>page('late',`<h1>Did the money come back late?</h1><p class="hint">This is for payments that failed, not money sent to the wrong person.</p>
  <div class="q"><h2>What failed?</h2><div class="kinds duo" role="group" aria-label="What failed?">${Object.entries(PAYMENTS).map(([k,[t]])=>`<button data-pay="${k}" aria-pressed="${S.pay===k}">${t}</button>`).join('')}</div></div>
  <label class="fld plain"><span>When did you pay?</span><input type="date" data-date="paid" min="2016-01-01" max="${today()}" value="${esc(S.paid)}"></label>
  ${S.gone?'':`<label class="fld plain"><span>When did the money come back?</span><input type="date" data-date="back" min="2016-01-01" max="${today()}" value="${esc(S.back)}"></label>`}
  <button class="tick" role="checkbox" aria-checked="${S.gone}" data-gone><span class="bx">${TICK}</span><span>It hasn’t come back yet</span></button>
  <div data-owed style="margin:20px 0 14px">${owed(S)}</div>
  <p class="note">The bank should add this by itself, without you asking. <a href="${RBI_RULE}" target="_blank" rel="noopener noreferrer">Read the RBI’s rule</a>, dated 24 December 2026.</p>`,lateFoot(S)),

bank:S=>page('bank',`<div class="head"><h1>Your letter to the bank</h1><p class="hint">Fill in the red blanks yourself. We never see them.${S.lang==='en-IN'?'':' It’s in English so the bank can read it.'}</p>${art('postbox')}</div><div class="ltr">${ltr(bankLetter(S))}</div>
  <p class="note" style="margin-top:14px">You can paste this into the bank’s app, email or complaint form. If it isn’t settled in a month, <a href="https://cms.rbi.org.in/" target="_blank" rel="noopener noreferrer">complain to the RBI for free</a>.</p>`,
  `<button class="go" data-copy="bank">${S.copied||'Copy the letter'}</button>${whatsapp('Letter to the bank, about a failed payment. Please check it and fill in the blanks.',bankLetter(S))}`),

family:S=>page('family',`<h1>What could the family claim?</h1><p class="hint">We’re sorry for your loss. If you don’t know an answer, choose “Not sure”.</p>
  ${yn3('accident','Was it an accident?')}
  ${yn3('job','Did they have a job with PF when they died?')}
  ${yn3('cut436','Does the bank passbook show ₹436 taken once a year?','It was ₹330 before June 2022.')}
  ${S.accident==='yes'?yn3('cut20','Does it show ₹20 taken once a year?','It was ₹12 before June 2022.'):''}
  ${yn3('jandhan','Did they have a Jan Dhan account?')}`,next('Show what to ask about','familyout',!FAMILY_ASKS(S).every(k=>S[k]))),

familyout:S=>{const g=afterDeath(S);return page('family',`<h1>${g.length?`${g.length} ${g.length===1?'thing':'things'} to ask about`:'Nothing from these'}</h1>
  <p class="hint">${g.length?'We can’t see any accounts, so the bank or PF office decides.':'From your answers, none of these four covers seems to apply. Old shares and bank accounts are still worth a look.'}</p>${g.length?langPick(S):''}${oops(S)}
  ${g.map(k=>card(S,'f.'+k,FAMILY[k])).join('')}
  ${S.accident==='unsure'?'<p class="note">If it was an accident, there are two more covers. Go back and change that answer.</p>':''}<p class="note">Never pay anyone to file these claims. Rules read on ${CHECKED}.</p>`,
  `<button class="go" data-go="search">Look for their shares and dividends</button><button class="quiet" data-go="places">More places to look</button>`)},

scheme:S=>{const T=S.mic?micText(S):S.heard?['Say it again',`We heard “${esc(S.heard)}”`]:['Tell us about yourself','“I’m 45, I have two acres and I don’t pay income tax.” Any language works.'];
  return page('scheme',`<h1>Which schemes might fit you?</h1>${micButton(S,T)}${tongue(S)}${oops(S)}
  <label class="fld plain" style="margin-top:16px"><span>Your age</span><input data-age inputmode="numeric" maxlength="3" autocomplete="off" value="${esc(S.age)}"></label>
  <div class="q" style="margin-bottom:12px"><h2>Do you pay income tax?</h2><div class="yn" role="group" aria-label="Do you pay income tax?">${[['no','No'],['yes','Yes']].map(([v,x])=>`<button data-yn="tax:${v}" aria-pressed="${S.tax===v}">${x}</button>`).join('')}</div></div>
  ${TICKS.map(([k,t,x])=>`<button class="tick" role="checkbox" aria-checked="${!!S[k]}" data-is="${k}"><span class="bx">${TICK}</span><span>${t}${x?`<small>${x}</small>`:''}</span></button>`).join('')}
  <p class="note" style="margin-top:14px">We don’t save what you say or tick.</p>`,next('See what may fit','schemeout',!schemesFor(S)||S.mic))},

schemeout:S=>{const g=schemesFor(S)||[],free=g.filter(k=>!SCHEMES[k].pay),paid=g.filter(k=>SCHEMES[k].pay);
  return page('scheme',`<h1>${g.length?`${g.length} ${g.length===1?'scheme':'schemes'} to check`:'None of our eight fit'}</h1><p class="hint">${g.length?'You may qualify. The office that runs each one decides.':'There are many more, so please look on myScheme.'}</p>${g.length?langPick(S):''}${oops(S)}
  ${free.length?`<h2 class="count">You don’t pay for ${free.length===1?'this':'these'}</h2>${free.map(k=>card(S,'s.'+k,SCHEMES[k])).join('')}`:''}
  ${paid.length?`<h2 class="count">You pay in for ${paid.length===1?'this':'these'}</h2>${paid.map(k=>card(S,'s.'+k,SCHEMES[k])).join('')}`:''}
  <p class="note">We check eight national schemes. Rules read on ${CHECKED}. For all the others, including your state’s, use <a href="https://www.myscheme.gov.in/" target="_blank" rel="noopener noreferrer">myScheme, the government’s own finder</a>.</p>`,
  `<button class="go" data-back>Change my answers</button>`)},

places:()=>page('places',`<h1>More places to look</h1><p class="hint">We can’t search these for you. All are free, so never pay an agent to look.</p>
  ${PLACES.map(p=>`<div class="hit"><h2>${p.title}</h2><p>${p.say}</p>${p.until?`<p class="note">${dateNote(p)}</p>`:''}<div class="act many">${[p.link,...p.also??[]].map(([t,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`).join('')}</div></div>`).join('')}
  <p class="note">Links checked on ${PLACES_CHECKED}. Some of these sites ask for Aadhaar or PAN. We never do.</p>`,next('Search shares and dividends','search')),

solar:S=>page('solar',`<h1>Solar panels and electric vehicles</h1><p class="hint">Money from the central government. Your state may add more.</p>${langPick(S)}${oops(S)}
  ${Object.entries(SOLAR).map(([k,x])=>card(S,'g.'+k,x)).join('')}
  <p class="note">Checked on ${SOLAR_CHECKED}. Look at the official site before you buy.</p>`,next('Search shares and dividends','search'))
});
const ltr=L=>L.map(p=>`<p>${esc(p).replace(/\[(.+?)\]/g,'<span class="fill">$1</span>').replace(/\n/g,'<br>')}</p>`).join('');
function bankLetter(S){
  const r=late(S.pay,S.paid,S.gone?'':S.back);if(!r?.days)return['Go back and fill in the dates first.'];
  return [`To: Customer care\n[your bank]`,`Subject: Compensation for a failed payment`,
  `On ${longDate(S.paid)}, ${PAYMENTS[S.pay][2]} from my account failed, but the money was taken. The reference number is [reference number] and the amount was [amount].`,
  r.open?`The money has still not come back. It should have been returned by ${longDate(r.by)}.`:`The money came back on ${longDate(S.back)}. It should have been returned by ${longDate(r.by)}.`,
  `The RBI’s Digital Payments – Customer Protection Directions, 2026 (24 December 2026) say that ₹100 is payable for each day of delay, without the customer having to ask. The same rate applied under the RBI’s circular of 20 September 2019.`,
  r.open?`Please return the payment, and add ₹100 for each day of delay until you do. By today that is ${r.days} ${r.days===1?'day':'days'}, or ${inr(r.amount)}.`:`The delay was ${r.days} ${r.days===1?'day':'days'}, which comes to ${inr(r.amount)}. If you have not paid this already, please add it to my account.`,
  `If you believe it is not payable, please tell me why in writing.`,`[your name]\n[phone number]`];
}

const PROVE=['spelling','short','surname']; // differences where both names are one person's
function letter(S){
  const j=judge(S),dead=S.whose==='died',rel=S.whose==='rel';
  return [`To: The Nodal Officer (IEPF)\n${S.company}`,`Subject: Unclaimed shares and dividends in the name of ${S.name}`,
  `${dead?`I am a family member of the late ${S.name}, who held`:rel?`I am writing for ${S.name}, who holds`:'I hold'} ${S.shares.trim()?`${S.shares} shares`:'shares'} of ${S.company}${S.year.trim()?`, bought in or around ${S.year}`:''}. The folio number is [folio number, if you know it].`,
  ...(S.from&&S.from.company===S.company&&sameName(S.from.name,S.name)?[`This name is on ${S.from.page?`${S.from.unit||'page'} ${S.from.page} of `:''}your published list, “${S.from.title}”.`]:[]),
  `I believe there may be unpaid dividends on these shares, and that the shares may have been moved to the Investor Education and Protection Fund. Please tell me in writing:`,
  `1. whether they were moved, and when\n2. how many shares there are today, with any bonus shares\n3. which dividends are unpaid\n4. which papers you need to confirm ${rel?'the':'my'} entitlement`,
  ...(!dead&&PROVE.includes(j)?[`The shares are in the name of ${S.name}. ${low(S.pan)===low(S.demat)?`My PAN card and demat account say ${S.pan}.`:`My PAN card says ${S.pan} and my demat account says ${S.demat}.`} ${rel?'Both names belong to the same person.':'Both names are mine.'} Please tell me what proof you accept.`]:[]),
  ...(dead&&PROVE.includes(j)?[`The death certificate says ${S.death}. Both names belong to the same person. Please tell me what proof you accept.`]:[]),
  ...(!dead&&S.sign==='yes'?[`${rel?'The':'My'} signature has changed since then. Please tell me how to update it.`]:[]),
  `[your name]\n[phone number]\n[signature and date]`];
}

/* ---------- state and wiring ---------- */
const fresh=()=>({at:'start',name:'',company:'',shares:'',year:'',pan:'',demat:'',death:'',whose:'',sign:'',have:{},closed:{},
  pay:'',paid:'',back:'',gone:false,accident:'',job:'',cut436:'',cut20:'',jandhan:'',age:'',tax:'',land:false,baby:false,daughter:false,college:false,hearing:'',
  q:'',only:'',hits:null,big:null,clue:'',asked4:'',fits:null,checkingLists:false,clueOops:'',clueHeard:'',searching:false,from:null,mic:'',heard:'',inked:null,oops:'',lang:'en-IN',picked:false,tongue:false,said:{},kind:'',check:'',checking:false,asked:false,playing:''});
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
function go(to){leave();trail.push(S.at);S.at=to;draw();history.pushState(trail.length,'');translate()}
// Back to the first screen with nothing filled in. It rewinds the history too, so the phone's Back button leaves the app from there.
const speech=()=>({lang:S.lang,picked:S.picked,tongue:S.tongue,said:S.said}); // the language stays when the answers go. It lives in this open page only
function home(){leave();unfit();const n=history.state||0;trail=[];S=Object.assign(fresh(),speech());n?history.go(-n):draw()}
addEventListener('popstate',()=>{leave();S.at=trail.pop()||'start';draw();translate()});

/* ---------- talking to our server ---------- */
const SAY={no_key:'Voice and name checks aren’t set up on this server yet.',too_many:'That’s a lot of checks. Please wait ten minutes and try again.',one_word:'Please add a surname or an initial. One word matches too many people.',bad_clue:'Type a six-digit PIN code, a town, or a father’s or husband’s first name.',busy:'Many people are checking right now. Please try again in a minute.',no_sound:'We didn’t hear anything.',bad_audio:'This browser records in a format we can’t read.'};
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
  quiet();S.oops=S.heard='';S.inked=null;const clue=S.at==='search'&&!!S.hits;if(clue)S.clueOops=S.clueHeard='';
  const mine=++turn,fail=m=>{if(mine===turn){S.mic='';S[clue?'clueOops':'oops']=m;draw(1);refocus('[data-mic]')}};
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
      const r=await ask(clue?'clue':S.at==='scheme'?'about':'certificate',new Blob(parts,{type:kind}),kind);if(mine!==turn)return;
      const l=!S.picked&&spokeIn(r.language,r.heard,clue?r.clue:r.fields?.name);if(l&&l!==S.lang)Object.assign(S,{lang:l,tongue:true});
      if(clue){
        if(!r.clue)return fail(r.heard?'We heard you, but not a PIN code, town or name. Try again, or type it.':'We didn’t hear anything. Try again, or type it.');
        Object.assign(S,{clue:r.clue,clueHeard:r.heard,mic:''});draw(1);return root.querySelector('.go').focus({preventScroll:true}); // they look it over before the lists are opened
      }
      const got=Object.entries(r.fields||{}).filter(([,v])=>v);
      if(S.at==='scheme'){
        if(!got.length)return fail(r.heard?'We heard you, but not your age or work. Try again, or fill it in below.':'We didn’t hear anything. Try again, or fill it in below.');
        for(const[k,v]of got)S[k]=k==='age'||k==='tax'?v:v==='yes';
        Object.assign(S,{mic:'',heard:r.heard,oops:schemesFor(S)?'':`Got it. Now just ${[!S.age&&'your age',!S.tax&&'whether you pay income tax'].filter(Boolean).join(' and ')}.`});
        draw(1);return refocus('[data-mic]');
      }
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
  const was=S.playing&&S.hearing===what,spot=`[data-hear="${what}"]`;quiet();if(was){draw(1);return refocus(spot)}
  const mine=play;S.oops='';S.playing='wait';S.hearing=what;draw(1);refocus(spot);
  const end=m=>{if(mine===play){quiet();S.oops=m||'';draw(1);refocus(spot)}};
  try{
    const b=await ask('speak',what==='name'?{name:S.name}:{kind:what==='advice'?judge(S):what,lang:S.lang});if(mine!==play)return;
    sound=new Audio(URL.createObjectURL(b));sound.onended=()=>end();await sound.play();S.playing='on';draw(1);refocus(spot);
  }catch(e){end(e.name==='NotAllowedError'?'Tap again to play the sound.':e.message)}
}
async function translate(){
  const lang=S.lang,where=S.at,kinds=shown(S).filter(k=>!S.said[k+lang]);
  if(lang==='en-IN'||!kinds.length)return;
  try{const{texts}=await ask('advice',{kinds,lang});for(const k of kinds)S.said[k+lang]=texts[k]}
  catch(e){if(S.lang===lang){S.lang='en-IN';S.oops=e.message+' Showing English.'}}
  if(S.at===where)draw(1);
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
  if(S.big=bigCompany(S.q)){drop();S.oops='';return draw()}
  drop();unfit();S.searching=true;S.oops='';draw(1);const q=S.q;
  try{const r=await ask('search',{name:q,...(S.only.trim()&&{company:S.only})});if(S.q!==q||S.at!=='search')return;S.hits=r}
  catch(e){S.oops=e.message}
  finally{S.searching=false;if(S.at==='search'){draw();S.hits&&root.querySelector('.go').focus({preventScroll:true})}}
}
const unfit=()=>{stopCheck?.abort();Object.assign(S,{fits:null,checkingLists:false,clueOops:''})};
let stopCheck=null;
async function checkLists(){
  if(!S.clue.trim()||S.checkingLists||S.mic||!S.hits?.results.length)return;
  unfit();const mine=stopCheck=new AbortController(),r=S.hits,here=()=>stopCheck===mine&&!mine.signal.aborted&&S.hits===r;
  const redraw=()=>{if(!here()||S.at!=='search')return;const on=document.activeElement?.matches?.('[data-clue]');draw(1);if(on){const i=root.querySelector('[data-clue]');i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)}};
  document.activeElement?.blur();Object.assign(S,{fits:{},asked4:S.clue.trim(),checkingLists:true});redraw();
  try{
    const res=await fetch('/api/check',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({clue:S.asked4,matches:r.results.map(h=>({url:h.url,name:h.name,page:h.page}))}),signal:mine.signal});
    if(!res.ok)throw Error(SAY[(await res.json().catch(()=>({}))).error]||'That didn’t work just now.');
    const read=res.body.pipeThrough(new TextDecoderStream()).getReader();let rest='';
    for(;;){const{value,done}=await read.read();if(done)break;rest+=value;const lines=rest.split('\n');rest=lines.pop();if(!here())return;for(const l of lines){const{i,...x}=JSON.parse(l);S.fits[i]=x}redraw()}
  }catch(e){if(!here())return;S.clueOops=e instanceof TypeError?'You seem to be offline.':e.message;if(!Object.keys(S.fits).length)S.fits=null}
  if(here()){S.checkingLists=false;redraw();if(S.at==='search')root.querySelector('.tally')?.scrollIntoView({block:'start'})} // the answer sits below the fold
}
const reveal=()=>{const o=root.querySelector('[data-owed]');if(o?.firstElementChild)o.scrollIntoView({block:'end'})}; // the answer sits below the fold
const unjudge=()=>Object.assign(S,{kind:'',check:'',asked:false,oops:''});

document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if('sample'in d){S=Object.assign(fresh(),speech(),SAMPLE);return go('say')}
  if(d.write){S.company=d.write;if(!S.name&&!S.big)S.name=S.q.trim();return go('say')}
  if('carry'in d&&!S.name)S.name=S.q.trim();
  if(d.go)return go(d.go);
  if('home'in d)return home();
  if('back'in d)return history.back();
  if('mic'in d)return record();
  if(d.hear)return hear(d.hear);
  if('compare'in d)return compare();
  if('search'in d)return find();
  if('check'in d)return checkLists();
  if('again'in d){unfit();Object.assign(S,{clue:'',clueHeard:'',hits:null,q:'',only:'',heard:'',oops:''});draw();return refocus('[data-q]')}
  if(d.hit){const h=S.hits.results[d.hit],pg=S.fits?.[d.hit]?.page||h.page,keep={at:'search',q:S.q,only:S.only,hits:S.hits,clue:S.clue,asked4:S.asked4,fits:S.fits,checkingLists:S.checkingLists};S=Object.assign(fresh(),speech(),keep,{name:nice(h.name),company:h.company,from:{name:h.name,company:h.company,title:h.title,page:pg,unit:h.unit}});return go('say')}
  if('rekind'in d){quiet();Object.assign(S,{kind:'',check:'on',asked:true});return draw(1)}
  if(d.kind){S.kind=d.kind;S.closed.name=false;draw(1);return translate()}
  if(d.yn){const[k,v]=d.yn.split(':');if(S[k]!==v&&k==='whose')unjudge();S[k]=v;if(k==='whose'&&v==='died')S.sign='';draw(1);return refocus(`[data-yn="${d.yn}"]`)}
  if(d.pay){S.pay=d.pay;draw(1);refocus(`[data-pay="${d.pay}"]`);return reveal()}
  if('gone'in d){S.gone=!S.gone;draw(1);refocus('[data-gone]');return reveal()}
  if(d.is){S[d.is]=!S[d.is];b.setAttribute('aria-checked',S[d.is]);return}
  if(d.tick){S.have[d.tick]=!S.have[d.tick];b.setAttribute('aria-checked',S.have[d.tick]);return}
  if(d.close){S.closed[d.close]=!S.closed[d.close];S.fresh=S.closed[d.close]?d.close:null;draw(1);if(S.fresh)root.querySelector('.main').scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return refocus(`[data-close=${d.close}]`)}
  if('copy'in d){const t=blanks(d.copy==='bank'?bankLetter(S):letter(S));
    const done=m=>{S.copied=m;draw(1);refocus('[data-copy]')};
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>done('Letter copied'),()=>done('Couldn’t copy. Select the text instead'));}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&'clue'in e.target.dataset){e.preventDefault();return checkLists()}if(e.key==='Enter'&&('q'in e.target.dataset||'only'in e.target.dataset)){e.preventDefault();find()}});
document.addEventListener('change',e=>{if('lang'in e.target.dataset){quiet();S.lang=e.target.value;S.picked=true;S.oops='';draw(1);refocus('[data-lang]');translate()}});
document.addEventListener('input',e=>{
  const t=e.target,d=t.dataset;
  if('only'in d)return S.only=t.value;
  if('clue'in d){S.clue=t.value;root.querySelector('[data-check]').disabled=!S.clue.trim()||S.checkingLists||!!S.mic;return}
  // Only the answer below is redrawn, so an open calendar stays open.
  if(d.date){S[d.date]=t.value;root.querySelector('[data-owed]').innerHTML=owed(S);root.querySelector('.foot').innerHTML=lateFoot(S);reveal();return}
  if('age'in d){S.age=t.value.replace(/\D/g,'');if(t.value!==S.age)t.value=S.age;root.querySelector('.go').disabled=!schemesFor(S)||!!S.mic;return}
  if('q'in d){S.q=t.value;unfit();S.clue=S.clueHeard='';S.only='';S.oops='';if(S.hits||S.big){S.hits=S.big=null;draw(1);const i=root.querySelector('[data-q]');i.focus();i.setSelectionRange(i.value.length,i.value.length)}else root.querySelector('.go').disabled=!S.q.trim()||!!S.mic}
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
