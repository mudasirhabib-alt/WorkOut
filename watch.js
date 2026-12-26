// Turns a session into a .workout file, the kind the Apple Watch Workout app opens. Made on your phone, sent nowhere.
// Apple has no public description of this format, so it follows files made by Apple's own software (iOS 17 and later).
const WATCH=(()=>{
 const vi=n=>{const o=[];while(n>127){o.push(n%128|128);n=Math.floor(n/128)}o.push(n);return o};
 const num=(f,n)=>[...vi(f*8),...vi(n)],msg=(f,b)=>[...vi(f*8+2),...vi(b.length),...b],str=(f,s)=>s?msg(f,[...new TextEncoder().encode(s)]):[];
 const dbl=(f,n)=>{const v=new DataView(new ArrayBuffer(8));v.setFloat64(0,n,true);return[...vi(f*8+1),...new Uint8Array(v.buffer)]};
 const goal=s=>s?[...num(1,1),...msg(2,s%60?[...num(1,1),...dbl(2,s)]:[...num(1,2),...dbl(2,s/60)])]:num(1,4); // seconds, or open until you double-tap
 const heart=([a,b])=>[...num(1,5),...num(2,2),...msg(7,msg(2,[...msg(1,dbl(1,a)),...msg(2,dbl(1,b))]))];
 const step=x=>[...msg(1,goal(x.s)),...(x.hr?msg(2,heart(x.hr)):[]),...str(3,x.n)];
 const ACT={strength:50,bike:13,walk:52,other:16};
 /* p: {id, act, name, warm, blocks:[{x:times, steps:[{n:name, s:seconds or 0, rest, hr:[low,high]}]}], cool} */
 const file=p=>new Uint8Array([...str(9,p.id),...msg(11,[...num(1,ACT[p.act]),...num(2,2),...str(3,p.name),...(p.warm?msg(4,step(p.warm)):[]),
  ...p.blocks.flatMap(b=>msg(5,[...b.steps.flatMap(x=>msg(1,[...num(1,x.rest?2:1),...msg(2,step(x))])),...num(2,b.x)])),...(p.cool?msg(6,step(p.cool)):[])]),...num(1000,1),...num(1002,5)]);
 const SHORT={goblet:'Goblet squat',rdl:'Romanian deadlift',incline:'Incline press',splitsquat:'Split squat',pullup:'Pull-up',legcurl:'Leg curl'};
 /* list: [{id, e, r, s}] from today's plan */
 function lift(name,list,easy,stam){return{act:'strength',name,warm:{n:'Warm up',s:300},blocks:[{x:1,steps:[{n:'3 light sets of 8',s:0}]},
  ...list.map(({id,e,r,s})=>({x:r.sets,steps:[{n:`${SHORT[id]||e.n}${s.k?` ${s.k}kg${e.inv?' help':''}`:''}${r.sec?'':` x${s.r}${r.side?' each':''}`}`,s:r.sec?s.r:0},{n:'Rest',s:r.rest,rest:1}]})),
  ...(easy?[{x:1,steps:[{n:'Easy cardio',s:easy*60}]}]:[]),...(stam?[{x:1,steps:[{n:'Mat work',s:0}]}]:[])],cool:{n:'Stretch',s:0}}}
 /* segs: [[label, seconds, zone, note]]. A heart rate alert only on the long steady part, with 5 beats of slack */
 function cardio(name,segs,act,z){const mid=segs.slice(1,-1),blocks=[];for(let i=0;i<mid.length;i++){const a=mid[i],b=mid[i+1];
   if(b&&a[2]!=='easy'){const n=mid.filter(x=>x[2]===a[2]).length;blocks.push({x:n,steps:[{n:a[0],s:a[1]},{n:'Easy',s:b[1],rest:1}]});break}
   blocks.push({x:1,steps:[{n:a[0],s:a[1],...(z?{hr:[z.easy[0]-5,z.easy[1]+5]}:{})}]})}
  return{act,name,warm:{n:'Warm up',s:segs[0][1]},blocks,cool:{n:'Cool down',s:segs[segs.length-1][1]}}}
 return{file,lift,cardio};
})();
if(typeof module!=='undefined')module.exports=WATCH;
