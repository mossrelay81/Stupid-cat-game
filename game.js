'use strict';
const $=s=>document.getElementById(s), asInt=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const KEY='stupid-cat-game-v1', PERIOD=24000, BRUSH=5*PERIOD, READY=3000, FINALE=2100, CARD=3600;
const names=['Beans','Susan Sideways','Sir Honks','The Blur','Wet Toast','Margaret???','That One Again','The Entire Cat'];
const colours=['#ee8a52','#9793d5','#e9cf58','#9cc183','#e690b6','#b69477','#a8cbdc','#d99266'];
const zones=['upper left','upper right','lower left','lower right'];
const waves=['CAT DRIZZLE','UMBRELLA CATS','CARDBOARD CATS','THE LAUNDRY TORNADO','THE ENTIRE CAT · FINAL BOSS'];
const forecast=['ONE CLOUD MADE A BAD CHOICE','THE UMBRELLAS ARE UPSIDE DOWN','SOMEONE ORDERED MORE CATS','PLEASE REMAIN IN YOUR TROUSERS'];
const kits=[
 ['Just Riley',0,'No accessories. Still a liability.'],['Puddle Boots',1,'For puddles and questionable landings.'],
 ['Emergency Umbrella',2,'Certified for rain. Not cats.'],['Saucepan Helmet',4,'Definitely not the good saucepan.'],
 ['Very Official Cape',6,'A towel. We checked.']
];
const tips=['Gently brush the outside.','Brush the inside on this side.','Brush the chewing surfaces.'];
const frontTips=['Gently brush across your top front teeth, then behind them.','Gently brush across your bottom front teeth, then behind them.'];
const quips=['I MEANT TO DO THAT','WHY AM I TALL','NO BRAKES','SORRY (LIE)','PLONK','I LIVE HERE NOW','BRB GRAVITY','TOO MUCH CAT'];
function phase(ms){
 const q=Math.max(0,Math.min(4,Math.floor(ms/PERIOD)));
 return [q,q===4?Math.min(1,Math.floor((ms-q*PERIOD)/12000)):Math.min(2,Math.floor((ms-q*PERIOD)/8000))];
}
let count=0, sound=true, charm=-1, lastPrize=-1, kit=0, best=0;
try{const raw=JSON.parse(localStorage.getItem(KEY)||'{}')||{};count=asInt(raw.count);sound=raw.sound!==false;charm=Number.isInteger(raw.charm)&&raw.charm>=0&&raw.charm<Math.min(count,names.length)?raw.charm:-1;kit=kits[raw.kit]?.[1]<=count?raw.kit:0;best=asInt(raw.best);}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify({count,sound,charm,kit,best}));}catch{$('storage-warning').hidden=false;}}
function updateHome(){$('brushes').textContent=count;$('sticker-count').textContent=Math.min(count,names.length)+'/'+names.length;}
function show(view,focus){for(const id of ['home','play','win'])$(id).hidden=id!==view;document.body.dataset.view=view;if(view==='home'&&!menuLoop)menuLoop=requestAnimationFrame(animateMenu);if(focus)$(focus).focus({preventScroll:true});}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const art={}; let menuLoop=0;
if(typeof Image==='function')for(const [id,file] of Object.entries({riley:'riley',orange:'orange-cat',purple:'purple-cat',boss:'cat-boss',runA:'riley-run-a',runB:'riley-run-b',duck:'riley-duck',cheer:'riley-cheer',umbrella:'umbrella-cat',box:'box-cat',sock:'sockball',pancake:'deflated-cat'})){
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
 if(!coords.length)return;
 c.beginPath();c.moveTo(coords[0][0],coords[0][1]);
 for(let i=1;i<coords.length+(fill?1:0);i++){
   const [x0,y0]=coords[i-1], [x1,y1]=coords[i%coords.length];
   const dx=x1-x0,dy=y1-y0, length=Math.hypot(dx,dy);
   if(!length)continue;
   const wobble=(i%2?-1:1)*Math.min(9,.19*length);
   c.quadraticCurveTo(x0+dx*.46-dy/length*wobble,y0+dy*.57+dx/length*wobble,x1,y1);
 }
 if(fill)c.closePath();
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
 c.scale(1,.96+Math.cos(y)*.09);c.fillStyle=colour;c.font='400 '+size+'px "Cat Scribble","Chalkboard SE",cursive';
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
function gearDoodle(c,x,y,scale,mirror,t,frame){
 if(!kit)return;c.save();c.translate(x,y);c.scale(scale*(mirror?-1:1),scale);
 const sway=motion.matches?0:Math.sin(t*12)*4;
 if(kit===1){
   const feet={runA:[[-34,64],[33,40]],runB:[[-35,65],[41,43]],duck:[[-18,57],[15,54]],cheer:[[-30,64],[34,63]],riley:[[-24,57],[32,62]]}[frame]||[[-33,64],[25,62]];
   for(const [x,y] of feet){
     c.save();c.translate(x,y);c.scale(.77,.77);
     smudge(c,[[-13,-13],[5,-14],[10,-1],[17,3],[13,9],[-12,8]],'#5fc6a2',12,'#3e5765');c.restore();
   }
 }
 if(kit===2){
   shape(c,[[17,31],[24,-49],[29,-83]],null,'#65416f',4);
   smudge(c,[[-21,-66],[-9,-84],[12,-93],[26,-93],[52,-81],[67,-56],[44,-64],[31,-57],[17,-66],[-1,-59]],'#fb8d89',22,'#6b467c');
   shape(c,[[25,-90],[16,-73],[17,-66],[1,-60]],null,'#834685',2.5);
 }
 if(kit===3){
   smudge(c,[[-40,-43],[-34,-62],[-17,-72],[14,-69],[36,-53],[35,-40],[9,-45],[-16,-39]],'#9fc9cc',19,'#4e536d');
   shape(c,[[32,-49],[47,-58],[53,-51],[37,-42]],null,'#4e536d',5);
 }
 if(kit===4){
   smudge(c,[[-21,0],[-38,22],[-58,41+sway],[-22,43],[3,15]],'#df83b3',31,'#8a4870');
   shape(c,[[-35,10],[-28,15],[-36,22]],null,'#ffdd80',3);
 }
 c.restore();
}
function riley(c,x,y,lean,t,proud=false,scale=1,mirror=false,expression='run'){
 const swing=motion.matches?0:Math.sin(t*19)*3;
 const frame=motion.matches?'riley':proud?'cheer':expression==='duck'?'duck':expression==='idle'?'riley':Math.floor(t*9)%2?'runA':'runB';
 const fy=frame==='duck'?y+scale*26:y+2+swing;
 const framed=sticker(c,frame,x,fy,145*scale,(frame==='duck'?107:153)*scale,lean,mirror);
 if(framed||sticker(c,'riley',x,y+2+swing,134*scale,153*scale,lean,mirror)){
   if(frame==='duck'&&framed){c.save();c.translate(x,fy-62*scale);scribble(c,'EEK!',0,0,14*scale,'#873180');c.restore();}
   gearDoodle(c,x,fy,scale,mirror,t,framed?frame:'riley');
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
 if(grainCache.size>=14)grainCache.delete(grainCache.keys().next().value);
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
   for(let i=0;i<Math.min(16000,9600*w/480);i++){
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
   if(!(i===1&&sticker(c,'umbrella',x,y+bob,123,146,r+Math.sin(s*2+i)*.11))&&!(i===3&&sticker(c,'box',x,y+bob,122,124,r+Math.sin(s*2+i)*.12)))cat(c,x,y+bob,sz,i,r+Math.sin(s*2+i)*.13,s);
   shape(c,[[x-12,y-39],[x-9,y-66],[x-4,y-73]],null,'#4c4d96a3',3.3);
 }
 riley(c,260,290,-.13+Math.sin(s*3)*.083,s,Math.sin(s*1.7)<-.48,1.59,false,Math.sin(s*2)>.74?'duck':'run');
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
const chip=$('chip-score');
let mediaMusic=false, themePlaying=false, playId=0;
function musicUI(){
 $('theme').textContent=themePlaying?'♪ Stop the silly music':'♪ Play the silly music';
 $('theme').setAttribute('aria-pressed',String(themePlaying));
}
function hushMusic(){
 playId++;mediaMusic=false;themePlaying=false;
 chip?.pause?.();$('music-retry').hidden=true;musicUI();
}
function playMusic(reset=false,theme=false){
 if(!sound||!chip?.play)return;
 const ticket=++playId;mediaMusic=true;themePlaying=theme;musicUI();
 try{
   if(reset){chip.currentTime=0;chip.playbackRate=1;}
   chip.volume=.79;
   const playing=chip.play(); // Called directly from Start or another real tap.
   playing?.then?.(()=>{if(ticket===playId)$('music-retry').hidden=true;})?.catch?.(()=>{
      if(ticket!==playId)return;
      mediaMusic=false;themePlaying=false;musicUI();$('music-retry').hidden=!run||run.paused||run.earned;
   });
 }catch{
   mediaMusic=themePlaying=false;musicUI();$('music-retry').hidden=!run||run.paused||run.earned;
 }
}
chip?.addEventListener?.('error',()=>{
 if(!mediaMusic)return;
 mediaMusic=false;themePlaying=false;musicUI();$('music-retry').hidden=!run||run.paused||run.earned;
});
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
const songs=[
 [72,72,74,67,73,0,64,67,71,70,67,72,63,62,65,0],
 [77,76,73,72,69,68,72,61,77,77,0,70,74,66,67,0],
 [65,70,76,74,65,64,69,58,76,75,72,67,65,58,57,0],
 [79,67,78,66,80,68,82,70,73,65,74,66,76,62,61,0],
 [38,38,41,37,44,0,34,38,46,45,44,43,37,0,49,36]
];
const basses=[47,50,42,45,34],hz=m=>440*2**((m-69)/12);
function panicky(x=0){const n=245+x*48;tone(n,n*1.63,.065,'square',.031);tone(n*.91,n*.41,.12,'triangle',.035,.047);}
function retroBurp(k=.8,at=0){for(let j=0;j<4;j++)tone((124-j*14)*k,(92-j*9)*k,.055,'sawtooth',.026-j*.003,at+j*.028);}
function soundtrack(ms,q){
 if(ms<musicAt)return;
 const local=ms-q*PERIOD,boss=q===4,i=noteIndex++,slot=i%16,row=songs[q],m=row[slot],n=m?hz(m):0;
 const base=[194,164,145,124,170][q];
 // The extra-short pickups and wrong-note grace stabs are deliberate.
 musicAt=ms+(i%2?.82:1.18)*(boss?Math.max(94,base-local/320):base);
 if(n){
   const k=(slot===6||slot===13)?1.058:1;
   tone(n*k,n*(slot===14?.70:1),slot%4===3?.135:.092,'square',boss?.044:.034);
   if(slot===1||slot===12)tone(n*1.5,n*.98,.052,'triangle',.017,.027);
 }
 if(slot%4===0){const bass=hz(basses[q]+(slot===12?-2:0));tone(bass,bass*.88,.135,'triangle',.041);}
 if(slot%4===2)tone(112,55,.058,'square',.023);
 if(slot===7||slot===15)retroBurp(boss?.68:.94,.017);
 if(q>=2&&slot%4===1)tone(831,466,.036,'square',.015);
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
const airTime=[2.90,3.00,1.63,1.52,1.80], spawnSpacing=[1.49,1.11,.84,.61,.72];
function frameHazards(time,q,w,h,calm){
 const local=Math.max(0,(time-q*PERIOD)/1000), step=spawnSpacing[q], n=Math.floor(local/step), list=[];
 for(let i=Math.max(0,n-7);i<=n;i++){
   const lane=i%4, age=local-i*step, rand=rng(551+i*733+q*739), left=q===0||q===2;
   const variant=q===1?'umbrella':q===2?'box':q===3?(i%3===1?'box':'sock'):q===4?(i%2?'sock':'box'):'regular';
   const total=airTime[q]+(variant==='umbrella'?.15*(i%3):0), t=Math.min(1,age/total);
   if(age>total+.68)continue;
   const dx=Math.max(52,Math.min(w-52,(q===4?.50:left?.33:.67)*w+(rand()-.5)*w*(q>=2?.82:.60)));
   let x=dx,y=-64+t*h*.91,angle=.22*(i%3-1);
   if(q===1){x+=Math.sin(t*Math.PI*3.5+i)*32;y+=Math.sin(Math.PI*t)*23;angle+=Math.sin(t*9+i)*.32;}
   if(q===2){x+=(lane%2?-1:1)*(.25-t)*w*.25;y=-77+Math.pow(t,1.43)*h*.94;angle=(lane%2?-1:1)*t*5.9;}
   if(q===3){const funnel=t*Math.PI*2.3+i; x=w*.5+Math.cos(funnel)*(w*.19+Math.sin(t*Math.PI)*w*.22);y=-43+t*h*.91;angle=funnel*.63;}
   if(q===4){x+=(lane%2?-1:1)*Math.sin(t*3.1)*56;y=-86+t*h*.92;angle=i+t*5;}
   if(calm){x=dx;y=h*.31;angle=0;}
   const depth=calm?.78:Math.pow(t,1.31), base=[.78,1.02,1.12,1.13,.94][q]*(.84+rand()*.30);
   y+=calm?0:Math.sin(Math.PI*t)*(-16+5*q);
   const size=base*(.39+depth*.91);
   list.push({i,x,y,age,total,angle,variant,size,depth,landX:dx,type:q===0?i%2:(i+q*2)%7});
 }
 return list;
}
function hazardSprite(c,a,t){
 if(a.variant==='regular'){cat(c,a.x,a.y,a.size,a.type,a.angle,t);return;}
 if(sticker(c,a.variant,a.x,a.y,108*a.size,128*a.size,a.angle))return;
 c.save();c.translate(a.x,a.y);c.rotate(a.angle);c.scale(a.size,a.size);
 if(a.variant==='umbrella'){
   cat(c,0,21,.50,0,.17,t);shape(c,[[1,8],[2,-21],[5,-39]],null,'#60396e',3);
   smudge(c,[[-39,-21],[-33,-34],[-12,-44],[6,-48],[22,-37],[41,-20],[25,-25],[10,-21],[-4,-23],[-19,-20]],'#df727c',55,'#73466f');
 }else if(a.variant==='box'){
   cat(c,0,-10,.68,1,-.17,t);smudge(c,[[-38,0],[-29,29],[29,33],[37,2],[13,8],[-8,1]],'#cb9b67',29,'#8d5867');
   scribble(c,'CAT?',0,24,14,'#703e77');
 }else{
   for(const [i,z] of [[0,-5],[1,16],[2,2]]){c.save();c.translate(z,i*5-15);c.rotate(i*1.9);smudge(c,[[-12,-20],[1,-19],[10,8],[20,14],[9,21],[-6,15],[-13,-5]],['#ce74a5','#9788cc','#e2a160'][i],24+i,'#7a5279');c.restore();}
   blob(c,-13,-2,5,6,'#fff9b8','#563671');blob(c,3,2,5,5,'#fff9b8','#563671');
 }
 c.restore();
}
function windy(c,w,h,local){
 const t=local/1000;
 for(let i=0;i<8;i++){const mid=w*.5+Math.sin(t*4+i*.5)*54,y=30+i*h*.096,spread=w*.26*(1-i*.079);c.globalAlpha=.29;shape(c,[[mid-spread,y],[mid-spread*.6,y-14],[mid+spread*.48,y-7],[mid+spread,y-22]],null,['#673d87','#cb629c','#784cb3'][i%3],5-i*.37);}
 c.globalAlpha=1;scribble(c,'SPIN CYCLE!',w*.56,72,21,'#7f347b');
}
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
function playCanvas(){
 const e=$('weather'),c=e.getContext('2d');
 const rect=e.getBoundingClientRect?.();
 if(!rect||!rect.width||!rect.height)return {c,w:e.width,h:e.height};
 // Render at CSS size (up to 1.5x backing pixels) so mobile portrait and
 // desktop landscape keep the same round shapes and don't distort sprites.
 const w=Math.round(rect.width),h=Math.round(rect.height),r=Math.min(1.5,window.devicePixelRatio||1);
 const pw=Math.round(w*r),ph=Math.round(h*r);
 if(e.width!==pw||e.height!==ph){e.width=pw;e.height=ph;}
 c.setTransform(r,0,0,r,0,0);return {c,w,h};
}
function waxOval(c,x,y,rx,ry,colour,opacity=1){
 if(!c.ellipse)return;
 c.save();c.globalAlpha=opacity;c.beginPath();c.ellipse(x,y,Math.max(1,rx),Math.max(1,ry),-.04,0,Math.PI*2);c.fillStyle=colour;c.fill();c.restore();
}
function depthScene(c,w,h,q,t,foreground=false){
 const far=motion.matches?0:t, anchor=w*.5;
 if(!foreground){
   const drift=Math.sin(far*.32)*w*.051;
   // Curved fields and narrow horizons: three paper cutout layers slip at
   // different speeds, with a drawn ellipse under every moving object.
   for(let i=0;i<3;i++){
     const b=[h*.72,h*.80,h*.876][i],d=drift*(i*.85+1.1),hill=['#8c80b253','#66826f56','#a8b76e8a'][i];
     c.beginPath();c.moveTo(-12,b);c.quadraticCurveTo(w*.13+d,b-57+i*12,w*.43+d,b-10);c.quadraticCurveTo(w*.64+d,b+20,w+24,b-32+i*8);
     c.quadraticCurveTo(w+43,h+42,w*.76,h+42);c.quadraticCurveTo(w*.31,h+35,-18,h+27);c.closePath();c.fillStyle=hill;c.fill();
   }
   for(let i=-4;i<=4;i++)for(let j=1;j<6;j++){
     const z=j/6,y=h*(.764+.244*z*z), cx=anchor+i*w*(.023+.223*z*z)+Math.sin(far*.7+i*.4)*11;
     if(cx>=-15&&cx<=w+15)waxOval(c,cx+Math.sin(j*2+i)*17*z,y,2.1+6*z,1.1+3*z,i%2?'#bd797b':'#9b7e54',.10+.22*z);
   }
   for(let i=0;i<6;i++){
     const seed=rng(14+i*739+q*17),x=w*((i+.4)/6)+Math.sin(far*(.36+i*.02)+i)*w*.055,y=h*(.19+seed()*.32);
     c.save();c.translate(x,y);c.scale(.48+i*.065,.54);
     waxOval(c,7,4,41,11,'#8a62a5',.22);
     smudge(c,[[-45,4],[-36,-7],[-21,-9],[-8,-21],[11,-14],[20,-17],[42,-5],[48,4],[16,9],[-15,10]],'#fff9d6',i+q+3,'#9a6d9c');
     c.restore();
   }
 }else if(!motion.matches){
   for(let i=0;i<11;i++){
     const a=((i*.148+far*.063)%1),x=w*(a*1.26-.13),y=h*(i%3===0?.96:.88+i%3*.047);
     c.globalAlpha=.36;shape(c,[[x-16,y+22],[x-6,y-10],[x-9,y-24]],null,['#42654e','#956063','#735098'][i%3],5+i%4);
   }
   for(let i=0;i<8;i++){const a=(far*.057+i*.718)%1,x=w*a,y=h*(i%2?.36:.63)+Math.sin(far*1.8+i)*32;c.globalAlpha=.14+i*.019;shape(c,[[x-7,y],[x+2,y-4],[x+10,y+3]],null,'#bd6791',2.6);}
   c.globalAlpha=1;
 }
}
function paint(ms,q,finalAge=-1){
 const {c,w,h}=playCanvas(),t=Math.max(0,ms)/1000,local=Math.max(0,ms-q*PERIOD),off=motion.matches?0:t;
 scenery(c,w,h,q,7);depthScene(c,w,h,q,t);
 const actionScale=Math.max(.68,Math.min(1.48,Math.min(w,h)/377));
 if(run&&run.width!==w){run.x=run.width?run.x*w/run.width:w*.5;run.width=w;}
 const hazards=frameHazards(ms,q,w,h,motion.matches).sort((a,b)=>a.depth-b.depth);
 if(q===3&&!motion.matches)windy(c,w,h,local);
 if(!motion.matches){for(const a of hazards){
   const d=a.depth,x=a.x+(a.landX-a.x)*(1-d)*.39;
   waxOval(c,x,h*(.898+.027*d),12+22*d,4+6*d,'#49304f',.05+.18*d);
 }}
 const danger=hazards.filter(a=>a.age<a.total&&a.age>a.total*.68).sort((a,b)=>b.age/b.total-a.age/a.total)[0];
 let target=w*.5+Math.sin(off*1.4)*w*.19,lean=0,mirror=false,pose=0;
 if(danger){
   target=danger.x>w*.50?w*.19:w*.81;
   if(run){
     const key=q+':'+danger.i;
     if(run.dodgeKey!==key){run.dodgeKey=key;run.leanAt=ms;}
     pose=Math.max(0,1-(ms-run.leanAt)/480);
   }
 }
 if(q<4&&ms>=0&&local<3800)scribble(c,forecast[q],w*.5,h*.303,17*actionScale,'#872b6c');
 if(q===4){
  const stage=Math.min(2,Math.floor(local/8000)),swing=Math.sin(off*(stage===2?5:2.6))*w*.12;
  const x=w*.50+swing,y=h*.35+Math.min(h*.074,local*.006),grow=Math.min(1,local/1550);
  const pancake=finalAge>=.65,motionAge=motion.matches?(finalAge>=0?.8:-1):finalAge;
  const squash=motionAge<0?1:Math.max(.29,1-motionAge*.87),live=motionAge<.71;
  if(live){
   c.save();if(motionAge>=0)c.globalAlpha=Math.max(0,1-motionAge*.81);
   if(!sticker(c,'boss',x,y,w*(.39+.37*grow),h*.47*squash,Math.sin(off*3)*.12)){
     cat(c,x-46,y+2,1.2,5,-.3,t);cat(c,x+54,y,1.2,6,.3,t);cat(c,x,y-21,1.44,7,0,t);
   }
   c.restore();
  }
  if(finalAge<0){
    scribble(c,['GIVE ME YOUR TOAST','I HAVE THREE OPINIONS','I NEED A LIE DOWN'][stage],w*.5,h*.302,17*actionScale,'#8e2357');
    if(!motion.matches&&local>1900){
      const period=[2830,2210,1450][stage],cycle=(local%period)/period;
      if(cycle<.83){
        const count=2+stage;
        for(let i=0;i<count;i++){
          const k=Math.min(1,Math.max(0,cycle-.045*i)/.83),fan=i-(count-1)/2;
          const sx=x+fan*(23+w*.15*k)+Math.sin(k*11+i)*19,sy=y+38+h*.42*k;
          if(!sticker(c,'sock',sx,sy,30+k*43,39+k*36,k*7+i))scribble(c,'SOCK',sx,sy,16,'#a13e66');
        }
      }
      if(cycle<.13)scribble(c,['BEHOLD! SOCKS!','MORE SOCKS!','THAT’S MY LAST CLEAN SOCK!'][stage],w*.5,y+76,16,'#902c6b');
    }
  }else{
    if(pancake||motion.matches){if(!sticker(c,'pancake',w*.49,h*.54,w*.82,h*.39,-.09))scribble(c,'ENTIRELY FLAT',w*.5,h*.48,38,'#a13e66');}
    if(!motion.matches){wobbleBurst(c,w*.49,h*.21,finalAge*.48,w*.60,'PFFFFFFFT!');wobbleBurst(c,w*.75,h*.40,finalAge-.26,w*.27,'PFFT');wobbleBurst(c,w*.23,h*.42,finalAge-.43,w*.25,'MEH');}
  }
 }
 for(const a of hazards){
  if(finalAge>=0)continue;
  if(a.age>=a.total){
   if(!motion.matches)wobbleBurst(c,a.x,a.y,a.age-a.total,40+q*9,['BOING','PLOP','CRUMPLE','BONK','PFFT'][q]);
   if(run){
     const key=q+':'+a.i;
     if(!run.landed.has(key)&&a.age-a.total<.30){
       run.landed.add(key);
       if(Math.abs(a.x-run.x)>52||motion.matches){
         run.dodges++;$('dodge-count').textContent=run.dodges;run.dodgeBadge=ms;
         if(!motion.matches&&ms-run.lastNoise>180){poof();run.lastNoise=ms;}
       }
     }
   }
   continue;
  }
  if(!motion.matches){

   if(a.y<h*.70){
    shape(c,[[a.x-21,a.y-40],[a.x-15,a.y-58],[a.x-20,a.y-74]],null,'#6c47a593',3.2);
    shape(c,[[a.x+13,a.y-41],[a.x+18,a.y-57],[a.x+15,a.y-68]],null,'#a948769c',2.3);
   }
  }
  const rig={...a,size:a.size*actionScale};
  hazardSprite(c,rig,t);
  if(a.age>a.total*.64&&a.i%4===1&&q>0)scribble(c,goofy[a.type],Math.max(94,Math.min(w-94,a.x)),a.y-67,15,'#802758');
 }
 if(!run)target=w*.5;
 if(run){const move=(target-run.x)*.18;run.x=motion.matches?w*.5:run.x+move;target=run.x;lean=motion.matches?0:Math.max(-.44,Math.min(.44,move*.027));mirror=move<0;}
 const hop=danger&&!motion.matches?(Math.sin(pose*Math.PI)*27+Math.abs(Math.sin(off*13))*6)*actionScale:0;
 const heroY=Math.min(h*.804,h-62-64*actionScale),expression=danger&&pose>.38?'duck':ms<0?'idle':'run';
 waxOval(c,target,heroY+70*actionScale,actionScale*(34-hop*.31),7*actionScale,'#42304e',.24-hop*.004);
 riley(c,target,heroY-hop,lean,off,finalAge>=0,actionScale,mirror,expression);
 if(danger&&!motion.matches&&finalAge<0){
   if(pose>.48&&danger.i%2===1){scribble(c,['NO THANKS','EXCUSE ME','NOOOPE','WHY?!'][danger.i%4],Math.max(91,Math.min(w-91,target)),heroY-97*actionScale,15*actionScale,'#842363');}
   shape(c,[[target+(mirror?26:-26),heroY+14*actionScale-hop],[target+(mirror?64:-64),heroY+27*actionScale-hop]],null,'#d2477b9c',3);
 }
 if(run&&ms-run.dodgeBadge<500&&finalAge<0){
   scribble(c,'+1 DODGE',Math.max(62,Math.min(w-62,target)),heroY-75*actionScale,15*actionScale,'#366345');
 }
 depthScene(c,w,h,q,t,true);
}
function cue(q,step,ms){
 const tag=q+':'+step;if(lastCue===tag)return; const changed=lastCue.split(':')[0]!==String(q);
 lastCue=tag;
 if(changed){noteIndex=0;musicAt=ms;panicky(q);if(mediaMusic&&chip)chip.playbackRate=[1,1.02,1.06,1.11,1.19][q];}
 const front=q===4,lower=front&&step===1;
 if(changed||lower){popup(q,lower);run.cardUntil=ms+CARD;alertCue(front);}
 $('wave').textContent=waves[q];$('boss-gauge').hidden=q!==4;$('where').textContent=front?(lower?'Your bottom front teeth':'Your top front teeth'):'Your '+zones[q];
 $('how').textContent=front?frontTips[step]:tips[step];$('where').closest?.('.cue')?.classList.toggle('front',front);
 document.querySelectorAll('[data-zone]').forEach((node,i)=>{node.classList.toggle('lit',i===q);node.classList.toggle('done',i<q);});
 document.querySelectorAll('[data-front]').forEach((node,i)=>node.classList.toggle('lit',front&&i===step));
 [...$('pips').children].forEach((node,i)=>node.className=(i===4?'front-pip ':'')+(i<q?'done':i===q?'active':''));
 $('pips').setAttribute('aria-label','Brushing phase '+(q+1)+' of 5');
}
function display(s){if(lastRead===s)return;lastRead=s;$('time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function overlay(label){$('overlay').hidden=!label;$('overlay').textContent=label;}
function bossPercent(pct){
 const label=$('boss-gauge-label');
 if(label.textContent===pct+'% CAT')return;
 label.textContent=pct+'% CAT';document.querySelectorAll('.boss-faces i').forEach((n,i)=>n.classList.toggle('off',pct<=i*33));
}
function finish(){
 if(!run)return;
 const finalDodges=run.dodges,newRecord=run.record,unlocked=kits.find(item=>item[1]===count&&item[1]>0);
 cancelAnimationFrame(animation);run=null;display(0);updateHome();chime();
 const report=$('report');report.replaceChildren();
 for(const line of [finalDodges+' ridiculous dodges',newRecord?'NEW DODGE RECORD':'Record: '+best,unlocked?'New kit: '+unlocked[0]:'5 brushing phases cleared']){
   const stamp=document.createElement('b');stamp.textContent=line;report.append(stamp);
 }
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
     hushMusic();run.earned=true;lastPrize=count;count++;run.record=run.dodges>best;best=Math.max(best,run.dodges);save();updateHome();display(0);$('cue-card').hidden=true;
     $('wave').textContent='CATASTROPHE AVERTED';$('where').textContent='Brushing complete!';$('how').textContent='That cat was mostly air.';
     $('pause').disabled=true;$('end').disabled=true;bossPercent(0);poof(true);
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
  paint(ms,q);if(!mediaMusic)soundtrack(ms,q);
  if(ms>=meowAt){meow(q);meowAt=ms+[5400,3900,3050,2350,2120][q];}
 }
 if(run)animation=requestAnimationFrame(tick);
}
function start(){
 if(run)return;
 wakeAudio();playMusic(true);run={start:performance.now(),paused:false,pausedAt:0,countdown:-1,x:240,earned:false,cardUntil:0,dodgeKey:'',leanAt:-9999,dodges:0,width:0,landed:new Set(),dodgeBadge:-9999,lastNoise:-9999,record:false};
 $('cue-card').hidden=true;$('boss-gauge').hidden=true;$('dodge-count').textContent=0;$('pause').disabled=false;$('end').disabled=false;$('where').closest?.('.cue')?.classList.remove('front');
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
  run.paused=true;run.pausedAt=now;cancelAnimationFrame(animation);hushMusic();overlay('CAT NAP');$('pause').textContent='Resume';
 }else{
  wakeAudio();playMusic();run.start+=now-run.pausedAt;run.paused=false;$('pause').textContent='Pause';tick(now);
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
function wardrobe(){
 const menu=$('kit-list');menu.replaceChildren();wakeAudio();
 kits.forEach(([label,required,why],i)=>{
  const pick=document.createElement('button'),detail=document.createElement('small');
  pick.className='kit-choice';pick.type='button';pick.disabled=count<required;
  pick.setAttribute('aria-pressed',String(kit===i));
  pick.textContent=label+(kit===i?' ✓':'');
  detail.textContent=pick.disabled?'Unlock after '+required+(required===1?' brush':' brushes'):why;
  pick.append(detail);pick.onclick=()=>{kit=i;save();alertCue();wardrobe();menu.children[i].focus?.();};
  menu.append(pick);
 });
 if(!$('kit').open)$('kit').showModal();
}
function updateSound(){$('sound').textContent=sound?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',String(sound));}
$('sound').onclick=()=>{sound=!sound;save();updateSound();if(sound){wakeAudio();if(run&&!run.paused&&!run.earned)playMusic();else meow();}else{hushMusic();audio?.suspend().catch(()=>{});}};
$('theme').onclick=()=>{if(themePlaying){hushMusic();return;}if(!sound){sound=true;save();updateSound();}wakeAudio();playMusic(true,true);};
$('music-retry').onclick=()=>{if(run&&!run.paused&&!run.earned){wakeAudio();playMusic();}};
$('clobber').onclick=wardrobe;$('start').onclick=start;$('pause').onclick=()=>pause();$('stickers').onclick=album;
$('end').onclick=()=>{if(!run)return;const wasPaused=run.paused;pause(true);if(!run)return;if(confirm('End this brush? It won’t count unless the timer reaches zero.')){cancelAnimationFrame(animation);hushMusic();run=null;show('home','start');}else if(!wasPaused)pause();};
$('again').onclick=()=>show('home','start');
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(run)pause(true);else hushMusic();}});
window.addEventListener('pagehide',()=>{if(run)pause(true);else hushMusic();});
poster();updateHome();updateSound();show('home');
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
