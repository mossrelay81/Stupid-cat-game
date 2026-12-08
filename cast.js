'use strict';
globalThis.rileyCast=(()=>{
 const period=60000;
 const cast=[
  {id:'paul',name:'Paul',minute:1,from:-1,centre:.31,span:.23,speed:1.18,depth:.8,height:195,
   lines:['I’ve got some more Pokémon cards for you!','I’ve got more Pokémon cards for you! Shall I open them?','More Pokémon cards for you, Riley! I’ll just look through them first.',
    'Riley, quick! Pick a pack with your mind!','Is that cat shiny, or just sweaty?','I got a rare one! I mean, you got a rare one.','The cats can trade. No claws on the holos.','I bought one pack. It came in a big box.','Good news: I’ve organised your cards by mine.'],
   extras:['I’m keeping them safe. In my binder.','I can tell you which ones you like.',
    'That cat just offered me a sock for a holo.','Can someone sleeve that cat? It’s mint.','I only need five more. What do you mean, five of what?','A cat sat on my trade pile. It drives a hard bargain.','This one’s a duplicate. It can be yours.']},
  {id:'ben',name:'Ben',minute:2,from:1,centre:.70,span:.22,speed:1.08,depth:1,height:199,
   lines:['Paul! I’ve got more Pokémon cards for you!','Paul, are we still pretending these are for Riley?','I only brought one pack. And the other seven.',
    'The receipt said “treat yourself”. I did.','Technically, this lot is one purchase.','I could help. Or sort these alphabetically.','That cat looks disappointed in me. Fair.','I was put in charge of sensible decisions. Briefly.','This is not a collection. It’s a filing problem.','I counted the cats. Then the cats counted me.']},
  {id:'na',name:'Na',minute:3,from:1,centre:.53,span:.28,speed:.9,depth:.4,height:187,
   lines:['Riley, why haven’t you done your homework?','Cats are not an excuse. Question four, please.','You can dodge cats after you’ve done your spellings.',
    'Spell “catastrophe”. The clue’s everywhere.','Show your working. Not your ducking.','The cat has handed its work in. Just saying.','That’s lovely dodging. Still not punctuation.','You can have a break after the next cat.','A paw print is not a full stop.','Yes, I can see the cat. Question four.']},
  {id:'maddie',name:'Maddie',minute:4,from:-1,centre:.50,span:.42,speed:1.3,depth:1.3,height:123,
   lines:['Weeeeeeee!','Riley! Look! No hands!','Honk! Honk! Turtle coming through!',
    'Turbo mode! That’s two lettuces!','My turtle has a bell! I’m the bell. DING!','We’re racing the floor. We’re winning!','Pit stop! The driver ate the petrol.','That was a wheelie! Imagine wheels!','Turtle taxi! We get there eventually.','Buckle up! The turtle’s feeling fast!']},
  {id:'oscar',name:'Oscar',minute:5,from:-1,centre:.52,span:.40,speed:1.55,depth:1.53,height:137,
   lines:['Riley! I named that cat Riley Two!','Bet you can’t dodge three in a row!','Breaking news: your turtle just lapped you!',
    'Riley! Do a flip! Not you, cat!','Riley! I’m winning at not helping!','I’m the referee. My whistle says MIAOW!','SKREEE! BrrRRAH!','GRAAAblblbl!',
    'I brought help! It’s four more cats!','That one’s called Warning. I warned you!','I invented a dodge. It’s lying down.','New high score! Mine’s how loud I am.','Riley, catch! Wait, wrong game!']},
  {id:'hollie',name:'Hollie',minute:6,from:1,centre:.68,span:.24,speed:1.2,depth:.92,height:215,
   lines:['Look what I’ve made!','This is my new hobby!','The tail only gets stuck in SOME doors.',
    'It’s a cardigan. With consequences.','Does this tail make my roar sound big?','I tried making slippers. Then I got carried away.','Stand back! I haven’t practised turning.','Apparently, roaring IS an indoor voice.','I can do laser breath. I can’t do zips.','It’s machine washable. If you own a cement mixer.'],
   scolds:['Ben! Not more Pokémon cards!','Ben, how many packs is “just one”?','Ben! We discussed this. The binder is FULL.',
    'Ben, I can see the cards from up here.','Ben! That pocket is making wrapper noises.','Ben, the binder did not need a friend.','Ben, is that where the cat food money went?','Ben. Put it back before I breathe on it.','Ben, I outgrew this costume. Not the budget.']}
 ];
 const rileyPaul=[
  'I don’t care Dad!','Dad, look UP!','Can we do cards AFTER the cats?!',
  'My mind picked “duck”.','Dad, why are you inspecting the cat?','Then you can dodge the next cat.','The cats have a better binder than me.','I can hear the box from here.','Can you organise these cats instead?'
 ];
 const rileyOscar=[
  'Oscarrrrrrrrrr!','Oscarrrrrrrrrr!','Oscarrrrrrrrrr!',
  'Tell that to the cat!','You’re a natural.','Whistle quieter. It’s working.','Oscarrrrrrrrrr!','Oscarrrrrrrrrr!',
  'Those are the opposite of help!','Can the next one be called Go Away?','Fine. Demonstrate. Over there.','There isn’t a leaderboard for noise!','I’d like to unsubscribe from cats.'
 ];
 const naScolds=['Paul! Those cards were supposed to be for Riley!','Paul, put the binder down for one second.','Paul! How many more packs have you bought?',
  'Paul, the cat isn’t looking for trades.','Paul, you can’t mark homework with a holo.','Paul, you can sort the binder after the cats.','Paul, I said one pack. Not one pack of packs.','Paul, the binder can do question four too.','Paul, look up. That one is not a card.'];
 function positions(ms,w,h,ground,reduced=false){
  // Match Riley’s gameplay scale, then set each sticker’s height in the same art units.
  const scale=Math.max(.30,Math.min(.69,Math.min(w,h)/700));
  return cast.filter(a=>ms>=a.minute*period).map(a=>{
   const age=(ms-a.minute*period)/1000,step=age*a.speed;
   const theta=step*.42+(a.minute*1.7),u=a.centre+a.span*Math.sin(theta);
   const entry=Math.min(1,age/1.65),ease=entry*(2-entry);
   const start=a.id==='hollie'?.93:a.from<0?-.085:1.085;
   const x=w*(start+(u-start)*ease),height=scale*a.height,width=height*(a.id==='maddie'||a.id==='hollie'?1.35:1.05);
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
  if(age<5800)return {id:'paul',name:'Riley',line:rileyPaul[(minute-1)%rileyPaul.length],reply:true};
  if(minute>=2&&minute<=cast.length&&age>=6600&&age<10400){
   const a=cast[minute-1];return {id:a.id,name:a.name,line:a.lines[0]};
  }
  if(minute>=2&&minute<=5&&age>=10400&&age<13400){
   const reactions=['Ben, not you too!','Na, the cats ate question four!','Maddie! Turtle OUT of the way!','Oscarrrrrrrrrr!'];
   return {id:cast[minute-1].id,name:'Riley',line:reactions[minute-2],reply:true,frenzy:minute>=4};
  }
  if(minute>=6&&age>=15400&&age<18500){
   const retorts=['WHY IS EVERYONE HERE?! I’M DODGING CATS!', 'I needed an umbrella, not a dragon!','Can someone catch a cat instead of talking?!','Who put “bring a friend” on the cat rota?!','Why am I the only one looking UP?!'];
   return {id:'hollie',name:'Riley',line:retorts[(minute-6)%retorts.length],reply:true,frenzy:true};
  }
  if(minute>5&&age>=36000&&age<42000){
   const turn=(minute-5)%oscar.lines.length;
   return age<39200?{id:oscar.id,name:oscar.name,line:oscar.lines[turn]}:{...rileyReply,line:rileyOscar[turn],frenzy:true};
  }
  if(minute>=6){
   if(age>=11800&&age<15400)return {id:hollie.id,name:hollie.name,line:hollie.lines[(minute-5)%hollie.lines.length]};
   if(age>=23500&&age<27800)return {id:hollie.id,name:hollie.name,line:hollie.scolds[(minute-6)%hollie.scolds.length]};
  }
  if(minute>=3&&age>=28100&&age<31300){
   return {id:'na',name:'Na',line:naScolds[(minute-3)%naScolds.length]};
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
