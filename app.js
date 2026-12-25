{
const $=s=>document.querySelector(s),V=$("#v");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/ς/g,"σ");
const SIDE={ob:"Μαιευτική",gy:"Γυναικολογία"};
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// πρόοδος
const KEY="mathimata-mg";
let st={done:{},step:{},cards:{},exam:"",quiz:{},bad:{},emq:{}};
try{st=Object.assign(st,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
// ευρετήρια
const LES=Object.fromEntries(LESSONS.map(l=>[l.id,l]));
const TOP=MODULES.flatMap(m=>m.topics.map(t=>({id:t[0],t:t[1],e:t[2],n:t[3],k:t[4]||[],m})));
const T=Object.fromEntries(TOP.map(t=>[t.id,t])),NI=Object.fromEntries(NICE.map(n=>[n[0],{c:n[0],t:n[1],d:n[2],b:n[3]}]));
const CARDS=LESSONS.flatMap(l=>l.nums.map((n,i)=>({k:l.id+i,l,n})));
let XQ=[],EMQ=[],EM=[],ALG=[],EMN={},TH={},failed=false,tab={};
const nDone=ts=>ts.filter(t=>st.done[t.id]).length;
const full=t=>LES[t.id];
const nextLesson=()=>{const o=LESSONS.filter(l=>!st.done[l.id]);const started=o.find(l=>st.step[l.id]>0);if(started)return started;
 const c=s=>LESSONS.filter(l=>st.done[l.id]&&T[l.id].m.s===s).length;const want=c("ob")<=c("gy")?"ob":"gy";return o.find(l=>T[l.id].m.s===want)||o[0]};
const due=()=>CARDS.filter(c=>st.done[c.l.id]&&(!st.cards[c.k]||st.cards[c.k].due<=day())).sort((a,b)=>!st.cards[a.k]-!st.cards[b.k]).slice(0,30);
// τροχός
function wheel(){
 const C=330,p=(r,a)=>[(C+r*Math.sin(a)).toFixed(1),(C-r*Math.cos(a)).toFixed(1)].join(" "),rad=Math.PI/180;
 const arc=(r1,r2,a,b)=>`M${p(r1,a)}L${p(r2,a)}A${r2} ${r2} 0 0 1 ${p(r2,b)}L${p(r1,b)}A${r1} ${r1} 0 0 0 ${p(r1,a)}Z`;
 let out="";
 for(const s of ["gy","ob"]){const ms=MODULES.filter(m=>m.s===s),w=176/ms.length;ms.forEach((m,i)=>{
  const a0=(s==="gy"?2:182)+i*w,a=(a0+.7)*rad,b=(a0+w-.7)*rad,mid=a0+w/2,ts=TOP.filter(t=>t.m===m),f=nDone(ts)/ts.length;
  const [x,y]=p(196,mid*rad).split(" "),rot=mid<180?mid-90:mid+90;
  out+=`<a href="#${m.id}" aria-label="${esc(m.t)}, ${nDone(ts)} από ${ts.length}"><path class="s" d="${arc(98,290,a,b)}" fill="var(--${s})"/><path d="${arc(297,318,a,b)}" fill="var(--bg)"/>${f?`<path d="${arc(297,318,a,a+(b-a)*f)}" fill="var(--ink)"/>`:""}<text x="${x}" y="${y}" transform="rotate(${rot.toFixed(1)} ${x} ${y})" text-anchor="middle" dominant-baseline="central" fill="#fff" font-family="Geologica,sans-serif" font-weight="600" font-size="${s==="ob"?25:23}">${esc(m.a)}</text></a>`})}
 return `<svg viewBox="0 0 660 660" role="group" aria-label="Τροχός της ύλης">${out}<circle cx="330" cy="330" r="90" fill="var(--bg)"/><text x="330" y="326" text-anchor="middle" font-family="Geologica,sans-serif" font-weight="800" font-size="52" fill="var(--ink)">${nDone(TOP)}</text><text x="330" y="358" text-anchor="middle" font-family="Commissioner,sans-serif" font-size="21" fill="var(--ink)">από ${TOP.length} θέματα</text></svg>`}
const modCard=m=>{const ts=TOP.filter(t=>t.m===m);return `<section class="mod ${m.s}" id="s-${m.id}"><h3>${esc(m.t)}</h3><p class="sm mut">${nDone(ts)} από ${ts.length}</p>${ts.map(t=>`<a href="#l-${t.id}" class="${st.done[t.id]?"d":""}"><span>${esc(t.t)}</span>${full(t)?`<em>και μάθημα</em>`:""}</a>`).join("")}</section>`};
function vHome(){
 const L=nextLesson(),d=due().length,q=st.quiz[day()]||0;
 V.innerHTML=`<div class="band hero"><div><h1>Μαιευτική και Γυναικολογία, ένα δεκάλεπτο τη φορά</h1><p>${TOP.length} θέματα, ${QS.length} ερωτήσεις, ${EM.filter(g=>!g.old).length||57} οδηγίες ΕΜΓΕ και ${NICE.length} του NICE. Διάλεξε κομμάτι από τον τροχό ή κάνε τα τρία βήματα της ημέρας.</p>
 <ol class="today"><li><a class="first" href="${L?"#l-"+L.id:"#ob"}"><i>1</i><span><b>${L?esc(L.t):"Τελείωσες όλα τα πλήρη μαθήματα"}</b><span class="mut sm">${L?SIDE[T[L.id].m.s]+", "+L.min+" λεπτά":"Συνέχισε με τα υπόλοιπα θέματα"}</span></span><b>${L&&st.step[L.id]?"Συνέχεια":"Ξεκίνα"}</b></a></li>
 <li><a href="#kartes"><i>2</i><span><b>Κάρτες αριθμών</b><span class="mut sm">${d?d+" περιμένουν σήμερα":nDone(TOP)?"Καμία για σήμερα":"Ανοίγουν μόλις διαβάσεις ένα θέμα"}</span></span></a></li>
 <li class="${q>=5?"ok":""}"><a href="#test"><i>3</i><span><b>Ερωτήσεις ανάμεικτες</b><span class="mut sm">${q?q+" σήμερα":`Από ${QS.length}, ή προσομοίωση εξέτασης`}</span></span></a></li></ol></div>${wheel()}</div>
 <div class="band"><h2>Γιατί μένει στο μυαλό</h2><div class="rules"><div><h3>Θεωρία σε μικρά κομμάτια</h3><p>Κάθε θέμα έχει πρώτα τα βασικά και μετά το βάθος, σε σύντομες ενότητες με πίνακες.</p></div><div><h3>Πάντα με ασθενή</h3><p>Κάθε θέμα έχει παράδειγμα και ερωτήσεις με περιστατικά που απαντάς μόνος σου.</p></div><div><h3>Ίδια σειρά πάντα</h3><p>Τα βασικά, σε βάθος, ερωτήσεις, οδηγίες. Αν έχεις λίγο χρόνο, μόνο τα βασικά και τις ερωτήσεις.</p></div><div><h3>Επιστρέφει μόνο του</h3><p>Οι αριθμοί ξαναέρχονται μετά από 1, 3, 7, 16 και 35 ημέρες.</p></div></div></div>
 ${plan()}
 <div class="band"><h2>Τα ${LESSONS.length} πλήρη μαθήματα</h2><div class="mods">${["ob","gy"].map(s=>`<section class="mod ${s}"><h3>${SIDE[s]}</h3>${LESSONS.filter(l=>T[l.id].m.s===s).map(l=>`<a href="#l-${l.id}" class="${st.done[l.id]?"d":""}"><span>${esc(l.t)}</span><em>${l.min} λεπτά</em></a>`).join("")}</section>`).join("")}</div></div>`}
function plan(){
 let m="Βάλε την ημερομηνία και θα μοιράσω την ύλη στις εβδομάδες που έχεις.";
 if(st.exam){const [y,mo,d]=st.exam.split("-").map(Number),n=new Date(),days=Math.round((new Date(y,mo-1,d)-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5),left=TOP.length-nDone(TOP);
  if(days<0)m="Η ημερομηνία πέρασε. Βάλε την επόμενη.";else if(days<14)m=`Σε ${days} ημέρες. Τώρα μόνο κάρτες, τεστ και παγίδες, όχι νέα ύλη.`;else{const w=Math.max(1,Math.floor((days-14)/7));m=`${days} ημέρες. Με ${Math.ceil(left/w)} θέματα την εβδομάδα τελειώνεις και σου μένουν 2 εβδομάδες μόνο για επανάληψη.`}}
 return `<div class="band exam"><div class="row"><div><h2>Πότε δίνεις εξετάσεις;</h2><p id="pm" style="margin:0">${m}</p></div><input class="r" type="date" id="exam" aria-label="Ημερομηνία εξετάσεων" value="${esc(st.exam)}"></div></div>`}
function vSide(s,mid){V.innerHTML=`<div class="band head ${s}"><h1>${SIDE[s]}</h1><p>${nDone(TOP.filter(t=>t.m.s===s))} από ${TOP.filter(t=>t.m.s===s).length} θέματα. Κάθε θέμα έχει θεωρία σε δύο επίπεδα, ερωτήσεις και τις οδηγίες του. Όσα γράφουν «και μάθημα» έχουν επιπλέον μάθημα σε κάρτες με περιστατικό.</p></div><div class="band mods">${MODULES.filter(m=>m.s===s).map(modCard).join("")}</div>`;
 if(mid){const e=$("#s-"+mid);if(e)e.scrollIntoView()}}
// κρυμμένοι αριθμοί
const NUM=/(?:[≥≤<>~×]\s?)?\d+(?:[.,]\d+)*(?:\+\d)?(?:\s?[–-]\s?\d+(?:[.,]\d+)*(?:\+\d)?)?(?:\s?(?:mg\/dl|mg\/kg|mg|g\/dl|mmol\/l|μg|mcg|IU|ml|cm|mm|bpm|kg|g|%|εβδομάδες|εβδ\.|ημέρες|ώρες|λεπτά|μήνες|έτη|ετών)(?![\p{L}]))?/gu;
let hide=false;
const cloze=s=>{if(!hide)return esc(s);let o="",i=0;for(const m of s.matchAll(NUM)){o+=esc(s.slice(i,m.index))+`<button class="cl" data-a="cl" aria-label="Κρυμμένος αριθμός">${esc(m[0])}</button>`;i=m.index+m[0].length}return o+esc(s.slice(i))};
const pts=b=>`<ul class="pts">${b.map(x=>`<li>${cloze(x)}</li>`).join("")}</ul>`;
const tbl=(h,r)=>`<table class="stack"><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${r.map(c=>`<tr>${c.map((x,i)=>`<td${i?` data-l="${h[i]}"`:""}>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const algo=f=>`<details><summary>Αλγόριθμος: ${esc(f.t)}</summary><ol class="steps" style="margin-top:12px">${f.n.map(n=>`<li><div><b>${esc(n.h)}</b>${n.b?n.b.map(b=>`<p style="margin:6px 0 2px"><strong>${esc(b.l)}</strong></p>${pts(b.x||[])}`).join(""):pts(n.x||[])}</div></li>`).join("")}</ol></details>`;
function emge(n,open){const g=EMN[n];if(!g)return failed?`<p>Η οδηγία ΕΜΓΕ ${esc(n)} δεν φόρτωσε. Ανανέωσε τη σελίδα.</p>`:`<p class="mut">Φορτώνει η οδηγία ΕΜΓΕ ${esc(n)}…</p>`;
 return `<details ${open?"open":""}><summary>ΕΜΓΕ ${esc(g.n)}. ${esc(g.t)}${g.d?` (${esc(g.d)})`:""}</summary>${g.note?`<p class="mut">${esc(g.note)}</p>`:""}${pts(g.b)}${g.p?`<p><a href="${esc(g.p)}">Πλήρες κείμενο στην ΕΜΓΕ (PDF)</a></p>`:""}</details>
 ${g.rx.length?`<details><summary>Φάρμακα και δόσεις, ΕΜΓΕ ${esc(g.n)}</summary>${tbl(["Φάρμακο","Κατηγορία","Ένδειξη","Δόση"],g.rx)}</details>`:""}
 ${g.stg.map(s=>`<details><summary>Σταδιοποίηση ${esc(s.name)}</summary><p class="sm mut">${esc(s.src||"")}. ${esc(s.note||"")}</p>${s.groups.map(x=>`<h3 style="margin-top:14px">${esc(x.h)}</h3>${tbl(["Στάδιο","Τι σημαίνει"],x.rows.map(r=>r.slice(0,2)))}`).join("")}</details>`).join("")}`}
const nice=(c,open)=>{const n=NI[c];return `<details ${open?"open":""}><summary>NICE ${n.c}. ${esc(n.t)} (${esc(n.d)})</summary>${n.b.length?pts(n.b):`<p class="mut">Είναι στην ύλη, αλλά η σύνοψή της δεν έχει γραφτεί ακόμη.</p>`}<p><a href="https://www.nice.org.uk/guidance/${c.toLowerCase()}">Πλήρες κείμενο στο NICE</a></p></details>`};
const deep=t=>{const F=ALG.filter(f=>f.refs.some(r=>t.e.includes(r))&&(t.e.includes(f.refs[0])));return `<div class="band deep ${t.m.s}" id="deep"><div class="card" style="max-width:960px"><div class="row" style="margin-bottom:16px"><h2 style="margin:0">Τι λένε οι οδηγίες</h2><button class="r" data-a="hide" aria-pressed="${hide}">${hide?"Δείξε τους αριθμούς":"Κρύψε τους αριθμούς"}</button></div>${hide?`<p>Πες τον αριθμό από μέσα σου και μετά πάτα το κίτρινο.</p>`:""}
 ${t.k.length?`<h3>Σημεία-κλειδιά</h3>${pts(t.k)}<p class="sm mut">Γενική γνώση ειδικότητας, όχι σύσταση οδηγίας.</p>`:""}${F.map(algo).join("")}${t.e.map((n,i)=>emge(n,i<2)).join("")}${t.n.map((c,i)=>nice(c,i<2)).join("")}${!t.e.length?`<p class="sm mut" style="margin-top:12px">Στον κατάλογο της ΕΜΓΕ δεν βρέθηκε ειδική οδηγία για αυτό το θέμα.</p>`:""}</div></div>`};
// σχήματα
const FIG={
ctg(){const W=340,line=f=>{let d="";for(let x=0;x<=W;x+=2)d+=(x?"L":"M")+x+" "+f(x).toFixed(1);return d};
 const dip=(x,c,w,h)=>h*Math.exp(-(((x-c)/w)**2)),vr=x=>4*Math.sin(x*.55)+3*Math.sin(x*1.13+1);
 const toco=x=>[70,170,270].reduce((y,c)=>y-34*Math.exp(-(((x-c)/16)**2)),150);
 const tr=[["Φυσιολογικό","Μεταβλητότητα 5–25 και επιταχύνσεις.",x=>50+vr(x)-dip(x,110,9,20)-dip(x,225,9,18)],
 ["Πρώιμες","Καθρέφτης της συστολής. Πίεση κεφαλής, αθώες.",x=>42+vr(x)*.8+[70,170,270].reduce((a,c)=>a+dip(x,c,16,24),0)],
 ["Μεταβαλλόμενες","Απότομο V, διαφορετικό κάθε φορά. Πίεση ομφαλίδας.",x=>40+vr(x)+dip(x,62,6,48)+dip(x,180,9,36)+dip(x,262,5,52)],
 ["Όψιμες","Αρχίζουν μετά την κορυφή. Πλακούντας. Κόκκινο.",x=>42+vr(x)*.3+[96,196,296].reduce((a,c)=>a+dip(x,c,17,26),0)],
 ["Ημιτονοειδές","Ομαλό κύμα χωρίς μεταβλητότητα. Σκέψου αναιμία. Κόκκινο.",x=>50+11*Math.sin(x*.16)],
 ["Επίπεδο","Κάτω από 5 bpm. Πάνω από 50 λεπτά είναι κόκκινο.",x=>48+.8*Math.sin(x*.7)]];
 return `<div class="figs">${tr.map(([h,t,f])=>`<div><h3>${h}</h3><svg class="fig" viewBox="0 0 ${W} 162" role="img" aria-label="${h}: ${t}">${[...Array(18)].map((_,i)=>`<path d="M${i*20} 0V162" stroke="var(--line)" stroke-width=".7"/>`).join("")}${[...Array(9)].map((_,i)=>`<path d="M0 ${i*20}H${W}" stroke="var(--line)" stroke-width=".7"/>`).join("")}<path d="${line(f)}" fill="none" stroke="var(--obt)" stroke-width="2.2"/><path d="${line(toco)}" fill="none" stroke="var(--ink)" stroke-width="2"/></svg><p class="sm">${t}</p></div>`).join("")}</div><p class="sm mut">Κόκκινο: καρδιά εμβρύου. Σκούρο: συστολές. Σχηματικά, όχι πραγματικές καταγραφές.</p>`},
twins(){const baby=(x,y,f)=>`<g transform="translate(${x} ${y}) scale(${f} 1)" fill="var(--obt)"><circle cx="0" cy="-20" r="17"/><path d="M-8-4C-34 4-32 44 0 46c22 1 32-14 26-24-5-8-16-6-18 2-3-10 2-24-8-28z"/></g>`;
 const one=(h,t,top,mem)=>`<div><h3>${h}</h3><svg class="fig" viewBox="0 0 340 230" role="img" aria-label="${h}: ${t}"><ellipse cx="170" cy="118" rx="160" ry="104" fill="var(--obs)" stroke="var(--obt)" stroke-width="5"/>${top}${mem}${baby(95,140,1)}${baby(245,140,-1)}</svg><p class="sm">${t}</p></div>`;
 const pl=`<path d="M62 42Q170-6 278 42L262 68Q170 36 78 68Z" fill="var(--ob)"/>`;
 return `<div class="figs">${one("Σημείο λάμδα: διχοριακή","Ο ιστός του πλακούντα μπαίνει σαν σφήνα στη βάση της μεμβράνης. Παχιά μεμβράνη.",pl+`<path d="M138 48L170 98L202 48Z" fill="var(--ob)"/>`,`<path d="M170 92V218" stroke="var(--ink)" stroke-width="7"/>`)}${one("Σημείο Τ: μονοχοριακή","Η λεπτή μεμβράνη συναντά τον πλακούντα σε ορθή γωνία.",pl,`<path d="M170 52V220" stroke="var(--ink)" stroke-width="2.5"/>`)}</div>`}};
// ερωτήσεις
const ord=new Map();
const question=(q,key,story)=>{if(!ord.has(key))ord.set(key,{o:shuffle([0,1,2,3]),p:null});const s=ord.get(key);
 return `${story?`<p class="story">${esc(story)}</p>`:""}<h2>${esc(q.q)}</h2><div class="opts">${s.o.map(i=>`<button data-a="ans" data-k="${key}" data-i="${i}" ${s.p!==null?"disabled":""} class="${s.p===null?"":i===0?"y":i===s.p?"x":""}">${esc(q.o[i])}${s.p!==null&&i===0?"<span>Σωστό</span>":s.p===i?"<span>Η επιλογή σου</span>":""}</button>`).join("")}</div>${s.p!==null?`<div class="why" role="status"><b>${s.p===0?"Σωστά.":"Όχι αυτή τη φορά."}</b> ${esc(q.w)}</div>`:""}`};
// μάθημα
const cardsOf=l=>[["Περιστατικό",()=>question(l.cs,l.id+"-c",l.cs.p)],["Η μία ιδέα",()=>`<p class="big">${esc(l.big)}</p>`],
 ["Κόλπο μνήμης",()=>`<h2>${esc(l.mn[0])}</h2><div class="mn">${l.mn[1].map(m=>`<div><b>${esc(m[0])}</b><span>${esc(m[1])}</span></div>`).join("")}</div>`],
 ...(l.fig?[["Δες το",()=>FIG[l.fig]()]]:[]),
 ["Βήμα βήμα",()=>`<ol class="steps">${l.steps.map(s=>`<li><div><b>${esc(s[0])}</b>${esc(s[1])}</div></li>`).join("")}</ol>`],
 ["Αριθμοί για τις εξετάσεις",()=>`<p>Σκέψου τον αριθμό και μετά πάτα την κάρτα.</p><div class="nums">${l.nums.map((n,i)=>`<button data-a="num">${esc(n[1])}<br><span class="h">Δείξε</span><strong hidden>${esc(n[0])}</strong><small hidden>${esc(n[2])}</small></button>`).join("")}</div>`],
 ["ΕΜΓΕ και NICE δίπλα δίπλα",()=>tbl(["Θέμα","ΕΜΓΕ","NICE"],l.vs)],
 ["Παγίδες",()=>`<ul class="trap">${l.traps.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`],
 ...l.quiz.map((q,i)=>["Ερώτηση "+(i+1)+" από "+l.quiz.length,()=>question(q,l.id+"-"+i)]),
 ["Πες το με μια ανάσα",()=>`<p class="big" style="max-width:30ch;font-size:clamp(23px,3.2vw,34px)">${esc(l.say)}</p><p>Κλείσε τα μάτια και πες το δυνατά, χωρίς να κοιτάς.</p>`]];
let allMode=false,timer=0,left=0;
const clock=()=>left>0?Math.floor(left/60)+":"+String(left%60).padStart(2,"0"):"Χρονόμετρο 10΄";
const tabOf=id=>tab[id]||(LES[id]&&st.step[id]>0?"cards":"theory");
const theory=t=>{const d=TH[t.id];if(!d)return `<div class="band"><p>${failed?"Δεν φόρτωσε η θεωρία. Ανανέωσε τη σελίδα.":"Φορτώνει η θεωρία…"}</p></div>`;
 const block=b=>b[0]==="p"?`<p>${cloze(b[1])}</p>`:b[0]==="l"?`<ul class="pts">${b[1].map(x=>`<li>${cloze(x)}</li>`).join("")}</ul>`:b[0]==="x"?`<p class="pearl"><b>Κράτα αυτό.</b> ${cloze(b[1])}</p>`
  :`<table class="stack"><thead><tr>${b[1].map(x=>`<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${b[2].map(r=>`<tr>${r.map((c,i)=>`<td${i&&b[1][i]?` data-l="${esc(b[1][i])}"`:""}>${i?cloze(c):esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
 const S=d.s.concat(d.d),nb=d.s.length,min=n=>Math.max(1,Math.round(JSON.stringify(n).split(/\s+/).length/90)),nq=qOf(t.id).length;
 return `<div class="band theory ${t.m.s}"><div class="card" style="max-width:900px"><div class="row"><p class="mut" style="margin:0">Τα βασικά ${min(d.s)} λεπτά${d.d.length?`, σε βάθος άλλα ${min(d.d)}`:""}</p><button class="r" data-a="hide" aria-pressed="${hide}">${hide?"Δείξε τους αριθμούς":"Κρύψε τους αριθμούς"}</button></div>
 <div class="toc">${S.map((x,i)=>`${i===nb?`<b class="lv">Σε βάθος</b>`:i?"":`<b class="lv">Τα βασικά</b>`}<button data-a="sec" data-i="${i}">${esc(x[0])}</button>`).join("")}</div>
 ${S.map((x,i)=>`${i===nb?`<p class="deeper">Σε βάθος</p>`:""}<section id="t-${i}" class="${/^(Παράδειγμα|Ασθενής που)/.test(x[0])?"exm":""}"><h2>${esc(x[0])}</h2>${x[1].map(block).join("")}</section>`).join("")}
 <p class="sm mut">Η θεωρία είναι γενική γνώση της ειδικότητας γραμμένη για μελέτη. Όπου γράφει ΕΜΓΕ ή NICE, το πρωτότυπο είναι στην καρτέλα «Οδηγίες».</p>
 <div class="row" style="margin-top:20px"><button class="go" data-a="tab" data-i="qs">Συνέχισε με ${nq} ερωτήσεις</button></div></div></div>`};
function vTopic(id){const t=T[id];if(!t)return vHome();const l=full(t),s=t.m.s,w=tabOf(id),cards=w==="cards"&&l;
 const cs=l?cardsOf(l):[],i=Math.min(st.step[id]||0,Math.max(0,cs.length-1)),end=i===cs.length-1;
 const doneB=`<button class="go" data-a="done" data-id="${id}">${st.done[id]?"Ολοκληρωμένο":"Το τελείωσα"}</button>`;
 V.innerHTML=`<div class="band top ${s}"><div class="row"><a href="#${t.m.id}">${SIDE[s]}, ${esc(t.m.t)}</a>${cards?`<button class="r" data-a="timer" id="clk">${clock()}</button><button data-a="all">${allMode?"Κάρτα κάρτα":"Όλο σε μία σελίδα"}</button>`:`<button class="r" data-a="done" data-id="${id}">${st.done[id]?"Το έχεις διαβάσει":"Το διάβασα"}</button>`}</div><h1>${esc(t.t)}</h1>
 <div class="ttabs">${[["theory","Θεωρία"],["qs",`Ερωτήσεις (${qOf(id).length})`],...(l?[["cards","Μάθημα σε κάρτες"]]:[]),["guide","Οδηγίες"]].map(([k,x])=>`<button data-a="tab" data-i="${k}" class="${w===k?"on":""}" aria-pressed="${w===k}">${x}</button>`).join("")}</div>
 ${cards&&!allMode?`<div class="seg">${cs.map((c,j)=>`<button data-a="to" data-i="${j}" aria-label="${esc(c[0])}" class="${j<i?"p":j===i?"n":""}"></button>`).join("")}</div>`:""}</div>
 ${w==="theory"?theory(t):w==="qs"?vQs(t):w==="guide"?deep(t):`<div class="band ${s}">${allMode?cs.map(c=>`<section class="card all"><p class="kind">${c[0]}</p>${c[1]()}</section>`).join("")+`<div class="card">${doneB}</div>`:`<section class="card"><p class="kind">${cs[i][0]}</p>${cs[i][1]()}</section>`}</div>
 ${allMode?"":`<div class="next">${i?`<button data-a="to" data-i="${i-1}">Πίσω</button>`:""}${end?doneB:`<button class="go" data-a="to" data-i="${i+1}">Επόμενο: ${esc(cs[i+1][0])}</button>`}</div>`}`}`}
const vQs=t=>{const a=qOf(t.id),n=a.filter((q,i)=>(ord.get("q"+t.id+i)||{}).p===0).length,all=a.every((q,i)=>{const o=ord.get("q"+t.id+i);return o&&o.p!==null});
 return `<div class="band ${t.m.s} qlist">${a.map((q,i)=>`<section class="card all"><p class="kind">Ερώτηση ${i+1} από ${a.length}</p>${question(q,"q"+t.id+i,q.p)}</section>`).join("")||"<p>Φορτώνουν οι ερωτήσεις…</p>"}${a.length&&all?`<div class="card"><h2>${n} στα ${a.length}</h2><div class="row"><button class="go" data-a="requiz" data-id="${t.id}">Ξανά από την αρχή</button><button data-a="tab" data-i="guide">Συνέχισε με τις οδηγίες</button></div></div>`:""}</div>`};
// κάρτες
let deck=null,flip=false,free=false,seen=0;
const GAP=[1,3,7,16,35];
function vCards(){if(!deck){deck=shuffle(free?CARDS:due());seen=0}
 const c=deck[0];
 V.innerHTML=`<div class="band"><h1>Κάρτες αριθμών</h1>${c?`<p>${deck.length} ${deck.length===1?"κάρτα μένει":"κάρτες μένουν"}. ${free?"Ελεύθερη εξάσκηση.":""}</p><div class="flash ${T[c.l.id].m.s}"><span class="mut">${esc(c.l.t)}</span><span class="story">${esc(c.n[1])}</span>${flip?`<strong>${esc(c.n[0])}</strong><span class="sm mut">${esc(c.n[2])}</span>`:""}</div><div class="ctr">${flip?`<button data-a="no">Δεν το ήξερα</button><button class="go" data-a="yes">Το ήξερα</button>`:`<button class="go" data-a="flip">Δείξε την απάντηση</button>`}</div>`
 :`<p>${seen?"Τέλος για σήμερα. "+seen+(seen===1?" κάρτα.":" κάρτες."):nDone(TOP)?"Δεν έχεις κάρτες για σήμερα. Θα γυρίσουν μόνες τους.":"Οι κάρτες ανοίγουν όταν τελειώσεις ένα θέμα. Μπορείς όμως να εξασκηθείς ελεύθερα."}</p><div class="row"><button class="go" data-a="free">Εξάσκηση και στις ${CARDS.length}</button><a class="btn" href="#home">Αρχική</a></div>`}</div>`}
// τεστ
let test=null,side="mix";
let size=10,exam=false,tick=0,tleft=0;
const QS=LESSONS.flatMap(l=>[{...l.cs,q:l.cs.q,p:l.cs.p,l},...l.quiz.map(q=>({...q,l}))]);
function qOf(id){return QS.filter(q=>q.l.id===id)}
function newTest(){clearInterval(tick);tick=0;const pool=f=>shuffle(QS.filter(f)),sd=k=>q=>T[q.l.id].m.s===k;let q;
 if(side==="mix"){const a=pool(sd("ob")),b=pool(sd("gy")),h=Math.ceil(size/2);q=shuffle([...a.slice(0,h),...b.slice(0,size-h)])}else if(side==="bad")q=pool(x=>st.bad[x.q]).slice(0,size);else q=pool(side==="ob"||side==="gy"?sd(side):x=>T[x.l.id].m.id===side).slice(0,size);
 test={i:0,ok:0,r:[],on:false,id:Math.random().toString(36).slice(2,7),q,end:false}}
const mmss=n=>Math.floor(n/60)+":"+String(n%60).padStart(2,"0");
function vTest(){if(!test)newTest();const bad=Object.keys(st.bad).length;
 if(!test.on){const src=[["mix","Ανάμεικτα"],["ob","Μαιευτική"],["gy","Γυναικολογία"],...MODULES.map(m=>[m.id,m.t]),...(bad?[["bad",`Τα λάθη μου (${bad})`]]:[])];
  V.innerHTML=`<div class="band"><h1>Τεστ</h1><p>${QS.length} ερωτήσεις μίας σωστής απάντησης και ${EMQ.reduce((a,x)=>a+x.s.length,0)} αντιστοιχίσεις.</p><div class="card" style="max-width:760px;margin-left:0"><label class="fl" for="src">Από πού</label><select id="src" class="r">${src.map(([k,t])=>`<option value="${k}" ${side===k?"selected":""}>${esc(t)}</option>`).join("")}</select><p class="fl">Πόσες</p><div class="tabs">${[5,10,20,50,100].map(n=>`<button data-a="size" data-i="${n}" class="${size===n?"on":""}" aria-pressed="${size===n}">${n}</button>`).join("")}</div><p class="fl">Τρόπος</p><div class="tabs"><button data-a="mode" data-i="0" class="${exam?"":"on"}" aria-pressed="${!exam}">Εξήγηση μετά από κάθε μία</button><button data-a="mode" data-i="1" class="${exam?"on":""}" aria-pressed="${exam}">Προσομοίωση με χρόνο</button></div><p class="sm mut">${test.q.length<size?`Εδώ υπάρχουν ${test.q.length}. `:""}${exam?`Θα έχεις ${mmss(test.q.length*75)} λεπτά. Τα σωστά φαίνονται στο τέλος.`:""}</p><button class="go" data-a="start" ${test.q.length?"":"disabled"}>Ξεκίνα</button></div>
  <h2 style="margin-top:36px">Αντιστοιχίσεις (EMQ)</h2><p>Μία λίστα απαντήσεων, έξι ασθενείς. Κάθε απάντηση χρησιμοποιείται μία φορά, καμία ή περισσότερες.</p><div class="mods">${["ob","gy"].map(s=>`<section class="mod ${s}"><h3>${SIDE[s]}</h3>${EMQ.map((x,i)=>[x,i]).filter(([x])=>MODULES.find(m=>m.id===x.m).s===s).map(([x,i])=>`<a href="#q-${i}"><span>${esc(x.t)}</span>${st.emq[i]!=null?`<em>${st.emq[i]} στα ${x.s.length}</em>`:""}</a>`).join("")}</section>`).join("")}</div></div>`;return}
 const q=test.q[test.i];
 if(!q||test.end){clearInterval(tick);tick=0;const w=test.r.filter(x=>!x.ok),n=test.q.length;
  V.innerHTML=`<div class="band"><div class="card"><h1>${test.ok} στα ${n} (${Math.round(test.ok/n*100)}%)</h1>${test.r.length<n?`<p>Έμειναν αναπάντητες ${n-test.r.length}.</p>`:""}${w.length?`<p>Αυτές αξίζουν μια ματιά. Μένουν στα «Λάθη μου» μέχρι να τις βρεις σωστά.</p>${w.map(x=>`<details><summary>${esc(x.q.q)}</summary>${x.q.p?`<p>${esc(x.q.p)}</p>`:""}<p><b>Σωστό:</b> ${esc(x.q.o[0])}</p><p><b>Είπες:</b> ${esc(x.q.o[x.p])}</p><p>${esc(x.q.w)}</p><p><a href="#l-${x.l.id}">Θέμα: ${esc(x.l.t)}</a></p></details>`).join("")}`:test.r.length?"<p>Όλα όσα απάντησες ήταν σωστά.</p>":""}<div class="row" style="margin-top:18px"><button class="go" data-a="again">Νέο τεστ</button><a class="btn" href="#home">Αρχική</a></div></div></div>`;return}
 const k="t"+test.id+test.i;
 V.innerHTML=`<div class="band ${T[q.l.id].m.s}"><div class="card"><div class="row"><p class="kind" style="margin:0">Ερώτηση ${test.i+1} από ${test.q.length}</p>${exam?`<b id="tk">${mmss(tleft)}</b>`:""}<button class="r" data-a="stop">Τέλος</button></div>${question(q,k,q.p)}${!exam&&ord.get(k).p!==null?`<div class="row" style="margin-top:18px"><button class="go" data-a="nextq">${test.i+1<test.q.length?"Επόμενη":"Αποτέλεσμα"}</button><a href="#l-${q.l.id}">Θέμα: ${esc(q.l.t)}</a></div>`:""}</div></div>`}
let eq={i:-1,a:{},show:false};
function vEmq(i){const x=EMQ[i];if(!x){V.innerHTML=`<div class="band"><p>${failed?"Δεν φόρτωσε. Ανανέωσε τη σελίδα.":"Φορτώνει…"}</p></div>`;return}
 if(eq.i!==i)eq={i,a:{},show:false};const m=MODULES.find(m=>m.id===x.m),n=x.s.filter((s,j)=>eq.a[j]===s[1]).length;
 V.innerHTML=`<div class="band ${m.s}"><p><a href="#test">Όλα τα τεστ</a></p><div class="card"><p class="kind">${esc(m.t)}</p><h1>${esc(x.t)}</h1><ol class="emo" type="A">${x.o.map(o=>`<li>${esc(o)}</li>`).join("")}</ol>${x.s.map((s,j)=>`<div class="em1"><label for="em${j}">${j+1}. ${esc(s[0])}</label><select id="em${j}" data-em="${j}" class="r" ${eq.show?"disabled":""}><option value="">Διάλεξε</option>${x.o.map((o,z)=>`<option value="${z}" ${eq.a[j]===z?"selected":""}>${"ABCDEFGH"[z]}. ${esc(o)}</option>`).join("")}</select>${eq.show?`<p class="why"><b>${eq.a[j]===s[1]?"Σωστά.":"Σωστό:"}</b> ${esc(x.o[s[1]])}</p>`:""}</div>`).join("")}<div class="row" style="margin-top:20px">${eq.show?`<b>${n} στα ${x.s.length}</b><button data-a="emr">Ξανά</button><a class="btn go" href="#q-${(i+1)%EMQ.length}">Επόμενη αντιστοίχιση</a>`:`<button class="go" data-a="emc">Έλεγξε τις απαντήσεις</button>`}</div></div></div>`}
// οδηγίες
let gt="emge";const CAT={preg:"Κύηση",labour:"Τοκετός και λοχεία",thromb:"Θρόμβωση",inf:"Λοιμώξεις και εμβόλια",gyn:"Γυναικολογία",onc:"Ογκολογία",rep:"Υπογονιμότητα"};
function vGuides(){const cur=EM.filter(g=>!g.old),old=EM.filter(g=>g.old);
 V.innerHTML=`<div class="band"><h1>Οι οδηγίες</h1><div class="tabs"><button data-a="gt" data-i="emge" class="${gt==="emge"?"on":""}">ΕΜΓΕ (${cur.length||"…"})</button><button data-a="gt" data-i="nice" class="${gt==="nice"?"on":""}">NICE (${NICE.length})</button></div>
 ${gt==="nice"?`<p>Σύνοψη και σύνδεσμος για κάθε μία.</p><div class="gl">${NICE.map(n=>`<a href="#n-${n[0].toLowerCase()}"><b>${n[0]}</b><span>${esc(n[1])}</span><small class="mut">${esc(n[2])}</small></a>`).join("")}</div>`
 :EM.length?Object.keys(CAT).map(c=>`<h2 style="margin-top:28px">${CAT[c]}</h2><div class="gl">${cur.filter(g=>g.c===c).map(g=>`<a href="#e-${EM.indexOf(g)}"><b>Νο ${esc(g.n)}</b><span>${esc(g.t)}</span><small class="mut">${esc(g.d)}</small></a>`).join("")}</div>`).join("")+`<details style="margin-top:24px"><summary>${old.length} παλαιότερες οδηγίες που έχουν αντικατασταθεί</summary><ul class="pts">${old.map(g=>`<li>Νο ${esc(g.n)}. ${esc(g.t)}</li>`).join("")}</ul></details>`:`<p>${failed?"Δεν φόρτωσαν οι οδηγίες. Ανανέωσε τη σελίδα.":"Φορτώνει…"}</p>`}</div>`}
function vGuide(k,html,ts){V.innerHTML=`<div class="band deep gy"><div class="card" style="max-width:960px"><div class="row" style="margin-bottom:16px"><a href="#odigies">Όλες οι οδηγίες</a><button class="r" data-a="hide" aria-pressed="${hide}">${hide?"Δείξε τους αριθμούς":"Κρύψε τους αριθμούς"}</button></div>${html}<h2>Σε ποια θέματα τη συναντάς</h2><div class="mods">${ts.map(t=>`<div class="mod ${t.m.s}"><a href="#l-${t.id}" class="${st.done[t.id]?"d":""}"><span>${esc(t.t)}</span>${full(t)?`<em>${full(t).min} λεπτά</em>`:""}</a></div>`).join("")}</div></div></div>`}
function vSearch(q){const w=norm(q).split(/\s+/).filter(Boolean),hit=s=>{const n=norm(s);return w.every(x=>n.includes(x))};
 const ts=TOP.filter(t=>hit([t.t,t.m.t,t.k.join(" "),TH[t.id]?TH[t.id].x:"",full(t)?JSON.stringify([full(t).steps,full(t).nums,full(t).mn]):""].join(" "))),gs=EM.filter(g=>!g.old&&hit([g.n,g.t,g.b.join(" "),g.rx.flat().join(" ")].join(" "))),ns=NICE.filter(n=>hit(n[0]+" "+n[1]+" "+n[3].join(" ")));
 V.innerHTML=`<div class="band"><h1>Αναζήτηση</h1>${ts.length+gs.length+ns.length?"":`<p>Δεν βρέθηκε κάτι για «${esc(q)}». Δοκίμασε άλλη λέξη, π.χ. «ωκυτοκίνη» ή «76».</p>`}<div class="gl">${ts.map(t=>`<a href="#l-${t.id}"><b>${full(t)?"Μάθημα":"Θέμα"}</b><span>${esc(t.t)}</span><small class="mut">${SIDE[t.m.s]}</small></a>`).join("")}${gs.map(g=>`<a href="#e-${EM.indexOf(g)}"><b>Νο ${esc(g.n)}</b><span>${esc(g.t)}</span><small class="mut">ΕΜΓΕ</small></a>`).join("")}${ns.map(n=>`<a href="#n-${n[0].toLowerCase()}"><b>${n[0]}</b><span>${esc(n[1])}</span><small class="mut">NICE</small></a>`).join("")}</div></div>`}
// δρομολόγηση
const NAVS=[["home","Σήμερα"],["ob","Μαιευτική"],["gy","Γυναικολογία"],["kartes","Κάρτες"],["test","Τεστ"],["odigies","Οδηγίες"]];
const cur=()=>decodeURIComponent(location.hash.slice(1))||"home";
function render(){const h=cur(),q=$("#q").value.trim();let on=h;
 const mod=MODULES.find(m=>m.id===h);
 if(q)vSearch(q),on="";else if(h==="ob"||h==="gy")vSide(h);else if(mod)vSide(mod.s,h),on=mod.s;
 else if(h.startsWith("l-")){const t=T[h.slice(2)];on=t?t.m.s:"home";vTopic(h.slice(2))}
 else if(h==="kartes")vCards();else if(h==="test")vTest();else if(h.startsWith("q-"))on="test",vEmq(+h.slice(2));else if(h==="odigies")vGuides();
 else if(h.startsWith("e-")){on="odigies";const g=EM[+h.slice(2)];g?vGuide(h,emge(g.n,true)+ALG.filter(f=>f.refs[0]===g.n).map(algo).join(""),TOP.filter(t=>t.e.includes(g.n))):vGuides()}
 else if(h.startsWith("n-")&&NI[h.slice(2).toUpperCase()]){on="odigies";const c=h.slice(2).toUpperCase();vGuide(h,nice(c,true),TOP.filter(t=>t.n.includes(c)))}
 else on="home",vHome();
 $("#nav").innerHTML=NAVS.map(([k,t])=>`<a href="#${k}" ${on===k?'class="on" aria-current="page"':""}>${t}</a>`).join("")}
const go=()=>{const h=cur();if(h!=="kartes")deck=null,flip=false,free=false;if(h!=="test"){test=null;clearInterval(tick);tick=0}$("#q").value="";render();if(!MODULES.some(m=>m.id===h))scrollTo(0,0)};
addEventListener("hashchange",go);
$("#q").addEventListener("input",render);
document.addEventListener("change",e=>{if(e.target.id==="src"){side=e.target.value;newTest();render();$("#src").focus()}if(e.target.dataset.em){const j=e.target.dataset.em;if(e.target.value==="")delete eq.a[j];else eq.a[j]=+e.target.value}if(e.target.id==="exam"){st.exam=e.target.value;save();const b=e.target.closest(".exam"),d=document.createElement("div");d.innerHTML=plan();$("#pm").textContent=d.querySelector("#pm").textContent}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a,id=cur().slice(2);
 if(a==="to"){tab[id]="cards";st.step[id]=+b.dataset.i;save();render();scrollTo(0,0);V.focus({preventScroll:true})}
 else if(a==="ans"){const s=ord.get(b.dataset.k);if(s.p!==null)return;s.p=+b.dataset.i;const y=scrollY,k=b.dataset.k,ok=s.p===0,Q=test&&cur()==="test"?test.q[test.i]:k[0]==="q"&&tabOf(id)==="qs"?qOf(id)[+k.slice(1+id.length)]:null;if(Q){if(ok)delete st.bad[Q.q];else st.bad[Q.q]=1;st.quiz={[day()]:(st.quiz[day()]||0)+1};save()}
  if(test&&cur()==="test"){test.ok+=ok;test.r.push({ok,l:Q.l,q:Q,p:s.p});if(exam){test.i++;render();scrollTo(0,0);return}}render();scrollTo(0,y);const w=$(".why");if(w&&!allMode)w.scrollIntoView({block:"nearest"})}
 else if(a==="num"){b.querySelectorAll("[hidden]").forEach(x=>x.hidden=false);const h=b.querySelector(".h");if(h)h.remove()}
 else if(a==="cl")b.classList.toggle("o");
 else if(a==="tab"){tab[id]=b.dataset.i;render();scrollTo(0,0);V.focus({preventScroll:true})}
 else if(a==="sec"){const e=$("#t-"+b.dataset.i);if(e)e.scrollIntoView()}
 else if(a==="hide"){hide=!hide;const y=scrollY;render();scrollTo(0,y)}
 else if(a==="done"){const k=b.dataset.id;const c=tabOf(k)==="cards";if(st.done[k]&&!c)delete st.done[k];else st.done[k]=st.done[k]||day();if(c){tab[k]="theory";st.step[k]=0;save();location.hash="kartes"}else{save();render()}}
 else if(a==="all"){allMode=!allMode;render();scrollTo(0,0)}
 else if(a==="timer"){if(timer){clearInterval(timer);timer=0;left=0}else{left=600;timer=setInterval(()=>{left--;const c=$("#clk");if(left<=0){clearInterval(timer);timer=0;if(c)c.textContent="Τέλος. Διάλειμμα."}else if(c)c.textContent=clock()},1000)}b.textContent=clock()}
 else if(a==="flip"){flip=true;render()}
 else if(a==="yes"||a==="no"){const c=deck.shift();seen++;flip=false;if(!free){const o=st.cards[c.k]||{b:-1},n=a==="yes"?Math.min(o.b+1,4):0;st.cards[c.k]={b:n,due:day(GAP[n])};save()}if(a==="no")deck.splice(Math.min(3,deck.length),0,c);render()}
 else if(a==="free"){free=true;deck=null;render()}
 else if(a==="nextq"){test.i++;render();scrollTo(0,0)}
 else if(a==="again"){newTest();render();scrollTo(0,0)}
 else if(a==="size"){size=+b.dataset.i;newTest();render()}
 else if(a==="mode"){exam=b.dataset.i==="1";render()}
 else if(a==="start"){test.on=true;if(exam){tleft=test.q.length*75;tick=setInterval(()=>{tleft--;const c=$("#tk");if(c)c.textContent=mmss(tleft);if(tleft<=0){test.end=true;render()}},1000)}render();scrollTo(0,0)}
 else if(a==="stop"){test.end=true;render();scrollTo(0,0)}
 else if(a==="requiz"){qOf(id).forEach((q,i)=>ord.delete("q"+id+i));render();scrollTo(0,0)}
 else if(a==="emc"){eq.show=true;st.emq[eq.i]=EMQ[eq.i].s.filter((s,j)=>eq.a[j]===s[1]).length;save();render();scrollTo(0,0)}
 else if(a==="emr"){eq.i=-1;render();scrollTo(0,0)}
 else if(a==="gt"){gt=b.dataset.i;render()}});
addEventListener("keydown",e=>{if(!cur().startsWith("l-")||allMode||tabOf(cur().slice(2))!=="cards"||/INPUT/.test(e.target.tagName))return;const l=LES[cur().slice(2)];if(!l)return;const i=st.step[l.id]||0,n=cardsOf(l).length,j=e.key==="ArrowRight"?i+1:e.key==="ArrowLeft"?i-1:-1;if(j>=0&&j<n){st.step[l.id]=j;save();render();scrollTo(0,0)}});
render();
Promise.all(["emge-guidelines.json","algorithms.json","theory.json","questions.json","emq.json"].map(u=>fetch(u+"?v=3").then(r=>{if(!r.ok)throw 0;return r.json()}))).then(([a,b,c,x,y])=>{EMQ=y;x.forEach(q=>{const l=LES[q.t]||{id:q.t,t:T[q.t].t};QS.push({...q,l});CARDS.push({k:"x"+q.q.slice(0,60),l,n:[q.o[0],q.q,q.w]})});if(test&&!test.on)test=null;EM=a;ALG=b;TH=Object.fromEntries(c.map(x=>[x.id,{s:x.s,d:x.d||[],x:JSON.stringify([x.s,x.d])}]));EMN=Object.fromEntries(a.map(g=>[g.n,g]))}).catch(()=>{failed=true}).finally(()=>{if(/^(l-|e-|q-|home|test|kartes|odigies)/.test(cur())||$("#q").value){const y=scrollY;render();scrollTo(0,y)}});
}
