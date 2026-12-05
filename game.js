'use strict';
const $=s=>document.getElementById(s), asInt=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const KEY='stupid-cat-game-v1', PERIOD=30000, BRUSH=4*PERIOD, READY=3000;
const names=['Beans','Susan Sideways','Sir Honks','The Blur','Wet Toast','Margaret???','That One Again','The Entire Cat'];
const colours=['#ee8a52','#9793d5','#e9cf58','#9cc183','#e690b6','#b69477','#a8cbdc','#d99266'];
const zones=['upper left','upper right','lower left','lower right'];
const waves=['A FEW CATS','QUESTIONABLE AMOUNT OF CATS','THAT IS NOT A NORMAL AMOUNT','THE ENTIRE CAT'];
const tips=['Brush the outside, including the front teeth on this side.','Brush the inside, including behind the front teeth.','Gently brush the chewing surfaces.'];
const quips=['I MEANT TO DO THAT','WHY AM I TALL','NO BRAKES','SORRY (LIE)','PLONK','I LIVE HERE NOW','BRB GRAVITY','TOO MUCH CAT'];
function phase(ms){
 const q=Math.max(0,Math.min(3,Math.floor(ms/PERIOD)));
 return [q,Math.min(2,Math.floor(Math.max(0,ms-q*PERIOD)/10000))];
}
let count=0, sound=true;
try{const raw=JSON.parse(localStorage.getItem(KEY)||'{}')||{};count=asInt(raw.count);sound=raw.sound!==false;}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify({count,sound}));}catch{$('storage-warning').hidden=false;}}
function updateHome(){$('brushes').textContent=count;$('sticker-count').textContent=Math.min(count,names.length)+'/'+names.length;}
function show(view,focus){for(const id of ['home','play','win'])$(id).hidden=id!==view;document.body.dataset.view=view;if(focus)$(focus).focus({preventScroll:true});}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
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
 c.fillStyle=colour;c.font='900 '+size+'px "Comic Sans MS","Chalkboard SE",system-ui';c.textAlign='center';c.fillText(t,x,y);
}
function cat(c,x,y,size,type,ang=0,age=0){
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
function riley(c,x,y,lean,t,proud=false,scale=1){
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
function scenery(c,w,h,q,seed){
 c.fillStyle=['#c5e5ee','#e7d7f3','#f5d9aa','#f1c4db'][q];c.fillRect(0,0,w,h);
 const random=rng(seed), ground=h*.79;
 for(let i=0;i<62;i++){const x=random()*w,y=random()*h;shape(c,[[x,y],[x+random()*28,y+7]],null,i%3?'#ffffff80':'#6c65a722',1+random()*2);}
 for(const [x,y,s] of [[w*.24,h*.22,1],[w*.68,h*.15,.8],[w*.93,h*.38,.62]]){
  c.save();c.translate(x,y);c.scale(s,s);
  smudge(c,[[-48,3],[-39,-9],[-24,-11],[-12,-23],[2,-18],[17,-24],[27,-12],[45,-7],[49,5],[18,12],[-21,10]],q>1?'#fff0ca':'#fff8ef',8);
  c.restore();
 }
 smudge(c,[[0,ground+15],[w*.16,ground-9],[w*.44,ground+9],[w*.68,ground-12],[w,ground+1],[w,h],[0,h]],'#98be67',13);
 for(let i=0;i<19;i++){const x=random()*w,y=ground+13+random()*(h-ground-17);shape(c,[[x-4,y-5],[x,y],[x+3,y-9]],null,i%5?'#518340':'#ec73a7',1.5);}
}
function canvas(id){const e=$(id),c=e.getContext('2d');return {c,w:e.width,h:e.height};}
function poster(){
 const {c,w,h}=canvas('poster');scenery(c,w,h,0,7);
 cat(c,89,76,1.18,0,-.37);cat(c,226,74,1.22,1,.52);cat(c,319,163,1.13,2,2.24);
 cat(c,69,218,.91,4,1.13);riley(c,186,276,-.10,0,true,1.78);
 c.save();c.translate(209,160);c.rotate(-.10);scribble(c,'THAT IS NOT RAIN',0,0,17,'#752858');c.restore();
 c.save();c.translate(287,248);c.rotate(.12);scribble(c,'← RILEY',0,0,22,'#4a348f');c.restore();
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
function meow(){tone(420,755,.12,'triangle',.050);tone(716,285,.21,'triangle',.049,.09);}
const song=[261.6,329.6,392,349.2,293.7,440,392,246.9,261.6,311.1,392,466.2,329.6,293.7,349.2,196];
function soundtrack(ms,q){
 if(ms<musicAt)return;musicAt=ms+[340,293,240,203][q];
 const n=song[noteIndex%song.length];tone(n*(q===3?.79:1),n*(q===3?.77:1),.20,'triangle',.021);
 if(noteIndex++%4===0)tone(q===3?87:130.8,54,.17,'sine',.046);
}
let run=null, animation=0, lastRead=-1, lastCue='', meowAt=0;
function paint(ms,q){
 const {c,w,h}=canvas('weather'),t=Math.max(0,ms)/1000;
 scenery(c,w,h,q,7);
 const spacing=[1.30,.92,.59,.48][q], falling=[2.7,2.36,2.17,1.91][q];
 const n=Math.floor(t/spacing), off=motion.matches?0:t, air=[];
 for(let i=Math.max(0,n-5);i<=n;i++){
  const age=t-i*spacing;
  if(age>falling+.20)continue;
  const rand=rng(309+i*733), lhs=q===0||q===2;
  const dx=Math.max(49,Math.min(w-49, (lhs?.40:.60)*w+(rand()-.5)*w*.68));
  const travel=motion.matches?.46:age/falling;
  const type=Math.floor(rand()*7), x=dx+Math.sin(off*4+i*9)*(motion.matches?0:10);
  const y=-40+travel*(h*.90+45);
  air.push({i,x,y,age,type,ang:motion.matches?0:((i%3)-1)*age*.84+.16, size:[.76,.86,.93,.85][q]*(.83+rand()*.5)});
 }
 const giant=q===3&&ms>=95000 ? 1+Math.min(1.15,(ms-95000)/5000) : 0;
 if(giant){
  const wob=Math.sin(off*3);
  cat(c,w*.5+wob*30,57+Math.min(80,(ms-95000)/135),giant,7,wob*.16,t);
  scribble(c,'WHO PUT THAT THERE',w*.49,38,17,'#902355');
 }
 for(const a of air){
  if(!motion.matches&&a.y<h*.70){shape(c,[[a.x-17,a.y-31],[a.x-23,a.y-58]],null,'#7955a077',2.5);shape(c,[[a.x+10,a.y-28],[a.x+17,a.y-61]],null,'#7955a088',2);}
  cat(c,a.x,a.y,a.size,a.type,a.ang,t);
  if(a.age>falling*.85&&a.i%2===0&&q>0)scribble(c,quips[a.type],Math.max(74,Math.min(w-74,a.x)),a.y-42,12,'#752858');
 }
 const danger=air.filter(a=>a.y>h*.61).sort((a,b)=>b.y-a.y)[0];
 let target=danger?(danger.x>w*.51?w*.26:w*.72):w*.5+Math.sin(off*1.4)*w*.18;
 let lean=0;
 if(!run)target=w*.5;
 if(run){const move=(target-run.x)*.12;run.x=motion.matches?w*.5:run.x+move;target=run.x;lean=motion.matches?0:Math.max(-.2,Math.min(.2,move*.018));}
 riley(c,target,h*.79,lean,off,false,1.09);
 if(danger&&!motion.matches){scribble(c,'DODGE!',target,h*.64,15,'#78296c');}
}
function cue(q,step){
 const tag=q+':'+step;if(lastCue===tag)return;
 if(lastCue.split(':')[0]!==String(q)){tone(580,730,.19);tone(690,880,.23,'triangle',.032,.15);}
 lastCue=tag;
 $('wave').textContent=waves[q];$('where').textContent='Your '+zones[q];$('how').textContent=tips[step];
 document.querySelectorAll('[data-zone]').forEach((node,i)=>{node.classList.toggle('lit',i===q);node.classList.toggle('done',i<q);});
 [...$('pips').children].forEach((node,i)=>node.className=i<q?'done':i===q?'active':'');
 $('pips').setAttribute('aria-label','Brushing quarter '+(q+1)+' of 4');
}
function display(s){if(lastRead===s)return;lastRead=s;$('time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function overlay(label){$('overlay').hidden=!label;$('overlay').textContent=label;}
function finish(){
 if(!run)return;
 cancelAnimationFrame(animation);run=null;display(0);count++;save();updateHome();chime();
 const id=Math.min(count-1,names.length-1), fresh=count<=names.length;
 $('winLine').textContent=(fresh?'New sticker: '+names[id]+'. ':'Sticker book complete. ')+count+(count===1?' brush':' brushes')+' saved.';
 const {c,w,h}=canvas('prizeArt');scenery(c,w,h,2,39);
 riley(c,w*.31,h*.53,-.11,0,true,1.55);cat(c,w*.72,h*.53,1.66,id,.19);
 scribble(c,'I REGRET NOTHING',w*.60,h*.85,18,'#602771');show('win','again');
}
function tick(now){
 if(!run||run.paused)return;
 const elapsed=now-run.start;
 if(elapsed>=READY+BRUSH){finish();return;}
 if(elapsed<READY){
  const n=Math.max(1,Math.ceil((READY-elapsed)/1000));
  if(n!==run.countdown){run.countdown=n;tone(324,360,.17);}
  overlay(String(n));paint(-1,0);
 }else{
  const ms=elapsed-READY;overlay('');display(Math.ceil((BRUSH-ms)/1000));
  const [q,step]=phase(ms);cue(q,step);paint(ms,q);soundtrack(ms,q);
  if(ms>=meowAt){meow();meowAt=ms+[5400,3900,3050,2350][q];}
 }
 if(run)animation=requestAnimationFrame(tick);
}
function start(){
 if(run)return;
 wakeAudio();run={start:performance.now(),paused:false,pausedAt:0,countdown:-1,x:200};
 lastRead=-1;lastCue='';musicAt=0;noteIndex=0;meowAt=1800;display(120);
 $('wave').textContent='GET READY';$('where').textContent='Grab your toothbrush';$('how').textContent='Riley will dodge automatically.';
 $('pause').textContent='Pause';$('pips').setAttribute('aria-label','Brushing progress');
 [...$('pips').children].forEach(n=>n.className='');document.querySelectorAll('[data-zone]').forEach(n=>n.classList.remove('lit','done'));
 show('play','pause');tick(performance.now());
}
function pause(force=false){
 if(!run||force&&run.paused)return;
 const now=performance.now();
 if(!run.paused){
  if(now-run.start>=READY+BRUSH){finish();return;}
  run.paused=true;run.pausedAt=now;cancelAnimationFrame(animation);overlay('CAT NAP');$('pause').textContent='Resume';
 }else{
  wakeAudio();run.start+=now-run.pausedAt;run.paused=false;$('pause').textContent='Pause';tick(now);
 }
}
function album(){
 const root=$('cards');root.replaceChildren();
 names.forEach((name,i)=>{
  const card=document.createElement('div'),label=document.createElement('b');
  card.className='card'+(count>i?'':' locked');
  if(count>i){const art=document.createElement('canvas');art.width=100;art.height=75;art.setAttribute('aria-hidden','true');cat(art.getContext('2d'),48,35,.89,i,i%2?.2:-.12);card.append(art);label.textContent=name;}
  else {label.textContent='?';label.setAttribute('aria-label','Locked cat sticker');}
  card.append(label);root.append(card);
 });$('album').showModal();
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
