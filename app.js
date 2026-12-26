{
// ---------- storage ----------
const KEY='tw1',$=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const FRESH=()=>({v:1,start:null,safe:null,cleared:false,mode:'normal',holds:[],moved:{},logs:[],body:[],voice:true,age:'',goal:'',act:null,len:90,stam:true,watch:false,sm:{done:{},adj:0,stage:1,prac:[],scan:[]}});
let st=FRESH();
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===1){st={...st,...o};st.sm={...FRESH().sm,...st.sm}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){toast('This browser is not saving. Copy a backup from the Health tab.')}};
let toastT;function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,3200)}

// ---------- dates and the place in the plan ----------
const p2=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`,D=s=>{const[a,b,c]=s.split('-');return new Date(a,b-1,c)};
const now=()=>new Date(),today=()=>iso(now()),add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const diff=(a,b)=>Math.round((Date.UTC(...ymd(b))-Date.UTC(...ymd(a)))/864e5);function ymd(s){const[a,b,c]=s.split('-').map(Number);return[a,b-1,c]}
const fmt=(s,o)=>D(s).toLocaleDateString('en-GB',o||{weekday:'long',day:'numeric',month:'long'}),dow=s=>fmt(s,{weekday:'short'});
const wkOf=d=>Math.floor(diff(st.start,d)/7);
// Weeks spent on a pause or a fasting month do not move the plan forward.
const held=d=>st.holds.reduce((a,h)=>h.from<=d?a+wkOf(h.to&&h.to<d?h.to:d)-wkOf(h.from):a,0);
const wkMap=w=>w<=12?w:3+(w-13)%10;
function pos(d){const n=diff(st.start,d);if(n<0)return{pre:-n,w:1,raw:1,i:((n%7)+7)%7};const raw=Math.max(1,wkOf(d)+1-held(d));return{raw,w:wkMap(raw),i:n%7}}
const idxOf=d=>st.moved[d]??pos(d).i;
const stamOn=()=>typeof STAM!=='undefined'&&!!st.stam,watchOn=()=>typeof WATCH!=='undefined'&&!!st.watch;
const opt=()=>({cleared:st.cleared,fasting:st.mode==='fasting',long:+st.len===90,stam:stamOn()});
const dw=()=>st.start&&!pos(today()).pre?Math.min(12,pos(today()).raw):1; // drills keep their week 12 level after the plan
const lifts=()=>st.logs.filter(l=>l.t==='lift').sort((a,b)=>b.d<a.d?-1:b.d>a.d?1:0);
const hist=id=>lifts().filter(l=>l.ex[id]).map(l=>({d:l.d,w:l.w,light:l.light,...l.ex[id]}));
const lastLift=before=>lifts().find(l=>!before||l.d<before);
const gapTo=d=>{const l=lastLift(d);return l?diff(l.d,d):0};
const latest=k=>[...st.body].sort((a,b)=>a.d<b.d?1:-1).find(b=>b[k]);
const rhr=()=>{const l=latest('rhr');return l?+l.rhr:0};
const Z=()=>zones(+st.age,rhr());
const plan=(id,d,o)=>{const w=pos(d).w,r=rx(id,w,o);return{r,s:EX[id].k==='str'?{r:30,txt:''}:suggest(id,r,hist(id),gapTo(d),o)}};

// ---------- demos ----------
let urls={},ready=false;
const poster=id=>window.CLIPS?'data:image/jpeg;base64,'+CLIPS[id][0]:'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
function clipURL(id){if(!urls[id]){const s=atob(CLIPS[id][1]),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);urls[id]=URL.createObjectURL(new Blob([a],{type:'video/mp4'}))}return urls[id]}
const demo=(id,o={})=>`<div class="demo" data-id="${id}" data-clip="${o.clip||id}"><video muted loop playsinline preload="auto" aria-label="${EX[id].n}: looping demonstration"></video>${o.cap?'<span class="cap"></span><span class="cnt" hidden></span>':''}${o.pace?`<button class="pace" data-a="pace" data-l="${o.pace}">${o.pace}</button>`:''}<button class="play" data-a="play" aria-label="Play ${EX[id].n}" hidden></button></div>`;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function mount(){if(!ready)return;document.querySelectorAll('.demo[data-id]').forEach(b=>{const v=b.querySelector('video'),id=b.dataset.clip;if(v.dataset.on)return;v.dataset.on=1;v.poster=poster(id);v.src=clipURL(id);const p=b.querySelector('.play');v.onplaying=()=>p.hidden=true;v.onpause=()=>{if(!v.seeking)p.hidden=false};v.muted=true;if(calm)p.hidden=false;else v.play().catch(()=>p.hidden=false)});
 document.querySelectorAll('img[data-p]').forEach(i=>{i.src=poster(i.dataset.p);i.removeAttribute('data-p')})}
window.clipsReady=()=>{ready=true;mount()};
const thumb=id=>`<img data-p="${id}" alt="" width="76" height="63">`;

// Breathing cue and rep counter, both read from the clip's own clock so they never drift.
let pace=null,lastPh='';
function phaseAt(id,t){const T=EX[id].t;if(T.length<4)return{i:0,n:0};const c=T.reduce((a,b)=>a+b,0),half=Math.floor(t/c);t%=c;let i=0;while(i<3&&t>=T[i]){t-=T[i];i++}return{i,half}}
function tick(){const b=$('.demo .cap')?.parentElement;if(b){const id=b.dataset.id,e=EX[id],v=b.querySelector('video'),q=phaseAt(id,v.currentTime),c=b.querySelector('.cap');
 const str=e.k==='str',tx=e.caps?e.caps[q.i]:e.t.length<4?e.go[0]:q.i===0?e.go[0]+(str?'':', breathe out'):q.i===1?(str?'Hold, breathe slowly':'Pause'):q.i===2?e.go[1]+(str?'':', breathe in'):str?'Relax':'Ready';
 if(c.textContent!==tx)c.textContent=tx;
 if(pace&&pace.on&&!pace.sec){const k=q.half+':'+q.i;if(k!==lastPh){if(q.i===1&&lastPh.endsWith(':0')){pace.n++;showCount();if(pace.n>=pace.of)endPace();}lastPh=k}}}
 requestAnimationFrame(tick)}
function showCount(){const c=$('.demo .cnt');if(!c||!pace)return;c.hidden=false;c.textContent=pace.on?(pace.two?Math.ceil(pace.n/2)||0:pace.n):pace.lead;if(pace.on&&pace.n)say(String(pace.two?Math.ceil(pace.n/2):pace.n),1)}
function startPace(id,reps,sec){
 stopPace();const e=EX[id],v=$('.demo video'),T=e.t;if(!v)return;audio();say('Get ready');
 pace={n:0,of:e.two?reps*2:reps,two:e.two,lead:3,on:false,sec,t0:Date.now()};v.pause();
 if(T.length>3)v.currentTime=e.top?T[0]+T[1]*.5:0; // begin where the body naturally starts
 showCount();
 pace.t=setInterval(()=>{if(!pace)return;
  if(!pace.on){const l=3-Math.floor((Date.now()-pace.t0)/1000);if(l>0){if(l!==pace.lead){pace.lead=l;showCount()}return}
   pace.on=true;lastPh='';v.play().catch(()=>{});say('Go');if(sec){pace.end=Date.now()+sec*1000;secs()}else showCount()}
  else if(sec)secs()},100)}
function secs(){const l=Math.ceil((pace.end-Date.now())/1000),c=$('.demo .cnt');if(c){c.hidden=false;c.textContent=Math.max(0,l)}if(l<=0)endPace()}
function endPace(){stopPace();beep();const i=nextSet();if(i>=0)tickSet(i,true)}
function stopPace(){if(pace){clearInterval(pace.t);pace=null}const c=$('.demo .cnt');if(c)c.hidden=true;const b=$('[data-a=pace]');if(b)b.textContent=b.dataset.l}

// ---------- sound, voice, screen ----------
let ac,lock;
function audio(){try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume()}catch(e){}}
function beep(n=2){if(!ac)return;try{for(let i=0;i<n;i++){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.22;o.frequency.value=880;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.2)}}catch(e){}}
function say(t,quick){if(!st.voice||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=quick?1.15:1;speechSynthesis.speak(u)}catch(e){}}
async function awake(on){try{if(on&&!lock){lock=await navigator.wakeLock.request('screen');lock.onrelease=()=>lock=null}else if(!on&&lock){lock.release();lock=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&st.act&&location.hash==='#go')awake(true)});

// ---------- shared pieces ----------
const mmss=s=>Math.floor(s/60)+':'+p2(Math.max(0,Math.round(s%60)));
const tickSvg='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"/></svg>',crossSvg='<svg viewBox="0 0 24 24" fill="none" stroke="var(--bad)" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',okSvg=tickSvg.replace('currentColor','var(--ok)');
const link=(t,u,c='btn')=>`<a class="${c}" href="${u}" target="_blank" rel="noopener">${t}</a>`;
const STOP=`<ul><li><b>Chest pain, pressure or tightness</b>, or pain spreading to your arm, neck or jaw</li><li><b>Fainting</b>, or feeling you are about to</li><li><b>Heart racing or skipping</b> that does not settle with rest</li><li><b>Breathless</b> and it does not ease after a few minutes of rest</li></ul>`;
const stopCard=`<details class="panel"><summary>When to stop and get help</summary><p><b>Stop and call 998 (UAE ambulance) for:</b></p>${STOP}<p><b>See a doctor the same day</b> for very sore, weak muscles with dark, cola-coloured urine.</p><p><b>Stop that exercise</b> for sharp or growing joint pain. Muscle burn is fine. Joint pain is not.</p></details>`;
const checkText='If normal stairs leave you out of breath, book a quick GP visit now: blood pressure, a listen to your heart, and a blood test for iron. It is usually just low fitness, but it is worth ruling the rest out.';
const kgT=(id,k)=>EX[id].inv?`${k} kg help`:k?`${k} kg${EX[id].each?' each':''}`:'bodyweight';

function strip(sel){const base=pos(sel).pre?st.start:add(sel,-pos(sel).i);return`<div class="days">${Array.from({length:7},(_,i)=>{const d=add(base,i),y=DAYS[idxOf(d)],did=st.logs.some(l=>l.d===d);return`<button data-a="day" data-d="${d}" class="k${y.c}${y.type==='rest'?' rest':''}${d===sel?' on':''}${d===today()?' today':''}${did?' did':''}" aria-label="${fmt(d)}: ${y.n}${did?', done':''}">${dow(d).slice(0,2)}<br>${D(d).getDate()}<i></i></button>`}).join('')}</div>`}

// ---------- setup ----------
function nextMon(){let d=today();while(D(d).getDay()!==1)d=add(d,1);return d}
function setup(){const b=latest('kg')||{};return`<h1>Set up your trainer</h1><p class="sub">One minute, once. Everything stays on this phone.</p>
<form class="stack" id="setup">
<div class="panel"><h2>First, a safety check</h2><p>Do you have any of these, now or during exercise?</p>
<ul class="ul"><li>Chest pain or pressure</li><li>Fainting or dizzy spells</li><li>A racing or skipping heartbeat</li><li>Breathless when resting or lying down</li><li>Swollen ankles, or calf pain when you walk</li><li>A doctor told you to limit exercise</li></ul>
<div class="row"><button type="button" class="btn${st.safe==='ok'?' on':''}" data-a="safe" data-v="ok">None of these</button><button type="button" class="btn${st.safe==='stop'?' on':''}" data-a="safe" data-v="stop">Yes, one or more</button></div></div>
<div class="panel"><h2>Your numbers</h2><div class="fg">
<label class="f">First day<input type="date" name="start" value="${st.start||nextMon()}"></label>
<label class="f">Age<input name="age" inputmode="numeric" value="${esc(st.age)}"></label>
<label class="f">Weight, kg<input name="kg" inputmode="decimal" value="${esc(b.kg||'')}"></label>
<label class="f">Goal, kg<input name="goal" inputmode="decimal" value="${esc(st.goal)}"></label>
<label class="f">Resting heart rate<input name="rhr" inputmode="numeric" value="${esc(rhr()||'')}" placeholder="can wait"></label></div>
<p class="sm">Your first day is always Full Body A. The plan runs lift, cardio, lift, rest, lift, heart day, rest.</p></div>
<div class="panel"><h2>Best before you begin</h2><p>${checkText}</p><label class="chk"><input type="checkbox" name="cleared"${st.cleared?' checked':''}><span>I have had this check and I am fine to train hard</span></label><p class="sm">You can start without it. Weeks 1 to 6 stay light to moderate, and the hard intervals and heaviest sets stay locked until you tick this.</p></div>
<button class="btn main wide">Build my 12 weeks</button></form>`}

// ---------- today ----------
let sel=today();
const alertBox=(h,p,b='',c='')=>`<div class="alert ${c}"><h2>${h}</h2><p>${p}</p>${b}</div>`;
function notices(d,y){const out=[],w=pos(d).w;
 if(st.mode==='paused')out.push(alertBox('Plan paused','Rest, then come back when you feel well. Easy walks are fine. Your first session back starts 10% lighter if you were away more than 10 days.','<button class="btn" data-a="mode" data-v="normal">Start again</button>'));
 if(st.mode==='fasting')out.push(alertBox('Fasting month is on','Two sets, no hard intervals. Lift 2 to 3 hours after iftar, or do easy cardio in the hour before it. Drink steadily until suhoor. Stop if you feel dizzy.'));
 const L=lastLift(d);if(y.type==='lift'&&L&&diff(L.d,d)===1&&!st.logs.some(l=>l.d===d))out.push(alertBox('You lifted yesterday','Muscles need about 48 hours to rebuild. Do easy cardio today and lift tomorrow.',`<button class="btn" data-a="move" data-i="1">Switch to easy cardio</button>`));
 const rs=[...st.body].filter(b=>b.rhr).sort((a,b)=>a.d<b.d?1:-1);if(rs.length>3&&rs[0].d===today()){const av=rs.slice(1,6).reduce((a,b)=>a+ +b.rhr,0)/rs.slice(1,6).length;if(+rs[0].rhr>=av+7)out.push(alertBox('Resting heart rate is up today','It is '+Math.round(rs[0].rhr-av)+' beats above your usual. Take it easy: often it means poor sleep, stress or a bug coming.'))}
 const ks=[...st.body].filter(b=>b.kg).sort((a,b)=>a.d<b.d?-1:1),z=ks[ks.length-1],q=z&&ks.filter(b=>diff(b.d,z.d)>=12&&diff(b.d,z.d)<=24).pop();
 if(q&&diff(z.d,today())<8){const r=(q.kg-z.kg)/diff(q.d,z.d)*7;if(r>q.kg*.0095)out.push(alertBox('Losing a little too fast',`About ${r.toFixed(1)} kg a week. Add roughly 200 kcal on lifting days, like a bigger snack, to protect your muscle.`))}
 if(!st.cleared&&st.mode==='normal'&&(y.id==='H'&&w>=5||y.type==='rest'&&w<=4))out.push(alertBox(w<=4?'Good day to book your check-up':'Have you had your check-up?',(w>=7?'Hard intervals are still locked, so today is brisk instead. ':'Hard intervals open in week 7. ')+'A quick GP visit covers it: blood pressure, a listen to your heart, and a blood test for iron.','<button class="btn" data-a="cleared">I have been checked, unlock</button>'));
 return out.join('')}
function recovery(d){const g={};MUSCLES.forEach(m=>g[m]=null);for(const l of lifts())if(l.d<=d)for(const id in l.ex)for(const m in EX[id].mv)if(EX[id].mv[m]===1&&(!g[m]||l.d>g[m]))g[m]=l.d;
 return`<div class="panel"><h2>Muscle recovery</h2>${lifts().length?`<div class="rec">${MUSCLES.map(m=>{const n=g[m]?diff(g[m],d):9,p=n>=2?100:n===1?50:10;return`<span>${m}</span><div class="trk"><i style="width:${p}%"></i></div><span class="sub">${n>=2?'Ready':n===1?'Tomorrow':'Resting'}</span>`}).join('')}</div>`:'<p>After your first session, this shows which muscles are ready again. Each one gets about 48 hours.</p>'}</div>`}
const fuel=(y)=>`<div class="panel"><h2>Fuel</h2><p>${st.mode==='fasting'?'Break your fast light, train, then have your main protein meal. Keep protein as high as on normal days.':y.type==='lift'?'Eat Meal 1 or your snack 1 to 3 hours before. Have Meal 2 after: that protein rebuilds the muscle. Drink about half a litre during.':y.type==='cardio'?'A snack an hour before is enough. Drink about half a litre during.':'Keep protein the same as on lifting days. Muscle is built today, not in the gym. Aim for 7 to 9 hours of sleep.'}</p></div>`;
function todayV(){
 if(!st.start||!st.safe)return setup();
 if(st.safe==='stop')return`<h1>See a doctor first</h1><p class="sub">Your safety check had a yes.</p><div class="stack">${alertBox('No training yet','Please see a doctor before you start this plan, and show them it. Gentle walking is usually fine if it brings none of those signs on. If you have chest pain now, call 998.','','red')}<div class="panel"><h2>Got the all clear?</h2><p>Come back after a doctor says you can train.</p><button class="btn main" data-a="safe" data-v="ok">A doctor cleared me to train</button></div>${stopCard}</div>`;
 const P=pos(sel),i=idxOf(sel),y=DAYS[i],o=opt(),done=st.logs.filter(l=>l.d===sel),act=st.act&&st.act.d===sel&&st.act.i===i,segs=y.type==='cardio'?cardio(y.id,P.w,o):null;
 const isLift=y.type==='lift',hero=isLift?y.ex[0]:y.id==='E'?'walk':y.id==='H'?'bike':'walk',ph=PHASE[phaseOf(P.w,st.cleared)];
 const sub=P.pre?`Starts ${fmt(st.start)}`:`${sel===today()?'Today':fmt(sel,{weekday:'long'})}, week ${P.raw}${P.raw<=12?' of 12':', round '+(2+Math.floor((P.raw-13)/10))}`;
 const paused=st.mode==='paused';
 return`<h1>${y.n}</h1><p class="sub">${sub}</p>${strip(sel)}<div class="stack k${y.c}">
 ${notices(sel,y)}
 <section class="hero pic" aria-label="Session">${demo(hero)}<div class="in"><h2>${y.s}</h2><div class="facts">${y.type==='rest'?'<span>Easy walk, 20 to 40 min if you like</span>':`<span>About ${minutes(y,P.w,o)} min</span><span>${isLift?y.ex.length+' exercises':hardMin(segs)?hardMin(segs)+' hard minutes':'Nothing hard today'}</span>`}<span>${ph.n}</span></div>
 ${done.length?`<div><b>Done.</b> ${done.map(logLine).join('. ')}. ${DAYS[idxOf(add(sel,1))].n} tomorrow.</div>`:''}
 ${paused?'':y.type==='rest'?`<div class="row"><button class="btn" data-a="walk" data-m="20">Walked 20 min</button><button class="btn" data-a="walk" data-m="40">Walked 40 min</button></div>`:`<button class="btn${done.length&&!act?' ghost':''}" data-a="start">${act?'Carry on':done.length?'Do it again':'Start workout'}</button>${watchOn()&&!P.pre?'<button class="btn ghost" data-a="wsend">Send to my watch</button>':''}`}</div></section>
 ${stamOn()&&sel===today()?stamCard():''}
 <div class="stack two" style="margin:0">
 ${isLift?`<div class="panel"><h2>Today's list</h2><ul class="list">${y.ex.map(id=>{const{r,s}=plan(id,sel,o),e=EX[id];return`<li><button class="ex" data-a="peek" data-id="${id}">${thumb(id)}<span><b>${e.n}</b>${rxText(id,r)}</span><em>${s.k!=null?kgT(id,s.k):e.levels?'level '+(s.lv+1):''}</em></button></li>`}).join('')}</ul>${o.long?`<p>Then ${easyMin(P.w,o)} minutes of easy cardio${o.stam?', 8 minutes on the mat':''} and a stretch.</p>`:''}</div>`:''}
 ${segs?`<div class="panel"><h2>Today's plan</h2>${segBar(segs)}${segList(segs)}${y.ex.length?'<p>Then 8 minutes of stretching.</p>':''}${zoneLine(segs)}</div>`:''}
 <div class="stack" style="margin:0">${isLift?`<div class="panel"><h2>${ph.n}</h2><p>${ph.t}</p></div>`:''}${y.type==='rest'?recovery(sel):''}${P.pre?baseline():''}${fuel(y)}
 <details class="panel"><summary>Do a different session today</summary><div class="row">${[0,2,4,1,5,3].map(k=>`<button class="btn${k===i?' on':''}" data-a="move" data-i="${k}">${DAYS[k].n}</button>`).join('')}</div><p class="sm">Leave one day between Full Body sessions.</p></details>${stopCard}</div></div></div>`}
const baseline=()=>`<div class="panel"><h2>Before day one</h2><ol class="steps"><li>Measure your resting heart rate on 3 mornings (Health tab).</li><li>Log your weight and waist (Progress tab).</li><li>Do the stair test: your usual stairs, normal pace, and score how out of breath you are from 0 to 10.</li></ol></div>`;
function logLine(l){return l.t==='lift'?`${DAYS[l.idx].n}, ${l.min} min${l.walk?`, ${l.walk} of them cardio`:''}`:l.t==='walk'?`Walk, ${l.min} min`:`${DAYS[l.idx].n}, ${l.min} min${l.hard?', '+l.hard+' hard':''}`}
const segBar=(segs,n=-1)=>{const T=segs.reduce((a,s)=>a+s[1],0);return`<div class="segs" aria-hidden="true">${segs.map((s,i)=>`<i class="z-${s[2]}${n<0||i<n?' d':i===n?' n':''}" style="flex:${s[1]/T*100} 1 0"></i>`).join('')}</div>`};
function segList(segs){const hard=segs.filter(s=>s[2]!=='easy')[0];if(!hard)return`<p>${total(segs)} minutes at a pace where you can chat in full sentences.</p>`;const n=segs.filter(s=>s[2]===hard[2]).length,ez=segs.find(s=>s[0]==='Easy');return`<p>Warm up ${segs[0][1]/60} min, then <b>${n} times: ${hard[1]/60} min ${hard[0].toLowerCase()}, ${ez[1]/60} min easy</b>. Cool down 5 min.</p>`}
const ZT={easy:['Easy','You can chat in full sentences'],brisk:['Brisk','Short sentences only'],hard:['Hard','A few words at a time, never all-out']};
function zoneLine(segs){const z=Z();return[...new Set(segs.map(s=>s[2]))].map(k=>`<p><b>${ZT[k][0]}:</b> ${ZT[k][1].toLowerCase()}${z?`, about ${z[k][0]} to ${z[k][1]} beats a minute`:''}.</p>`).join('')}

// ---------- exercise details ----------
function about(id){const e=EX[id];return`<ul class="cues">${e.cue.map(c=>`<li>${okSvg}<span>${c}</span></li>`).join('')}${e.no.map(c=>`<li>${crossSvg}<span>${c}</span></li>`).join('')}</ul>
 <div class="row">${e.v.map(([t,u],i)=>link((i?'':'Watch a real trainer: ')+t,u)).join('')}</div>`}
function more(id){const e=EX[id];return`<details class="panel"><summary>Too hard, or machine busy?</summary><p><b>Easier:</b> ${e.easy||''}</p><p><b>Swap:</b> ${e.alt?EX[e.alt].n+'. ':''}${e.altT||''}</p></details>`}
let peek=null;
function peekV(){const e=EX[peek],{r,s}=plan(peek,sel,opt());return`<div class="top"><button class="btn x" data-a="unpeek" aria-label="Back">&lsaquo;</button><div><h2>${e.n}</h2><p class="sub">${e.kit}</p></div></div><div class="stack two"><div class="pic">${demo(peek,{cap:1})}</div><div class="stack" style="margin:0"><div class="panel"><p><b>Today: ${rxText(peek,r)}</b></p><p class="say${s.up?' up':s.pain?' bad':''}">${s.txt}</p><p><b>Set up:</b> ${e.set}</p>${about(peek)}</div>${more(peek)}</div></div>`}

// ---------- coach ----------
const steps=a=>{const y=DAYS[a.i];return y.type==='lift'?['ready',...y.ex,...(a.long?['easy']:[]),...(a.long&&a.stam?['stam']:[]),'cool','done']:['ready','go',...(y.ex.length?['cool']:[]),'done']};
function begin(){const i=idxOf(sel);if(!(st.act&&st.act.d===sel&&st.act.i===i))st.act={d:sel,i,w:pos(sel).w,raw:pos(sel).raw,step:0,t0:Date.now(),ready:null,ex:{},mach:'bike',long:opt().long,stam:opt().stam,warm:i===4||i===0?'walk':'bike'};save();audio();awake(true);location.hash='go'}
const actOpt=()=>({...opt(),long:!!st.act.long,stam:!!st.act.stam,tired:st.act.ready==='tired'});
const segsOf=a=>DAYS[a.i].type==='lift'?[['Easy cardio',easyMin(a.w,{...actOpt(),long:true})*60,'easy','']]:cardio(DAYS[a.i].id,a.w,actOpt());
const cur=id=>st.act.ex[id]?.use||id;
function box(slot){const a=st.act,id=cur(slot);let b=a.ex[slot];if(!b||!b.sets){const{r,s}=plan(id,a.d,actOpt());b=a.ex[slot]={...(b||{}),r,sets:Array.from({length:r.sets},()=>({k:s.k,r:s.r,ok:0})),lv:s.lv||0,feel:null,tip:s};save()}return b}
function coach(){const a=st.act;if(!a){location.hash='today';return''}const y=DAYS[a.i],S=steps(a),s=S[a.step];
 const head=`<div class="top k${y.c}"><button class="btn x" data-a="close" aria-label="Close, keep my place">&times;</button><div class="prog" role="img" aria-label="Step ${a.step+1} of ${S.length}">${S.map((_,i)=>`<i class="${i<a.step?'d':i===a.step?'n':''}"></i>`).join('')}</div><button class="btn" data-a="voice" aria-pressed="${st.voice}">${st.voice?'Voice on':'Voice off'}</button></div>`;
 let h='';
 if(s==='ready')h=readyV(a,y);else if(s==='cool')h=coolV(a,y);else if(s==='done')h=doneV(a,y);else if(s==='go'||s==='easy')h=goV(a,y);else if(s==='stam')h=stamStepV(a,y);else h=exV(s);
 return head+h}
function readyV(a,y){const o=actOpt(),lift=y.type==='lift';
 return`<h1>How are you today?</h1><div class="stack two"><div class="stack" style="margin:0"><div class="row">${[['good','Good'],['tired','Tired or sore'],['ill','Ill or in pain']].map(([k,t])=>`<button class="btn${a.ready===k?' on':''}" data-a="ready" data-v="${k}">${t}</button>`).join('')}</div>
 ${a.ready==='ill'?alertBox('Rest today','A fever, chest symptoms or new pain means no training. You lose nothing by waiting a day or two.','<button class="btn" data-a="drop">Skip this session</button>'):''}${a.ready==='tired'?'<p class="say">Fine. One set less, a bit lighter, nothing hard. If you feel better after the warm-up, great.</p>':''}
 ${lift?`<div class="panel"><h2>Warm up, 5 minutes</h2><p>Bike or walk until you feel warm and can still chat.</p><p><b>Then one light set of 8 reps:</b></p><ul class="ul">${y.ex.slice(0,3).map(id=>{const k=plan(id,a.d,o).s.k;return`<li>${EX[id].n}${EX[id].inv?`, ${Math.min(80,k+15)} kg help`:k?`, about ${Math.max(EX[id].step,rnd(k/2,EX[id].step))} kg${EX[id].each?' each':''}`:''}</li>`}).join('')}</ul></div>`
 :`<div class="panel"><h2>Pick your machine</h2><div class="row">${[['bike','Bike'],['walk','Incline walk'],['other','Elliptical']].map(([k,t])=>`<button class="btn${a.mach===k?' on':''}" data-a="mach" data-v="${k}">${t}</button>`).join('')}</div><p class="sm">All three are easy on the knees. No running or jumping for now.</p>${zoneLine(cardio(y.id,a.w,o))}</div>`}</div>
 <div class="pic">${demo(lift?a.warm:a.mach==='walk'?'walk':'bike',{cap:1})}</div></div>`}
function exV(slot){const b=box(slot),id=cur(slot),e=EX[id],s=b.tip,r=b.r,o=e.alt&&!b.sets.some(x=>x.ok);
 return`<div class="stack two" style="margin-top:0"><div class="stack" style="margin:0"><div class="pic">${demo(id,{cap:1,clip:id==='pushup'&&b.lv===3?'pushupfloor':id,pace:r.sec?'Time me':'Count with me'})}</div></div>
 <div class="stack" style="margin:0"><div><h1>${e.n}</h1><p class="sub">${e.kit}</p></div>
 <p class="say${s.up?' up':s.pain?' bad':''}">${s.txt}</p>
 ${s.pain&&!b.use?`<div class="row">${o?`<button class="btn main" data-a="swap" data-s="${slot}">Swap to ${EX[e.alt].n}</button>`:''}<button class="btn" data-a="next">Skip it today</button></div>`:''}
 ${e.levels?`<label class="f">Level<select data-c="lv" data-s="${slot}">${e.levels.map((t,i)=>`<option value="${i}"${i===b.lv?' selected':''}>${i+1}. ${t}</option>`).join('')}</select></label>`:''}
 <div class="panel"><h2>${rxText(id,r)}</h2><div class="sets" id="sets">${setsV(slot)}</div><p class="sm">${r.sec?'Stop when your shape slips.':`Stop each set with about ${r.rir} good reps left.`} Never hold your breath.</p></div>
 <div id="feel">${feelV(slot)}</div>
 <div class="panel"><p><b>Set up:</b> ${e.set}</p>${about(id)}</div>
 <details class="panel"><summary>Too hard, or machine busy?</summary><p><b>Easier:</b> ${e.easy}</p>${b.use?`<button class="btn" data-a="swap" data-s="${slot}">Back to ${EX[slot].n}</button>`:o?`<button class="btn" data-a="swap" data-s="${slot}">Swap to ${EX[e.alt].n}</button>`:''}${e.altT?`<p>${e.altT}</p>`:''}</details></div></div>`}
function setsV(slot){const b=st.act.ex[slot],id=cur(slot),e=EX[id],noK=b.sets[0].k===null,u=b.r.sec?'sec':b.r.side?'a side':'reps';
 return b.sets.map((s,i)=>`<div class="set${noK?' nok':''}${s.ok?' ok':''}"><span>Set ${i+1}</span>${noK?'':`<label><input id="k${i}" data-c="k" data-s="${slot}" data-i="${i}" inputmode="decimal" value="${s.k}" aria-label="Set ${i+1} kilos"><span>${e.each?'kg ea':'kg'}</span></label>`}<label><input id="r${i}" data-c="r" data-s="${slot}" data-i="${i}" inputmode="numeric" value="${s.r}" aria-label="Set ${i+1} ${u}"><span>${u}</span></label><button data-a="set" data-i="${i}" aria-pressed="${!!s.ok}" aria-label="Set ${i+1} done">${tickSvg}</button></div>`).join('')}
function feelV(slot){const b=st.act.ex[slot];if(!b.sets.every(s=>s.ok)&&!b.feel)return'';return`<div class="panel"><h2>How did that feel?</h2><div class="row">${[['easy','Too easy'],['right','Just right'],['hard','Too hard'],['pain','It hurt']].map(([k,t])=>`<button class="btn${b.feel===k?' on':''}" style="flex-basis:40%" data-a="feel" data-v="${k}">${t}</button>`).join('')}</div>${b.feel==='pain'?'<p class="say bad">Leave this exercise for today and move on. Next time I will offer the swap. If it is sharp, swollen or still there in a few days, see a doctor or physio.</p>':b.feel?'<p class="sm">Noted. That sets your weight for next time.</p>':''}</div>`}
const slotNow=()=>{const s=steps(st.act)[st.act.step];return EX[s]?s:null};
const nextSet=()=>{const s=slotNow();return s?st.act.ex[s].sets.findIndex(x=>!x.ok):-1};
function redrawSets(){const s=slotNow();if(!s)return;$('#sets').innerHTML=setsV(s);$('#feel').innerHTML=feelV(s)}
function tickSet(i,on){const slot=slotNow(),b=st.act.ex[slot],s=b.sets[i];s.ok=on??!s.ok?1:0;save();redrawSets();if(s.ok){const more=b.sets.some(x=>!x.ok);if(more)rest(b.r.rest,`Set ${b.sets.findIndex(x=>!x.ok)+1} next`);else{const S=steps(st.act),n=S[st.act.step+1];rest(Math.min(90,b.r.rest),EX[n]?`Then ${EX[cur(n)].n}`:n==='easy'?'Then easy cardio':'Then stretch');$('#feel').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})}}}
function coolV(a,y){const lift=y.type==='lift',ids=['hipflexor','hamstretch','cheststretch'],n=lift?1:2;a.str=a.str||{};
 return`<h1>${lift?'Cool down':'Stretch'}</h1><p class="sub">30 seconds each side${n>1?', twice':''}. A gentle pull, never pain.</p><div class="stack">${ids.map((id,i)=>`<div class="panel stack two" style="margin:0"><div class="pic">${demo(id)}</div><div><h2>${EX[id].n}</h2><p><b>Set up:</b> ${EX[id].set}</p><ul class="cues">${EX[id].cue.map(c=>`<li>${okSvg}<span>${c}</span></li>`).join('')}${EX[id].no.map(c=>`<li>${crossSvg}<span>${c}</span></li>`).join('')}</ul><button class="btn wide" style="margin-top:12px" data-a="str" data-id="${id}" data-n="${n}">Start ${n*2} \u00d7 30 seconds</button></div></div>`).join('')}
 ${lift&&!a.long&&a.w>=3?`<div class="panel"><h2>Finish with a 10 minute easy walk</h2><p>It feeds your heart goal without tiring your legs.</p><label class="chk"><input type="checkbox" data-c="walk"${a.walk?' checked':''}><span>Walked 10 minutes</span></label></div>`:''}${link('Mayo Clinic: stretching guide',EX.hipflexor.v[0][1])}</div>`}
function goV(a,y){const lift=y.type==='lift',segs=segsOf(a);if(!a.timer)a.timer={i:0,left:segs[0][1],run:0,ts:0};
 return`${lift?`<h1>Easy cardio</h1><p class="sub">Chat pace. This is what stops you running out of breath.</p>`:''}<div class="stack two"${lift?'':' style="margin-top:0"'}><div class="stack" style="margin:0">${lift?`<div class="row">${[['bike','Bike'],['walk','Incline walk'],['other','Elliptical']].map(([k,t])=>`<button class="btn${a.mach===k?' on':''}" data-a="mach" data-v="${k}">${t}</button>`).join('')}</div>`:''}<div id="clock">${clockV()}</div><div class="row"><button class="btn main" data-a="trun" id="trun">${a.timer.run?'Pause':a.timer.i||a.timer.left<segs[0][1]?'Carry on':'Start timer'}</button><button class="btn" data-a="tskip">Skip ahead</button></div>${lift?`<label class="chk"><input type="checkbox" data-c="walk"${a.walk?' checked':''}><span>I did ${segs[0][1]/60} minutes without the timer</span></label>`:'<p class="sm">Keep this screen open so the voice can guide you.</p>'}</div>
 <div class="stack" style="margin:0"><div class="pic">${demo(a.mach==='walk'?'walk':'bike',{cap:1})}</div><div class="panel"><ul class="cues">${EX[a.mach==='walk'?'walk':'bike'].cue.map(c=>`<li>${okSvg}<span>${c}</span></li>`).join('')}</ul>${link(EX[a.mach==='walk'?'walk':'bike'].v[0][0],EX[a.mach==='walk'?'walk':'bike'].v[0][1])}</div>${stopCard}</div></div>`}
function clockV(){const a=st.act,segs=segsOf(a),t=a.timer,s=segs[t.i],z=Z();if(!s)return`<div class="clock z-easy"><p>All done</p><b>0:00</b><p>Great work</p></div>`;const n=segs[t.i+1];
 return`<div class="clock z-${s[2]}"><p>${s[0]}${s[3]?', '+s[3]:''}</p><b>${mmss(t.left)}</b><p>${ZT[s[2]][1]}${z?`<br>${z[s[2]][0]} to ${z[s[2]][1]} beats a minute`:''}</p></div>${segs.length>1?`<div style="margin-top:12px">${segBar(segs,t.i)}</div><p class="sub" style="margin-top:8px">${n?`Next: ${n[0].toLowerCase()}, ${mmss(n[1])}`:'Last part'}</p>`:''}`}
function cardioTick(){const a=st.act,t=a&&a.timer;if(!t||!t.run)return;const n=Date.now(),segs=segsOf(a);let dt=(n-t.ts)/1000;t.ts=n;const was=t.i;t.el=(t.el||0);while(dt>0&&segs[t.i]){const u=Math.min(dt,t.left);t.left-=u;dt-=u;t.sec=(t.sec||0)+u;if(segs[t.i][2]==='hard')t.hard=(t.hard||0)+u;if(t.left<=.001){t.i++;t.left=segs[t.i]?segs[t.i][1]:0}}
 if(t.i!==was){beep(3);const s=segs[t.i];if(s)say(`${s[0]}. ${mmssSay(s[1])}. ${s[2]==='hard'?'Push, but keep a little back.':s[2]==='brisk'?'Pick up the pace.':'Ease off and breathe.'}`);else{t.run=0;say('All done. Great work.')}save()}
 if(location.hash==='#go'&&$('#clock')){$('#clock').innerHTML=clockV();if(!segs[t.i]&&$('#trun'))$('#trun').textContent='Finished'}}
const mmssSay=s=>s>=60?`${Math.round(s/60)} minute${s>=90?'s':''}`:`${s} seconds`;
function doneV(a,y){const lift=y.type==='lift';let vol=0,n=0;const pr=[];if(lift)for(const slot of y.ex){const b=a.ex[slot];if(!b||!b.sets)continue;const id=cur(slot),e=EX[id];b.sets.forEach(s=>{if(s.ok){n++;if(!e.inv&&s.k)vol+=s.k*s.r*(e.each?2:1)*(b.r.side?2:1)}});const bk=Math.max(0,...b.sets.filter(s=>s.ok&&s.k).map(s=>s.k)),old=hist(id).flatMap(h=>h.sets.filter(s=>s.ok).map(s=>+s.k||0));if(old.length&&!e.inv&&bk>Math.max(...old))pr.push(`${e.n} ${bk} kg`)}
 const min=a.min??(lift?Math.max(1,Math.min(180,Math.round((Date.now()-a.t0)/60000))):Math.max(1,Math.round((a.timer?.sec||0)/60)));
 return`<h1>${lift?n?'Strong work':'Nothing ticked yet':'Heart work done'}</h1><p class="sub">${lift?`${n} sets, ${vol.toLocaleString('en-GB')} kg moved in total`:'Every session makes your heart a better pump'}</p><div class="stack">
 ${pr.length?`<p class="say up">New best: ${pr.join(', ')}</p>`:''}
 <div class="panel"><div class="fg"><label class="f">Minutes<input data-c="min" inputmode="numeric" value="${min}"></label>
 ${lift?'':`<label class="f">Heart rate at the end<input data-c="hr" inputmode="numeric" value="${esc(a.hr||'')}" placeholder="optional"></label><label class="f">One minute later<input data-c="hr1" inputmode="numeric" value="${esc(a.hr1||'')}" placeholder="optional"></label>`}
 <label class="f">Effort, 1 to 10<input data-c="rpe" inputmode="numeric" value="${esc(a.rpe||'')}" placeholder="optional"></label></div>
 <label class="f">Note to yourself<input data-c="note" value="${esc(a.note||'')}" placeholder="Seat 4, slept badly&hellip;"></label></div>
 ${stopCard}</div>`}
function finish(){const a0=st.act;if(a0.timer)a0.timer.run=0;const a=st.act,y=DAYS[a.i],min=Math.max(1,Math.round(num(a.min)??+$('[data-c=min]')?.value??1));let l={id:Date.now(),d:a.d,idx:a.i,w:a.w,raw:a.raw,t:y.type,min,rpe:num(a.rpe),note:a.note||''};
 if(y.type==='lift'){const ex={};let any=0;for(const slot of y.ex){const b=a.ex[slot];if(!b||!b.sets||!(b.sets.some(s=>s.ok)||b.feel==='pain'))continue;any=1;const id=cur(slot);ex[id]={r:{sets:b.r.sets,lo:b.r.lo,hi:b.r.hi},sets:b.sets.map(s=>({...s,k:s.k===null?null:+s.k||0,r:+s.r||0})),feel:b.feel||'right',lv:b.lv}}
  if(!any){toast('Tick at least one set first, or close without saving.');return}l={...l,ex,light:/easy|test/.test(phaseOf(a.w))||a.ready==='tired',walk:a.long?Math.max(Math.round((a.timer?.sec||0)/60),a.walk?segsOf(a)[0][1]/60:0):a.walk?10:0}}
 else l={...l,mach:a.mach,hard:Math.round((a.timer?.hard||0)/60),hr:num(a.hr),hr1:num(a.hr1)};
 st.logs.push(l);st.act=null;save();awake(false);restEnd=0;sel=l.d;location.hash='today';toast('Saved to your training sheet.')}
const num=v=>{const n=parseFloat(String(v??'').replace(',','.').replace(/[^\d.\-]/g,''));return isFinite(n)?n:null};

// ---------- rest timer and bottom bar ----------
let restEnd=0,restTxt='',restSaid=0;
function rest(s,t){restEnd=Date.now()+s*1000;restTxt=t;restSaid=0;audio();say(`Rest ${s} seconds`);drawBar()}
function drawBar(){const b=$('#bar'),on=location.hash==='#go'&&st.act;$('#tabs').hidden=!!on;b.hidden=!on;if(!on){document.body.style.paddingBottom='';return}const a=st.act,S=steps(a),n=S[a.step+1],y=DAYS[a.i],left=restEnd-Date.now();
 b.innerHTML=`${left>0?`<div class="rbar" role="timer"><b id="rl">${mmss(Math.ceil(left/1000))}</b><span>Rest. ${restTxt}</span><button class="btn" data-a="plus">+15 s</button><button class="btn" data-a="norest">Skip</button></div>`:''}<div>${a.step?'<button class="btn" data-a="prev">Back</button>':''}<button class="btn main" data-a="${n?'next':'finish'}"${a.step===0&&(!a.ready||a.ready==='ill')?' disabled style="opacity:.45"':''}>${!n?'Save workout':a.step===0?(a.ready?'Warm. Let\u2019s go':'Pick how you feel'):n==='easy'?'Next: easy cardio':n==='stam'?'Next: mat work':n==='cool'?'Next: stretch':n==='done'?'Next: finish':EX[n]?'Next: '+EX[cur(n)].n:'Next: '+y.n}</button></div>`;document.body.style.paddingBottom=b.offsetHeight+16+'px'}
setInterval(()=>{cardioTick();if(restEnd){const l=restEnd-Date.now();if(l<=0){restEnd=0;beep(3);const i=st.act?nextSet():-1;say(i>0?`Set ${i+1}. Go when ready.`:'Rest over.');drawBar()}else{const e=$('#rl');if(e)e.textContent=mmss(Math.ceil(l/1000))}}},250);
let strT=null;
function stretch(btn){if(strT){clearInterval(strT.t);strT.btn.textContent=strT.l;const same=strT.btn===btn;strT=null;if(same)return}audio();const solo=btn.dataset.solo,n=solo?+solo:btn.dataset.n*2,o={btn,l:btn.textContent,k:0,end:Date.now()+30000};say('Hold, and breathe slowly');strT=o;const f=()=>{const l=Math.ceil((o.end-Date.now())/1000);if(l<=0){o.k++;beep();if(o.k>=n){clearInterval(o.t);btn.textContent='Done';say('Done');strT=null;return}say(solo?'Ease up, then once more':'Switch sides');o.end=Date.now()+33000;return}btn.textContent=`${solo?'Hold':o.k%2?'Other side':'First side'}: ${Math.min(30,l)}`};o.t=setInterval(f,250);f()}

// ---------- plan ----------
let pw=null;
const LOAD=[42,46,64,70,76,44,82,86,90,96,100,50];
function planV(){const cw=st.start?pos(today()):{w:1,raw:1,pre:1},w=pw||cw.w,ph=phaseOf(w,st.cleared),o=opt(),base=st.start||nextMon();const sets=weekSets(w,o);let mins=0;DAYS.forEach(y=>{if(y.type==='cardio')mins+=total(cardio(y.id,w,o))+hardMin(cardio(y.id,w,o));if(y.type==='rest')mins+=30;if(y.type==='lift')mins+=o.long?easyMin(w,o):w>=3?10:0});
 return`<h1>12 weeks to a stronger heart and body</h1><p class="sub">3 lifting days, 2 heart days, 2 rest days</p><div class="stack">
 <div class="panel"><div class="wave">${LOAD.map((h,i)=>`<button data-a="pw" data-w="${i+1}" class="${i+1===w?'on':''}${!cw.pre&&i+1<cw.w?' past':''}${/easy|test/.test(phaseOf(i+1))?' lite':''}" aria-label="Week ${i+1}, ${PHASE[phaseOf(i+1,st.cleared)].n}"><i style="height:${h}%"></i><span>${i+1}</span></button>`).join('')}</div>
 <h2>Week ${w}: ${PHASE[ph].n}</h2><p>${PHASE[ph].t}</p></div>
 <div class="stack two" style="margin:0"><div class="panel">${DAYS.map((y,i)=>`<div class="day k${y.c}"><b>${dow(add(base,i))}</b><div><h3>${y.n}</h3>${y.type==='lift'?`<p class="sm">${y.ex.map(id=>{const r=rx(id,w,o);return`${EX[id].n} ${r.sets}\u00d7${r.lo===r.hi?r.hi:r.lo+'-'+r.hi}${r.sec?' s':''}`}).join(', ')}${o.long?`, then ${easyMin(w,o)} min easy cardio${o.stam?' and mat work':''}`:''}</p>`:y.type==='cardio'?`<div class="sm">${segList(cardio(y.id,w,o))}</div>`:'<p class="sm">Easy walk if you like, 20 to 40 min</p>'}</div><b>${y.type==='rest'?'':minutes(y,w,o)+' min'}</b></div>`).join('')}</div>
 <div class="stack" style="margin:0"><div class="panel"><h2>Every muscle rests about 48 hours</h2><div class="grid7"><span></span>${DAYS.map((_,i)=>`<span>${dow(add(base,i)).slice(0,2)}</span>`).join('')}${MUSCLES.map(m=>`<b>${m}</b>${sets[m].map((n,i)=>`<i${n?` class="k${DAYS[i].c}" style="background:color-mix(in srgb,var(--k) ${n>=3?100:n>=2?70:40}%,var(--track))" title="${n} sets"`:''}></i>`).join('')}`).join('')}</div><p class="sm">Darker means more work for that muscle. About 9 to 13 sets a week for each big muscle at full volume.</p></div>
 <div class="panel"><h2>How you get stronger</h2><ol class="steps"><li>Do every rep with clean form and 2 to 4 reps to spare.</li><li>Hit the top of the rep range in every set, two sessions running, and the weight goes up one small step.</li><li>Too hard twice? It drops 10% and you build back.</li></ol><p>The app works this out from what you log.</p></div>
 ${o.long?'<div class="panel"><h2>Why 90 minutes, not more weights</h2><p>The lifting stays about an hour, because extra heavy sets would eat into your recovery. The rest goes to easy cardio and mat work, which build your engine without tiring your muscles.</p></div>':''}
 <div class="panel"><h2>${mins} heart minutes this week</h2><p>The health target is 150 to 300. Hard minutes count double. It includes ${o.long?'the easy cardio after lifting and ':''}a 30 minute walk on each rest day.</p></div>
 <details class="panel"><summary>What this plan was checked against</summary><ul class="ul">${[['ACSM 2026: strength training for healthy adults','https://acsm.org/resistance-training-guidelines-update-2026/'],['WHO 2020: activity guidelines','https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/'],['Exercise and resting heart rate, 2018 review','https://www.mdpi.com/2077-0383/7/12/503'],['Lifting and cardio together, 2022 review','https://pmc.ncbi.nlm.nih.gov/articles/PMC8891239/'],['Easy weeks: how lifters really use them, 2024','https://pmc.ncbi.nlm.nih.gov/articles/PMC10948666/'],['Who needs a check before exercise (ACSM)','https://pmc.ncbi.nlm.nih.gov/articles/PMC7059860/'],['American Heart Association: heart rate zones','https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/target-heart-rates'],['Aspetar: training while fasting','https://pmc.ncbi.nlm.nih.gov/articles/PMC10966349/']].map(([t,u])=>`<li>${link(t,u,'')}</li>`).join('')}</ul><p class="sm">This is general guidance, not medical advice. Starting weights are cautious estimates. Your own form and comfort come first.</p></details></div></div></div>`}

// ---------- progress ----------
let chartK='rhr';
const weekMin=raw=>st.logs.filter(l=>pos(l.d).raw===raw&&!pos(l.d).pre).reduce((a,l)=>a+(l.t==='lift'?l.walk||0:l.min+(l.hard||0)),0);
const bestSet=(id,x)=>{const s=x.sets.filter(q=>q.ok);if(!s.length)return null;return s.reduce((a,b)=>{const ka=+a.k||0,kb=+b.k||0;return ka===kb?(b.r>a.r?b:a):(EX[id].inv?kb<ka:kb>ka)?b:a})};
const cell=(id,s,lv)=>s.k==null?(EX[id].levels?`L${(lv||0)+1}\u00d7${s.r}`:EX[id].k==='hold'?s.r+' s':'\u00d7'+s.r):`${s.k}\u00d7${s.r}`;
function sheet(){const P=st.start?pos(today()):{raw:1},rd=Math.max(0,Math.ceil((P.raw-12)/10)),raws=Array.from({length:rd?10:12},(_,i)=>rd?12+(rd-1)*10+i+1:i+1),o=opt(),by={};
 for(const l of lifts())if(!pos(l.d).pre)for(const id in l.ex){const b=bestSet(id,l.ex[id]);if(b)by[id+':'+pos(l.d).raw]=cell(id,b,l.ex[id].lv)}
 return`<table><thead><tr><th class="name">Best set</th>${raws.map(r=>`<th>W${r}</th>`).join('')}</tr></thead>${DAYS.filter(y=>y.type==='lift').map(y=>`<tbody class="k${y.c}"><tr class="g"><th class="name">${y.n}</th></tr>${y.ex.map(id=>`<tr><th class="name">${EX[id].n}</th>${raws.map(w=>{const v=by[id+':'+w],r=rx(id,wkMap(w),o);return`<td class="${v?'did':''}${w===P.raw?' now':''}">${v||`${r.sets}\u00d7${r.hi}${r.sec?'s':''}`}</td>`}).join('')}</tr>`).join('')}</tbody>`).join('')}</table>`}
const CH={rhr:['Resting heart rate','bpm'],kg:['Weight','kg'],waist:['Waist','cm'],stair:['Stair test, 0 to 10','']};
function series(k){if(CH[k])return[...st.body].filter(b=>b[k]!=null&&b[k]!=='').sort((a,b)=>a.d<b.d?-1:1).map(b=>({d:b.d,y:+b[k]}));if(k==='hrr')return st.logs.filter(l=>l.hr&&l.hr1).sort((a,b)=>a.d<b.d?-1:1).map(l=>({d:l.d,y:l.hr-l.hr1}));return hist(k).reverse().map(h=>{const b=bestSet(k,h);return b&&{d:h.d,y:b.k==null?+b.r:+b.k,t:cell(k,b,h.lv)}}).filter(Boolean)}
const unitOf=k=>CH[k]?CH[k][1]:k==='hrr'?'beats':EX[k].k==='hold'?'s':/body|side/.test(EX[k].k)?'reps':'kg';
function chart(){const el=$('#chart');if(!el)return;const pts=series(chartK),u=unitOf(chartK);if(pts.length<2){el.innerHTML=`<p class="sm">${pts.length?`First entry: ${pts[0].t||pts[0].y+' '+u}. The line starts with your second one.`:'Nothing logged yet. Your line will grow here.'}</p>`;return}
 const W=el.clientWidth,H=190,x0=D(pts[0].d),xs=Math.max(1,D(pts[pts.length-1].d)-x0),g=chartK==='kg'&&+st.goal,ys=pts.map(p=>p.y).concat(g?[g]:[]);let lo=Math.min(...ys),hi=Math.max(...ys);const pad=(hi-lo||2)*.15;lo-=pad;hi+=pad;const X=p=>12+(D(p.d)-x0)/xs*(W-70),Y=y=>H-26-(y-lo)/(hi-lo)*(H-50),L=pts[pts.length-1],F=pts[0];
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${CH[chartK]?.[0]||EX[chartK]?.n||'Recovery'} from ${F.y} to ${L.y} ${u}"><line x1="0" x2="${W}" y1="${H-24}" y2="${H-24}" stroke="var(--line)"/>${g?`<line x1="0" x2="${W}" y1="${Y(g)}" y2="${Y(g)}" stroke="var(--soft)" stroke-dasharray="4 5"/><text x="${W}" y="${Y(g)-6}" text-anchor="end" font-size="13" fill="var(--soft)">Goal ${g} kg</text>`:''}<path d="${pts.map((p,i)=>(i?'L':'M')+X(p)+' '+Y(p.y)).join('')}" fill="none" stroke="var(--a)" stroke-width="2.5" stroke-linejoin="round"/>${pts.map(p=>`<circle cx="${X(p)}" cy="${Y(p.y)}" r="${p===L||p===F?5:3.5}" fill="var(--a)" stroke="var(--card)" stroke-width="2"/>`).join('')}<text x="${X(L)+10}" y="${Y(L.y)+6}" font-size="17" font-weight="800" fill="var(--ink)">${L.y}</text><text x="${X(F)}" y="${Y(F.y)-12}" font-size="14" font-weight="700" fill="var(--soft)">${F.y}</text><text x="0" y="${H-6}" font-size="13" fill="var(--soft)">${fmt(F.d,{day:'numeric',month:'short'})}</text><text x="${W}" y="${H-6}" text-anchor="end" font-size="13" fill="var(--soft)">${fmt(L.d,{day:'numeric',month:'short'})}</text></svg><div class="tip" hidden></div>`;
 el.onpointermove=el.onpointerdown=e=>{const r=el.getBoundingClientRect(),x=e.clientX-r.left,p=pts.reduce((a,b)=>Math.abs(X(b)-x)<Math.abs(X(a)-x)?b:a),t=el.querySelector('.tip');t.hidden=false;t.textContent=`${p.t||p.y+' '+u}, ${fmt(p.d,{day:'numeric',month:'short'})}`;t.style.left=Math.min(W-70,Math.max(70,X(p)))+'px';t.style.top=Math.max(34,Y(p.y))+'px'};el.onpointerleave=()=>{const t=el.querySelector('.tip');if(t)t.hidden=true}}
function streak(){if(!st.start)return 0;const c={};st.logs.filter(l=>l.t!=='walk'&&!pos(l.d).pre).forEach(l=>{const r=wkOf(l.d);c[r]=(c[r]||0)+1});let r=wkOf(today()),n=0;if((c[r]||0)>=3)n++;while((c[--r]||0)>=3)n++;return n}
function progressV(){const t=today(),P=st.start?pos(t):{raw:1,pre:1},base=st.start&&!P.pre?add(t,-P.i):t,wk=st.logs.filter(l=>l.t!=='walk'&&l.d>=base&&l.d<=add(base,6)).length;
 const tile=(k,n,u,good)=>{const s=series(k),L=s[s.length-1],F=s[0];if(!L)return`<div class="tile"><b>&ndash;</b><span>${n}</span></div>`;const d=Math.round((L.y-F.y)*10)/10;return`<div class="tile"><b>${L.y}${u}</b><span>${n}${s.length>1&&d?`, ${d>0?'up':'down'} ${Math.abs(d)}`:''}</span></div>`};
 const b=st.body.find(x=>x.d===t)||{},raws=Array.from({length:12},(_,i)=>Math.max(0,P.raw-12)+i+1),mins=raws.map(weekMin),mx=Math.max(170,...mins);
 const logs=[...st.logs].sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:b.id-a.id);
 return`<h1>Your progress</h1><p class="sub">${streak()?`${streak()} week${streak()>1?'s':''} in a row with 3 or more sessions`:'Three sessions a week starts a streak'}</p><div class="stack">
 <div class="tiles"><div class="tile"><b>${wk} of 5</b><span>Sessions this week</span></div>${tile('rhr','Resting heart rate','')}${tile('kg','Weight',' kg')}${tile('waist','Waist',' cm')}</div>
 <div class="stack two" style="margin:0"><form class="panel" id="body"><h2>Log today's numbers</h2><div class="fg" style="grid-template-columns:repeat(2,minmax(0,1fr))"><label class="f">Weight, kg<input name="kg" inputmode="decimal" value="${esc(b.kg??'')}"></label><label class="f">Resting heart rate<input name="rhr" inputmode="numeric" value="${esc(b.rhr??'')}"></label><label class="f">Waist, cm<input name="waist" inputmode="decimal" value="${esc(b.waist??'')}"></label><label class="f">Stair test, 0 to 10<input name="stair" inputmode="numeric" value="${esc(b.stair??'')}"></label></div><button class="btn main wide">Save</button><p class="sm">Weight and heart rate in the morning, 2 or 3 times a week. Waist and stairs every 2 weeks: same stairs, normal pace, 0 is easy, 10 is gasping.</p></form>
 <div class="panel"><label class="f"><span>Show me</span><select data-c="chart">${Object.entries(CH).map(([k,v])=>`<option value="${k}"${k===chartK?' selected':''}>${v[0]}</option>`).join('')}<option value="hrr"${chartK==='hrr'?' selected':''}>Heart rate drop, 1 minute after cardio</option><optgroup label="Lifts, best set">${DAYS.flatMap(y=>y.type==='lift'?y.ex:[]).map(id=>`<option value="${id}"${chartK===id?' selected':''}>${EX[id].n}</option>`).join('')}</optgroup></select></label><div class="chart" id="chart"></div>${chartK==='rhr'?'<p class="sm">Regular training usually lowers this by about 3 to 6 beats in 12 weeks. Day-to-day wobble is normal.</p>':chartK==='pullup'?'<p class="sm">This is the help you use, so down is good.</p>':chartK==='hrr'?'<p class="sm">A bigger drop means your heart recovers faster.</p>':''}</div></div>
 <div class="panel"><h2>Training sheet</h2><p class="sm">Green is what you did (kg \u00d7 reps). Grey is the plan (sets \u00d7 reps). Swipe sideways.</p><div class="scroll" id="sheet">${sheet()}</div></div>
 <div class="stack two" style="margin:0"><div class="panel"><h2>Heart minutes each week</h2><div class="cols">${mins.map(m=>`<div>${m||''}<i style="height:${m/mx*84}%"></i></div>`).join('')}<u style="bottom:${150/mx*84}%"><span>150 target</span></u></div><div class="cl">${raws.map(r=>`<span>${r}</span>`).join('')}</div></div>
 <div class="panel"><h2>History</h2>${logs.length?logs.slice(0,showAll?999:6).map(l=>`<div class="log"><div><b>${fmt(l.d,{weekday:'short',day:'numeric',month:'short'})}</b><br><span class="sm">${logLine(l)}${l.note?'. '+esc(l.note):''}</span></div><button class="btn" data-a="del" data-id="${l.id}">Delete</button></div>`).join('')+(logs.length>6&&!showAll?'<button class="btn wide" data-a="all">Show all</button>':''):'<p>Your finished sessions will be listed here.</p>'}</div></div>
 <div class="panel"><h2>Take your data with you</h2><p>Opens in Numbers, Excel or Google Sheets.</p><div class="row"><button class="btn" data-a="csv">Save as spreadsheet</button><button class="btn" data-a="csvcopy">Copy table</button></div></div></div>`}
let showAll=false;
function csv(sep=','){const q=v=>{v=String(v??'');return/[",\n\t]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},R=[['Date','Week','Session','Exercise','Set','Kg','Reps or seconds','Feel','Minutes','Hard minutes','Heart rate end','1 min later','Weight kg','Resting heart rate','Waist cm','Stair test','Note']];
 for(const l of[...st.logs].sort((a,b)=>a.d<b.d?-1:1)){if(l.t==='lift'){R.push([l.d,l.raw,DAYS[l.idx].n,'','','','','',l.min,'','','','','','','',l.note]);for(const id in l.ex)l.ex[id].sets.forEach((s,i)=>s.ok&&R.push([l.d,l.raw,DAYS[l.idx].n,EX[id].n,i+1,s.k??'',s.r,l.ex[id].feel]))}else R.push([l.d,l.raw??'',l.t==='walk'?'Walk':DAYS[l.idx].n,'','','','','',l.min,l.hard||0,l.hr??'',l.hr1??'','','','','',l.note||''])}
 for(const b of[...st.body].sort((a,c)=>a.d<c.d?-1:1))R.push([b.d,'','Body numbers','','','','','','','','','',b.kg??'',b.rhr??'',b.waist??'',b.stair??'']);return R.map(r=>r.map(q).join(sep)).join('\n')}

// ---------- health ----------
let taps=[];
function healthV(){const z=Z(),r=rhr(),framed=self!==top,L=[...st.logs].sort((a,b)=>b.id-a.id)[0],sc=(n,t)=>`shortcuts://run-shortcut?name=${encodeURIComponent(n)}&input=text&text=${encodeURIComponent(t)}`;
 return`<h1>Heart and Health</h1><p class="sub">${z?`Your estimated maximum is ${z.max} beats a minute`:'Add your age and resting heart rate to see your zones'}</p><div class="stack">
 ${z?`<div class="panel"><h2>Your heart zones</h2><div class="band"><div class="z0" style="flex:${z.easy[0]-r}">Rest<br>${r}</div><div class="z-easy" style="flex:${Math.max(18,z.easy[1]-z.easy[0])+8}">Easy<br>${z.easy.join('-')}</div><div class="z-brisk" style="flex:${Math.max(18,z.brisk[1]-z.brisk[0])+8}">Brisk<br>${z.brisk.join('-')}</div><div class="z-hard" style="flex:${z.hard[1]-z.hard[0]+8}">Hard<br>${z.hard.join('-')}</div></div><p>These are estimates and can be 10 beats out, so trust your breathing first: full sentences is easy, short sentences is brisk, a few words is hard.</p>${st.cleared?'':'<p class="say">Hard stays locked until you tick the check-up below.</p>'}</div>`:''}
 <div class="stack two" style="margin:0"><div class="panel"><h2>Measure your resting heart rate</h2><ol class="steps"><li>On waking, before you get up and before coffee.</li><li>Two fingers on your wrist, below the thumb.</li><li>Tap the button on every beat, about 20 times.</li></ol><button class="btn main wide" data-a="tap" style="min-height:84px;font-size:20px" id="tap">Tap on each beat</button><div class="row"><button class="btn" data-a="tapsave" id="tapsave" disabled>Save to today</button><button class="btn" data-a="tapreset">Start over</button></div><p class="sm">Do it 3 mornings and use the average. 60 to 100 is the normal range. If it stays above 100 at rest, see a doctor.</p></div>
 <div class="panel"><h2>Apple Health</h2><p>Apple does not let web apps read Health directly, so your iPhone's free <b>Shortcuts</b> app carries the numbers. You build each shortcut once.</p>
 <label class="f">Numbers from Health<input id="hin" placeholder="rhr=72 kg=83.5"></label><div class="row"><button class="btn main" data-a="hpaste">Paste</button><button class="btn" data-a="hsave">Save to today</button></div>
 <details><summary>Set up: Health to app, 3 minutes</summary><ol class="steps"><li>Open Shortcuts, tap +, name it <b>Health to Workout</b>.</li><li>Add <b>Find Health Samples</b>: type Resting Heart Rate, sort by Start Date, latest first, limit 1.</li><li>Add <b>Get Details of Health Samples</b>: Value.</li><li>Repeat both actions for type Weight.</li><li>Add <b>Text</b>: type <b>rhr=</b> and insert the first Value, a space, <b>kg=</b> and insert the second Value.</li><li>Add <b>Copy to Clipboard</b>.</li><li>Run it, allow Health access, then tap Paste here.</li></ol><p class="sm">Only a watch records resting heart rate by itself. Without one, use the tap counter.</p></details>
 <h3>Send a workout to Health</h3>${L?`<p>${logLine(L)}, ${fmt(L.d,{day:'numeric',month:'short'})}</p><div class="row"><a class="btn" href="${sc(L.t==='lift'?'Log strength':'Log cardio',String(L.min))}">Send to Health</a></div>${framed?'<p class="sm">This button works in the home screen version of the app.</p>':''}`:'<p class="sm">Finish a session and the button appears here.</p>'}
 <details><summary>Set up: app to Health, 3 minutes</summary><ol class="steps"><li>In Shortcuts tap +, name it exactly <b>Log strength</b>.</li><li>Add <b>Get Numbers from Input</b>, with Shortcut Input as the input.</li><li>Add <b>Log Workout</b>: type Traditional Strength Training, Duration = Numbers, in minutes. Set Distance to 0, because leaving it blank can make it fail.</li><li>Duplicate it, name it <b>Log cardio</b>, and change the type to Indoor Cycle or Indoor Walk.</li></ol></details>
 ${st.watch?'<p class="sm">With your watch on, skip sending workouts from here, or they count twice.</p>':''}</div></div>
 ${watchPanel()}
 <div class="stack two" style="margin:0"><div class="panel"><h2>Check-up</h2><p>${checkText}</p><label class="chk"><input type="checkbox" data-c="cleared"${st.cleared?' checked':''}><span>I have been checked and I am fine to train hard</span></label></div>
 <div class="panel"><h2>Life happens</h2><div class="row">${[['normal','Normal'],['fasting','Fasting month'],['paused','Ill or away']].map(([k,t])=>`<button class="btn${st.mode===k?' on':''}" data-a="mode" data-v="${k}">${t}</button>`).join('')}</div><p class="sm">Fasting month keeps you lifting with 2 sets and easy cardio. Both pause the 12 weeks, so you carry on where you left off.</p><button class="btn wide" data-a="resafe">Something changed? Redo the safety check</button></div>
 <form class="panel" id="prof"><h2>Settings</h2><div class="fg" style="grid-template-columns:repeat(2,minmax(0,1fr))"><label class="f">First day<input type="date" name="start" value="${st.start||nextMon()}"></label><label class="f">Age<input name="age" inputmode="numeric" value="${esc(st.age)}"></label><label class="f">Goal weight, kg<input name="goal" inputmode="decimal" value="${esc(st.goal)}"></label><label class="f">Lifting day<select name="len"><option value="90"${+st.len===90?' selected':''}>90 minutes</option><option value="60"${+st.len===90?'':' selected'}>60 minutes</option></select></label></div>${typeof STAM!=='undefined'?`<label class="chk"><input type="checkbox" name="stam"${st.stam?' checked':''}><span>Show stamina training</span></label>${st.stam?'<a class="btn wide" href="#stam">Open stamina training</a>':''}`:''}<button class="btn wide">Save settings</button></form>
 <div class="panel"><h2>Backup</h2><p>Your log lives only on this phone. Save a copy to Files now and then. The backup includes your stamina log. The spreadsheet does not.</p><div class="row"><button class="btn" data-a="bk">Save backup</button><button class="btn" data-a="bkcopy">Copy backup</button><button class="btn" data-a="bkload">Load backup</button></div><input type="file" id="bkf" accept=".json,application/json,text/plain" hidden><details><summary>Or paste a backup</summary><textarea id="bkt" rows="3" aria-label="Paste backup text"></textarea><button class="btn wide" data-a="bkpaste">Load pasted backup</button></details></div>
 ${stopCard}</div></div>`}
function bodySet(o,d=today()){let b=st.body.find(x=>x.d===d);if(!b){b={d};st.body.push(b)}for(const k in o){if(o[k]===null)delete b[k];else b[k]=o[k]}if(Object.keys(b).length<2)st.body=st.body.filter(x=>x!==b);save()}
const RNG={kg:[30,250],rhr:[30,140],waist:[40,200],stair:[0,10]};
function readBody(src,keep){const o={};for(const k in RNG){if(!(k in src))continue;const raw=String(src[k]).trim();if(raw===''){if(!keep)o[k]=null;continue}const n=num(raw);if(n===null||n<RNG[k][0]||n>RNG[k][1])return{err:`Check ${CH[k][0].toLowerCase()}: ${raw}`};o[k]=Math.round(n*10)/10}return{o}}
function parseHealth(t){const g=re=>{const m=t.match(re);return m?num(m[1]):null},o={};const r=g(/(?:rhr|resting[^\d=:]*)\s*[=:]?\s*([\d.,]+)/i);let k=g(/(?:kg|weight)\s*[=:]\s*([\d.,]+)/i);if(k&&/(?:kg|weight)\s*[=:]\s*[\d.,]+\s*lb/i.test(t))k=Math.round(k*4.5359)/10;if(r)o.rhr=r;if(k)o.kg=k;return o}
async function saveFile(name,text,type,bin){let dl=null;if(window.claude?.use)try{dl=await Promise.race([claude.use('downloads'),new Promise(r=>setTimeout(()=>r(null),2500))])}catch(e){}
 const blob=new Blob([text],{type});if(dl){try{await dl.save({filename:name,data:blob});toast('Saved.');return}catch(e){}}
 if(self!==top||window.claude?.use){if(bin){toast('This works from the home screen version of the app.');return}copy(text,'Copied. Paste it into Notes or Files.');return}
 try{const f=new File([blob],name,{type});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return}}catch(e){if(e&&e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();toast('Saved as '+name)}
async function copy(t,m){try{await navigator.clipboard.writeText(t);toast(m)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}a.remove();toast(ok?m:'Copy did not work here.')}}
function load(t){try{const o=JSON.parse(t);if(!o||o.v!==1||!Array.isArray(o.logs)||!Array.isArray(o.body))throw 0;st={...FRESH(),...o};st.sm={...FRESH().sm,...st.sm};st.logs=st.logs.filter(l=>l&&/^\d{4}-\d\d-\d\d$/.test(l.d)&&DAYS[l.idx??3]);save();toast(`Loaded ${st.logs.length} sessions.`);draw()}catch(e){toast('That is not a workout backup.')}}
function setMode(m){if(m===st.mode)return;const t=today(),open=st.holds.find(h=>!h.to);if(st.start&&st.mode!=='normal'&&m==='normal'&&open)open.to=t;if(st.start&&st.mode==='normal'&&t>=st.start)st.holds.push({from:t});st.mode=m;save()}

// Half-typed form fields survive a tab change or a reload.
const DK='tw1-draft',drafts=()=>{try{return JSON.parse(sessionStorage.getItem(DK))||{}}catch(e){return{}}},keep=o=>{try{sessionStorage.setItem(DK,JSON.stringify(o))}catch(e){}};
function undraft(){const o=drafts();document.querySelectorAll('form[id]').forEach(f=>{for(const e of f.elements){const v=o[f.id+'.'+e.name];if(v!==undefined)e.type==='checkbox'?e.checked=v:e.value=v}})}
document.addEventListener('input',e=>{const t=e.target;if(t.form?.id&&t.name){const o=drafts();o[t.form.id+'.'+t.name]=t.type==='checkbox'?t.checked:t.value;keep(o)}});
// ---------- stamina ----------
let dr=null,drAsk=0;
const doneToday=()=>st.sm.done[today()]||0,since=n=>add(today(),-n);
function stamCard(){const d=STAM.dose(dw(),st.sm.adj),n=doneToday(),all=n>=d.times;return`<div class="panel ln"><div><h2>Stamina</h2><p class="sm">${all?'Done for today':`${n} of ${d.times} drills today, ${Math.round(STAM.secs(STAM.drill(dw(),st.sm.adj))/60)} minutes each`}</p></div><button class="btn${all?'':' main'}" data-a="stam">${all?'Open':n?'Next one':'Start'}</button></div>`}
const COL={in:'#2563eb',out:'#2563eb',lift:'#c2185b',quick:'#c2185b',go:'#0c8058',soft:'#0c8058',scan:'#7b3fb8'},BIG={in:1,lift:.92,quick:.84};
function ringV(){return`<div class="ring" id="ring"><div class="orb" id="orb"></div><div class="rt"><b id="rb"></b><span id="rs"></span></div></div><p class="rp" id="rp" role="status"></p><div class="row"><button class="btn main" data-a="drpause" id="rpb">Pause</button><button class="btn" data-a="drstop">Stop</button></div>`}
const ringBox=k=>`<div class="ringbox" id="rbox" data-k="${k}">${dr?ringV():`<button class="btn main wide" data-a="drill" data-k="drill">${doneToday()?'Do another round':'Start the drill'}</button>`}</div>`;
function ringDraw(){const b=$('#rbox');if(b){b.innerHTML=dr?ringV():`<button class="btn main wide" data-a="drill" data-k="drill">Start the drill</button>`}ringSet(1)}
function ringSet(first){const o=$('#orb');if(!o||!dr)return;const s=dr.segs[dr.i],left=Math.max(0,dr.run?dr.end-Date.now():dr.left);$('#rb').textContent=s.t;$('#rs').textContent=Math.max(1,Math.ceil(left/1000));$('#rp').textContent=s.x||`${s.part}, ${s.n} of ${s.of}`;$('#rpb').textContent=dr.run?'Pause':'Carry on';
 o.style.background=COL[s.k];if(calm){o.style.transform='scale(.9)';return}
 const z=BIG[s.k]||.62,ms=s.k==='in'||s.k==='out'?left:s.k==='go'?1400:s.k==='scan'?0:350;
 if(first){o.style.transition='none';o.style.transform=`scale(${s.k==='in'?.62:s.k==='out'?1:z})`;void o.offsetWidth}
 o.style.transition=`transform ${dr.run?ms:0}ms ${s.k==='in'||s.k==='out'?'linear':'ease-out'},background .3s`;if(dr.run)o.style.transform=`scale(${s.k==='scan'?.9:z})`}
function drill(k){if(st.act?.timer)st.act.timer.run=0;audio();drAsk=0;dr={k,segs:k==='scan'?STAM.scan:STAM.drill(dw(),st.sm.adj),i:-1,run:1};awake(true);ringDraw0();drNext();const e=$('#ring');if(e)e.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})}
function ringDraw0(){const b=$('#rbox');if(b)b.innerHTML=ringV()}
function drNext(){const s=dr.segs[++dr.i];if(!s)return drDone();const p=dr.segs[dr.i-1];dr.end=Date.now()+s.s*1000;say(s.x?s.t+'. '+s.x:(!p||p.part!==s.part?s.part+'. ':'')+s.t,s.s<3);ringSet(dr.i===0)}
function drPause(){if(!dr)return;if(dr.run){dr.left=dr.end-Date.now();dr.run=0;if(window.speechSynthesis)speechSynthesis.cancel()}else{audio();dr.run=1;dr.end=Date.now()+dr.left}ringSet(0)}
function drDone(){const k=dr.k;dr=null;beep(2);say('Done. Nice work.');if(k==='scan'){st.sm.scan.push(today());st.sm.scan=st.sm.scan.slice(-60)}else{st.sm.done[today()]=doneToday()+1;for(const d in st.sm.done)if(d<since(180))delete st.sm.done[d];drAsk=1}save();if(!st.act)awake(false);const y=scrollY;draw();scrollTo(0,y)}
setInterval(()=>{if(!dr||!dr.run)return;const l=dr.end-Date.now();if(l<=0)drNext();else{const e=$('#rs'),t=String(Math.ceil(l/1000));if(e&&e.textContent!==t)e.textContent=t}},100);
const askV=()=>drAsk?`<div class="say up"><p>Could you hold all 8 long ones?</p><div class="row" style="margin-top:8px"><button class="btn" data-a="fade" data-v="0">Yes</button><button class="btn" data-a="fade" data-v="1">They faded</button></div></div>`:'';
const ul=(a,svg=okSvg)=>`<ul class="cues">${a.map(t=>`<li>${svg}<span>${t}</span></li>`).join('')}</ul>`;
const findV=()=>`<details><summary>How to find the right muscle</summary>${ul(STAM.find)}<p class="sm">Do not practise by stopping your pee, except as a rare check.</p></details>`;
function stamStepV(a,y){const d=STAM.dose(a.w,st.sm.adj),f=y.id==='B'?'plank':'bridge';return`<h1>Mat work</h1><p class="sub">About 8 minutes. Your phone counts for you.</p><div class="stack two"><div class="stack" style="margin:0">
 <div class="panel"><h2>1. Breathe, lift, let go</h2><p>Today you hold each lift for <b>${d.hold} seconds</b>, ${d.pos==='standing'?'standing or lying down':d.pos}.</p>${ringBox('step')}${askV()}${findV()}</div><div class="pic">${demo('belly',{cap:1})}</div></div>
 <div class="stack" style="margin:0"><div class="panel"><h2>2. ${EX[f].n}, one easy set</h2><p>${f==='plank'?'Hold for 20 to 30 seconds and keep breathing. Stop when your shape slips.':'15 slow reps with no weight. Squeeze at the top, breathe out on the way up.'}</p></div><div class="pic">${demo(f)}</div>
 <div class="panel"><h2>3. Child\u2019s pose</h2>${ul(EX.childpose.cue)}${ul(EX.childpose.no,crossSvg)}<button class="btn wide" data-a="str" data-solo="2">Start 2 \u00d7 30 seconds</button></div><div class="pic">${demo('childpose')}</div></div></div>`}
function stamV(){const m=st.sm,w=dw(),d=STAM.dose(w,m.adj),n=doneToday(),sg=STAM.stages[m.stage-1],up=STAM.ready(m.prac,m.stage),wk=m.prac.filter(p=>p.d>since(7)).length,sc=m.scan.filter(x=>x>since(7)).length,last=m.prac.slice(-10),L=last[last.length-1];
 return`<h1>Stamina</h1><p class="sub">Breath, muscles and mind. About 10 minutes a day.</p><div class="stack">
 <div class="stack two" style="margin:0"><div class="panel"><h2>Daily drill</h2><p>Week ${w}: hold each lift for <b>${d.hold} seconds</b>, <b>${d.times} times a day</b>, ${d.pos}.</p><div class="dots" role="img" aria-label="${n} of ${d.times} done today">${Array.from({length:Math.max(d.times,n)},(_,i)=>`<i class="${i<n?'d':''}"></i>`).join('')}</div>${dr&&dr.k==='scan'?'':ringBox('drill')}${askV()}${findV()}</div><div class="pic">${demo('belly',{cap:1})}</div></div>
 <div class="stack two" style="margin:0"><div class="panel"><h2>Calm the mind</h2><p>A 5 minute body scan. It trains you to feel touch without rushing. Three times a week, or just before bed.</p><p class="sm">${sc} in the last 7 days</p>${dr&&dr.k==='scan'?`<div class="ringbox" id="rbox">${ringV()}</div>`:'<button class="btn wide" data-a="drill" data-k="scan">Start the body scan</button>'}</div>
 <div class="panel"><h2>Not running out of breath</h2><p>Sex is moderate exercise, about like a brisk uphill walk. Your easy cardio and heart days train exactly that, and your bridges, squats and planks build the hips and core.</p></div></div>
 <div class="panel"><h2>Control practice</h2><p>In private, 2 or 3 times a week. One stage at a time, never rushed.</p>
 <div class="stg">${STAM.stages.map((x,i)=>`<button data-a="stage" data-v="${i+1}" class="${i+1===m.stage?'on':''}" aria-label="Stage ${i+1}: ${x.n}">${i+1}</button>`).join('')}</div>
 ${up?`<p class="say up">Two good sessions in a row. Ready for stage ${m.stage+1}.</p>`:''}<h3>Stage ${m.stage}: ${sg.n}</h3>${ul(sg.how)}<p><b>Move on when:</b> ${sg.next}</p>${m.stage===1?'<p class="sm">Solo practice not for you? Go from stage 1 to stage 4 with your partner.</p>':''}
 <label class="f"><span>How in control did you feel? <b id="ctlv">${L?L.c:5}</b> of 10</span><input type="range" id="ctl" min="0" max="10" value="${L?L.c:5}"></label><button class="btn main wide" data-a="prac">Save this session</button>
 ${last.length?`<div class="cols ctl">${last.map(p=>`<div>${p.c}<i style="height:${Math.max(3,p.c*8)}%"></i></div>`).join('')}</div><p class="sm">Your last ${last.length>1?last.length+' sessions':'session'}, higher is more control. ${wk} in the last 7 days. <button class="lnk" data-a="pracdel">Remove the last one</button></p>`:''}</div>
 <div class="stack two" style="margin:0"><div class="panel"><h2>In the moment</h2>${ul(STAM.moment)}</div>
 <div class="stack" style="margin:0"><div class="panel"><h2>What to expect</h2><p>Weeks, not days. In one 12 week study, 33 of 40 men gained control with supervised pelvic floor training. It was small and had no comparison group, so treat it as a good sign, not a promise.</p><p>Doctors call it premature when it is nearly always within about a minute, or has dropped to about three minutes or less. It is common and treatable.</p></div>
 <div class="panel"><h2>See a doctor if</h2><ul class="ul">${STAM.doctor.map(t=>`<li>${t}</li>`).join('')}</ul><p>There are proven medicines, so ask at the same check-up. Never buy pills from informal sellers or unregulated websites, and ask a doctor or pharmacist before using numbing products.</p></div></div></div>
 <details class="panel"><summary>What this was checked against</summary><ul class="ul">${STAM.src.map(([t,u])=>`<li>${link(t,u,'')}</li>`).join('')}</ul><p class="sm">General guidance, not medical advice. Your stamina log stays on this phone and is left out of the spreadsheet.</p></details></div>`}
document.addEventListener('input',e=>{if(e.target.id==='ctl')$('#ctlv').textContent=e.target.value});

// ---------- watch ----------
function watchPanel(){if(typeof WATCH==='undefined')return'';return`<div class="panel"><h2>Apple Watch</h2><label class="chk"><input type="checkbox" data-c="watch"${st.watch?' checked':''}><span>I have an Apple Watch</span></label>${st.watch?`
 <p>Today's screen now has a <b>Send to my watch</b> button.</p><ol class="steps"><li>Tap it, choose <b>Save to Files</b>, then open the file and tap <b>Add to Workouts</b>.</li><li>On the watch open <b>Workout</b>, find Traditional Strength Training (or your cardio machine), tap the small menu and pick your session.</li><li>Finished a set? <b>Double-tap the watch screen.</b> It counts your rest and taps your wrist when it is over.</li><li>Tick your sets here as usual, so your weights keep moving up.</li></ol>
 <details><summary>Get the most from it</summary><ul class="ul"><li>Wear it snug, a finger above the wrist bone. Heart rate is most accurate on steady cardio and less so while gripping weights.</li><li>Wear it to bed or all day, and Health records your resting heart rate by itself.</li><li>Once a week, make a rest day walk an <b>Outdoor Walk</b> on the watch, brisk, 20 minutes. That gives you a Cardio Fitness score to watch climb.</li><li>On long easy cardio it buzzes if you leave your easy zone.</li><li>If a Matrix machine shows the Apple Watch logo, hold your watch near it to link them.</li></ul></details>
 <details><summary>The file will not open?</summary><p>Build it on the watch once: Workout, Traditional Strength Training, the menu, Custom, Add. Set Work to Open and Recovery to 90 seconds.</p></details>`:`<p><b>Which one?</b> The Apple Watch SE 3 does everything this plan needs, from AED 999. The Series 12, from AED 1,599, adds ECG, blood oxygen and a longer battery. Both need an iPhone 11 or newer.</p><p class="sm">Prices from December 2026. The plan works fine without a watch.</p>`}</div>`}
const uid=t=>{let h=[1,2,3,4].map(k=>{let x=2166136261^k*7919;for(const c of t)x=Math.imul(x^c.charCodeAt(0),16777619);return(x>>>0).toString(16).padStart(8,'0')}).join('');return`${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-8${h.slice(17,20)}-${h.slice(20,32)}`};
function watchFile(d,mach){const P=pos(d),y=DAYS[idxOf(d)],o=opt(),nm=`${y.n}, week ${P.raw}`;const p=y.type==='lift'?WATCH.lift(nm,y.ex.map(id=>({id,e:EX[id],...plan(id,d,o)})),easyMin(P.w,o),o.long&&o.stam):WATCH.cardio(nm,cardio(y.id,P.w,o),mach||'bike',Z());p.id=uid(nm+JSON.stringify(p));return{name:nm.replace(',','')+'.workout',bytes:WATCH.file(p)}}
function sendWatch(){const lastC=[...st.logs].reverse().find(l=>l.mach),f=watchFile(sel,lastC?.mach);saveFile(f.name,f.bytes,'application/octet-stream',1)}

// ---------- draw and events ----------
const V={today:todayV,plan:planV,progress:progressV,health:healthV,go:coach,stam:()=>stamOn()?stamV():(location.hash='today','')};let last='';
function draw(top){let k=location.hash.slice(1);if(!V[k])k='today';stopPace();$('#v').innerHTML=peek&&k==='today'?peekV():V[k]();document.querySelectorAll('.tabs a').forEach(a=>{const on=a.hash==='#'+(k==='stam'?'today':k);a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});drawBar();mount();undraft();if(dr&&!$('#ring')){dr=null;if(!st.act)awake(false)}if(k==='progress'){chart();const n=$('#sheet td.now');if(n)$('#sheet').scrollLeft=Math.max(0,n.offsetLeft-180)}if(top||k!==last)scrollTo(0,0);last=k}
addEventListener('hashchange',()=>{if(location.hash!=='#today')peek=null;draw()});
const A={
 day:b=>{sel=b.dataset.d;draw()},peek:b=>{peek=b.dataset.id;draw(1)},unpeek:()=>{peek=null;draw(1)},
 play:b=>{b.parentElement.querySelector('video').play()},start:begin,
 move:b=>{const i=+b.dataset.i;if(pos(sel).i===i)delete st.moved[sel];else st.moved[sel]=i;save();draw(1)},
 walk:b=>{st.logs.push({id:Date.now(),d:sel,idx:idxOf(sel),w:pos(sel).w,raw:pos(sel).raw,t:'walk',min:+b.dataset.m});save();toast('Walk saved.');draw()},
 safe:b=>{st.safe=b.dataset.v;const f=$('#setup');save();sel=st.start&&today()<st.start?st.start:today();if(f&&!st.start){f.querySelectorAll('[data-a=safe]').forEach(x=>x.classList.toggle('on',x===b))}else draw(1)},
 resafe:()=>{st.safe=null;save();sel=today();location.hash='today'},
 cleared:()=>{st.cleared=true;save();toast('Unlocked. Build up gently.');draw()},
 mode:b=>{setMode(b.dataset.v);draw()},
 close:()=>{stopPace();awake(false);if(st.act?.timer)st.act.timer.run=0;save();location.hash='today'},voice:()=>{st.voice=!st.voice;save();if(!st.voice&&window.speechSynthesis)speechSynthesis.cancel();const y=scrollY;draw();scrollTo(0,y)},
 ready:b=>{const a=st.act;if(a.ready!==b.dataset.v){a.ready=b.dataset.v;for(const k in a.ex)if(!a.ex[k].sets?.some(s=>s.ok))delete a.ex[k]}save();draw()},drop:()=>{st.act=null;save();location.hash='today'},
 mach:b=>{st.act.mach=b.dataset.v;save();draw()},
 next:()=>{st.act.step++;if(!EX[steps(st.act)[st.act.step]])restEnd=0;if(st.act.timer)st.act.timer.run=0;save();draw(1)},prev:()=>{st.act.step--;save();draw(1)},finish:()=>finish(),
 set:b=>tickSet(+b.dataset.i),feel:b=>{st.act.ex[slotNow()].feel=b.dataset.v;save();redrawSets()},
 swap:b=>{const x=st.act.ex[b.dataset.s];st.act.ex[b.dataset.s]=x.use?{}:{use:EX[b.dataset.s].alt};save();draw(1)},
 pace:b=>{if(pace){stopPace();return}const s=slotNow(),i=nextSet(),x=st.act.ex[s],r=+x.sets[Math.max(0,i)].r||1;startPace(cur(s),r,x.r.sec?r:0);b.textContent='Stop';scrollTo({top:0,behavior:calm?'auto':'smooth'})},
 plus:()=>{restEnd+=15000;drawBar()},norest:()=>{restEnd=0;drawBar()},str:b=>stretch(b),
 trun:b=>{const t=st.act.timer;audio();t.run=t.run?0:1;t.ts=Date.now();b.textContent=t.run?'Pause':'Carry on';if(t.run){awake(true);say(t.sec?'Carry on':'Nice and easy to warm up')}save()},
 tskip:()=>{const a=st.act,t=a.timer,s=segsOf(a);if(t.i<s.length){t.i++;t.left=s[t.i]?s[t.i][1]:0;t.ts=Date.now();if(!s[t.i])t.run=0}save();$('#clock').innerHTML=clockV()},
 wsend:sendWatch,stam:()=>{location.hash='stam'},drill:b=>drill(b.dataset.k),drpause:drPause,drstop:()=>{dr=null;awake(false);try{speechSynthesis.cancel()}catch(e){}ringDraw()},fade:b=>{st.sm.adj=b.dataset.v==='1'?Math.max(-6,st.sm.adj-2):Math.min(0,st.sm.adj+1);save();const y=scrollY;drAsk=0;draw();scrollTo(0,y);toast(b.dataset.v==='1'?'Next time the holds are 2 seconds shorter.':'Strong. Keep going.')},
 stage:b=>{st.sm.stage=+b.dataset.v;save();const y=scrollY;draw();scrollTo(0,y)},prac:()=>{const c=+$('#ctl').value;st.sm.prac.push({id:Date.now(),d:today(),s:st.sm.stage,c});save();const y=scrollY;draw();scrollTo(0,y);toast('Saved. Only on this phone.')},pracdel:()=>{st.sm.prac.pop();save();const y=scrollY;draw();scrollTo(0,y)},
 pw:b=>{pw=+b.dataset.w;const y=scrollY;draw();scrollTo(0,y)},
 del:b=>{if(b.dataset.sure){st.logs=st.logs.filter(l=>l.id!==+b.dataset.id);save();draw()}else{b.dataset.sure=1;b.textContent='Tap to confirm'}},all:()=>{showAll=true;draw()},
 csv:()=>saveFile('workout-log-'+today()+'.csv',csv(),'text/csv'),csvcopy:()=>copy(csv('\t'),'Copied. Paste it into a sheet.'),
 bk:()=>saveFile('workout-backup-'+today()+'.json',JSON.stringify(st),'application/json'),bkcopy:()=>copy(JSON.stringify(st),'Backup copied. Paste it into Notes.'),bkload:()=>$('#bkf').click(),bkpaste:()=>load($('#bkt').value),
 tap:()=>{const n=performance.now();if(taps.length&&n-taps[taps.length-1]>2500)taps=[];taps.push(n);const b=bpm();$('#tap').textContent=b?`${b} beats a minute (${taps.length} taps)`:`Keep going: ${taps.length}`;$('#tapsave').disabled=taps.length<15},
 tapreset:()=>{taps=[];$('#tap').textContent='Tap on each beat';$('#tapsave').disabled=true},
 tapsave:()=>{const b=bpm();if(b<30||b>200){toast('That does not look right. Try again.');return}bodySet({rhr:b});taps=[];toast(`Resting heart rate ${b} saved.`);draw()},
 hpaste:async()=>{try{const t=await navigator.clipboard.readText();$('#hin').value=t.slice(0,300);healthIn()}catch(e){$('#hin').focus();toast('Press and hold in the box, then tap Paste.')}},hsave:()=>healthIn()
};
function healthIn(){const o=parseHealth($('#hin').value);if(!Object.keys(o).length){toast('No numbers found. It should look like rhr=72 kg=83.5');return}const r=readBody(o,1);if(r.err){toast(r.err);return}bodySet(r.o);toast('Saved: '+Object.entries(r.o).map(([k,v])=>`${CH[k][0].toLowerCase()} ${v}`).join(', '));draw()}
const bpm=()=>{if(taps.length<6)return 0;return Math.round(60000*(taps.length-1)/(taps[taps.length-1]-taps[0]))};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled){A[b.dataset.a](b)}});
document.addEventListener('input',e=>{const t=e.target,c=t.dataset?.c,a=st.act;if(!c)return;
 if(c==='k'||c==='r'){const b=a.ex[t.dataset.s],i=+t.dataset.i,v=num(t.value);if(v===null||v<0)return;b.sets[i][c]=v;for(let j=i+1;j<b.sets.length;j++)if(!b.sets[j].ok){b.sets[j][c]=v;const q=$('#'+c+j);if(q)q.value=v}save()}
 else if(/^(min|hr|hr1|rpe|note)$/.test(c)){a[c]=t.value;save()}});
document.addEventListener('change',e=>{const t=e.target,c=t.dataset?.c;if(t.id==='bkf'&&t.files[0]){t.files[0].text().then(load);return}
 if(c==='lv'){const b=st.act.ex[t.dataset.s];b.lv=+t.value;save();const w=$('.demo');if(w&&cur(t.dataset.s)==='pushup')showLevel()}
 if(c==='watch'){st.watch=t.checked;save();const y=scrollY;draw();scrollTo(0,y)}if(c==='walk'){st.act.walk=t.checked;save()}if(c==='cleared'){st.cleared=t.checked;save();draw()}if(c==='chart'){chartK=t.value;const y=scrollY;draw();scrollTo(0,y)}});
document.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),g=k=>String(f.get(k)??'').trim();
 if(e.target.id==='body'){const r=readBody(Object.fromEntries(f));if(r.err){toast(r.err);return}bodySet(r.o);keep({});toast('Saved.');const y=scrollY;draw();scrollTo(0,y);return}
 const age=g('age')?num(g('age')):'';if(age!==''&&!(age>=16&&age<=90)){toast('Check your age.');return}
 if(!/^\d{4}-\d\d-\d\d$/.test(g('start'))){toast('Pick your first day.');return}
 if(e.target.id==='setup'){if(!st.safe){toast('Answer the safety check first.');scrollTo(0,0);return}const r=readBody({kg:g('kg'),rhr:g('rhr')},1);if(r.err){toast(r.err);return}if(Object.keys(r.o).length)bodySet(r.o);st.cleared=f.get('cleared')==='on'}
 st.age=age;st.goal=g('goal')?num(g('goal')):'';if(st.start!==g('start')){st.start=g('start');if(e.target.id==='prof')st.moved={}}if(e.target.id==='prof'){st.len=+g('len')||90;if(typeof STAM!=='undefined')st.stam=f.get('stam')==='on'}sel=st.start>today()?st.start:today();save();keep({});toast('Saved.');location.hash==='#today'||!location.hash?draw(1):e.target.id==='setup'?location.hash='today':draw()});
function showLevel(){const b=$('.demo'),s=slotNow();if(!b||cur(s)!=='pushup')return;const id=st.act.ex[s].lv===3?'pushupfloor':'pushup',v=b.querySelector('video');if(ready){v.src=clipURL(id);v.poster=poster(id);v.play().catch(()=>{})}}
if(st.start&&today()<st.start)sel=st.start;
let day=today();setInterval(()=>{if(today()!==day){day=today();if(!st.act){sel=st.start&&day<st.start?st.start:day;if(/^#(today|)$/.test(location.hash))draw()}}},30000);
let rw;addEventListener('resize',()=>{clearTimeout(rw);rw=setTimeout(chart,150)});
if(location.hash==='#go'&&!st.act)location.hash='today';
if(st.act?.timer)st.act.timer.run=0;
draw();requestAnimationFrame(tick);if(window.CLIPS)clipsReady();
if('serviceWorker'in navigator&&/github\.io$|^localhost$/.test(location.hostname)&&self===top)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
