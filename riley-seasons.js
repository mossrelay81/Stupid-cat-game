(() => {
 'use strict';
 const START=450000, GAP=30000;
 const crew=[
  ['bunny','Easter Bunny','April','I’ve got 400 eggs and no receipt.','It’s %! The eggs are between you and Trading Standards.','All those extra feet. Can ONE of them catch a cat?!'],
  ['ghost','Ghost','October','Boo! Sorry, is this a bad time?','It’s %! How long have you been wearing that sheet?','Haunt the cats! I’m BUSY!'],
  ['cupid','Cupid','February','Love is in the air!','It’s %! That’s cats. Cats are in the air.','That is definitely not love falling out of the sky.'],
  ['fawkes','Guy Fawkes','November','Remember, remember… where did I park?','It’s %! You’ve been in that hat for months.','Remember, remember to use the zebra crossing.'],
  ['pumpkin','Pumpkin','October','Trick or treat! I can’t bend my knees.','It’s %! How are you still in date?','Trick. Please don’t roll into my ankles.'],
  ['baby','New Year Baby','January','HAPPY NEW YEAR! Is my hat on?','It’s %! Your calendar needs a nap.','I already broke all my resolutions. It’s been four minutes.'],
  ['snowman','Snowman','December','Does anyone have a spare freezer?','It’s %! Why are you still solid?','Can you catch the snow? It keeps coming down as cats.'],
  ['duck','Summer Duck','August','Anyone got a pump for my inflata-ring?','It’s %! Put a jumper on that duck.','You do know the puddles are full of cats, right?'],
  ['wally','Wally',null,'You can’t see me. I’m behind a very wide twig.','Found you! Now please find the exit!','Found you! Now please find the exit!'],
  ['huntr','HUNTR/X',null,'We hunt demons.','They’re CATS. Have you tried a tin opener?','They’re CATS. Have you tried a tin opener?']
 ];
 const months='January February March April May June July August September October November December'.split(' ');
 const event=ms=>ms<START?null:{beat:Math.floor((ms-START)/GAP),age:(ms-START)%GAP};
 function cue(ms,month){
  const e=event(ms);
  if(!e||e.age>=6900)return null;
  const [id,name,wanted,first,wrong,right]=crew[e.beat%crew.length];
  const reply=e.age>=3450;
  const monthName=months[month]||'this month';
  const onTime=!wanted||wanted===monthName||(id==='bunny'&&monthName==='March');
  const again=e.beat>=crew.length;
  const line=reply?(again?(onTime?'There’s a queue to distract me now?!':`It’s still ${monthName}. You’ve checked the calendar, right?`):onTime?right:wrong.replace('%',monthName)):(again?'Hello again. Still no idea where I’m supposed to be.':first);
  return {id,name:reply?'Riley':name,line,reply,frenzy:reply,seasonal:true,event:e.beat};
 }
 function draw(c,w,h,ground,ms,{shape,smudge,blob,calm,oval}){
  const e=event(ms);if(!e||e.age>=8000)return;
  const [id]=crew[e.beat%crew.length];
  const scale=Math.min(1.16,h/400), age=e.age/1000, bounce=calm?0:Math.sin(age*6.9), dir=e.beat%2?1:-1;
  const x=w*(dir===1?-.075+age*.147:1.075-age*.147), floor=ground-h*.023;
  const lift=id==='bunny'?Math.abs(bounce)*24:id==='ghost'||id==='cupid'?7+Math.abs(bounce)*7:Math.abs(bounce)*3;
  const colour='#64455f';
  const line=(pts,col=colour,weight=2)=>shape(c,pts,null,col,weight);
  const form=(pts,col,seed)=>smudge(c,pts,col,seed,colour);
  const ball=(x,y,rx,ry,col)=>blob(c,x,y,rx,ry,col,colour);
  const eye=(x,y)=>blob(c,x,y,2,2.3,'#4c304c');
  oval(c,x,floor,19*scale,2.8*scale,colour,.24);
  c.save(); c.translate(x,floor-lift*scale);c.scale(scale*dir,scale);
  if(!calm)c.rotate(bounce*.055);
  if(id==='bunny'){
   ball(-23,-24,10,9,'#ffe9f0');ball(-9,-31,26,31,'#ffd4e7');ball(10,-63,21,21,'#ffe7e7');
   ball(2,-96,7,20,'#ffd2e7');ball(5,-98,3.5,14,'#f28cae');
   ball(15,-94,7,19,'#ffe6e9');ball(17,-95,3.2,13,'#ee92b0');
   ball(0,-6,19,8,'#fff1ec');ball(20,-8-3*bounce,13,7,'#ffe3ea');ball(15,-33,11,13,'#fff1ec');
   eye(6,-65);eye(23,-66);ball(19,-57,3.3,2.6,'#e6739b');
   line([[4,-55],[-10,-54],[-14,-57]],colour,1.4);line([[23,-55],[32,-51],[38,-52]],colour,1.4);
   form([[9,-55],[15,-54],[14,-48],[9,-49]],'#fffcee',112);
  }else if(id==='ghost'){
   form([[-32,-6],[-30,-34],[-23,-53],[-10,-64],[8,-66],[22,-57],[29,-44],[29,-22],[36,-7],[21,-10],[9,-3],[-2,-10],[-15,-2],[-24,-9]],'#e2edfc',992);
   eye(-5,-43);eye(13,-44);ball(9,-28,5,8,'#74526f');line([[-24,-18],[-17,-23],[-11,-23]],'#b7b3d9',2);
  }else if(id==='cupid'){
   form([[-6,-29],[-27,-46],[-39,-50],[-35,-34],[-29,-28],[-38,-24],[-24,-18],[-12,-21]],'#ffe6a1',21);
   ball(-3,-19,14,17,'#f9ad93');ball(5,-42,15,15,'#ffc5a0');
   ball(-4,-51,6,5,'#ed9954');ball(4,-55,6,5,'#f5ab5d');ball(14,-51,6,5,'#f0a761');
   eye(10,-42);eye(17,-42);ball(3,-13,15,9,'#fff1df');
   form([[14,-26],[19,-33],[25,-28],[30,-34],[35,-28],[31,-21],[24,-16]],'#f8708c',150);
  }else if(id==='fawkes'){
   form([[-22,-6],[-18,-36],[-6,-45],[9,-42],[21,-8],[8,-4],[-2,-9],[-14,-5]],'#8662a6',29);
   ball(2,-48,17,15,'#ecc49b');
   form([[-28,-56],[-17,-62],[-16,-81],[9,-79],[15,-61],[29,-59],[21,-53],[-17,-52]],'#483e60',690);
   line([[-15,-63],[0,-62],[12,-64]],'#d59872',2.5);
   eye(-2,-49);eye(12,-49);line([[-8,-41],[-3,-44],[5,-42],[10,-44],[16,-42]],'#704a5b',2.8);
   form([[17,-13],[17,-38],[45,-39],[47,-13]],'#ecc790',43);line([[31,-14],[31,-2]],'#85566e',2);
   c.save();if(dir===-1){c.translate(62,0);c.scale(-1,1);}c.font='bold 10px sans-serif';c.fillStyle='#704253';c.fillText('NOV?',19,-22);c.restore();
  }else if(id==='pumpkin'){
   line([[-16,-7],[-20,1],[-25,2],[22,-7],[25,1],[31,0]],colour,2.3);
   ball(-17,-26,17,22,'#e99651');ball(18,-23,18,22,'#e99452');ball(0,-26,22,27,'#ffb654');
   form([[-6,-48],[-9,-61],[0,-65],[8,-51]],'#85ae72',97);
   form([[-18,-35],[-7,-42],[-7,-30]],'#6e3e52',2);form([[6,-30],[12,-44],[21,-36]],'#6e3e52',4);
   line([[-17,-22],[-6,-14],[9,-12],[16,-21],[25,-24]],'#78455a',4);
  }else if(id==='baby'){
   ball(-12,-5,12,6,'#f0bd9a');ball(13,-6,12,7,'#ebac8a');ball(0,-19,19,14,'#fff1d9');
   ball(5,-40,18,19,'#f6c49b');eye(3,-41);eye(17,-42);ball(10,-33,4,4,'#ef92a3');
   form([[-11,-53],[1,-78],[22,-54]],'#9ac4ea',52);ball(2,-79,4,4,'#f8bc70');
   line([[-7,-58],[18,-57]],'#f7d07d',3);
  }else if(id==='snowman'){
   ball(0,-19,24,21,'#eef5f4');ball(1,-49,17,17,'#fff9ee');
   line([[-16,-36],[17,-36],[23,-20]],'#b95d91',4);line([[-22,-26],[-33,-39],[-36,-36]],'#946e7e',2.8);
   eye(-1,-53);eye(11,-53);form([[6,-48],[24,-48],[8,-42]],'#efab5e',1);
   eye(3,-25);eye(3,-16);ball(4,-63,13,6,'#cc81bc');ball(10,-69,6,4,'#ebafdf');
  }else if(id==='huntr'){
   const trio=[[-26,0,'#1b2851','#77c8bc','double bun'],[0,-4,'#8263bf','#f0be77','braid'],[26,-1,'#d35692','#dfbed8','long']];
   for(const [ax,ay,hair,top,style] of trio){
    c.save();c.translate(ax,ay);c.rotate((ax/26)*.11);
    if(style==='long')form([[-13,-54],[-12,-72],[13,-71],[16,-34],[9,-31],[6,-42],[-12,-40]],hair,51);
    if(style==='braid')line([[-9,-68],[-16,-64],[-19,-57],[-17,-49],[-24,-42],[-22,-36]],hair,6);
    if(style==='double bun'){ball(-11,-69,6,6,hair);ball(10,-69,6,6,hair);}
    line([[-6,-26],[-9,-7],[-12,-3]],'#33364e',5.6);
    line([[7,-25],[9,-8],[15,-3]],'#33364e',5.6);
    form([[-11,-46],[0,-50],[12,-46],[9,-27],[-9,-27]],top,26);
    ball(0,-58,11,13,'#efbd97');
    form([[-12,-59],[-10,-71],[3,-73],[12,-64],[7,-61],[-4,-65],[-10,-57]],hair,18);
    eye(-3,-58);eye(5,-58);line([[-1,-52],[3,-52]],'#a76d72',1.2);
    line([[10,-42],[16,-39],[19,-48]],'#e8ad91',3);
    line([[18,-49],[20,-52]],'#5c4161',3);
    c.restore();
   }
  }else if(id==='wally'){
   line([[-5,-31],[-6,-7],[-9,-2],[9,-31],[11,-9],[13,-2]],'#4e719a',6);
   form([[-11,-29],[-10,-55],[2,-60],[13,-56],[15,-32]],'#fff9e9',102);
   for(const y of [-51,-44,-37])line([[-9,y],[-2,y-1],[6,y+1],[14,y]],'#cd4d69',3.4);
   ball(6,-67,13,14,'#f2c098');
   form([[-10,-73],[-7,-86],[11,-86],[19,-75]],'#fff9e9',72);
   line([[-9,-75],[2,-76],[18,-75]],'#d74762',4);
   ball(3,-87,4,4,'#d74762');
   ball(2,-68,5,4.3,'#ffe7cc');ball(13,-68,5,4.3,'#ffe7cc');line([[6,-68],[8,-69]],colour,1.4);
   eye(2,-67);eye(13,-67);
   const twig=20+(calm?0:bounce*4);
   line([[twig,1],[twig-1,-19],[twig+3,-39],[twig,-53],[twig+4,-70]],'#96746b',6);
   line([[twig+2,-43],[twig+9,-48],[twig+15,-46]],'#759874',3.1);
  }else{
   ball(-2,-18,23,15,'#ffd478');ball(11,-36,15,16,'#ffdb85');eye(17,-39);
   form([[18,-32],[34,-31],[29,-24],[17,-27]],'#ef9c68',83);
   line([[-24,-17],[-13,-7],[12,-7],[25,-17]],'#ee7296',7);
   line([[-12,-4],[-15,2],[-7,3],[10,-4],[13,2],[22,1]],'#b37a6e',2);
   form([[-3,-45],[2,-55],[20,-55],[24,-46]],'#a8d0b6',29);
  }
  c.restore();
 }
 globalThis.RileySeasons=Object.freeze({cue,draw});
})();
