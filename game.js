'use strict';
const $=s=>document.getElementById(s), asInt=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const KEY='stupid-cat-game-v1', PERIOD=24000, BRUSH=5*PERIOD, READY=3000, FINALE=4600, CARD=3000;
const names=['Beans','Susan Sideways','Sir Honks','The Blur','Wet Toast','Margaret???','That One Again','The Entire Cat'];
const colours=['#ee8a52','#9793d5','#e9cf58','#9cc183','#e690b6','#b69477','#a8cbdc','#d99266'];
const zones=['upper left','upper right','lower left','lower right'];
const waves=['BRUSHING PART 1','BRUSHING PART 2','BRUSHING PART 3','BRUSHING PART 4','FRONT TEETH'];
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
function show(view,focus){for(const id of ['home','play','win'])$(id).hidden=id!==view;document.body.dataset.view=view;if(view==='home'&&!menuLoop)menuLoop=requestAnimationFrame(animateMenu);if(focus&&!portrait.matches)$(focus).focus({preventScroll:true});}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=matchMedia('(orientation: portrait)');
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
 c.scale(1,.96+Math.cos(y)*.09);c.fillStyle=colour;c.font='400 '+size+'px "Cat Scribble"';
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
 if(document.body.dataset.view!=='home'||portrait.matches){menuLoop=0;return;}
 poster(ms/1000);menuLoop=motion.matches?0:requestAnimationFrame(animateMenu);
}
let audio=null,musicAt=-1,noteIndex=0;
const chip=$('chip-score');
let mediaMusic=false,themePlaying=false,musicTarget='',playId=0,allowHomeMusic=true;
function musicUI(){
 const button=$('theme');
 button.textContent=themePlaying?'Stop the silly music':'Tap for silly music';
 button.setAttribute('aria-pressed',String(themePlaying));
}
function hushMusic(){
 playId++;mediaMusic=false;themePlaying=false;musicTarget='';
 chip?.pause?.();$('music-retry').hidden=true;musicUI();
}
function musicResult(active){
 mediaMusic=active;
 themePlaying=active&&musicTarget==='title';
 musicUI();
 $('music-retry').hidden=active||!sound||!run||run.paused||run.earned;
}
function playMusic(reset=false,theme=false){
 if(!sound||!chip?.play||document.hidden||portrait.matches)return;
 const ticket=++playId, wasPlaying=mediaMusic&&!chip.paused;
 musicTarget=theme?'title':'brush';
 musicResult(wasPlaying);
 const settle=active=>{if(ticket===playId)musicResult(active&&!chip.paused);};
 try{
   if(reset){chip.currentTime=0;chip.playbackRate=1;}
   chip.volume=theme?.79:.52;
   const playing=chip.play(); // No awaited work before the real iPhone tap.
   playing?.then?.(()=>settle(true),()=>settle(false));
 }catch{settle(false);}
}
chip?.addEventListener?.('playing',()=>{if(musicTarget&&sound&&!document.hidden&&!chip.paused)musicResult(true);});
chip?.addEventListener?.('waiting',()=>{if(musicTarget)musicResult(false);});
chip?.addEventListener?.('pause',()=>{if(chip.paused&&musicTarget)musicResult(false);});
chip?.addEventListener?.('error',()=>{if(musicTarget)musicResult(false);});
function openMusic(reset=false){
 if(allowHomeMusic&&document.body.dataset.view==='home'&&(!mediaMusic||musicTarget!=='title'))playMusic(reset,true);
}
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
function soundtrack(ms){
 const p=pressure(ms),speed=.95+.43*p;
 if(mediaMusic&&Math.abs(chip.playbackRate-speed)>.008)chip.playbackRate=speed;
 if(ms<musicAt)return;
 const i=noteIndex++,slot=i%16,m=songs[0][slot];
 musicAt=ms+(i%2?.85:1.15)*(210-119*p);
 if(!mediaMusic&&m)tone(hz(m),hz(m)*(slot===14?.70:1),.09,'square',.053);
 if(slot%4===0&&(!mediaMusic||p>.22))tone(hz([43,47,46,41][slot/4]),62,.12,'triangle',.029+.030*p);
 if(slot%2===0&&p>.37)tone(slot%4?170:115,45,.058,'square',.015+.019*p);
 if(m&&Math.sin(i*2.399+1)<p-.20&&(p>.49||!mediaMusic))tone(hz(m+12),hz(m+11),.057,'square',.011+.014*p);
 if(p>.75&&slot%4===3)retroBurp(1.18);
}
function fanfare(){
 const notes=[72,76,79,84,83,84,88,91,96,91,96],at=[0,.15,.30,.46,.70,.85,1.01,1.16,1.37,1.75,2.04];
 notes.forEach((m,i)=>{
  tone(hz(m),hz(m),i===10?.76:.18,'square',.066,at[i]);
  tone(hz(m-12),hz(m-12),i===10?.72:.18,'triangle',.062,at[i]);
 });
 for(const m of [48,55,60,64,67])tone(hz(m),hz(m),.84,'triangle',.053,2.04);
 [1.35,1.75,2.04].forEach(delay=>tone(151,44,.16,'sawtooth',.053,delay));
}
let run=null, animation=0, lastRead=-1, lastCue='', meowAt=0;
function popup(q,lower=false){
 const card=$('cue-card');
 $('card-kicker').textContent=q===4?'LAST BIT!':'MOVE YOUR BRUSH · '+(q+1)+' OF 4';
 $('card-title').textContent=q===4?(lower?'BOTTOM FRONT':'FRONT TEETH'):'YOUR '+zones[q].toUpperCase();
 $('card-note').textContent=q===4?(lower?'Brush the front and behind':'Top front first, then bottom front'):'Riley will deal with the cat problem.';
 card.hidden=false;card.classList.remove('pop');void card.offsetWidth;card.classList.add('pop');
}
const goofy=['I’M NOT WEATHER','ABANDON SOCKS','WAS THIS A WINDOW','I SAW A BIRD ONCE','I’M MADE OF SOUP','BOTTOM TEXT','MY LEGS ARE WRONG','IT’S ENTIRELY CAT'];
const pressure=ms=>Math.min(1,Math.max(0,ms/BRUSH));
const catCount=t=>.56*t+.0082*t*t,catTime=i=>2*i/(.56+Math.sqrt(.56**2+.0328*i));
function frameHazards(ms,w,h,calm,spawning=true){
 if(ms<0)return [];
 const t=ms/1000,n=Math.floor(catCount(Math.min(t,spawning?120:119.999))),list=[];
 for(let i=Math.max(1,n-15);i<=n;i++){
  const birth=catTime(i),p=pressure(birth*1000),age=t-birth,r=rng(551+i*733);
  const landX=w*(.12+.76*r()),total=(2.88-1.24*p)*(.86+.28*r()),scale=.89+.22*r();
  const dir=landX<w*.5?-1:1,ground=h*(.85+.032*r()),type=i%2;
  const fall=Math.min(1,age/total),step=age-total,land=step>=0,swing=(r()-.5)*w*.44;
  const size=scale*(.30+.68*fall**1.35)*(.86+.17*p),feet=51*size*Math.max(.66,Math.min(1.32,Math.min(w,h)/377));
  const x=land?landX+dir*Math.max(124,w*.47)*(1+.31*p)*Math.max(0,step-.14):landX+swing*(1-fall)**2+Math.sin(fall*6+i)*18*Math.sin(fall*Math.PI);
  if(step>2.9||x< -95||x>w+95)continue;
  const angle=land||calm?0:Math.sin(i*1.83)*(.7+p*2.6)*(1-fall)**1.4;
  const y=land?ground:calm?ground-feet:(ground-feet+90)*fall**1.29-90;
  list.push({i,age,total,x,y,ground,landX,angle,type,land,step,dir,size,depth:land?1:fall});
 }
 return list;
}
function scuttle(c,a,k){
 const z=a.size*k,t=a.step,bob=motion.matches||t<.14?0:Math.abs(Math.sin(t*26))*4;
 const col=a.type?'#aa8fcf':'#e6934e',dark='#512e60';
 waxOval(c,a.x,a.ground+3,28*z,5*z,dark,.22);
 c.save();c.translate(a.x,a.ground-bob);c.scale(z*a.dir,z*(t<.14?.74+.26*t/.14:1));
 shape(c,[[-24,-22],[-37,-18],[-49,-29],[-47,-41]],null,dark,6);
 shape(c,[[-24,-22],[-36,-19],[-48,-29],[-46,-39]],null,col,3);
 for(let i=0;i<4;i++){
  const dx=[-21,-11,10,22][i],d=t<.14?0:Math.sin(t*27+i*2.4)*10;
  const leg=[[dx,-20],[dx+d*.5,-10],[dx+d,-2],[dx+d+5,-1]];
  shape(c,leg,null,dark,5);shape(c,leg,null,col,2.1);
 }
 smudge(c,[[-32,-18],[-32,-30],[-20,-35],[2,-33],[19,-28],[25,-17],[9,-11],[-14,-13]],col,34+a.type,dark);
 smudge(c,[[10,-30],[9,-48],[22,-41],[33,-50],[35,-36],[45,-24],[38,-19],[24,-21],[15,-24]],col,51+a.type,dark);
 blob(c,33,-31,5,6,'#fff7d8',dark);blob(c,35,-30,1.7,2.5,dark);
 shape(c,[[37,-24],[45,-24],[40,-21]],'#ca5b7b',dark,1.4);
 shape(c,[[39,-23],[52,-26],[48,-21]],null,dark,1);
 c.restore();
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
function speech(c,w,x,y,line,k=1){
 c.save();c.font=(20*k)+'px "Cat Scribble"';
 const a=Math.min(w-24,c.measureText(line).width+33*k)/2,cx=Math.max(a+9,Math.min(w-a-9,x)),h=20*k;
 const tail=Math.max(-a+14,Math.min(a-14,x-cx));
 c.translate(cx,y);
 smudge(c,[[-a,-4],[-a*.83,-h],[-a*.30,-h*1.09],[a*.36,-h*.92],[a*.85,-h],[a,1],[a*.85,h*.85],[a*.28,h],[tail+8,h],[tail-4,h+13*k],[tail-2,h],[-a*.65,h*.91],[-a,h*.45]],'#fff5c6',12,'#6b416d');
 scribble(c,line,0,6*k,20*k,'#562047');c.restore();
}
function confetti(c,w,h,t){
 const r=rng(511);
 for(let i=0;i<59;i++){
  const x=(r()*w+Math.sin(t*3+i)*22+w)%w,frac=r(),v=65+r()*149,y=(frac*(h+38)+t*v)%(h+38)-22;
  shape(c,[[x-4,y-3],[x+2,y+Math.sin(i+t*7)*7],[x+7,y-5],[x+10,y+.9]],null,['#b73273','#e09027','#7557bc','#2e816c','#325ba7'][i%5],2.5);
 }
}
function paint(ms,finalAge=-1){
 const {c,w,h}=playCanvas(),t=Math.max(0,ms)/1000,off=motion.matches?0:t;
 const party=finalAge>=0,sceneT=t+(party?finalAge:0),k=Math.max(.66,Math.min(1.32,Math.min(w,h)/377));
 scenery(c,w,h,0,7);depthScene(c,w,h,0,sceneT);
 if(run&&run.width!==w){run.x=run.width?run.x*w/run.width:w*.5;run.width=w;}
 const hazards=frameHazards(ms+(party?finalAge*1000:0),w,h,motion.matches,!party).sort((a,b)=>a.depth-b.depth);
 const threats=hazards.filter(a=>!a.land&&a.age/a.total>.66).sort((a,b)=>b.depth-a.depth);
 let target=w*.5+Math.sin(off*1.3)*w*.20,lean=0,mirror=false,pose=0;
 if(threats.length&&!party&&run){
  const a=threats[0],lanes=[w*.17,w*.34,w*.50,w*.66,w*.83];
  const score=x=>threats.reduce((sum,b,j)=>sum+Math.min(w*.51,Math.abs(x-b.landX))/(j+1),0)-Math.abs(run.x-x)*.31;
  target=lanes.reduce((a,b)=>score(a)>score(b)?a:b);
  if(run.dodgeKey!==a.i){run.dodgeKey=a.i;run.leanAt=ms;
   if(ms-run.quipAt>4900){run.quipAt=ms;run.quip=['NOPE!','Excuse me!','That is not rain!','Nice landing!','Mind the whiskers!'][a.i%5];}
  }
  pose=Math.max(0,1-(ms-run.leanAt)/480);
 }
 for(const a of hazards){
  if(a.land){
   scuttle(c,a,k);
   if(a.i%3===1&&!motion.matches)wobbleBurst(c,a.landX,a.ground-10,a.step,35,'PLOP!');
   if(run&&!party&&!run.landed.has(a.i)){
    run.landed.add(a.i);
    if(Math.abs(a.landX-run.x)>40*k||motion.matches){run.dodges++;$('dodge-count').textContent=run.dodges;}
    if(ms-run.lastNoise>350){poof();run.lastNoise=ms;}
   }
  }else{
   const d=a.depth;
   waxOval(c,a.landX,a.ground,9+21*d,3+5*d,'#49304f',.05+.16*d);
   if(!motion.matches&&a.y<h*.74){
    shape(c,[[a.x-18,a.y-29],[a.x-12,a.y-52],[a.x-19,a.y-70]],null,'#65449092',2.6);
    shape(c,[[a.x+14,a.y-27],[a.x+17,a.y-43],[a.x+13,a.y-56]],null,'#a948769e',2);
   }
   cat(c,a.x,a.y,a.size*k,a.type,a.angle,sceneT);
  }
 }
 if(party)target=w*.5;
 if(run){const move=(target-run.x)*(party?.13:.16);run.x=motion.matches?w*.5:run.x+move;target=run.x;lean=motion.matches?0:Math.max(-.39,Math.min(.39,move*.020));mirror=!party&&move<0;}
 const hop=motion.matches?0:party?Math.abs(Math.sin(finalAge*6))*26*k:threats.length?Math.sin(pose*Math.PI)*25*k:0;
 const y=Math.min(h*.79,h-57-64*k);
 waxOval(c,target,y+63*k,36*k,7*k,'#42304e',.24-hop*.003);
 riley(c,target,y-hop,lean,party?sceneT:off,party,k,mirror,threats.length&&pose>.40&&!party?'duck':ms<0?'idle':'run');
 if(party){
  confetti(c,w,h,motion.matches?0:finalAge);
  if(finalAge>.25)scribble(c,'TEETH WIN!',w*.5,h*.43,Math.min(72,w*.157),'#95245e');
  speech(c,w,target,y-108*k-hop,'I DEFEATED DENTISTRY!',k);
 }else if(run&&ms>=0&&ms>=run.quipAt&&ms-run.quipAt<2350&&ms>=run.cardUntil){
  speech(c,w,target,y-108*k-hop,run.quip,k);
 }
 depthScene(c,w,h,0,sceneT,true);
}
function victoryPage(now){
 if(document.body.dataset.view!=='win')return;
 const {c,w,h}=canvas('prizeArt'),t=motion.matches?0:now/1000;
 scenery(c,w,h,0,39);
 riley(c,w*.33,h*.59-Math.abs(Math.sin(t*6.5))*13,-.08,t,true,1.08);
 scuttle(c,{x:w*.76+Math.sin(t*2)*13,ground:h*.83,step:motion.matches?.14:t,dir:1,type:1,size:1.03},1);
 confetti(c,w,h,t);
 speech(c,w,w*.40,h*.17,'I BRUSHED THAT!',.96);
 if(!motion.matches)requestAnimationFrame(victoryPage);
}
function cue(q,step,ms){
 const tag=q+':'+step;if(lastCue===tag)return; const changed=lastCue.split(':')[0]!==String(q);
 lastCue=tag;
 
 const front=q===4,lower=front&&step===1;
 if(changed||lower){popup(q,lower);run.cardUntil=ms+CARD;alertCue(false);run.quipAt=ms+CARD;run.quip=front?(lower?'Almost there!':'Front teeth now!'):['Is that a cat?','Still brushing?','The sky is broken.','My legs have resigned.'][q];}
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
 const finalDodges=run.dodges,newRecord=run.record,unlocked=kits.find(item=>item[1]===count&&item[1]>0);
 cancelAnimationFrame(animation);run=null;display(0);updateHome();
 const report=$('report');report.replaceChildren();
 for(const line of [finalDodges+' ridiculous dodges',newRecord?'NEW DODGE RECORD':'Record: '+best,unlocked?'New kit: '+unlocked[0]:'Two minutes brushed!']){
   const stamp=document.createElement('b');stamp.textContent=line;report.append(stamp);
 }
 const id=Math.min(lastPrize,names.length-1),fresh=lastPrize<names.length;
 $('winLine').textContent=(fresh?'New sticker: '+names[id]+'. ':'All eight stickers collected. ')+count+(count===1?' brush':' brushes')+' saved. The cats deny everything.';
 show('win','again');victoryPage(performance.now());
}
function tick(now){
 if(!run||run.paused)return;
 if(portrait.matches&&!run.earned){pause(true);return;}
 const elapsed=now-run.start;
 if(elapsed>=READY+BRUSH){
   if(!run.earned){
     hushMusic();run.earned=true;lastPrize=count;count++;run.record=run.dodges>best;best=Math.max(best,run.dodges);save();updateHome();display(0);$('cue-card').hidden=true;
     $('wave').textContent='CATASTROPHE AVERTED';$('where').textContent='Brushing complete!';$('how').textContent='The cats are making a run for it.';
     $('pause').disabled=true;$('end').disabled=true;fanfare();
   }
   const age=(elapsed-READY-BRUSH)/1000;
   if(age>=FINALE/1000){finish();return;}
   paint(BRUSH,age);
 }else if(elapsed<READY){
  const n=Math.max(1,Math.ceil((READY-elapsed)/1000));
  if(n!==run.countdown){run.countdown=n;tone(324,360,.17);}
  overlay(String(n));paint(-1);
 }else{
  const ms=elapsed-READY;overlay('');display(Math.ceil((BRUSH-ms)/1000));
  const [q,step]=phase(ms);cue(q,step,ms);
  if(ms>=run.cardUntil)$('cue-card').hidden=true;
  paint(ms);soundtrack(ms);
  if(ms>=meowAt){meow();meowAt=ms+5100-3500*pressure(ms);}
 }
 if(run)animation=requestAnimationFrame(tick);
}
function start(){
 if(run||portrait.matches)return;
 wakeAudio();run={start:performance.now(),paused:false,pausedAt:0,countdown:-1,x:240,earned:false,cardUntil:0,dodgeKey:'',leanAt:-9999,dodges:0,width:0,landed:new Set(),quipAt:-9999,quip:"",lastNoise:-9999,record:false};
 $('cue-card').hidden=true;$('dodge-count').textContent=0;$('pause').disabled=false;$('end').disabled=false;$('where').closest?.('.cue')?.classList.remove('front');
 lastRead=-1;lastCue='';musicAt=0;noteIndex=0;meowAt=1800;display(120);
 $('wave').textContent='GET READY';$('where').textContent='Grab your toothbrush';$('how').textContent='Riley will dodge automatically.';
 $('pause').textContent='Pause';$('pips').setAttribute('aria-label','Brushing progress');
 [...$('pips').children].forEach(n=>n.className='');document.querySelectorAll('[data-zone],[data-front]').forEach(n=>n.classList.remove('lit','done'));
 show('play','pause');playMusic(true);tick(performance.now());
}
function pause(force=false){
 if(!run||run.earned||run.paused&&(force||portrait.matches))return;
 const now=performance.now();
 if(!run.paused){
  if(!portrait.matches&&now-run.start>=READY+BRUSH){tick(now);return;}
  run.paused=true;run.pausedAt=now;cancelAnimationFrame(animation);hushMusic();overlay('CAT NAP');$('pause').textContent='Resume';
 }else{
  wakeAudio();run.start+=now-run.pausedAt;run.paused=false;playMusic();$('pause').textContent='Pause';tick(now);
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
$('sound').onclick=()=>{sound=!sound;save();updateSound();if(sound){wakeAudio();if(run&&!run.paused&&!run.earned)playMusic();else if(document.body.dataset.view==='home'){allowHomeMusic=true;openMusic();}else meow();}else{hushMusic();audio?.suspend().catch(()=>{});}};
$('theme').onclick=()=>{if(themePlaying){allowHomeMusic=false;hushMusic();return;}allowHomeMusic=true;if(!sound){sound=true;save();updateSound();}wakeAudio();openMusic(true);};
$('music-retry').onclick=()=>{if(run&&!run.paused&&!run.earned){wakeAudio();playMusic();}};
$('clobber').onclick=wardrobe;$('start').onclick=start;$('pause').onclick=()=>pause();$('stickers').onclick=album;
const stopDialog=$('stop-dialog');
let resumeOnCancel=false;
$('end').onclick=()=>{if(!run||run.earned)return;resumeOnCancel=!run.paused;pause(true);if(run&&!run.earned)stopDialog.showModal();};
stopDialog.addEventListener('close',()=>{
 if(!run)return;
 if(stopDialog.returnValue==='end'){cancelAnimationFrame(animation);hushMusic();run=null;show('home','start');openMusic(true);}
 else if(resumeOnCancel&&run.paused)pause();
 stopDialog.returnValue='';
});
function syncOrientation(){
 const upright=portrait.matches,book=$('game-book');
 book.inert=upright;
 if(upright){
  $('rotate-copy').textContent=run&&!run.earned?'Your brush is paused. Turn sideways, then tap Resume.':'Riley only dodges cats in landscape.';
  resumeOnCancel=false;
  for(const id of ['kit','album','stop-dialog']){
   const dialog=$(id);
   if(dialog.open){if(id==='stop-dialog')dialog.returnValue='';dialog.close();}
  }
  if(run&&!run.earned)pause(true);
  else hushMusic();
  audio?.suspend().catch(()=>{});
 }else{
  if(run?.paused)$('pause').focus({preventScroll:true});
  if(!run&&document.body.dataset.view==='home'){
   if(!menuLoop)menuLoop=requestAnimationFrame(animateMenu);
   poster();
   openMusic();
  }
 }
}
if(portrait.addEventListener)portrait.addEventListener('change',syncOrientation);
else portrait.addListener?.(syncOrientation);
$('again').onclick=()=>{show('home','start');openMusic(true);};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(run)pause(true);else hushMusic();}else if(!run)openMusic();});
window.addEventListener('pagehide',()=>{if(run)pause(true);else hushMusic();});
window.addEventListener('pageshow',e=>{if(e.persisted&&!run)openMusic();});
updateHome();updateSound();show('home');syncOrientation();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
