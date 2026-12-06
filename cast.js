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
   lines:['Weeeeeeee!','Riley! Look! No hands!','Honk! Honk! Turtle coming through!']},
  {id:'oscar',name:'Oscar',minute:5,from:-1,centre:.52,span:.40,speed:1.55,depth:1.53,height:.167,
   lines:['Riley! I named that cat Riley Two!','Bet you can’t dodge three in a row!','Breaking news: your turtle just lapped you!','Riley! I’m winning at not helping!','SKREEE! BrrRRAH!','GRAAAblblbl!']},
  {id:'hollie',name:'Hollie',minute:6,from:1,centre:.68,span:.24,speed:1.2,depth:.92,height:.211,
   lines:['Look what I’ve made!','This is my new hobby!','The tail only gets stuck in SOME doors.'],
   scolds:['Ben! Not more Pokémon cards!','Ben, how many packs is “just one”?','Ben! We discussed this. The binder is FULL.']}
 ];
 function positions(ms,w,h,ground,reduced=false){
  return cast.filter(a=>ms>=a.minute*period).map(a=>{
   const age=(ms-a.minute*period)/1000,step=age*a.speed;
   const theta=step*.42+(a.minute*1.7),u=a.centre+a.span*Math.sin(theta);
   const entry=Math.min(1,age/1.65),ease=entry*(2-entry);
   const start=a.id==='hollie'?.93:a.from<0?-.085:1.085;
   const x=w*(start+(u-start)*ease),height=Math.max(43,Math.min(104,h*a.height)),width=height*(a.id==='maddie'||a.id==='hollie'?1.35:1.05);
   const wobble=reduced?0:Math.sin(step*9),heading=entry<1?a.from>0:Math.cos(theta)<0;
   return {id:a.id,x,footY:ground+6+a.depth*8,width,height,tilt:wobble*.043,mirror:heading};
  }).sort((a,b)=>a.footY-b.footY);
 }
 function cue(ms){
  const minute=Math.floor(ms/period),age=ms%period;
  if(minute<1)return null;
  const paul=cast[0],active=cast.slice(0,Math.min(minute,4));
  const oscar=cast[4],hollie=cast[5],rileyReply={id:'oscar',name:'Riley',line:'Oscarrrrrrrrrr!',reply:true};
  if(age<3500)return {id:'paul',name:paul.name,line:paul.lines[(minute-1)%paul.lines.length]};
  if(age<5800)return {id:'paul',name:'Riley',line:'I don’t care Dad!',reply:true};
  if(minute>=2&&minute<=cast.length&&age>=6600&&age<10400){
   const a=cast[minute-1];return {id:a.id,name:a.name,line:a.lines[0]};
  }
  if(minute===5&&age>=10400&&age<13400)return rileyReply;
  if(minute>5&&age>=36000&&age<42000){
   return age<39200?{id:oscar.id,name:oscar.name,line:oscar.lines[(minute-5)%oscar.lines.length]}:rileyReply;
  }
  if(minute>=6){
   if(age>=11800&&age<15400)return {id:hollie.id,name:hollie.name,line:hollie.lines[(minute-5)%hollie.lines.length]};
   if(age>=23500&&age<27800)return {id:hollie.id,name:hollie.name,line:hollie.scolds[(minute-6)%hollie.scolds.length]};
  }
  if(minute>=3&&age>=28100&&age<31300){
   const lines=['Paul! Those cards were supposed to be for Riley!','Paul, put the binder down for one second.','Paul! How many more packs have you bought?'];
   return {id:'na',name:'Na',line:lines[(minute-3)%lines.length]};
  }
  // A single speaker at a time, with quiet gaps so the falling cats stay readable.
  for(const [i,start] of [18500,32000,44500,53000].entries())if(age>=start&&age<start+3600){
   const a=active[i%active.length],lines=a.extras??a.lines;
   return {id:a.id,name:a.name,line:lines[(minute-a.minute+i+(a.extras?0:1))%lines.length]};
  }
  return null;
 }
 return Object.freeze({positions,cue});
})();
