// Stamina: slow breathing, pelvic floor drills, attention training and step-by-step control practice.
// General health information only, nothing personal. Leave this file out and the app simply hides the section.
const STAM=(()=>{
/* Drill by plan week: seconds per long hold, rounds a day, position */
const dose=(w,adj=0)=>{const[h,t,p]=w<=2?[3,2,'lying on your back']:w<=5?[5,3,'sitting']:w===6?[3,2,'lying on your back']:w<=9?[8,3,'standing']:[10,3,'standing'];return{hold:Math.max(2,h+adj),times:t,pos:p}};
/* k: in, out, lift, go, quick, soft */
function drill(w,adj){const h=dose(w,adj).hold,o=[],add=(k,t,s,part,n,of)=>o.push({k,t,s,part,n,of});
 for(let i=1;i<=10;i++){add('in','Breathe in',4,'Slow belly breaths',i,10);add('out','Breathe out',6,'Slow belly breaths',i,10)}
 for(let i=1;i<=8;i++){add('lift','Lift',h,'Long holds, keep breathing',i,8);add('go','Let go',10,'Long holds, keep breathing',i,8)}
 for(let i=1;i<=8;i++){add('quick','Lift',1,'Quick lifts',i,8);add('soft','Let go',2,'Quick lifts',i,8)}
 return o}
const secs=a=>a.reduce((x,s)=>x+s.s,0);
const scan=[['Settle','Lie down or sit. Let your breath slow down by itself.'],['Feet and legs','Notice your feet, then your legs. Warm, cool, heavy? Just notice.'],['Hips and belly','Let your belly and pelvic floor go soft. Nothing to hold.'],['Chest and shoulders','Feel your chest move. Drop your shoulders.'],['Jaw and hands','Unclench your jaw. Open your hands.'],['Touch','Rest a hand on your belly. Notice the warmth and the weight. Nothing to do about it.'],['Drifting','Your mind wandered? Good, you noticed. Come back to the breath.'],['Finish','Three slow breaths. Then carry on with your day.']].map(([t,x],i,a)=>({k:'scan',t,x,s:i===a.length-1?30:40,part:'Calm body scan',n:i+1,of:a.length}));
const stages=[
 {n:'Reset and notice',how:['Take 4 to 7 days off from trying to finish.','Learn your own scale: 0 is calm, 10 is the moment you cannot stop it.','With a partner, spend 15 to 20 minutes on touch everywhere except the genitals. Name your number in your head.'],next:'You can name your number without rushing.'},
 {n:'On your own, dry',how:['Go slowly with a dry hand and keep your attention on what you feel.','At about 7 out of 10, stop completely.','Breathe out long, let your pelvic floor go soft, and wait 20 to 30 seconds until the urge fades.','Start again. Stop 3 times, then finish on the 4th.'],next:'You last about 7 to 10 minutes with the stops.'},
 {n:'On your own, with lubricant',how:['Same routine, now with lubricant. It feels closer to sex, so stop earlier at first, around 6.','3 stops, then finish on the 4th.'],next:'You last about 7 to 10 minutes again.'},
 {n:'Your partner\u2019s touch',how:['Agree on a stop signal first: a word or a tap.','Your partner uses a dry hand. At 6 or 7 you give the signal and they stop completely.','Breathe out, go soft, wait 20 to 30 seconds, start again. 3 stops, then finish.','When dry feels easy, repeat with lubricant.'],next:'Their touch no longer rushes you, dry and with lubricant.'},
 {n:'Together, slowly',how:['Partner on top. Begin inside without moving, and just breathe.','Then slow movement. Stop at 6 or 7, breathe out, go soft, carry on.','Next, try other positions with the same stops.'],next:'You choose when. Keep one practice a week so it stays.'}
];
/* Ready for the next stage after two sessions in a row at 7 or more */
const ready=(prac,stage)=>{const p=prac.filter(x=>x.s===stage).slice(-2);return stage<stages.length&&p.length===2&&p.every(x=>x.c>=7)};
const find=['Tighten around your back passage, as if holding in wind.','At the same time lift at the front, as if stopping a pee. You should feel your testicles lift a little.','Belly, buttocks and thighs stay loose. Keep breathing.','Then let go completely. Letting go matters as much as lifting: a soft pelvic floor is what buys you time.'];
const moment=['Two slow breaths out before you start.','Begin slower than you want to. Early on is when most men rush.','Pause at 6 or 7, not at 9.','Keep your attention on the feeling and your breath. Counting or thinking of something else is not the skill.','Partner on top, or a thicker condom, makes it easier. Never two condoms.','Go easy on alcohol.'];
const doctor=['It came on suddenly, or your erections have changed','Pain or burning, or blood in your semen or urine','Pelvic pain, constipation, or trouble passing urine. Your pelvic floor may already be too tight, so skip the lifts, do only the breathing and child\u2019s pose, and ask for a pelvic floor physio','It upsets you or your relationship, or nothing has changed after 12 weeks'];
const src=[['NHS: can premature ejaculation be controlled?','https://www.nhs.uk/common-health-questions/sexual-health/can-premature-ejaculation-be-controlled/'],['Pelvic floor training, 40 men, 2014','https://pmc.ncbi.nlm.nih.gov/articles/PMC4003840/'],['Adding slow belly breathing, trial of 62 men','https://www.smsna.org/patients/news/diaphragmatic-breathing-may-help-with-premature-ejaculation-treatments'],['Review of stop-start and other training, 2015','https://pmc.ncbi.nlm.nih.gov/articles/PMC4599555/'],['Mindfulness and stop-start app trial','https://uroweb.org/news/press-release-smartphone-app-can-help-men-last-longer-in-bed-finds-research'],['Gloucestershire Hospitals NHS: pelvic floor exercises for men','https://www.gloshospitals.nhs.uk/your-visit/patient-information-leaflets/pelvic-floor-exercises-men/'],['Imperial College Healthcare NHS: when the pelvic floor is too tight','https://imperial.nhs.uk/-/media/website/patient-information-leaflets/physiotherapy/overactive-pelvic-floor.pdf']];
return{dose,drill,secs,scan,stages,ready,find,moment,doctor,src};
})();
if(typeof module!=='undefined')module.exports=STAM;
