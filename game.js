'use strict';
const $=s=>document.getElementById(s), asInt=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const KEY='stupid-cat-game-v1', SCORE_KEY='stupid-cat-survival-v1', MAX_LIVES=9, LANES=7;
const colours=['#ee8a52','#9793d5','#e9cf58','#9cc183','#e690b6','#b69477','#a8cbdc','#d99266'];
let sound=true, kit=0, charm=-1, settings={}, scores=[], player='';
function cleanName(value){return typeof value==='string'?value.replace(/[\u0000-\u001f\u007f]/g,'').trim().replace(/\s+/g,' ').slice(0,22):'';}
try{
 settings=JSON.parse(localStorage.getItem(KEY)||'{}')||{};sound=settings.sound!==false;
 const entry=JSON.parse(localStorage.getItem(SCORE_KEY)||'{}')||{};
 player=cleanName(entry.player);
 if(Array.isArray(entry.scores))scores=entry.scores.filter(e=>e&&cleanName(e.name)&&Number.isSafeInteger(e.ms)&&e.ms>0).map(e=>({name:cleanName(e.name),ms:e.ms})).sort((a,b)=>b.ms-a.ms).slice(0,25);
}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify({...settings,sound}));}catch{}}
function saveScores(){try{localStorage.setItem(SCORE_KEY,JSON.stringify({player,scores}));}catch{$('storage-warning').hidden=false;}}
const nightClosed=()=>!!window.NightShift?.closed();
function show(view,focus){for(const id of ['home','play','win'])$(id).hidden=id!==view;document.body.dataset.view=view;$('sideways-screen').scrollTo?.(0,0);if(view==='home'&&!menuLoop&&!nightClosed())menuLoop=requestAnimationFrame(animateMenu);if(focus)$(focus).focus({preventScroll:true});}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const vibrationSupported=()=>typeof navigator.vibrate==='function';
function tactile(pulse){
 if(settings.haptics===false||motion.matches||document.hidden||nightClosed()||!vibrationSupported())return;
 try{navigator.vibrate(pulse);}catch{} // An unsupported or blocked vibration must never interrupt play.
}
function refreshHaptics(){
 const control=$('haptics'),enabled=settings.haptics!==false&&!motion.matches;
 control.hidden=!vibrationSupported();
 control.disabled=motion.matches;
 control.textContent=motion.matches?'Vibration paused':enabled?'Vibration on':'Vibration off';
 control.setAttribute('aria-pressed',String(enabled));
 if(motion.matches)control.title='Reduced motion is enabled on this device.';else control.title='';
}
$('haptics').onclick=()=>{
 if(!vibrationSupported()||motion.matches||nightClosed())return;
 settings.haptics=settings.haptics===false;
 save();refreshHaptics();
};
motion.addEventListener?.('change',refreshHaptics);
const portrait=matchMedia('(orientation: portrait)');
const art={}; let menuLoop=0;
const artVersion=id=>id==='ben'||id==='na'?'?v=2':'';
if(typeof Image==='function')for(const [id,file] of Object.entries({riley:'riley',orange:'orange-cat',purple:'purple-cat',boss:'cat-boss',runA:'riley-run-a',runB:'riley-run-b',duck:'riley-duck',cheer:'riley-cheer',umbrella:'umbrella-cat',box:'box-cat',sock:'sockball',pancake:'deflated-cat',paul:'crowd-paul',ben:'crowd-ben',na:'crowd-na',maddie:'crowd-maddie',oscar:'crowd-oscar',hollie:'crowd-hollie'})){
 const img=new Image();img.onload=()=>{if(motion.matches&&document.body.dataset.view==='home')poster();};img.src='./'+file+'.webp'+artVersion(id);art[id]=img;
}
function sticker(c,id,x,y,width,height,ang=0,mirror=false,hue=0){
 const img=art[id];if(!img?.complete||!img.naturalWidth)return false;
 c.save();c.translate(x,y);c.rotate(ang);if(mirror)c.scale(-1,1);
 if(hue)c.filter='hue-rotate('+hue+'deg)';
 const k=Math.min(width/img.naturalWidth,height/img.naturalHeight),w=img.naturalWidth*k,h=img.naturalHeight*k;
 c.drawImage(img,-w/2,-h/2,w,h);c.restore();return true;
}
function groundedSticker(c,a){
 const img=art[a.id];if(!img?.complete||!img.naturalWidth)return;
 const k=Math.min(a.width/img.naturalWidth,a.height/img.naturalHeight),w=img.naturalWidth*k,h=img.naturalHeight*k;
 c.save();c.translate(a.x,a.footY);c.rotate(a.tilt);if(a.mirror)c.scale(-1,1);
 c.drawImage(img,-w/2,-h,w,h);c.restore();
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
const skyNeutral={kind:'mixed',night:false,cloud:35,precip:0,wind:0,direction:0,cold:false};
let holidayAt=-1,holidayMode=false;
function ambient(){
 const minute=Math.floor(Date.now()/60000);
 if(minute!==holidayAt){
  holidayAt=minute;holidayMode=!!globalThis.RileyChristmas?.active();
  document.body.dataset.festive=holidayMode?'christmas':'';
 }
 const scene=globalThis.RileyWeather?.read()??skyNeutral;
 const source=scene.fresh?'current':'fallback';
 if(document.body.dataset.sceneAmbient!==source)document.body.dataset.sceneAmbient=source;
 return scene;
}
function skyColours(wx){
 if(wx.night){
  if(wx.kind==='fog')return ['#69798f','#bbbccc','#a6adb9','#d6dce1','#b2c4ad','#7c9586'];
  if(wx.kind==='snow')return ['#415771','#acbed5','#9fafd5','#e2ecfa','#deecf4','#9baecb'];
  if(wx.kind==='storm')return ['#30364c','#7c8b9f','#6c728d','#8b91ac','#a3b29a','#738d83'];
  return ['#354c6c','#9ba8c4','#778cae','#adb9d0','#b9c6a9','#7e9b86'];
 }
 if(wx.kind==='snow')return ['#b8cfe5','#eef4f8','#a6bcd6','#f0f5f8','#e9f2f8','#a2bdd1'];
 if(wx.kind==='fog')return ['#c9d0d1','#eef0e7','#bbc0c7','#eff0ea','#d6dcc1','#a8af9f'];
 if(wx.kind==='rain'||wx.kind==='storm')return ['#859ab1','#c7d2db','#8c9db6','#d0d5dc','#bfcca6','#839e86'];
 if(wx.kind==='overcast')return ['#b1c0ce','#e6e6df','#98abc0','#e2e7e9','#c9d7ad','#8ea48c'];
 return ['#96c4eb','#fff0cf','#7eafdc','#fff4d8',wx.cold?'#d5e3d1':'#d6dfac','#9aaf89'];
}
function ambientBackdrop(c,w,h,wx,colors){
 const paper=c.createLinearGradient?.(0,0,0,h);
 if(paper?.addColorStop){paper.addColorStop(0,colors[0]);paper.addColorStop(.74,colors[1]);paper.addColorStop(1,colors[1]);}
 c.fillStyle=paper?.addColorStop?paper:colors[1];c.fillRect(0,0,w,h);
 if(wx.kind==='clear'||(wx.kind==='mixed'&&wx.cloud<54)){
  const x=w*.79,y=h*.16,r=Math.min(w,h)*.045;
  if(wx.night){
   blob(c,x,y,r,r,'#f7ecc5','#7d87a2');
   const star=rng(97);c.save();c.globalAlpha=.7;c.fillStyle='#fff4ca';
   for(let i=0;i<19;i++)c.fillRect(w*(.08+.84*star()),h*(.07+.51*star()),1.9,1.4);c.restore();
  }else{
   blob(c,x,y,r,r,'#ffdf82','#d99a65');
   for(let i=0;i<9;i++){const a=i*.698;shape(c,[[x+Math.cos(a)*r*1.26,y+Math.sin(a)*r*1.26],[x+Math.cos(a+.04)*r*1.64,y+Math.sin(a+.04)*r*1.64]],null,'#d8a075',2);}
  }
 }
}
function precipitation(c,w,h,t,wx){
 const wet=wx.kind==='rain'||wx.kind==='storm',snow=wx.kind==='snow',fog=wx.kind==='fog';
 if(!wet&&!snow&&!fog)return;
 c.save();
 if(fog){
  const faint=c.createLinearGradient?.(0,h*.31,0,h*.83);
  if(faint?.addColorStop){faint.addColorStop(0,'#e2e6ea00');faint.addColorStop(.51,'#e2e6ea45');faint.addColorStop(1,'#e2e6ea08');c.fillStyle=faint;c.fillRect(0,h*.31,w,h*.56);}
 }else{
  const count=Math.round(Math.min(wet?80:60,(wet?16:21)+Math.max(0,wx.precip??0)*(wet?26:19)));
  const side=(wx.direction>=180?1:-1)*Math.min(2.4,Math.max(.12,(wx.wind||0)/17));
  const seeded=rng(582),range=h*.85+32,distance=motion.matches?0:t;
  c.globalAlpha=wet?(wx.night?.30:.28):.66;
  c.lineWidth=1.1;c.strokeStyle=wx.night?'#dce8ff':'#6385aa';c.fillStyle='#fbfcff';
  for(let i=0;i<count;i++){
   const rate=.5+.55*seeded(),base=seeded()*w,phase=seeded()*range;
   const y=(phase+distance*rate*(wet?260:43))%range-20;
   const shift=y*side*(wet?.13:.31)+Math.sin(i+distance*.9)*(snow?7:0);
   const x=((base+shift)%w+w)%w;
   if(wet){const len=6+rate*6;c.beginPath();c.moveTo(x,y);c.lineTo(x+side*len*.29,y+len);c.stroke();}
   else{c.beginPath();c.ellipse(x,y,1+rate*1.4,1.1+rate*.6,.25,0,Math.PI*2);c.fill();}
  }
 }
 c.restore();
}
function holidayObjects(c,w,h,wx,poster){
 if(holidayMode)globalThis.RileyChristmas?.draw(c,w,h,{night:wx.night,poster,shape,smudge,blob});
}
window.addEventListener('riley-sky-change',()=>{if(motion.matches&&document.body.dataset.view==='home')poster();});

function scenery(c,w,h,q,seed,wx){
 const key=[w,h,q,seed,wx.kind,wx.night,wx.cold,holidayMode].join(':');
 if(grainCache.has(key)&&c.drawImage){c.drawImage(grainCache.get(key),0,0);return;}
 if(grainCache.size>=14)grainCache.delete(grainCache.keys().next().value);
 const original=c;let buffer=null;
 if(typeof document.createElement==='function'&&c.drawImage){buffer=document.createElement('canvas');buffer.width=w;buffer.height=h;c=buffer.getContext('2d');}
 const random=rng(seed+q*67), ground=h*.83, inkSet=skyColours(wx);
 ambientBackdrop(c,w,h,wx,inkSet);
 const skies=[inkSet[2],'#d08dd0','#d89c56','#a48cbd','#c26f91'];
 // Lines stay knowingly messy: uncoloured paper between wax strokes and overruns.
 for(let i=0;i<205;i++){
   const x=random()*w,y=random()*h*.83,len=14+random()*90;
   c.globalAlpha=.14+random()*.20;
   shape(c,[[x-len,y+13],[x-len*.28,y-5],[x+len*.45,y-15+random()*16],[x+len,y-18]],null,skies[q],3+random()*7);
 }
 c.globalAlpha=1;
 for(let i=0;i<(wx.kind==='clear'?3:wx.cloud>=78?10:7);i++){
   const x=34+random()*(w-65),y=25+random()*h*.52,s=.49+random()*.29;
   c.save();c.translate(x,y);c.rotate((random()-.5)*.32);c.scale(s,s);
   smudge(c,[[-53,7],[-45,-8],[-20,-12],[-14,-29],[4,-22],[20,-26],[25,-11],[46,-7],[49,4],[17,15],[-17,9]],inkSet[3],i+q,wx.night?'#556984':'#7657a3');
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
 holidayObjects(c,w,h,wx,true);
 if(buffer){grainCache.set(key,buffer);original.drawImage(buffer,0,0);}
}
function canvas(id){const e=$(id),c=e.getContext('2d');return {c,w:e.width,h:e.height};}
function poster(t=0){
 const {c,w,h}=canvas('poster'),wx=ambient();scenery(c,w,h,0,7,wx);const s=motion.matches?0:t;precipitation(c,w,h,s,wx);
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
 if(nightClosed()||document.body.dataset.view!=='home'){menuLoop=0;return;}
 poster(ms/1000);menuLoop=motion.matches?0:requestAnimationFrame(animateMenu);
}
let audio=null,musicAt=-1,noteIndex=0;
const chip=$('chip-score');
let mediaMusic=false,themePlaying=false,musicTarget='',playId=0,allowHomeMusic=true;
let loopScore=null,loopInUse=false,loopUnavailable=false,musicRate=1;
function musicUI(){
 const button=$('theme');
 button.textContent=themePlaying?'Stop music':'Tap for silly music';
 button.setAttribute('aria-pressed',String(themePlaying));
}
function hushMusic(){
 playId++;mediaMusic=false;themePlaying=false;musicTarget='';
 loopScore?.pause();loopInUse=false;
 chip?.pause?.();$('music-retry').hidden=true;musicUI();
}
function musicResult(active){
 mediaMusic=active;
 themePlaying=active&&musicTarget==='title';
 musicUI();
 $('music-retry').hidden=active||!sound||!run||run.paused;
}
function playMusic(reset=false,theme=false){
 if(!sound||document.hidden||nightClosed())return;
 const ticket=++playId, wasPlaying=mediaMusic&&(loopInUse||!chip?.paused);
 const valid=()=>ticket===playId&&sound&&!document.hidden&&!nightClosed();
 if(reset||theme)musicRate=1;
 musicTarget=theme?'title':'run';
 musicResult(wasPlaying);
 const fallback=()=>{
  if(!valid()||!chip?.play)return;
  const settle=active=>{if(valid()&&!loopInUse)musicResult(active&&!chip.paused);};
  try{
   if(reset)chip.currentTime=0;
   chip.playbackRate=musicRate;chip.volume=theme?.79:.52;
   const playing=chip.play(); // Stay in the tap when there is no Web Audio.
   playing?.then?.(()=>settle(true),()=>settle(false));
  }catch{settle(false);}
 };
 if(loopUnavailable||typeof window.RileyLoop!=='function'){fallback();return;}
 const ready=wakeAudio();
 if(!audio?.createBuffer){fallback();return;}
 const launch=()=>{
  if(!valid()||audio.state!=='running')return;
  try{
   loopScore??=window.RileyLoop(audio);
   loopInUse=true;
   chip?.pause?.();
   loopScore.play(reset,theme?.78:.53);
   loopScore.setRate(musicRate);
   musicResult(true);
  }catch{
   loopInUse=false;loopUnavailable=true;musicResult(false);fallback();
  }
 };
 if(audio.state==='running')launch();
 else ready?.then(launch,()=>{if(valid())musicResult(false);});
}
chip?.addEventListener?.('playing',()=>{if(!loopInUse&&musicTarget&&sound&&!document.hidden&&!chip.paused)musicResult(true);});
chip?.addEventListener?.('waiting',()=>{if(!loopInUse&&musicTarget)musicResult(false);});
chip?.addEventListener?.('pause',()=>{if(!loopInUse&&chip.paused&&musicTarget)musicResult(false);});
chip?.addEventListener?.('error',()=>{if(!loopInUse&&musicTarget)musicResult(false);});
function openMusic(reset=false){
 if(allowHomeMusic&&document.body.dataset.view==='home'&&(!mediaMusic||musicTarget!=='title'))playMusic(reset,true);
}
function wakeAudio(){
 if(!sound||nightClosed())return;
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!audio&&Audio){
   audio=new Audio();
   audio.addEventListener?.('statechange',()=>{
    if(loopInUse&&audio.state!=='running'){
     playId++;loopScore.pause();loopInUse=false;musicResult(false);
    }
   });
  }
  if(audio&&audio.state!=='running'){
   const ready=audio.resume();ready?.catch(()=>{});return ready;
  }
 }catch{}
}
function tone(hz,to=hz,length=.11,wave='triangle',vol=.04,delay=0){
 if(!sound||!audio||audio.state!=='running'||nightClosed())return;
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
 if(Math.abs(musicRate-speed)>.008){
  musicRate=speed;
  if(loopInUse)loopScore.setRate(speed);
  else if(mediaMusic&&chip)chip.playbackRate=speed;
 }
 if(mediaMusic)return; // The loop already has its own quantised bass and drums.
 if(ms<musicAt)return;
 const i=noteIndex++,slot=i%16,m=songs[0][slot];
 musicAt=ms+(i%2?.85:1.15)*(210-119*p);
 if(!mediaMusic&&m)tone(hz(m),hz(m)*(slot===14?.70:1),.09,'square',.053);
 if(slot%4===0&&(!mediaMusic||p>.22))tone(hz([43,47,46,41][slot/4]),62,.12,'triangle',.029+.030*p);
 if(slot%2===0&&p>.37)tone(slot%4?170:115,45,.058,'square',.015+.019*p);
 if(m&&Math.sin(i*2.399+1)<p-.20&&(p>.49||!mediaMusic))tone(hz(m+12),hz(m+11),.057,'square',.011+.014*p);
 if(p>.75&&slot%4===3)retroBurp(1.18);
}
let run=null,animation=0,lastRead=-1;
const pressure=ms=>1-Math.exp(-Math.max(0,ms)/92000);
const HOLLIE_RAMP=360000;
const catPressure=ms=>.14*(1-Math.exp(-Math.max(0,ms-19000)/128000))
 + .86*(1-Math.exp(-Math.max(0,ms-HOLLIE_RAMP)/128000));
const catWaveGap=(ms,random)=>{
 const p=catPressure(ms),late=1-Math.exp(-Math.max(0,ms-440000)/130000),storm=1-Math.exp(-Math.max(0,ms-500000)/125000);
 return (2830-1800*p-340*late-230*storm)*(.91+.18*random());
};
const CAT_VARIANTS=[
 {id:'umbrella',at:36000,fall:1.19,width:1.0,height:1.17,hit:1.0,quip:'Umbrellas. Of course.'},
 {id:'box',at:69000,fall:.83,width:1.04,height:1.02,hit:1.04,quip:'Who ordered that?!'},
 {id:'sock',at:110000,fall:.95,width:.86,height:.86,hit:.94,quip:'That’s definitely not a sock.'},
 {id:'pancake',at:155000,fall:1.08,width:1.38,height:.64,hit:1.21,quip:'Why is that one flat?!'},
 {id:'boss',at:215000,fall:1.12,width:1.65,height:1.60,hit:1.32,quip:'Oh no. A whole UNIT.'},
 {id:'balloon',at:HOLLIE_RAMP+15000,fall:1.50,width:1.12,height:1.24,hit:.91,quip:'The cat has a balloon licence?!'},
 {id:'skydiver',at:HOLLIE_RAMP+40000,fall:.72,width:1.00,height:1.03,hit:.93,quip:'Why is that cat going FASTER?!'}
];
const catKind=id=>CAT_VARIANTS.find(v=>v.id===id);
function waveCount(ms,index){
 if(ms<105000)return 1;
 if(ms<HOLLIE_RAMP)return index%(ms<205000?7:5)===2?2:1;
 if(ms<410000)return index%3===1?2:1;
 if(ms<465000)return index%5===2?3:index%3===1?2:1;
 if(ms<520000)return index%5===2?4:index%3===1?3:2;
 if(ms<580000)return index%6===2?5:3+index%2;
 return index%7===4?6:index%3===1?5:3+index%2;
}
const laneAt=(i,w)=>w*(.105+.79*i/(LANES-1));
const scaleAt=(w,h)=>Math.max(.30,Math.min(.69,Math.min(w,h)/700));
function newCat(at,random,serial){
 const p=catPressure(at),lane=Math.min(LANES-1,Math.floor(random()*LANES)),side=random()>.5?1:-1;
 return {id:serial,at,lane,drift:(random()-.5)*.062,offset:(random()-.5)*.032,
  duration:(2.91-1.67*p)*(.90+.20*random()),size:.83+.25*random(),wobble:side*(random()+.42),type:random()>.52?1:0,checked:false};
}
const IMPACT_WINDOW=360, MAX_AIRBORNE=24;
function applyCatKind(cat,kind){
 if(!kind)return;
 cat.kind=kind.id;
 cat.duration=Math.max(kind.id==='skydiver'?1.08:.96,cat.duration*kind.fall);
}
function chooseCatKind(open,r){
 if(!open.length||r.random()<.29)return null;
 return open[Math.floor(r.random()*open.length)];
}
function makeWave(ms,r){
 const lead=newCat(ms,r.random,r.serial++), p=catPressure(ms),wave=r.wave++;
 if(wave===0){lead.lane=Math.floor(LANES/2);return [lead];}
 r.seenKinds??=new Set();
 const unlocked=CAT_VARIANTS.filter(v=>ms>=v.at),intro=unlocked.find(v=>!r.seenKinds.has(v.id));
 applyCatKind(lead,intro??chooseCatKind(unlocked,r));
 const events=r.cats.filter(a=>!a.checked).map(a=>({at:a.at+a.duration*1000,lane:a.lane})).filter(e=>e.at>=ms);
 if(events.length>=MAX_AIRBORNE)return [];
 const count=waveCount(ms,wave),impact=lead.at+lead.duration*1000;
 const blocked=new Set(events.filter(e=>Math.abs(e.at-impact)<=IMPACT_WINDOW).map(e=>e.lane));
 const clear=Array.from({length:LANES},(_,i)=>i).filter(i=>!blocked.has(i));
 const openings=ms<HOLLIE_RAMP?3:ms<520000?2:1;
 if(clear.length<=openings)return [];
 const adjacent=clear.filter(i=>Math.abs(i-r.lane)===1);
 const escape=adjacent.length?adjacent[Math.floor(r.random()*adjacent.length)]:clear.reduce((best,i)=>Math.abs(i-r.lane)<Math.abs(best-r.lane)?i:best,clear[0]);
 const choices=clear.filter(i=>i!==escape);
 const aimed=r.random()<(ms<HOLLIE_RAMP?.13:count>1?.45+.35*p:.16+.47*p);
 lead.lane=aimed&&choices.includes(r.lane)?r.lane:choices[Math.floor(r.random()*choices.length)];
 const limit=Math.min(count,clear.length-openings,MAX_AIRBORNE-events.length),group=[lead];
 for(let i=1;i<limit;i++){
  const direction=lead.lane<r.lane?-1:lead.lane>r.lane?1:(escape<r.lane?1:-1);
  const left=choices.filter(lane=>!group.some(cat=>cat.lane===lane));
  left.sort((a,b)=>Math.abs(a-(lead.lane+direction*i))-Math.abs(b-(lead.lane+direction*i)));
  if(!left.length)break;
  const mate=newCat(ms,r.random,r.serial++);
  // Let the balloon lead its own wave so we never accelerate its slow drift to match another cat.
  applyCatKind(mate,chooseCatKind(unlocked.filter(kind=>kind.id!=='balloon'),r));
  mate.lane=left[0];
  // The wave lands together; a faster cat appears a beat later, and a
  // slower cat starts at once. Never shorten the art's playable warning.
  const worldImpact=impact+i*.028*1000;
  mate.at=Math.max(ms,worldImpact-mate.duration*1000);
  if(mate.at+mate.duration*1000>worldImpact+95)mate.duration=Math.max(mate.kind==='skydiver'?1.08:.96,(worldImpact+95-ms)/1000);
  const landing=mate.at+mate.duration*1000;
  const near=new Set([...events,...group.map(a=>({at:a.at+a.duration*1000,lane:a.lane}))].filter(e=>Math.abs(e.at-landing)<=IMPACT_WINDOW).map(e=>e.lane));
  if(!near.has(mate.lane)&&near.size>=LANES-openings)continue;
  group.push(mate);
 }
 if(intro){r.seenKinds.add(intro.id);r.quip=intro.quip;r.quipAt=ms;}
 return group;
}
function catPose(cat,ms,w,h,k){
 const age=(ms-cat.at)/1000,total=cat.duration,step=age-total,land=step>=0;
 const fall=Math.min(1,Math.max(0,age/total)),landX=laneAt(cat.lane,w)+cat.offset*w,dir=cat.lane<3?-1:cat.lane>3?1:Math.sign(cat.wobble);
 const stride=Math.max(0,step-.13),back=land?1-Math.exp(-stride*2.1):0;
 const landingY=h*.853,ground=landingY-h*.17*back;
 const kind=catKind(cat.kind);
 const rawSize=cat.size*(.36+.64*fall**1.2),size=rawSize*(1-back*.34),feet=49*rawSize*k*(kind?.height??1);
 const swing=cat.kind==='balloon'?3.1:cat.kind==='skydiver'?.32:cat.kind==='umbrella'?2.45:cat.kind==='sock'?1.8:cat.kind==='boss'?.32:1;
 const x=land?landX+dir*Math.max(114,w*.39)*stride:
  landX+(motion.matches?0:(cat.kind==='balloon'?1.8:1)*cat.drift*w*(1-fall)**2+Math.sin(fall*(cat.kind==='sock'?14:6))*cat.wobble*9*swing*Math.sin(fall*Math.PI));
 const y=land?ground:(landingY-feet+65)*fall**1.22-65;
 const tilt=cat.kind==='balloon'?Math.sin(fall*7)*.19*cat.wobble:cat.kind==='skydiver'?cat.wobble*(1-fall)*.15:cat.kind==='box'?cat.wobble*(1-fall)*3.4:cat.kind==='boss'?cat.wobble*(1-fall)*.26:cat.wobble*(1-fall)**1.43;
 return {age,total,step,land,landX,dir,ground,size,x,y,type:cat.type,kind,back,
  angle:land||motion.matches?0:tilt};
}
// Gear is drawn with the same uneven strokes and scribbled highlights as the field.
function specialtyCat(c,a,k,ms){
 const balloon=a.kind.id==='balloon',z=a.size*k;
 c.save();c.translate(a.x,a.y);c.scale(z,z);c.rotate(a.angle);
 if(balloon){
  shape(c,[[5,-21],[17,-35],[11,-54],[22,-76]],null,'#643044',3);
  smudge(c,[[18,-73],[4,-83],[-4,-100],[1,-120],[16,-132],[35,-129],[48,-115],[46,-96],[33,-82]],'#f882a5',42,'#65335f');
  shape(c,[[5,-111],[10,-120],[19,-125]],null,'#fff2cf',4);
  shape(c,[[18,-76],[23,-71],[29,-77]],'#d44b83','#65335f',2.5);
  cat(c,0,0,1,a.type,0,ms/1000);
  shape(c,[[7,-12],[12,-18],[18,-18]],null,'#613750',2.6);
 }else{
  if(!motion.matches)for(const x of [-40,1,39]){
   shape(c,[[x+2,-73],[x,-59],[x+2,-45]],null,'#83435c',3);
  }
  shape(c,[[-23,-2],[-43,8],[-55,-1]],null,'#85394d',7);
  shape(c,[[20,-4],[38,8],[48,-1]],null,'#85394d',7);
  cat(c,0,2,.91,a.type,0,ms/1000);
  smudge(c,[[-34,-9],[-27,-28],[21,-29],[34,-20],[31,-8],[16,-5],[-18,-5]],'#e4b14f',52,'#3e3048');
  shape(c,[[-25,-19],[-12,-23],[18,-22],[25,-16],[19,-11],[-14,-10],[-24,-13]],'#c7f2f1','#4d3754',3);
  shape(c,[[-15,-19],[-7,-16],[0,-21],[8,-15]],null,'#fff9d7',2.4);
  shape(c,[[-17,24],[-6,29],[5,29],[16,22]],null,'#724a81',5);
 }
 c.restore();
}
function skydiverWarning(c,x,y,w,k){
 const wx=Math.max(26,49*k),cx=Math.max(wx+3,Math.min(w-wx-3,x)),hy=Math.max(11,18*k);
 shape(c,[[cx-wx,y-hy],[cx+wx-1,y-hy-1],[cx+wx,y+hy-2],[cx+4,y+hy-2],[x,y+hy+6],[cx-6,y+hy-2],[cx-wx,y+hy]],'#ffe3a1','#693044',1.7);
 c.save();c.font='900 '+Math.max(11,20*k)+'px system-ui';c.textAlign='center';c.textBaseline='middle';
 c.fillStyle='#542742';c.fillText('DIVE!',cx,y-.5);c.restore();
}
function scuttle(c,a,k){
 const z=a.size*k,t=a.step,bob=motion.matches||t<.14?0:Math.abs(Math.sin(t*26))*4;
 const col=a.type?'#aa8fcf':'#e6934e',dark='#512e60';
 waxOval(c,a.x,a.ground+3,28*z,5*z,dark,.20-a.back*.12);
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
function playCanvas(){
 const e=$('weather'),c=e.getContext('2d');
 // clientWidth/Height are pre-transform CSS pixels, not the rotated bounding box.
 const rect=e.getBoundingClientRect?.(),rotated=portrait.matches;
 const width=e.clientWidth||(rotated?rect?.height:rect?.width),
       height=e.clientHeight||(rotated?rect?.width:rect?.height);
 if(!width||!height)return {c,w:e.width,h:e.height};
 const w=Math.round(width),h=Math.round(height),r=Math.min(1.5,window.devicePixelRatio||1);
 const pw=Math.round(w*r),ph=Math.round(h*r);
 if(e.width!==pw||e.height!==ph){e.width=pw;e.height=ph;}
 c.setTransform(r,0,0,r,0,0);return {c,w,h};
}
function waxOval(c,x,y,rx,ry,colour,opacity=1){
 if(!c.ellipse)return;
 c.save();c.globalAlpha=opacity;c.beginPath();c.ellipse(x,y,Math.max(1,rx),Math.max(1,ry),-.04,0,Math.PI*2);c.fillStyle=colour;c.fill();c.restore();
}
const SVG='http://www.w3.org/2000/svg';
const onlyHearts=$('hearts');
for(let i=0;i<MAX_LIVES;i++){
 const svg=document.createElementNS(SVG,'svg'),use=document.createElementNS(SVG,'use');
 svg.setAttribute('viewBox','0 0 25 24');svg.setAttribute('class','life-heart');use.setAttribute('href','#life-heart');
 svg.append(use);onlyHearts.append(svg);
}
function updateLives(lives){
 for(const [i,heart] of [...onlyHearts.children].entries())heart.classList.toggle('spent',i>=lives);
 $('lives').textContent=lives+(lives===1?' life':' lives')+' remaining';
}
function speech(w,x,y,line=''){
 const bubble=$('speech');
 if(!line){bubble.hidden=true;return;}
 if($('speech-line').textContent!==line)$('speech-line').textContent=line;
 bubble.hidden=false;
 const half=(bubble.offsetWidth||110)/2,center=Math.max(half+9,Math.min(w-half-9,x));
 bubble.style.left=center+'px';bubble.style.top=y+'px';
 bubble.style.setProperty('--tail-x',Math.max(15,Math.min(half*2-15,x-center+half))+'px');
}
function openField(c,w,h,wx){
 const tag=['field',w,h,wx.kind,wx.night,wx.cold,holidayMode].join(':');
 if(grainCache.has(tag)){c.drawImage(grainCache.get(tag),0,0);return;}
 let src=c,buf=document.createElement('canvas');buf.width=w;buf.height=h;src=buf.getContext('2d');
 const inkSet=skyColours(wx);ambientBackdrop(src,w,h,wx,inkSet);
 const t=rng(55),ground=h*.85;
 for(let i=0;i<116;i++){
  const x=t()*w,y=t()*h;src.globalAlpha=.13+t()*.15;
  shape(src,[[x,y],[x+3,y-1],[x+6+t()*13,y-.4]],null,i%3?'#ae88ae':'#d09a6a',.9);
 }
 src.globalAlpha=1;
 const clouds=wx.kind==='clear'?[[0,.22,.25,.41],[2,.66,.32,.38]]:wx.cloud>=78||wx.kind==='rain'||wx.kind==='snow'||wx.kind==='storm'?[[0,.11,.26,1.19],[1,.35,.19,1.24],[2,.62,.25,1.18],[3,.84,.20,1.36],[4,.56,.37,.81],[5,.96,.36,.72]]:[[0,.17,.22,.56],[1,.49,.15,.44],[2,.81,.33,.64]];
 for(const [i,xf,yf,k] of clouds){
  const x=w*xf,y=h*yf;src.save();src.translate(x,y);src.scale(k,k);src.globalAlpha=.43;
  smudge(src,[[-46,8],[-39,-3],[-26,-6],[-15,-16],[2,-13],[17,-18],[30,-6],[45,-2],[47,6],[29,11],[2,12],[-19,10]],inkSet[3],19+i,wx.night?'#6c7896':'#a59bb5');src.restore();
 }
 shape(src,[[-8,ground+4],[w*.21,ground-5],[w*.38,ground+4],[w*.58,ground-5],[w*.76,ground+2],[w*.91,ground-4],[w+10,ground+2],[w+10,h+12],[-10,h+12]],inkSet[4],inkSet[5],2);
 for(let i=0;i<22;i++){
   const x=t()*w,y=ground+8+t()*h*.12;
   shape(src,[[x-5,y-4],[x,y],[x+5,y-5]],null,i%6?'#a1af77':'#bd8c92',1.2);
 }
 holidayObjects(src,w,h,wx,false);
 if(grainCache.size>=14)grainCache.clear();
 grainCache.set(tag,buf);c.drawImage(buf,0,0);
}
function paint(ms,dt=0){
 if(!run)return;
 const {c,w,h}=playCanvas(),k=scaleAt(w,h),ground=h*.853,wx=ambient();
 openField(c,w,h,wx);precipitation(c,w,h,ms/1000,wx);
 // The crowd is scenery, not a hitbox. Keep it behind both Riley and the cats.
 const crew=ensemble?.positions(ms,w,h,ground,motion.matches)??[];
 for(const a of crew){
  waxOval(c,a.x,a.footY+1,a.width*.29,3,'#58485b',.21);
  groundedSticker(c,a);
 }
 globalThis.RileySeasons?.draw(c,w,h,ground,ms,{shape,smudge,blob,calm:motion.matches,oval:waxOval});
 drawAtomicBreath(c,crew.find(a=>a.id==='hollie'),ms,w,h);

 const target=laneAt(run.lane,w);
 if(run.width!==w){run.x=run.width?run.x*w/run.width:target;run.width=w;}
 const old=run.x,delta=target-old,travel=w*dt*.00162;
 run.x=motion.matches?target:old+Math.sign(delta)*Math.min(Math.abs(delta),travel);
 const playerY=ground-61*k;
 if(Math.abs(run.x-old)>1)run.facing=run.x<old;
 let hit=false;
 const inFlight=[];
 const santa=run.december?globalThis.RileySanta:null;
 if(santa){
  const art={shape,smudge,blob,calm:motion.matches};
  santa.draw(c,w,h,ms,art);
  for(const gift of santa.hazards(ms,true)){
   const x=laneAt(gift.lane,w);
   santa.drawGift(c,gift,x,ground,h,art);
   if(dt>0&&ms>=gift.impact&&!run.giftsChecked.has(gift.impact)){
    run.giftsChecked.add(gift.impact);
    if(ms>=run.safeUntil&&Math.abs(run.x-x)<Math.max(17,43*k)){
     run.lives--;run.safeUntil=ms+760;run.ouch=ms;hit=true;tactile(32);
     updateLives(run.lives);tone(360,117,.16,'square',.055);tone(162,73,.18,'triangle',.05,.025);
    }
   }
  }
 }
 for(const catRow of run.cats){
  const a=catPose(catRow,ms,w,h,k);
  if(a.land&&!catRow.checked){
   catRow.checked=true;
   if(ms>=run.safeUntil&&Math.abs(run.x-a.landX)<Math.max(17,53*k)*(a.kind?.hit??1)){
    run.lives--;run.safeUntil=ms+760;run.ouch=ms;hit=true;tactile(32);
    updateLives(run.lives);
    tone(310,104,.17,'square',.055);tone(154,68,.19,'triangle',.049,.03);
   }
  }
  if(a.land){scuttle(c,a,k*(a.kind?.id==='boss'?1.21:1));continue;}
  if(a.age>=0)inFlight.push(a);
 }
 for(const a of inFlight){
  if(a.total-a.age<1.02){const danger=Math.max(0,1-(a.total-a.age)/1.02);
   waxOval(c,a.landX,ground+2,(12+16*danger)*(a.kind?.hit??1),2+4*danger,'#a24f71',.19+danger*.31);
   if(danger>.35){
    const x=a.landX,d=4+7*danger;
    shape(c,[[x-d,ground-5],[x+d,ground+4]],null,'#83274d',1.7);
    shape(c,[[x-d,ground+4],[x+d,ground-5]],null,'#83274d',1.7);
   }
  }
  if(a.kind?.id==='balloon'||a.kind?.id==='skydiver'){
   specialtyCat(c,a,k,ms);
   if(a.kind.id==='skydiver'&&a.total-a.age<=.82)skydiverWarning(c,a.landX,ground-Math.max(38,70*k),w,k);
  }else{
   const sprite=a.kind&&sticker(c,a.kind.id,a.x,a.y,120*a.size*k*a.kind.width,120*a.size*k*a.kind.height,a.angle,a.dir<0);
   if(!sprite)cat(c,a.x,a.y,a.size*k,a.type,a.angle,motion.matches?0:ms/1000);
  }
 }
 waxOval(c,run.x,ground+3,26*k,5*k,'#463352',.21);
 const moving=Math.abs(delta)>2&&!motion.matches;
 const cue=guestAt(ms),t=ms/1000;
 const frenzy=!!cue?.frenzy||(ms>=360000&&cue?.reply);
 // Exasperation lives on Riley's sprite, never in the camera, inputs, or hitboxes.
 const lean=moving?Math.sign(delta)*(frenzy ? .18 : .12):frenzy&&!motion.matches?(run.facing?-.065:.065):0;
 riley(c,run.x,playerY,lean,frenzy&&moving?t*1.45:t,false,k,run.facing,moving?'run':'idle');
 if(frenzy){
  c.save();c.translate(run.x,playerY-42*k);c.scale(k,k);
  const inkMark='#983968',glance=run.facing?-1:1;
  c.scale(glance,1);
  shape(c,[[31,-5],[39,-14],[40,-19]],null,inkMark,2.7);
  shape(c,[[39,4],[49,-1],[54,-6]],null,inkMark,2.3);
  if(ms>=450000)shape(c,[[41,11],[48,11],[53,9]],null,inkMark,2.1);
  c.restore();
 }
 const words=ms-run.ouch<1050?'Oi!':ms-run.quipAt<2250?run.quip:'';
 speech(w,run.x,Math.max(88,playerY-53*k-21),words);
 if(hit&&run.lives===0)finish(ms);
}
function timeText(ms,tenth=false){
 const seconds=Math.floor(ms/1000),fraction=Math.floor(ms%1000/100);
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+(tenth?'.'+fraction:'');
}
function renderScores(id){
 const list=$(id);list.replaceChildren();
 for(const e of scores.slice(0,12)){
  const row=document.createElement('li'),name=document.createElement('span'),time=document.createElement('b');
  name.textContent=e.name;time.textContent=timeText(e.ms,true);row.append(name,time);list.append(row);
 }
 const fallback=document.createElement('li');
 if(!scores.length){fallback.textContent='No survivors on record yet.';list.append(fallback);}
}
function finish(ms,toTitle=false){
 if(!run||nightClosed())return;
 $('winTitle').textContent=run.lives===0?'SQUASHED!':'RUN COMPLETE';
 const name=run.player,key=name.toLowerCase(),previous=scores.find(e=>e.name.toLowerCase()===key);
 const duration=Math.max(1,Math.floor(ms/100)*100),record=!previous||duration>previous.ms;
 if(record){
  scores=scores.filter(e=>e.name.toLowerCase()!==key);
  scores.push({name,ms:duration});scores.sort((a,b)=>b.ms-a.ms);scores=scores.slice(0,25);saveScores();
 }
 cancelAnimationFrame(animation);hushMusic();hideGuest();run=null;
 if(toTitle){goHome();return;}
 $('winLine').textContent=name+' survived '+timeText(duration,true)+(record?'. New personal best!':'.');
 const post=$('post-score');post.hidden=duration<1000;post.dataset.score=String(duration);
 renderScores('result-ranking');show('win','winTitle');
 if(record)chime();else poof();
}
const ensemble=globalThis.rileyCast??null;
let guestCue='',lastGuestSound='';
function guestSound(cue){
 if(cue.reply){tone(486,310,.125,'square',.029);tone(326,202,.18,'triangle',.037,.071);return;}
 if(cue.id==='paul'||cue.id==='ben'){
  [0,.046,.095].forEach((at,i)=>tone(625+i*85,174+i*32,.057,'sawtooth',.017,at));
  tone(660,840,.12,'triangle',.032,.15);return;
 }
 if(cue.id==='na'){tone(192,133,.051,'square',.024);tone(351,179,.092,'sawtooth',.019,.092);return;}
 if(cue.id==='maddie'){tone(233,670,.19,'triangle',.045);tone(610,940,.15,'square',.027,.12);return;}
 if(cue.id==='hollie'){tone(154,92,.15,'triangle',.034);tone(292,418,.14,'square',.024,.1);return;}
 if(cue.id==='oscar'){
  if(/SKREEE|GRAAA/.test(cue.line)){tone(297,780,.095,'square',.038);tone(819,256,.15,'sawtooth',.023,.062);tone(177,103,.11,'triangle',.033,.175);}
  else [390,523,784].forEach((n,i)=>tone(n,n*1.09,.115,'square',.029,i*.075));
 }
}
function hideGuest(){
 if(!guestCue)return;
 $('guest-cameo').hidden=true;$('guest-line').textContent='';guestCue='';
}
const guestAt=ms=>globalThis.RileySeasons?.cue(ms,run?.month)??ensemble?.cue(ms);
function updateGuest(ms){
 const cue=guestAt(ms);
 if(!cue){hideGuest();return;}
 const key=(cue.seasonal?cue.event+':':'')+cue.name+':'+cue.line;
 if(key===guestCue)return;
 guestCue=key;
 const stamp=Math.floor(ms/60000)+':'+key;
 if(stamp!==lastGuestSound){lastGuestSound=stamp;if(cue.seasonal&&!cue.reply){tone(520,670,.11,'triangle',.031);tone(660,890,.13,'square',.018,.09);}else guestSound(cue);}
 const cameo=$('guest-cameo'),image=$('guest-art');
 const src=cue.id==='paul'?'./cameo-card-guest.webp':'./crowd-'+cue.id+'.webp'+artVersion(cue.id);
 image.hidden=!!cue.seasonal;
 if(!cue.seasonal&&image.getAttribute?.('src')!==src)image.src=src;
 cameo.dataset.reply=String(!!cue.reply);
 cameo.dataset.seasonal=String(!!cue.seasonal);
 $('guest-name').textContent=cue.name;
 $('guest-line').textContent=cue.line;
 cameo.hidden=false;
}
const ATOMIC_START=360000,ATOMIC_CLEAR=10000,ATOMIC_RECHARGE=60000,HEAL_START=300000;
function drawAtomicBreath(c,hollie,ms,w,h){
 const age=ms-run.blastAt;
 if(!hollie||age<0||age>950)return;
 const direction=hollie.mirror?-1:1,mx=direction*hollie.height*.198,my=-hollie.height*.83;
 const cos=Math.cos(hollie.tilt),sin=Math.sin(hollie.tilt);
 const cx=hollie.x+mx*cos-my*sin,cy=hollie.footY+mx*sin+my*cos;
 const endX=direction>0?w+18:-18,endY=h*.10;
 const life=1-age/950,reach=motion.matches?1:Math.min(1,age/100+.15);
 const ex=cx+(endX-cx)*reach,ey=cy+(endY-cy)*reach;
 const midX=cx+(ex-cx)*.57,midY=cy+(ey-cy)*.57;
 c.save();c.globalAlpha=motion.matches?.65:Math.min(.92,life+.14);
 function beam(spread,color){
  shape(c,[[cx,cy],[midX,midY-spread*.66],[ex,ey-spread],[ex,ey+spread*.68],[midX,midY+spread*.54]],color,color,2.2);
 }
 beam(Math.max(12,h*.065),'#296dbb');beam(Math.max(8,h*.040),'#39baff');beam(Math.max(3,h*.019),'#b2f5ff');
 for(let i=0;i<6;i++){
  const k=(i+1)/7,j=(i%2===0?-1:1)*(7+i*2),x=cx+(ex-cx)*k,y=cy+(ey-cy)*k+j;
  shape(c,[[x,y],[x+(ex-cx)*.05,y-4],[x+(ex-cx)*.095,y-7]],null,i%2?'#b9faff':'#52cbff',2);
 }
 c.restore();
}
function updateBreather(ms){
 const minute=Math.floor(ms/60000);
 if(ms>=HEAL_START&&minute>run.lastHealMinute){
  const steps=minute-Math.max(4,run.lastHealMinute),hp=Math.min(MAX_LIVES,run.lives+steps);
  run.lastHealMinute=minute;
  if(hp>run.lives){run.lives=hp;updateLives(hp);tone(523,680,.13,'triangle',.037);tone(680,930,.18,'triangle',.032,.11);}
 }
 const panel=$('atomic-panel'),btn=$('atomic-breath'),count=$('atomic-countdown');
 panel.hidden=ms<ATOMIC_START;
 const clear=ms<run.clearUntil,recharge=Math.max(0,Math.ceil((run.blastReadyAt-ms)/1000));
 btn.disabled=run.paused||clear||recharge>0;
 const label=recharge>0?'Recharge '+recharge+'s':'Atomic Breath';
 if(btn.textContent!==label)btn.textContent=label;
 const countLabel=clear?'Cat-free: '+Math.ceil((run.clearUntil-ms)/1000)+'s':'';
 if(count.textContent!==countLabel)count.textContent=countLabel;
 count.hidden=!clear;
}
function fireAtomic(){
 if(!run||run.paused||document.hidden||nightClosed())return;
 const now=Math.max(0,performance.now()-run.start);
 if(now<ATOMIC_START||now<run.blastReadyAt)return;
 run.blastAt=now;run.clearUntil=now+ATOMIC_CLEAR;run.blastReadyAt=now+ATOMIC_RECHARGE;
 run.cats=[];run.spawn=run.clearUntil;run.quip='';run.quipAt=-9999;
 tactile([26,24,36]);
 tone(120,56,.36,'sawtooth',.033);tone(244,114,.33,'triangle',.051,.04);tone(540,980,.23,'square',.026,.14);
 updateBreather(now);
}
function tick(now){
 if(!run||run.paused)return;
 if(nightClosed()){lockRileyNight();return;}
 const ms=Math.max(0,now-run.start),dt=Math.min(85,Math.max(0,now-run.last));
 run.last=now;
 updateBreather(ms);
 const secs=Math.floor(ms/1000);
 if(secs!==lastRead){lastRead=secs;$('time').textContent=timeText(ms);if(ms>6500)$('play').classList.add('seen-controls');}
 // The first cat teaches the player to move, then the weather builds steadily.
 const santa=run.december?globalThis.RileySanta:null;
 if(santa&&ms>=santa.AT&&ms<santa.END&&!run.santaSeen){
  run.santaSeen=true;run.quip='Santa! That’s not the chimney!';run.quipAt=ms;
  [523,659,784].forEach((n,i)=>tone(n,n*1.03,.11,'triangle',.042,i*.09));
 }
 if(ms>=run.spawn&&ms>=run.clearUntil&&!santa?.quiet(ms,true)){
  const group=makeWave(ms,run);
  run.cats.push(...group);
  run.spawn=ms+catWaveGap(ms,run.random);
  if(group.length&&run.quipAt!==ms&&run.wave%13===1&&run.wave>1){meow(0);run.quip=['That is not rain.','Is this legal?','My legs hate this.'][run.wave%3];run.quipAt=ms;}
 }
 run.cats=run.cats.filter(cat=>ms-cat.at<cat.duration*1000+1750);
 paint(ms,dt);
 if(run){updateGuest(ms);soundtrack(ms);animation=requestAnimationFrame(tick);}
}
function start(raw=player){
 if(run||nightClosed())return;
 const name=cleanName(raw),field=$('player-name');
 if(!name){field.value='';field.reportValidity?.();field.focus();return;}
 player=name;field.value=name;saveScores();wakeAudio();
 const now=performance.now();
 run={player:name,start:now,last:now,paused:false,pausedAt:0,lane:3,lives:MAX_LIVES,width:0,x:0,facing:false,
  spawn:1250,serial:0,wave:0,cats:[],december:!!globalThis.RileyChristmas?.active(),month:new Date().getMonth(),giftsChecked:new Set(),santaSeen:false,blastAt:-Infinity,clearUntil:0,blastReadyAt:0,lastHealMinute:4,safeUntil:-1,ouch:-9999,quipAt:-9999,quip:'',random:rng(Math.floor(Math.random()*2147483647))};
 lastRead=-1;lastGuestSound='';musicAt=0;noteIndex=0;updateLives(MAX_LIVES);$('speech').hidden=true;$('pause').textContent='Pause';
 $('overlay').hidden=true;$('quit').hidden=true;$('pause-title').hidden=true;$('play').classList.remove('seen-controls');
 show('play','pause');playMusic(true);tick(now);
}
function move(dir){
 if(!run||run.paused||document.hidden||nightClosed())return;
 const lane=Math.max(0,Math.min(LANES-1,run.lane+dir));
 if(lane===run.lane)return;
 run.lane=lane;
}
function pause(force=false,freezeAt=null){
 if(!run||(run.paused&&(force||nightClosed())))return;
 const now=freezeAt??performance.now(),overlay=$('overlay');
 if(!run.paused){
  run.paused=true;run.pausedAt=now;cancelAnimationFrame(animation);hushMusic();
  hideGuest();updateBreather(run.pausedAt-run.start);overlay.textContent='CAT NAP';overlay.hidden=false;$('speech').hidden=true;$('pause').textContent='Resume';$('quit').hidden=false;$('pause-title').hidden=false;
 }else{
  wakeAudio();run.start+=now-run.pausedAt;run.last=now;run.paused=false;
  playMusic();overlay.hidden=true;$('pause').textContent='Pause';$('quit').hidden=true;$('pause-title').hidden=true;tick(now);
 }
}
function goHome(){show('home','player-name');openMusic(true);}
function updateSound(){$('sound').textContent=sound?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',String(sound));}
$('sound').onclick=()=>{sound=!sound;save();updateSound();if(sound){wakeAudio();if(run&&!run.paused)playMusic();else if(document.body.dataset.view==='home'){allowHomeMusic=true;openMusic();}}else{hushMusic();audio?.suspend().catch(()=>{});}};
$('theme').onclick=()=>{if(themePlaying){allowHomeMusic=false;hushMusic();return;}allowHomeMusic=true;if(!sound){sound=true;save();updateSound();}wakeAudio();openMusic(true);};
$('music-retry').onclick=()=>{if(run&&!run.paused){wakeAudio();playMusic();}};
$('start-form').onsubmit=e=>{e.preventDefault();start($('player-name').value);};
$('pause').onclick=()=>pause();
$('atomic-breath').onclick=fireAtomic;
$('quit').onclick=()=>{if(run?.paused)finish(run.pausedAt-run.start);};
$('pause-title').onclick=()=>{if(run?.paused)finish(run.pausedAt-run.start,true);};
$('left').onclick=()=>move(-1);$('right').onclick=()=>move(1);
$('again').onclick=()=>start();
$('change-name').onclick=goHome;
$('scores').onclick=()=>{renderScores('ranking');$('leaderboard').showModal();};
document.addEventListener('keydown',e=>{
 if(!run||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='a'||e.key==='d'){
  e.preventDefault();move(e.key==='ArrowLeft'||e.key==='a'?-1:1);
 }else if(e.key.toLowerCase()==='b'&&!e.repeat){fireAtomic();
 }else if(e.key==='Escape'&&!e.repeat){e.preventDefault();pause();}
});
// CSS rotates the layout itself, independent of the phone’s orientation lock.
const directionKey='stupid-cat-side';
const gameSurface=$('sideways-screen');
try{gameSurface.dataset.flip=localStorage.getItem(directionKey)==='left'?'left':'right';}catch{gameSurface.dataset.flip='right';}
$('flip').onclick=()=>{
 gameSurface.dataset.flip=gameSurface.dataset.flip==='left'?'right':'left';
 try{localStorage.setItem(directionKey,gameSurface.dataset.flip);}catch{}
};
function syncOrientation(){
 if(nightClosed())return;
 // The transparent left/right buttons are children of this same surface, so
 // native hit-testing follows the visible halves, including the opposite flip.
 if(!run&&document.body.dataset.view==='home'){
  if(!menuLoop)menuLoop=requestAnimationFrame(animateMenu);
  poster();openMusic();
 }
 if(run?.paused){const elapsed=run.pausedAt-run.start;paint(elapsed,0);}
}
if(portrait.addEventListener)portrait.addEventListener('change',syncOrientation);
else portrait.addListener?.(syncOrientation);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(run)pause(true);else hushMusic();}else if(!run)openMusic();});
window.addEventListener('pagehide',()=>{if(run)pause(true);else hushMusic();});
window.addEventListener('pageshow',e=>{if(e.persisted&&!run)openMusic();});
function lockRileyNight(){
 if(run&&!run.paused)pause(true,run.last);
 else hushMusic();
 audio?.suspend?.()?.catch?.(()=>{});
 allowHomeMusic=false; // Morning never starts music without a player action.
 if(menuLoop){cancelAnimationFrame(menuLoop);menuLoop=0;}
}
window.NightShift?.install({
 theme:'riley',title:'Even the cats are asleep',text:'Riley and the whole gang are out cold. Go to bed too!',
 image:'sleep-riley.webp',onLock:lockRileyNight,onUnlock:syncOrientation
});
$('player-name').value=player;updateSound();refreshHaptics();show('home');syncOrientation();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
