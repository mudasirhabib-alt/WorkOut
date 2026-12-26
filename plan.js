// The training plan: exercises, 12 weeks of targets, and the rules that decide the next weight.
// No personal data lives here. Your logs stay in your phone's storage.
const MAYO='https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/',YT='https://www.youtube.com/watch?v=',NASM='https://www.nasm.org/resource-center/exercise-library/';
const STRETCH=['Mayo Clinic: stretching guide','https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/stretching/art-20546848'];

/* k = kind: main, light (main lift kept at 8+ reps), acc, body, hold (seconds), side (reps per side, no weight), lunge (reps per side + weight), calf
   t = clip timing in seconds: effort, hold, return, hold.  top = the rep naturally starts at the top, so counting begins on the way down
   mv = how much one set trains each muscle (1 = main, .5 = helper) */
const EX={
legpress:{n:'Leg press',kit:'Leg Press machine',k:'main',first:40,step:5,inc:5,mv:{Quads:1,Glutes:.5,Calves:.5},t:[1.2,.3,2.4,.3],go:['Push','Slowly back'],
 set:'Back and hips flat on the pad. Feet hip to shoulder width, middle of the plate. Seat set so your knees start at about a right angle.',
 cue:['Push through your whole foot','Knees point the same way as your toes','Stop just before your knees lock'],
 no:['Hips lifting off the pad','Knees falling inward','Going deeper than a right angle'],easy:'Move the seat back a notch so your knees bend less.',alt:'goblet',
 v:[['Mayo Clinic',MAYO+'leg-press/vid-20084684'],['Matrix: this machine',YT+'N0YZqgGL_tU']]},
chestpress:{n:'Chest press',kit:'Chest Press machine',k:'main',first:20,step:2.5,inc:2.5,mv:{Chest:1,Shoulders:.5,Arms:.5},t:[1.2,.35,2.3,.35],go:['Push','Slowly back'],
 set:'Seat height so the handles sit at mid-chest, never above your shoulders. Feet flat.',
 cue:['Shoulder blades back and down on the pad','Push smoothly, wrists straight','Stop just before your elbows lock'],
 no:['Shrugging your shoulders','Elbows going far behind your body','Letting the weights slam'],easy:'Use the forward start setting, or go lighter.',alt:'incline',
 v:[['Mayo Clinic',MAYO+'chest-press/vid-20084687'],['Matrix: this machine',YT+'IioHb4etulU']]},
row:{n:'Seated row',kit:'Diverging Seated Row machine',k:'main',hs:3,first:25,step:2.5,inc:2.5,mv:{Back:1,Arms:.5},t:[1.2,.35,2.3,.35],go:['Pull','Slowly forward'],
 set:'Chest on the pad, arms just reach the handles. Feet flat.',
 cue:['Pull your elbows back, not your hands','Squeeze your shoulder blades for a moment','Chest stays on the pad'],
 no:['Leaning back to swing the weight','Shoulders creeping up to your ears'],easy:'Go lighter and hold the squeeze.',alt:'pulldown',
 v:[['Mayo Clinic',MAYO+'seated-row/vid-20084688'],['Matrix: this machine',YT+'7wQ1-7qsKhM']]},
legcurl:{n:'Seated leg curl',kit:'Seated Leg Curl machine',k:'acc',first:20,step:2.5,inc:2.5,mv:{Hamstrings:1},t:[1.2,.4,2.4,.3],go:['Curl','Slowly up'],
 set:'Knees level with the machine\u2019s pivot. Ankle pad just above your heels, thigh pad snug.',
 cue:['Curl your heels under the seat','Pause for a moment','Take 2 to 3 seconds on the way up, and stop just before your knees are straight'],
 no:['Hips lifting off the seat','Letting the pad snap back'],easy:'Shorten the range a little and go lighter.',alt:'bridge',
 v:[['Mayo Clinic',MAYO+'seated-hamstring-curl/vid-20084685'],['Matrix: this machine',YT+'FQvMkQQxX6U']]},
pushup:{n:'Push-up',kit:'Bodyweight, on a bar or bench',k:'body',mv:{Chest:1,Shoulders:.5,Arms:.5,Core:.5},t:[1.2,.25,2.2,.3],top:1,go:['Push up','Lower'],
 levels:['Bar at waist height','Bar at mid-thigh','Bench height','On the floor'],
 set:'Hands a little wider than your shoulders. The higher the bar, the easier it is.',
 cue:['One straight line from head to heels','Tummy and glutes tight','Elbows angled back, not straight out'],
 no:['Hips sagging or sticking up','Head dropping forward'],easy:'Use a higher bar.',alt:'chestpress',
 v:[['PureGym',YT+'yAbg3_pJKvw'],['Mayo Clinic: from the knees',MAYO+'modified-pushup/vid-20084674']]},
plank:{n:'Plank',kit:'Bodyweight, mat',k:'hold',mv:{Core:1},t:[4],go:['Hold still, keep breathing'],
 set:'Elbows under your shoulders, forearms flat, feet hip-width.',
 cue:['Straight line from head to heels','Tuck your hips under and brace your tummy','Breathe slowly the whole time'],
 no:['Holding your breath','Lower back sagging'],easy:'Drop your knees to the mat.',alt:'deadbug',
 v:[['PureGym',YT+'q4rDeHYMcIg'],['PureGym: knee version',YT+'iDSHokfXqyA']]},
goblet:{n:'Goblet squat to bench',kit:'One dumbbell and a bench',k:'light',first:8,step:2,inc:2,mv:{Quads:1,Glutes:1},t:[1.3,.25,2.4,.3],top:1,go:['Stand up','Sit back slowly'],
 set:'Hold the dumbbell upright against your chest. Feet a little wider than your hips, toes slightly out.',
 cue:['Sit back to the bench, touch it lightly','Chest up, whole foot on the floor','Knees follow your toes'],
 no:['Dropping onto the bench','Heels lifting','Knees falling inward'],easy:'Use a higher bench, or no weight.',alt:'legpress',
 v:[['PureGym',YT+'zBV3ceGyAxw']]},
pulldown:{n:'Lat pulldown',kit:'Lat Pulldown machine',k:'main',first:30,step:2.5,inc:2.5,mv:{Back:1,Arms:.5},t:[1.2,.35,2.3,.35],go:['Pull down','Slowly up'],
 set:'Thighs snug under the pad. Hands a little wider than your shoulders.',
 cue:['Pull your elbows down to your ribs','Bring the bar towards your upper chest, and stop where your elbows stop','Lean back only slightly'],
 no:['Pulling behind your neck','Swinging your body'],easy:'Go lighter and pause at the bottom.',alt:'pullup',
 v:[['Mayo Clinic',MAYO+'lat-pull-down/vid-20084683'],['Matrix: this machine',YT+'osJJtKgIR0o']]},
shoulder:{n:'Shoulder press',kit:'Shoulder Press machine',k:'acc',first:10,step:2.5,inc:2.5,mv:{Shoulders:1,Arms:.5},t:[1.2,.35,2.3,.35],go:['Press up','Slowly down'],
 set:'Seat height so the handles start level with your shoulders. Back on the pad.',
 cue:['Ribs down, back flat on the pad','Press up without shrugging','Lower to shoulder level'],
 no:['Arching your lower back','Locking your elbows hard','Pushing through a pinch in your shoulder'],easy:'Use the grip where your palms face each other.',alt:'incline',
 v:[['PureGym',YT+'GcY6TZxfS0k'],['Matrix: this machine',YT+'-v59LPTBk3M']]},
bridge:{n:'Glute bridge',kit:'Bodyweight, mat',k:'acc',first:0,step:2.5,inc:5,mv:{Glutes:1,Hamstrings:.5},t:[1.1,.9,1.9,.3],go:['Lift','Lower'],
 set:'Lie on your back, feet flat and hip-width, knees bent. Your shins should be upright at the top.',
 cue:['Push through your heels','Squeeze your glutes at the top','Shoulders, hips and knees in one line'],
 no:['Arching your lower back to go higher','Pushing off your toes'],easy:'Lift only as high as feels smooth.',alt:'legcurl',addT:'Rest a dumbbell on your hips when you add weight.',
 v:[['PureGym',YT+'tqp5XQPpTxY']]},
facepull:{n:'Face pull',kit:'Functional Trainer cable, rope',k:'acc',first:10,step:2.5,inc:2.5,mv:{Shoulders:1,Back:.5},t:[1.1,.6,2.1,.3],go:['Pull','Slowly forward'],
 set:'Rope at about eye height. Step back until the cable is tight, knees soft.',
 cue:['Pull the rope towards your face','Elbows high and wide','Squeeze behind your shoulders'],
 no:['Leaning back','Going heavy and jerking it'],easy:'Go lighter. This one is about control.',alt:'row',altT:'The Rear Delt-Fly machine works too.',
 v:[['NASM: guide and video',NASM+'face-pull']]},
deadbug:{n:'Dead bug',kit:'Bodyweight, mat',k:'side',mv:{Core:1},t:[1.4,.4,1.5,.25],two:1,go:['Reach out','Come back'],
 set:'On your back, arms up, knees over your hips.',
 cue:['Lower back stays pressed to the mat','Opposite arm and leg reach away','Move slowly'],
 no:['Lower back lifting off','Rushing'],easy:'Move only your legs, one at a time.',alt:'plank',
 v:[['PureGym',YT+'9RK9UUgKIQE']]},
rdl:{n:'Dumbbell Romanian deadlift',kit:'Two dumbbells',k:'light',first:8,step:2,inc:2,each:1,mv:{Hamstrings:1,Glutes:.5},t:[1.3,.3,2.6,.3],top:1,go:['Stand tall','Hips back'],
 set:'Stand tall, a dumbbell in each hand, knees slightly bent.',
 cue:['Push your hips back like closing a car door','Weights slide close to your legs','Stop at mid-shin, or when your hamstrings feel tight'],
 no:['Rounding your back','Turning it into a squat','Looking up'],easy:'Stop at knee height.',alt:'legcurl',
 v:[['NASM: guide and video',NASM+'dumbbell-romanian-deadlift']]},
incline:{n:'Incline dumbbell press',kit:'Bench at 30 degrees, two dumbbells',k:'main',first:8,step:2,inc:2,each:1,mv:{Chest:1,Shoulders:.5,Arms:.5},t:[1.2,.35,2.3,.35],go:['Press up','Slowly down'],
 set:'Bench at about 30 degrees. Rest the dumbbells on your thighs, then lie back.',
 cue:['Shoulder blades squeezed together','Weights come down beside your upper chest','Elbows angled in, not straight out'],
 no:['Bouncing at the bottom','Dropping the weights at the end'],easy:'Go lighter, or use the chest press machine.',alt:'chestpress',
 v:[['PureGym',YT+'oZVCBM9f8Eo']]},
pullup:{n:'Assisted pull-up',kit:'Dip/Chin Assist machine',k:'main',hs:3,first:50,step:5,inc:5,inv:1,mv:{Back:1,Arms:.5},t:[1.4,.3,2.6,.35],go:['Pull up','Lower slowly'],
 set:'Set the weight first: more weight means more help. Stand on the steps, hold the handles, then kneel on the pad one knee at a time. Get off the same way, because the pad springs up.',
 cue:['Pull your elbows down to your pockets','Chest up towards the bar','Lower all the way under control'],
 no:['Kicking or swinging','Dropping fast at the end'],easy:'Add more help on the stack.',alt:'pulldown',
 v:[['PureGym',YT+'wFj808u2HWU'],['Matrix: this machine',YT+'q5wPdEZfcoQ']]},
splitsquat:{n:'Split squat, holding on',kit:'Rack or rail for balance',k:'lunge',first:0,step:2,inc:4,mv:{Quads:1,Glutes:1},t:[1.3,.25,2.4,.3],top:1,go:['Push up','Lower'],
 set:'Long step forward, feet hip-width apart as if on train tracks. One hand on the rack the whole time. Weaker side first.',
 cue:['Drop straight down, like a lift','Front foot flat, push through it','Go only as low as feels smooth'],
 no:['Front knee falling inward','Locking the knee at the top','Bouncing the back knee on the floor'],easy:'Go half as deep.',alt:'legpress',altT:'If a knee complains, use the Hip Abductor machine instead.',addT:'Hold a dumbbell in your free hand when you add weight.',
 v:[['PureGym',YT+'rlvpaDkc76g']]},
calf:{n:'Calf raise',kit:'Step, holding a rail',k:'calf',first:0,step:2,inc:4,mv:{Calves:1},t:[1,.7,2.2,.4],go:['Rise','Lower slowly'],
 set:'Balls of your feet on the step, heels free. Hold the rail.',
 cue:['Rise as high as you can','Pause at the top','Lower until you feel a stretch'],
 no:['Bouncing','Rolling onto your little toes'],easy:'Do it flat on the floor.',alt:null,altT:'The Calf Press machine is the same move sitting down.',addT:'Hold a dumbbell in one hand when you add weight.',
 v:[['PureGym',YT+'Zep-wKHWkNM']]},
birddog:{n:'Bird dog',kit:'Bodyweight, mat',k:'side',mv:{Core:1,Glutes:.5},t:[1.4,.8,1.5,.25],two:1,go:['Reach long','Come back'],
 set:'Hands under your shoulders, knees under your hips.',
 cue:['Opposite arm and leg reach long','Hips stay level','Pause, then switch'],
 no:['Twisting or arching your back','Kicking the leg high'],easy:'Lift only the leg.',alt:'deadbug',
 v:[['Michigan Medicine','https://uofmhealth.org/health-library/abo6321'],['ACE: photos and steps','https://www.acefitness.org/resources/everyone/exercise-library/14/bird-dog/']]},
hipflexor:{n:'Hip flexor stretch',kit:'Mat',k:'str',t:[1.6,3,1.4,.3],go:['Ease in','Ease out'],set:'Kneel on something soft, other foot in front.',cue:['Tuck your hips under','Move your hips forward until the front of the thigh stretches'],no:['Arching your back'],v:[STRETCH]},
hamstretch:{n:'Hamstring stretch',kit:'Low step or bench',k:'str',t:[1.6,3,1.4,.3],go:['Lean in','Ease out'],set:'Heel on a low step, toes up, knee soft.',cue:['Back straight, tip forward from your hips','Stop at a gentle pull'],no:['Bouncing','Rounding your back'],v:[STRETCH]},
cheststretch:{n:'Chest stretch',kit:'Post or door frame',k:'str',t:[1.6,3,1.4,.3],go:['Turn away','Ease back'],set:'Forearm on a post, elbow at shoulder height.',cue:['Step through and turn away gently, staying upright','Lower your elbow a little if the shoulder complains'],no:['Pushing into shoulder pain'],v:[STRETCH]},
belly:{n:'Belly breathing',kit:'Mat',k:'str',t:[4,.2,5.6,.3],caps:['Breathe in, belly rises','Breathe in, belly rises','Breathe out, long and slow','Breathe out, long and slow'],go:['Breathe in','Breathe out'],set:'On your back, knees bent, one hand on your belly and one on your chest.',cue:['Belly rises, chest stays still','In through your nose for 4, out for 6'],no:['Forcing it. If you feel dizzy, breathe normally'],v:[['Imperial College Healthcare NHS','https://imperial.nhs.uk/-/media/website/patient-information-leaflets/physiotherapy/overactive-pelvic-floor.pdf']]},
childpose:{n:'Child\u2019s pose',kit:'Mat',k:'str',t:[2.2,3.4,1.9,.4],go:['Sit back','Ease up'],set:'Hands and knees. Sit your hips back towards your heels, arms long.',cue:['Breathe into your belly and lower back','Let everything between your hips go soft'],no:['Pushing into knee pain: put a cushion behind your knees'],v:[['Imperial College Healthcare NHS','https://imperial.nhs.uk/-/media/website/patient-information-leaflets/physiotherapy/overactive-pelvic-floor.pdf']]},
bike:{n:'Upright bike',kit:'Matrix upright or recumbent bike',k:'cardio',t:[1],go:['Smooth, steady circles'],set:'Seat level with your hip bone when you stand beside it.',cue:['Knee almost straight at the bottom, never locked','Shoulders relaxed','Light, quick pedalling, about 60 to 80 turns a minute'],no:['Hips rocking: the seat is too high'],v:[['HSS: set up the bike','https://www.hss.edu/health-library/move-better/set-up-exercise-bike']]},
walk:{n:'Incline walk',kit:'Matrix treadmill',k:'cardio',t:[1.15],go:['Walk tall, breathe easy'],set:'Clip the safety key to your shirt. Start flat and slow.',cue:['Raise the incline before the speed','Stand tall, let your arms swing','Change one thing at a time'],no:['Hanging on to the rails'],v:[['PureGym: treadmill guide','https://www.puregym.com/blog/the-beginners-guide-to-the-treadmill/']]}
};

const DAYS=[
 {id:'A',n:'Full Body A',s:'Legs, chest and back',c:'a',type:'lift',ex:['legpress','chestpress','row','legcurl','pushup','plank']},
 {id:'E',n:'Easy cardio',s:'Steady heart work, then stretch',c:'e',type:'cardio',ex:['hipflexor','hamstretch','cheststretch']},
 {id:'B',n:'Full Body B',s:'Legs, back and shoulders',c:'b',type:'lift',ex:['goblet','pulldown','shoulder','bridge','facepull','deadbug']},
 {id:'R',n:'Rest day',s:'Muscles repair today',c:'r',type:'rest',ex:[]},
 {id:'C',n:'Full Body C',s:'Hamstrings, chest and back',c:'c',type:'lift',ex:['rdl','incline','pullup','splitsquat','calf','birddog']},
 {id:'H',n:'Heart day',s:'Make your heart stronger',c:'h',type:'cardio',ex:[]},
 {id:'R',n:'Rest day',s:'Muscles repair today',c:'r',type:'rest',ex:[]}
];
const PHASE={
 learn:{n:'Learn',t:'Light weights, perfect form. Finish every set with about 4 good reps left.'},
 build:{n:'Build',t:'The third set arrives in steps: big lifts in week 3, everything in week 4. Finish with 2 to 3 good reps left.'},
 easy:{n:'Easy week',t:'Fewer sets, lighter weights. This is when your body catches up, so do not skip it.'},
 strong:{n:'Stronger',t:'Heavier on the big lifts, fewer reps. Always keep 2 good reps in the tank.'},
 heavy:{n:'Strongest',t:'Four short, heavy sets on the big machines. Longer rests. Still 2 reps in the tank.'},
 test:{n:'Easy and re-test',t:'A light week. Lift your week 3 weight again and see how many more reps you get.'}
};
const phaseOf=(w,cleared=true)=>{const p=w<=2?'learn':w<=5?'build':w===6?'easy':w<=9?'strong':w<=11?'heavy':'test';return p==='heavy'&&!cleared?'strong':p};
const RIR={learn:4,build:3,easy:5,strong:2,heavy:2,test:2};
//        sets, low, high, rest seconds
const RX={
 main: {learn:[2,10,12,75],build:[3,10,12,90],easy:[2,8,10,75],strong:[3,6,8,120],heavy:[4,5,6,120],test:[2,8,10,120]},
 light:{learn:[2,10,12,75],build:[3,10,12,90],easy:[2,8,10,75],strong:[3,8,10,105],heavy:[3,8,10,105],test:[2,8,10,90]},
 acc:  {learn:[2,10,12,60],build:[3,10,12,75],easy:[2,8,10,60],strong:[3,10,12,75],heavy:[2,10,12,75],test:[2,8,10,60]},
 calf: {learn:[2,10,12,60],build:[3,12,15,60],easy:[2,10,12,60],strong:[3,12,15,60],heavy:[2,12,15,60],test:[2,10,12,60]},
 body: {learn:[2,6,8,75],build:[3,8,12,75],easy:[2,6,8,60],strong:[3,8,12,75],heavy:[2,8,12,75],test:[2,6,8,60]},
 lunge:{learn:[2,6,8,75],build:[3,8,10,75],easy:[2,6,8,60],strong:[3,8,10,75],heavy:[2,8,10,75],test:[2,6,8,60]},
 side: {learn:[2,5,6,45],build:[3,6,8,45],easy:[2,5,6,45],strong:[3,8,10,45],heavy:[2,8,10,45],test:[2,5,6,45]},
 hold: {learn:[2,15,20,45],build:[3,20,30,45],easy:[2,15,20,45],strong:[3,30,45,60],heavy:[2,45,60,60],test:[2,20,30,45]},
 str:  {any:[2,30,30,10]}
};
/* o: {cleared, tired, fasting} */
function rx(id,w,o={}){
 const e=EX[id];if(e.k==='str')return{sets:2,lo:30,hi:30,rest:10,rir:0,side:1,sec:1,phase:'any'};
 const p=phaseOf(w,o.cleared!==false),[s,lo,hi,rest]=RX[e.k][p];
 let sets=p==='heavy'&&e.hs||s,rir=RIR[p];
 if(w===3&&!/main|light/.test(e.k))sets=2; // the jump from 2 to 3 sets is spread over two weeks
 if(o.fasting){sets=Math.min(2,sets);rir=Math.max(3,rir)}
 if(o.tired){sets=Math.max(1,sets-1);rir++}
 return{sets,lo,hi,rest,rir,phase:p,side:/side|lunge/.test(e.k)?1:0,sec:e.k==='hold'?1:0};
}
const rxText=(id,r)=>`${r.sets} \u00d7 ${r.lo===r.hi?r.hi:r.lo+' to '+r.hi}${r.sec?' sec':''}${r.side?' each side':r.sec?'':' reps'}`;

/* Cardio: list of [label, seconds, zone] with zones easy, brisk, hard */
const STEADY=[25,25,30,30,35,25,35,35,40,45,45,25];
function cardio(kind,w,o={}){
 const m=60,out=[],rep=(n,a,b)=>{for(let i=1;i<=n;i++){out.push([a[0],a[1]*m,a[2],`${i} of ${n}`]);out.push([b[0],b[1]*m,b[2],''])}};
 const steady=n=>{out.push(['Warm up',5*m,'easy','']);out.push(['Steady',(n-8)*m,'easy','']);out.push(['Cool down',3*m,'easy',''])};
 if(kind==='E'||o.fasting||o.tired){const n=kind==='E'?STEADY[w-1]:25;steady(o.fasting||o.tired?Math.min(25,n):n);return out}
 if(w<=2||w===6||w===12){steady(w===12?20:25);return out}
 out.push(['Warm up',(w>=7?8:5)*m,'easy','']);
 if(w<=5)rep(w+3,['Brisk',1,'brisk'],['Easy',2,'easy']);
 else if(o.cleared===false)rep(6,['Brisk',2,'brisk'],['Easy',2,'easy']);
 else if(w<=8)rep(4,['Hard',2,'hard'],['Easy',2,'easy']);
 else if(w===9)rep(4,['Hard',3,'hard'],['Easy',3,'easy']);
 else rep(4,['Hard',4,'hard'],['Easy',3,'easy']);
 out.push(['Cool down',5*m,'easy','']);return out;
}
const total=segs=>Math.round(segs.reduce((a,s)=>a+s[1],0)/60);
const hardMin=segs=>Math.round(segs.filter(s=>s[2]==='hard').reduce((a,s)=>a+s[1],0)/60);

/* The 90 minute lifting day adds easy cardio after the weights (never more heavy sets) and 8 minutes of stamina work on the mat */
const EASY=[10,10,10,15,15,10,15,15,20,20,20,10];
const easyMin=(w,o={})=>!o.long?0:o.tired||o.fasting?10:EASY[w-1];
/* Session length in minutes: warm-up 8, sets + rests, a minute and a half to move between machines, stretch 4 */
function minutes(day,w,o={}){
 if(day.type==='rest')return 0;
 if(day.type==='cardio')return total(cardio(day.id,w,o))+(day.ex.length?8:0);
 let s=0;for(const id of day.ex){const r=rx(id,w,o),e=EX[id],rep=e.t.reduce((a,b)=>a+b,0);const work=r.sec?r.hi:r.hi*rep*(e.two?1:r.side?2:1);s+=r.sets*(work+r.rest)+90}
 return Math.round((s/60+12+easyMin(w,o)+(o.long&&o.stam?8:0))/5)*5;
}
const MUSCLES=['Quads','Glutes','Hamstrings','Calves','Chest','Back','Shoulders','Arms','Core'];
function weekSets(w,o){const t={};MUSCLES.forEach(m=>t[m]=DAYS.map(d=>d.type!=='lift'?0:d.ex.reduce((a,id)=>a+(EX[id].mv[m]||0)*rx(id,w,o).sets,0)));return t}

/* Heart zones. Max = 208 - 0.7 x age (Tanaka), easy and brisk use heart-rate reserve, hard uses 77 to 90% of max */
function zones(age,rhr){
 if(!age||!rhr)return null;const mx=Math.round(208-.7*age),h=mx-rhr,p=f=>Math.round(rhr+f*h);
 return{max:mx,easy:[p(.4),p(.5)],brisk:[p(.5),p(.6)],hard:[Math.round(.77*mx),Math.round(.9*mx)]};
}

/* What to lift today. hist = newest first [{d,w,light,r:{lo,hi,sets},sets:[{k,r,ok}],feel,lv}], gap = days since any lifting session */
const rnd=(v,s)=>Math.round(v/s)*s;
function suggest(id,r,hist,gap,o={}){
 const e=EX[id],H=hist.filter(h=>h.sets.some(s=>s.ok)&&!h.light),L=H[0],P=H[1];
 const noK=/body|side|hold/.test(e.k),inv=e.inv?-1:1;
 const ok=h=>h.sets.filter(s=>s.ok),full=(h,hi)=>ok(h).length>=h.r.sets&&ok(h).every(s=>s.r>=Math.min(hi,h.r.hi));
 const kOf=h=>Math[e.inv?'min':'max'](...ok(h).map(s=>+s.k||0));
 if(hist[0]?.feel==='pain'){const src=ok(hist[0]).length?hist[0]:L,q=src?kOf(src):e.first;return{k:noK?null:e.inv?Math.min(80,q+15):rnd(q*.7,e.step),r:r.lo,lv:Math.max(0,(L?.lv||0)-1),pain:1,txt:'This one hurt last time. Swap it or skip it today. If the pain comes back or lasts, see a physio or doctor.'}}
 if(!hist.length||!L){
  const k=noK?null:e.first;
  return{k,r:r.sec?r.lo:r.hi,lv:0,txt:noK?(e.levels?`Start with the easiest version: ${e.levels[0].toLowerCase()}.`:'First time: go slow and keep the shape clean.')
   :e.inv?`First time: set about ${k} kg of help. Finish feeling you could do ${r.rir} more.`
   :k?`First time: try ${k} kg${e.each?' in each hand':''}. Finish feeling you could do ${r.rir} more.`:'First time: no weight, just your body.'};
 }
 const k=noK?null:kOf(L),lv=L.lv||0,back=f=>{if(k===null)return null;if(!k)return 0;return e.inv?Math.min(80,rnd(k/f,e.step)):Math.max(0,rnd(k*f,e.step))};
 const best=Math.max(...ok(L).map(s=>s.r));
 if(gap>10)return{k:back(.9),r:r.sec?r.lo:r.lo,lv:Math.max(0,lv-(e.levels?1:0)),txt:'It has been a while, so start lighter today and build back.'};
 if(r.phase==='easy')return{k:back(.8),r:r.lo,lv,txt:'Easy week: lighter on purpose. It should feel almost too easy.'};
 if(r.phase==='test'){
  const b=H.filter(h=>h.w===3).pop();
  if(/main|light/.test(e.k)&&b)return{k:kOf(b),r:Math.max(...ok(b).map(s=>s.r)),lv,test:1,txt:`Re-test: ${kOf(b)} kg, the same as week 3. Count your clean reps and stop with 2 left.`};
  return{k:back(.8),r:r.lo,lv,txt:'Light week. Smooth, clean reps.'};
 }
 if(o.tired)return{k:back(.9),r:r.lo,lv,txt:'Tired today, so one set less and a bit lighter. Still counts.'};
 const start=r.sec||noK?Math.min(r.hi,Math.max(r.lo,best)):r.lo;
 const up=why=>{
  if(r.sec)return{k,r:Math.min(r.hi,best+10),lv,up:1,txt:`${why} Hold ${Math.min(r.hi,best+10)} seconds today.`};
  if(e.levels)return lv<e.levels.length-1?{k,r:r.lo,lv:lv+1,up:1,txt:`${why} Next level: ${e.levels[lv+1].toLowerCase()}.`}:{k,r:r.hi,lv,txt:`${why} Take 3 seconds on the way down.`};
  if(noK)return best<r.hi?{k,r:Math.min(r.hi,best+2),lv,up:1,txt:`${why} Add a couple of reps.`}:{k,r:r.hi,lv,txt:`${why} Now make each rep slower.`};
  const n=Math.max(0,k+inv*e.inc);
  if(e.inv&&n===k)return{k,r:r.hi,lv,txt:`${why} You are doing them with no help!`};
  return{k:n,r:r.lo,lv,up:1,txt:e.inv?`${why} Take off some help: ${n} kg.`:`${why} Go up to ${n} kg.`+(k===0&&e.addT?' '+e.addT:'')};
 };
 const hard=h=>h&&h.feel==='hard';
 if(hard(L)&&hard(P)){
  if(e.levels&&lv)return{k,r:r.lo,lv:lv-1,txt:'Too hard twice, so go back one level and own it.'};
  if(noK)return{k,r:r.lo,lv,txt:'Too hard twice. Do fewer, cleaner reps today.'};
  return{k:back(.9),r:r.lo,lv,txt:`Too hard twice, so drop to ${back(.9)} kg and build back.`};
 }
 if(!hard(L)&&full(L,r.hi)){
  if(L.feel==='easy')return up('Every set done and it felt easy.');
  if(P&&!hard(P)&&full(P,r.hi)&&(noK?(P.lv||0)===lv:kOf(P)===k))return up('Every set done, two sessions running.');
  if(!noK&&k&&L.r.hi-r.hi>=2)return up('Fewer reps now.');
  return{k,r:r.sec?Math.min(r.hi,best):r.hi,lv,txt:'You got every rep. Do it once more, then it goes up.'};
 }
 if(!noK&&k&&ok(L)[0].r<r.lo)return{k:back(.92),r:r.lo,lv,txt:`A little lighter so you can reach ${r.lo} clean reps.`};
 return{k,r:Math.min(r.hi,start+(hard(L)?0:r.sec?5:1)),lv,txt:hard(L)?r.sec?'Same time as before. Make it steadier.':'Same again. Rest a little longer between sets.':r.sec?'Try for 5 seconds more than last time.':noK?'Try for one more clean rep than last time.':'Same weight. Try for one more clean rep.'};
}
if(typeof module!=='undefined')module.exports={EX,DAYS,rx,rxText,cardio,total,hardMin,minutes,easyMin,weekSets,zones,suggest,phaseOf,MUSCLES};
