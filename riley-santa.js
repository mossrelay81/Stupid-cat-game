(() => {
 'use strict';
 const AT=420000, END=429300, QUIET=416650;
 const drops=[{lane:1,at:421700,colour:'#d84e70'},{lane:3,at:423250,colour:'#70c3a9'},{lane:5,at:424800,colour:'#e49742'}];
 const flight=1750, warning=750;
 function hazards(ms,December){
  if(!December || ms<AT || ms>=END)return [];
  return drops.map(d=>({...d,age:ms-d.at,impact:d.at+flight})).filter(d=>d.age>=-warning && ms<d.impact+430);
 }
 const quiet=(ms,December)=>December&&ms>=QUIET&&ms<END;
 function draw(c,w,h,ms,{shape,smudge,blob,calm}){
  if(ms<AT||ms>END)return;
  const ground=h*.853, elapsed=(ms-AT)/1000, scale=Math.min(1.13,h/390);
  const trace=(pts,col='#694754',weight=2)=>shape(c,pts,null,col,weight);
  const form=(pts,col,seed)=>smudge(c,pts,col,seed,'#633d4a');
  const x=w*(.0035+.166*elapsed), y=ground-h*.61+(calm?0:Math.sin(elapsed*3.2)*3);
  c.save();c.translate(x,y);c.scale(scale,scale);
  trace([[-39,20],[-73,23],[-111,20],[-145,26]],'#af8496',1.6);
  trace([[-52,30],[-83,31],[-117,28]],'#af8496',1.5);
  for(let i=0;i<3;i++){
   c.save();c.translate(38+i*34,-i*6);
   const stride=calm?0:Math.sin(elapsed*11+i*1.7)*4;
   trace([[-41,9],[-14,12],[3,9]],'#86728e',1.5);
   form([[-15,0],[-9,-8],[4,-9],[12,-7],[15,2],[7,7],[-7,8],[-16,4]],'#b67760',81+i);
   trace([[-9,5],[-7+stride,13],[-12+stride,16]],'#644453',2.3);
   trace([[4,6],[6-stride,14],[10-stride,17]],'#644453',2.3);
   trace([[-13,0],[-17,-4],[-21,-5]],'#644453',2.2);
   form([[5,-5],[7,-17],[14,-21],[20,-15],[22,-10],[17,-7],[10,-9],[10,2]],'#cc8d65',91+i);
   trace([[11,-19],[8,-25],[8,-32],[6,-35]],'#694754',2);
   trace([[8,-25],[3,-29],[3,-33]],'#694754',1.4);
   trace([[15,-20],[17,-26],[17,-33],[20,-35]],'#694754',2);
   trace([[17,-27],[22,-29],[23,-33]],'#694754',1.4);
   blob(c,15,-15,1.8,1.7,'#513842');
   blob(c,22,-11,2.8,2.6,i===2?'#f25364':'#553e46');
   trace([[8,-4],[10,1],[12,3]],'#f6d663',1.9);
   c.restore();
  }
  blob(c,-40,-7,16,17,'#5eaa86','#644453');
  trace([[-46,-22],[-40,-24],[-35,-23],[-40,-20]],'#f9d08b',2.2);
  blob(c,-18,-9,14,16,'#dd6280','#694754');
  blob(c,-13,-22,10,10,'#f4bd92','#694754');
  blob(c,-11,-17,8,7,'#fff4dc','#92665a');
  trace([[-15,-24],[-10,-24],[-8,-26]],'#6b4655',1.4);
  form([[-26,-26],[-23,-38],[-7,-35],[-3,-28],[-24,-25]],'#da5276',72);
  trace([[-25,-27],[-15,-28],[-5,-29]],'#fff4dc',3.4);
  blob(c,-26,-37,3.5,3.5,'#fff4dc','#92665a');
  form([[-52,3],[-27,4],[-8,2],[10,-5],[8,10],[-5,18],[-32,18],[-46,13]],'#b63b68',43);
  trace([[-49,21],[-27,23],[8,23],[15,16],[14,12]],'#edbf63',3.2);
  trace([[-48,6],[-25,8],[-6,7],[6,2]],'#f5bc66',2.7);
  c.restore();
 }
 function drawGift(c,g,x,ground,h,{shape,smudge,blob,calm}){
  const p=Math.max(0,Math.min(1,g.age/flight)), k=Math.min(1.2,h/390);
  c.save();c.translate(x,ground);
  const marks=[[-12,0],[-6,-5],[3,1],[11,-5],[15,1]];
  shape(c,marks,null,'#7f285c',2.15);
  if(g.age<0){
   c.font='bold '+Math.max(12,h*.035)+'px sans-serif';c.textAlign='center';c.fillStyle='#7f285c';c.fillText('!',0,-12);
   c.restore();return;
  }
  c.translate(0,p<1?-(ground-h*.25)*(1-p*p):-Math.sin(Math.min(1,(g.age-flight)/430)*Math.PI)*9);
  c.rotate(calm?0:Math.sin(p*12)*.25);
  c.scale(k,k);
  smudge(c,[[-14,-16],[12,-17],[15,0],[-13,2]],g.colour,71,'#633548');
  shape(c,[[-14,-10],[-4,-9],[14,-11]],null,'#ffe188',2.4);
  shape(c,[[-1,-16],[1,-8],[0,0]],null,'#ffe188',2.6);
  shape(c,[[0,-17],[-7,-22],[-10,-18],[0,-16],[6,-24],[11,-20],[2,-16]],null,'#ffe188',2.1);
  c.restore();
 }
 globalThis.RileySanta=Object.freeze({AT,END,hazards,quiet,draw,drawGift});
})();
