'use strict';
globalThis.rileyCast=(()=>{
 const period=60000;
 const cast=[
  {id:'paul',name:'Paul',minute:1,from:-1,centre:.31,span:.23,speed:1.18,depth:.8,height:.185,
   lines:['I’ve got some more Pokémon cards for you!','I’ve got more Pokémon cards for you! Shall I open them?','More Pokémon cards for you, Riley! I’ll just look through them first.'],
   extras:['I’m keeping them safe. In my binder.','I can tell you which ones you like.']},
  {id:'ben',name:'Ben',minute:2,from:1,centre:.70,span:.22,speed:1.08,depth:1,height:.188,
   lines:['Paul! I’ve got more Pokémon cards for you!','Paul, are we still pretending these are for Riley?','I only brought one pack. And the other seven.']},
  {id:'na',name:'Na',minute:3,from:1,centre:.53,span:.28,speed:.9,depth:.4,height:.180,
   lines:['Riley, why haven’t you done your homework?','Cats are not an excuse. Question four, please.','You can dodge cats after you’ve done your spellings.']},
  {id:'maddie',name:'Maddie',minute:4,from:-1,centre:.50,span:.42,speed:1.3,depth:1.3,height:.154,
   lines:['Weeeeeeee!','Riley! Look! No hands!','Honk! Honk! Turtle coming through!']}
 ];
 function positions(ms,w,h,ground,reduced=false){
  return cast.filter(a=>ms>=a.minute*period).map(a=>{
   const age=(ms-a.minute*period)/1000,step=age*a.speed;
   const theta=step*.42+(a.minute*1.7),u=a.centre+a.span*Math.sin(theta);
   const entry=Math.min(1,age/1.65),ease=entry*(2-entry);
   const start=a.from<0?-.085:1.085;
   const x=w*(start+(u-start)*ease),height=Math.max(43,Math.min(104,h*a.height)),width=height*(a.id==='maddie'?1.35:1.05);
   const wobble=reduced?0:Math.sin(step*9),heading=entry<1?a.from>0:Math.cos(theta)<0;
   return {id:a.id,x,y:ground-7-a.depth*13-height*.5+wobble*2.2,width,height,tilt:wobble*.043,mirror:heading};
  }).sort((a,b)=>(a.y+a.height/2)-(b.y+b.height/2));
 }
 function cue(ms){
  const minute=Math.floor(ms/period),age=ms%period;
  if(minute<1)return null;
  const paul=cast[0],active=cast.slice(0,Math.min(minute,cast.length));
  if(age<3500)return {id:'paul',name:paul.name,line:paul.lines[(minute-1)%paul.lines.length]};
  if(age<5800)return {id:'paul',name:'Riley',line:'I don’t care Dad!',reply:true};
  if(minute>=2&&minute<=cast.length&&age>=6600&&age<10400){
   const a=cast[minute-1];return {id:a.id,name:a.name,line:a.lines[0]};
  }
  // A single speaker at a time, with quiet gaps so the falling cats stay readable.
  for(const [i,start] of [18500,31000,44500,53000].entries())if(age>=start&&age<start+3600){
   const a=active[i%active.length],lines=a.extras??a.lines;
   return {id:a.id,name:a.name,line:lines[(minute-a.minute+i+(a.extras?0:1))%lines.length]};
  }
  return null;
 }
 return Object.freeze({positions,cue});
})();
