'use strict';
const $=s=>document.getElementById(s), asInt=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const KEY='stupid-cat-game-v1', PERIOD=24000, BRUSH=5*PERIOD, READY=3000, FINALE=2100, CARD=3600;
const names=['Beans','Susan Sideways','Sir Honks','The Blur','Wet Toast','Margaret???','That One Again','The Entire Cat'];
const colours=['#ee8a52','#9793d5','#e9cf58','#9cc183','#e690b6','#b69477','#a8cbdc','#d99266'];
const zones=['upper left','upper right','lower left','lower right'];
const waves=['ONE CLOUD MADE A BAD CHOICE','ORANGE CAT EMERGENCY','SIDEWAYS CAT WARNING','ABSOLUTE CAT-ASTROPHE','THE ENTIRE CAT · FINAL BOSS'];
const tips=['Gently brush the outside.','Brush the inside on this side.','Brush the chewing surfaces.'];
const frontTips=['Gently brush across your top front teeth, then behind them.','Gently brush across your bottom front teeth, then behind them.'];
const quips=['I MEANT TO DO THAT','WHY AM I TALL','NO BRAKES','SORRY (LIE)','PLONK','I LIVE HERE NOW','BRB GRAVITY','TOO MUCH CAT'];
function phase(ms){
 const q=Math.max(0,Math.min(4,Math.floor(ms/PERIOD)));
 return [q,q===4?Math.min(1,Math.floor((ms-q*PERIOD)/12000)):Math.min(2,Math.floor((ms-q*PERIOD)/8000))];
}
let count=0, sound=true, charm=-1, lastPrize=-1;
try{const raw=JSON.parse(localStorage.getItem(KEY)||'{}')||{};count=asInt(raw.count);sound=raw.sound!==false;charm=Number.isInteger(raw.charm)&&raw.charm>=0&&raw.charm<Math.min(count,names.length)?raw.charm:-1;}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify({count,sound,charm}));}catch{$('storage-warning').hidden=false;}}
function updateHome(){$('brushes').textContent=count;$('sticker-count').textContent=Math.min(count,names.length)+'/'+names.length;}
function show(view,focus){for(const id of ['home','play','win'])$(id).hidden=id!==view;document.body.dataset.view=view;if(view==='home'&&!menuLoop)menuLoop=requestAnimationFrame(animateMenu);if(focus)$(focus).focus({preventScroll:true});}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const art={}; let menuLoop=0;
if(typeof Image==='function')for(const [id,file] of Object.entries({riley:'riley',orange:'orange-cat',purple:'purple-cat',boss:'cat-boss'})){
 const img=new Image();img.onload=()=>{if(motion.matches&&document.body.dataset.view==='home')poster();};img.src='./'+file+'.webp';art[id]=img;
}
function sticker(c,id,x,y,width,height,ang=0,mirror=false,hue=0){
 const img=art[id];if(!img?.complete||!img.naturalWidth)return false;
 c.save();c.translate(x,y);c.rotate(ang);if(mirror)c.scale(-1,1);
 if(hue)c.filter='hue-rotate('+hue+'deg)';
 const k=Math.min(width/img.naturalWidth,height/img.naturalHeight),w=img.naturalWidth*k,h=img.naturalHeight*k;
 c.drawImage(img,-w/2,-h/2,w,h);c.restore();return true;
}
const ink='#302338';
function rng(seed){let s=seed|0;return ()=>((s=(Math.imul(1664525,s)+1013904223)|0)>>>0)/4294967296;}
function shape(c,coords,fill,colour=ink,width=3){
 c.beginPath();coords.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill)c.closePath();
 if(fill){c.fillStyle=fill;c.fill();}
 c.strokeStyle=colour;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke();
}
function smudge(c,coords,fill,seed,shade=ink){
 shape(c,coords,fill,shade);const roll=rng(seed);c.save();c.clip();
 const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
 c.globalAlpha=.16;
 for(let i=0;i<18;i++){const j=roll();shape(c,[[x-4,y+h*j],[x+w*.49,y+h*(j-.20)],[x+w+3,y+h*(j-.37)]],null,i%4?'#fff9dd':shade,1+roll()*2);}
 c.restore();c.globalAlpha=.48;shape(c,coords.map(([x,y])=>[x+roll()*2-1,y+roll()*2-1]),null,shade,1);c.globalAlpha=1;
}
function blob(c,x,y,rx,ry,fill,col=ink){
 c.beginPath();c.ellipse(x,y,rx,ry,-.11,0,Math.PI*2);c.fillStyle=fill;c.fill();c.strokeStyle=col;c.lineWidth=2.7;c.stroke();
}
function scribble(c,t,x,y,size,colour=ink){
 c.save();c.translate(x,y);c.rotate(Math.sin(x*9.31+y*.043)*.10);
 c.scale(1,.96+Math.cos(y)*.09);c.fillStyle=colour;c.font='900 '+size+'px "Comic Sans MS","Chalkboard SE",cursive';
 c.textAlign='center';c.textBaseline='alphabetic';
 c.fillText(t,0,0);c.globalAlpha=.30;c.fillText(t,-1.3,1.7);c.restore();
}
function cat(c,x,y,size,type,ang=0,age=0){
 if(sticker(c,type%2?'purple':'orange',x,y,120*size,120*size,ang,type%3===0,type===0||type===1?0:[0,0,31,38,-32,-13,89,120][type]))return;
 c.save();c.translate(x,y);c.rotate(ang);c.scale(size,size);
 const col=colours[type],p=rng(type+1), odd=type%3;
 shape(c,[[26,13],[43,28],[53,19],[46,7]],null,ink,7);
 shape(c,[[26,13],[43,28],[53,19],[46,7]],null,col,4);
 smudge(c,[[-31,-9],[-34,-34],[-16,-23],[8,-24],[28,-36],[32,-12],[34,12],[25,25],[13,24],[6,34],[-2,25],[-17,32],[-22,24],[-33,17]],col,type+13);
 shape(c,[[-30,-28],[-20,-21],[-29,-17]],'#f2a5b4',ink,1.6);
 shape(c,[[24,-28],[28,-21],[25,-16]],'#f2a5b4',ink,1.6);
 const blink=Math.floor(age*2.9+type*1.3)%19===10;
 for(const [dx,dy] of [[-14,-5],[12,-3-odd*3]]){
  if(blink){shape(c,[[dx-5,dy],[dx+6,dy+1]],null,ink,3);continue;}
  blob(c,dx,dy,odd===1?6:8,odd===2?10:7,'#fffbed');blob(c,dx+(dx>0?2:-2)+p()*2,dy+1,2.2,3.1,ink,ink);
 }
 shape(c,[[-5,7],[3,6],[0,11]],'#c64f7d',ink,1.5);
 if(type===7||odd===2){blob(c,2,18,9,6,'#72254d');shape(c,[[-3,19],[5,20]],null,'#ff9db3',3);}
 else shape(c,[[-8,15],[0,19],[9,13]],null,ink,2.5);
 for(const k of [-1,1])for(let i=0;i<3;i++)shape(c,[[k*22,7+i*4],[k*(38+(2-i)*3),6+i*7]],null,ink,1.5);
 c.restore();
}
function riley(c,x,y,lean,t,proud=false,scale=1,mirror=false){
 const swing=motion.matches?0:Math.sin(t*19)*3;
 if(sticker(c,'riley',x,y+2+swing,134*scale,153*scale,lean,mirror)){
   if(charm>=0){c.save();c.translate(x+16*scale,y+8*scale);shape(c,[[-5,-7],[-2,-4],[4,-5],[6,-9],[7,-2],[5,4],[-4,5],[-7,0]],colours[charm],ink,1.5);c.restore();}
   return;
 }
 c.save();c.translate(x,y);c.rotate(lean);c.scale(scale,scale);
 const foot=proud?0:Math.sin(t*15)*7;
 shape(c,[[-11,38],[-16-foot*.7,51],[-24-foot,57]],null,ink,7);shape(c,[[9,38],[16+foot*.7,51],[25+foot,55]],null,ink,7);
 shape(c,[[-11,38],[-16-foot*.7,51],[-24-foot,57]],null,'#6851ac',4);shape(c,[[9,38],[16+foot*.7,51],[25+foot,55]],null,'#6851ac',4);
 smudge(c,[[-11,14],[-22,37],[3,44],[23,37],[12,13]],'#ef72a5',19);
 shape(c,[[-13,20],[-31,proud?4:18+foot]],null,ink,6);shape(c,[[16,21],[34,proud?4:24-foot]],null,ink,6);
 shape(c,[[-13,20],[-31,proud?4:18+foot]],null,'#f2b786',3);shape(c,[[16,21],[34,proud?4:24-foot]],null,'#f2b786',3);
 smudge(c,[[-23,0],[-24,-30],[-12,-44],[9,-46],[24,-33],[27,-10],[31,8],[17,4],[-20,13]],'#eebc40',33);
 blob(c,1,-15,19,21,'#f7c596');
 smudge(c,[[-23,-24],[-20,-36],[-5,-44],[14,-39],[24,-32],[22,-24],[11,-31],[2,-22],[-5,-34],[-12,-22]],'#ffd55c',17);
 shape(c,[[-21,-21],[-5,-22],[-4,-9],[-19,-8],[-21,-21]],null,'#593282',3);
 shape(c,[[4,-22],[20,-21],[18,-8],[4,-9],[4,-22]],null,'#593282',3);
 shape(c,[[-5,-16],[4,-16]],null,'#593282',3);
 blob(c,-11,-15,1.3,2,ink,ink);blob(c,12,-15,1.3,2,ink,ink);
 if(proud)shape(c,[[-7,-3],[0,3],[7,-3]],'#fffaf0');else blob(c,1,0,4,3,'#f5a48d',ink);
 c.restore();
}
const grainCache=new Map();
function scenery(c,w,h,q,seed){
 const key=[w,h,q,seed].join(':');
 if(grainCache.has(key)&&c.drawImage){c.drawImage(grainCache.get(key),0,0);return;}
 const original=c;let buffer=null;
 if(typeof document.createElement==='function'&&c.drawImage){buffer=document.createElement('canvas');buffer.width=w;buffer.height=h;c=buffer.getContext('2d');}
 const random=rng(seed+q*67), ground=h*.83;
 c.fillStyle='#fff0c2';c.fillRect(0,0,w,h);
 const skies=['#7eafdc','#d08dd0','#d89c56','#a48cbd','#c26f91'];
 // Lines stay knowingly messy: uncoloured paper between wax strokes and overruns.
 for(let i=0;i<205;i++){
   const x=random()*w,y=random()*h*.83,len=14+random()*90;
   c.globalAlpha=.14+random()*.20;
   shape(c,[[x-len,y+13],[x-len*.28,y-5],[x+len*.45,y-15+random()*16],[x+len,y-18]],null,skies[q],3+random()*7);
 }
 c.globalAlpha=1;
 for(let i=0;i<7;i++){
   const x=34+random()*(w-65),y=25+random()*h*.52,s=.49+random()*.29;
   c.save();c.translate(x,y);c.rotate((random()-.5)*.32);c.scale(s,s);
   smudge(c,[[-53,7],[-45,-8],[-20,-12],[-14,-29],[4,-22],[20,-26],[25,-11],[46,-7],[49,4],[17,15],[-17,9]],'#fff4d8',i+q,'#7657a3');
   c.restore();
 }
 if(q===4){c.save();c.translate(w*.80,h*.23);shape(c,[[-44,-4],[-24,-19],[-13,-15],[1,-33],[13,-9],[28,-16],[25,7],[50,13],[29,21],[6,15],[-12,23],[-19,12]],'#ffae51','#8d204f',4);c.restore();}
 for(let i=0;i<98;i++){
   const x=random()*w,y=ground+random()*(h-ground+10),d=.3+random()*.7;
   c.globalAlpha=.24+random()*.36;shape(c,[[x-27*d,y+8],[x-9*d,y-2],[x+35*d,y-11]],null,i%5===0?'#96823c':'#566f39',2+random()*7);
 }
 c.globalAlpha=1;
 for(let i=0;i<24;i++){const x=random()*w,y=ground+10+random()*(h-ground-10);shape(c,[[x-7,y-5],[x,y],[x+random()*9,y-10]],null,i%6?'#3d6532':'#bf4280',1.8+random()*2);}
 // Specks punched through broad fills give the wax that dry paper tooth.
 if(c.fillRect){
   for(let i=0;i<9600;i++){
     const x=random()*w,y=random()*h;
     c.globalAlpha=.17+random()*.32;c.fillStyle=i%5===0?'#7a5254':'#fff7d9';c.fillRect(x,y,.4+random()*1.7,.42+random()*1.2);
   }
 }
 c.globalAlpha=1;
 if(buffer){grainCache.set(key,buffer);original.drawImage(buffer,0,0);}
}
function canvas(id){const e=$(id),c=e.getContext('2d');return {c,w:e.width,h:e.height};}
function poster(t=0){
 const {c,w,h}=canvas('poster');scenery(c,w,h,0,7);const s=motion.matches?0:t;
 for(const [i,x,y,sz,r] of [[0,71,93,1.32,-.61],[1,250,75,1.05,.58],[2,386,163,1.33,2.01],[3,84,247,1.04,1.02]]){
   const bob=Math.sin(s*2.4+i)*9;
   cat(c,x,y+bob,sz,i,r+Math.sin(s*2+i)*.13,s);
   shape(c,[[x-12,y-39],[x-9,y-66],[x-4,y-73]],null,'#4c4d96a3',3.3);
 }
 riley(c,260,290,-.13+Math.sin(s*3)*.083,s,true,1.59);
 scribble(c,'NO SKY LICENCE',114,354,18,'#7c2682');
 scribble(c,'THIS IS RILEY!',322,395,22,'#922f62');
 shape(c,[[354,366],[331,343],[321,332],[325,349],[321,332],[341,336]],null,'#bf3666',4.1);
 scribble(c,'meow???',382,62,21,'#523b9d');
}
function animateMenu(ms){
 if(document.body.dataset.view!=='home'){menuLoop=0;return;}
 poster(ms/1000);menuLoop=motion.matches?0:requestAnimationFrame(animateMenu);
}
let audio=null,musicAt=-1,noteIndex=0;
function wakeAudio(){if(!sound)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!audio&&Audio)audio=new Audio();audio?.resume().catch(()=>{});}catch{}}
function tone(hz,to=hz,length=.11,wave='triangle',vol=.04,delay=0){
 if(!sound||!audio||audio.state!=='running')return;
 const t=audio.currentTime+delay,k=audio.createOscillator(),g=audio.createGain();
 k.type=wave;k.frequency.setValueAtTime(hz,t);k.frequency.exponentialRampToValueAtTime(to,t+length);
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+.018);g.gain.exponentialRampToValueAtTime(.001,t+length);
 k.connect(g);g.connect(audio.destination);k.start(t);k.stop(t+length+.02);
}
function chime(){[392,494,587,784].forEach((n,i)=>tone(n,n,.30,'triangle',.045,i*.09));}
function meow(q=0){const m=q===4?.67:1;tone(420*m,755*m,.12,'triangle',.050);tone(716*m,285*m,.21,'triangle',.049,.09);}
function poof(big=false){[330,247,139,78].slice(0,big?4:3).forEach((n,i)=>tone(n,n*.67,big?.16:.075,'square',big?.068:.045,i*(big?.077:.026)));}
function alertCue(boss=false){[440,587,783].forEach((n,i)=>tone(boss?n*.6:n,n,.18,'square',.035,i*.076));}
const song=[261.6,329.6,392,349.2,293.7,440,392,246.9,261.6,311.1,392,466.2,329.6,293.7,349.2,196];
function soundtrack(ms,q){
 if(ms<musicAt)return;musicAt=ms+[340,293,240,203,185][q];
 const boss=[130.8,130.8,155.6,123.4,130.8,103.8,110,116.5];
 const n=q===4?boss[noteIndex%8]:song[noteIndex%song.length];tone(n,n*(q===4?.94:1),q===4?.25:.20,q===4?'square':'triangle',.021);
 if(noteIndex++%4===0)tone(q===4?67:130.8,54,.17,'sine',.046);
}
let run=null, animation=0, lastRead=-1, lastCue='', meowAt=0;
function popup(q,lower=false){
 const card=$('cue-card');
 $('card-kicker').textContent=q===4?'FINAL BOSS · THE ENTIRE CAT':'MOVE YOUR BRUSH · '+(q+1)+' OF 4';
 $('card-title').textContent=q===4?(lower?'BOTTOM FRONT':'FRONT TEETH'):'YOUR '+zones[q].toUpperCase();
 $('card-note').textContent=q===4?(lower?'Brush the front and behind':'Top front first, then bottom front'):'Riley will deal with the cat problem.';
 card.hidden=false;card.classList.remove('pop');void card.offsetWidth;card.classList.add('pop');
}
const goofy=['I’M NOT WEATHER','ABANDON SOCKS','WAS THIS A WINDOW','I SAW A BIRD ONCE','I’M MADE OF SOUP','BOTTOM TEXT','MY LEGS ARE WRONG','IT’S ENTIRELY CAT'];
function wobbleBurst(c,x,y,age,size,label='POOF'){
 if(age<0||age>.82)return;
 c.save();c.globalAlpha=1-age/.82;c.translate(x,y);
 const ease=Math.sin(Math.min(1,age*1.65)*Math.PI*.5),r=size*(.27+.87*ease),p=rng(514);
 for(let i=0;i<15;i++){
   const a=i*2.39996,d=r*(.7+p()*.77),sx=Math.cos(a)*d,sy=Math.sin(a)*d;
   shape(c,[[sx*.70,sy*.70],[sx,sy],[sx*1.13+3,sy*.97-2]],null,['#b73770','#e09b28','#5545a9','#3b7160'][i%4],2.9);
 }
 c.scale(.77+.29*ease,.74+.31*ease);scribble(c,label,0,6,size*.49,'#902c6b');c.restore();
}
function paint(ms,q,finalAge=-1){
 const {c,w,h}=canvas('weather'),t=Math.max(0,ms)/1000;
 scenery(c,w,h,q,7);
 const spacing=[1.58,1.03,.78,.55,.81][q],falling=[2.57,2.32,2.06,1.78,1.84][q];
 const n=Math.floor(t/spacing), off=motion.matches?0:t, air=[];
 for(let i=Math.max(0,n-8);i<=n;i++){
  const age=t-i*spacing;
  if(age>falling+.62)continue;
  const rand=rng(309+i*733+q*739), left=q===0||q===2;
  const dx=Math.max(49,Math.min(w-49,(q===4?.50:left?.33:.67)*w+(rand()-.5)*w*(q>1?.79:.58)));
  const travel=motion.matches?.46:Math.min(1,age/falling);
  const type=q===0?i%2:(i+q*2)%7,x=dx+Math.sin(off*(q>1?7:4)+i*9)*(motion.matches?0:q>2?31:12);
  const y=-39+travel*h*.90;
  air.push({i,x,y,age,type,ang:motion.matches?-.15:((i%3)-1)*age*(q>=2?2.9:1.04)+.16,size:[.61,.73,.86,.90,.72][q]*(.85+rand()*.38)});
 }
 if(q===4){
  const local=Math.max(0,ms-96000), swing=Math.sin(off*(local>17000?5:2.7))*w*.12;
  const x=w*.50+swing,y=h*.28+Math.min(h*.095,local*.007), grow=Math.min(1,local/1750),fade=finalAge<0?1:Math.max(0,1-finalAge*2.75),small=finalAge<0?1:Math.max(.2,1-finalAge*1.9);
  if(fade>0){
   c.save();c.globalAlpha=fade;
   if(!sticker(c,'boss',x,y,w*(.36+.38*grow)*small,h*.46*small,Math.sin(off*3)*.12)){
     cat(c,x-46,y+2,1.2,5,-.3,t);cat(c,x+54,y,1.2,6,.3,t);cat(c,x,y-21,1.44,7,0,t);
   }
   c.restore();
   scribble(c,local<12000?'SURRENDER YOUR TOAST':'I HAVE THREE OPINIONS',w*.5,34,17,'#8e2357');
   if(!motion.matches&&local>2100){
    const cycle=(local%2750)/2750;
    if(cycle<.77)for(let i=0;i<3;i++){
      const k=Math.max(0,cycle-.05*i)/.77, sx=x+(i-1)*(20+w*.21*k),sy=y+28+h*.47*k;
      c.save();c.translate(sx,sy);c.rotate(k*6+i);
      shape(c,[[-8,-13],[-2,-15],[4,-13],[2,-3],[9,-3],[11,3],[4,8],[-7,4],[-6,-4]],['#e15a7d','#8a80d0','#f1aa41'][i],'#664080',2.6);
      shape(c,[[-7,-7],[2,-6]],null,'#fce9a8',2);c.restore();
    }
    if(cycle<.14)scribble(c,'BEHOLD! SOCKS!',w*.50,y+67,16,'#902c6b');
   }
  }
  if(finalAge>=0){
    wobbleBurst(c,w*.48,h*.25,finalAge*0.49,w*.59,'PFFFFFT!');
    wobbleBurst(c,w*.77,h*.37,finalAge-.28,w*.24,'PFFT');
    wobbleBurst(c,w*.23,h*.39,finalAge-.43,w*.24,'MEH');
  }
 }
 for(const a of air){
  if(a.age>falling){
   if(!motion.matches&&finalAge<0)wobbleBurst(c,a.x,a.y,a.age-falling,42+q*9,a.i%3?'BOING':'BONK');
   continue;
  }
  if(finalAge>=0)continue;
  if(!motion.matches&&a.y<h*.70){
   shape(c,[[a.x-21,a.y-40],[a.x-15,a.y-58],[a.x-20,a.y-74]],null,'#6c47a593',3.2);
   shape(c,[[a.x+13,a.y-41],[a.x+18,a.y-57],[a.x+15,a.y-68]],null,'#a948769c',2.3);
  }
  cat(c,a.x,a.y,a.size,a.type,a.ang,t);
  if(a.age>falling*.66&&a.i%3===0&&q>0)scribble(c,goofy[a.type],Math.max(88,Math.min(w-88,a.x)),a.y-47,14,'#802758');
 }
 const danger=air.filter(a=>a.y>h*.63&&a.age<falling).sort((a,b)=>b.y-a.y)[0];
 let target=danger?(danger.x>w*.51?w*.23:w*.77):w*.5+Math.sin(off*1.4)*w*.21, lean=0, mirror=false;
 if(!run)target=w*.5;
 if(run){const move=(target-run.x)*.15;run.x=motion.matches?w*.5:run.x+move;target=run.x;lean=motion.matches?0:Math.max(-.29,Math.min(.29,move*.021));mirror=move<0;}
 const hop=danger&&!motion.matches?Math.abs(Math.sin(off*13))*13:0;
 riley(c,target,h*.833-hop,lean,off,false,1.02,mirror);
 if(danger&&!motion.matches&&finalAge<0){
   scribble(c,'NO THANK YOU',Math.max(80,Math.min(w-80,target)),h*.63,16,'#842363');
   const just=air.find(z=>z.age>=falling-.10&&z.age<falling+.09);
   if(just&&run&&run.popKey!==q+':'+just.i){run.popKey=q+':'+just.i;poof();}
 }
}
function cue(q,step,ms){
 const tag=q+':'+step;if(lastCue===tag)return; const changed=lastCue.split(':')[0]!==String(q);
 lastCue=tag;
 const front=q===4,lower=front&&step===1;
 if(changed||lower){popup(q,lower);run.cardUntil=ms+CARD;alertCue(front);}
 $('wave').textContent=waves[q];$('where').textContent=front?(lower?'Your bottom front teeth':'Your top front teeth'):'Your '+zones[q];
 $('how').textContent=front?frontTips[step]:tips[step];$('where').closest?.('.cue')?.classList.toggle('front',front);
 document.querySelectorAll('[data-zone]').forEach((node,i)=>{node.classList.toggle('lit',i===q);node.classList.toggle('done',i<q);});
 document.querySelectorAll('[data-front]').forEach((node,i)=>node.classList.toggle('lit',front&&i===step));
 [...$('pips').children].forEach((node,i)=>node.className=(i===4?'front-pip ':'')+(i<q?'done':i===q?'active':''));
 $('pips').setAttribute('aria-label','Brushing phase '+(q+1)+' of 5');
}
function display(s){if(lastRead===s)return;lastRead=s;$('time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function overlay(label){$('overlay').hidden=!label;$('overlay').textContent=label;}
function finish(){
 if(!run)return;
 cancelAnimationFrame(animation);run=null;display(0);updateHome();chime();
 const id=Math.min(lastPrize,names.length-1),fresh=lastPrize<names.length;
 $('winLine').textContent=(fresh?'New sticker: '+names[id]+'. ':'All eight stickers collected. ')+count+(count===1?' brush':' brushes')+' saved. The sky has been put on report.';
 const {c,w,h}=canvas('prizeArt');scenery(c,w,h,2,39);
 riley(c,w*.29,h*.62,-.11,0,true,1.0);cat(c,w*.74,h*.55,1.42,id,.25);
 scribble(c,'I REGRET NOTHING',w*.69,h*.88,18,'#602771');show('win','again');
}
function tick(now){
 if(!run||run.paused)return;
 const elapsed=now-run.start;
 if(elapsed>=READY+BRUSH){
   if(!run.earned){
     run.earned=true;lastPrize=count;count++;save();updateHome();display(0);$('cue-card').hidden=true;
     $('wave').textContent='CATASTROPHE AVERTED';$('where').textContent='Brushing complete!';$('how').textContent='That cat was mostly air.';
     $('pause').disabled=true;$('end').disabled=true;poof(true);
   }
   const age=(elapsed-READY-BRUSH)/1000;
   if(age>=FINALE/1000){finish();return;}
   paint(BRUSH,4,age);
 }else if(elapsed<READY){
  const n=Math.max(1,Math.ceil((READY-elapsed)/1000));
  if(n!==run.countdown){run.countdown=n;tone(324,360,.17);}
  overlay(String(n));paint(-1,0);
 }else{
  const ms=elapsed-READY;overlay('');display(Math.ceil((BRUSH-ms)/1000));
  const [q,step]=phase(ms);cue(q,step,ms);
  if(ms>=run.cardUntil)$('cue-card').hidden=true;
  paint(ms,q);soundtrack(ms,q);
  if(ms>=meowAt){meow(q);meowAt=ms+[5400,3900,3050,2350,2120][q];}
 }
 if(run)animation=requestAnimationFrame(tick);
}
function start(){
 if(run)return;
 wakeAudio();run={start:performance.now(),paused:false,pausedAt:0,countdown:-1,x:240,earned:false,cardUntil:0,popKey:''};
 $('cue-card').hidden=true;$('pause').disabled=false;$('end').disabled=false;$('where').closest?.('.cue')?.classList.remove('front');
 lastRead=-1;lastCue='';musicAt=0;noteIndex=0;meowAt=1800;display(120);
 $('wave').textContent='GET READY';$('where').textContent='Grab your toothbrush';$('how').textContent='Riley will dodge automatically.';
 $('pause').textContent='Pause';$('pips').setAttribute('aria-label','Brushing progress');
 [...$('pips').children].forEach(n=>n.className='');document.querySelectorAll('[data-zone]').forEach(n=>n.classList.remove('lit','done'));
 show('play','pause');tick(performance.now());
}
function pause(force=false){
 if(!run||run.earned||force&&run.paused)return;
 const now=performance.now();
 if(!run.paused){
  if(now-run.start>=READY+BRUSH){tick(now);return;}
  run.paused=true;run.pausedAt=now;cancelAnimationFrame(animation);overlay('CAT NAP');$('pause').textContent='Resume';
 }else{
  wakeAudio();run.start+=now-run.pausedAt;run.paused=false;$('pause').textContent='Pause';tick(now);
 }
}
function album(){
 const root=$('cards');root.replaceChildren();
 names.forEach((name,i)=>{
  const card=document.createElement(count>i?'button':'div'),label=document.createElement('b');
  card.className='card'+(count>i?'':' locked')+(charm===i?' equipped':'');
  if(count>i){const art=document.createElement('canvas');art.width=100;art.height=75;art.setAttribute('aria-hidden','true');cat(art.getContext('2d'),48,35,.89,i,i%2?.2:-.12);card.append(art);label.textContent=name+(charm===i?' ✓':'');card.setAttribute('aria-pressed',String(charm===i));card.onclick=()=>{const focused=charm===i;charm=focused?-1:i;save();tone(583,699,.12,'triangle',.05);album();root.children[i].focus?.();};}
  else {label.textContent='?';label.setAttribute('aria-label','Locked cat sticker');}
  card.append(label);root.append(card);
 });if(!$('album').open)$('album').showModal();
}
function updateSound(){$('sound').textContent=sound?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',String(sound));}
$('sound').onclick=()=>{sound=!sound;save();updateSound();if(sound){wakeAudio();meow();}else audio?.suspend().catch(()=>{});};
$('start').onclick=start;$('pause').onclick=()=>pause();$('stickers').onclick=album;
$('end').onclick=()=>{if(!run)return;const wasPaused=run.paused;pause(true);if(!run)return;if(confirm('End this brush? It won’t count unless the timer reaches zero.')){cancelAnimationFrame(animation);run=null;show('home','start');}else if(!wasPaused)pause();};
$('again').onclick=()=>show('home','start');
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true);});
window.addEventListener('pagehide',()=>pause(true));
poster();updateHome();updateSound();show('home');
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
