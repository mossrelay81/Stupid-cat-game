/* Shared bedtime gate. The UK clock, including BST, applies in every game. */
(()=>{
 'use strict';
 const format=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',weekday:'short',hour:'2-digit',hourCycle:'h23'});
 let stamp=-1,val=false,view=null,locked=false,before=new Map(),timer=0,options=null,priorFocus=null;
 function closed(time){
  const ms=time===undefined?Date.now():+time,key=Math.floor(ms/1000);
  if(key===stamp)return val;
  const parts=format.formatToParts(new Date(ms));
  const weekday=parts.find(part=>part.type==='weekday').value;
  const h=Number(parts.find(part=>part.type==='hour').value);
  const cutoff=weekday==='Sat'||weekday==='Sun'?20:23;
  stamp=key;return val=h>=cutoff||h<7;
 }
 function freeze(){
  before=new Map();
  for(const node of document.body.children){
   if(node===view||['SCRIPT','STYLE','LINK'].includes(node.tagName))continue;
   before.set(node,[node.inert,node.getAttribute('aria-hidden')]);node.inert=true;node.setAttribute('aria-hidden','true');
  }
  for(const track of document.querySelectorAll('audio,video')){try{track.pause();}catch{}}
 }
 function thaw(){
  for(const [node,[inert,aria]] of before){
   node.inert=inert;if(aria===null)node.removeAttribute('aria-hidden');else node.setAttribute('aria-hidden',aria);
  }
  before.clear();
 }
 function callback(fn){if(typeof fn==='function')try{fn();}catch(e){console.warn('Bedtime transition:',e);}}
 function wake(){
  if(!options||!document.body)return;
  const next=closed();if(next===locked)return;
  locked=next;
  if(next){
   priorFocus=document.activeElement;document.documentElement.dataset.nightClosed='true';
   callback(options.onLock);freeze();view.hidden=false;
   if(!view.open){if(typeof view.showModal==='function')try{view.showModal();}catch{view.setAttribute('open','');}else view.setAttribute('open','');}
   view.focus({preventScroll:true});
  }else{
   if(view.open&&typeof view.close==='function')view.close();else view.removeAttribute('open');
   view.hidden=true;delete document.documentElement.dataset.nightClosed;thaw();callback(options.onUnlock);
   if(priorFocus?.isConnected&&priorFocus!==document.body&&!priorFocus.hidden)try{priorFocus.focus({preventScroll:true});}catch{}
   priorFocus=null;
  }
 }
 function check(){
  wake();if(timer)clearTimeout(timer);
  timer=setTimeout(check,Math.min(1000,1000-Date.now()%1000+12));
 }
 for(const event of ['pointerdown','click','keydown','keyup','touchstart'])window.addEventListener(event,e=>{
  if(!closed()||(e.target?.nodeType&&view?.contains(e.target)))return;
  if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();wake();
 },{capture:true,passive:false});
 const label=(tag,cls,text)=>{
  const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
 };
 function install(input){
  if(options)return;
  options=input||{};
  view=document.createElement('dialog');view.id='night-shift';view.hidden=true;view.tabIndex=-1;
  view.dataset.theme=options.theme||'poppy';view.setAttribute('aria-labelledby','night-shift-title');view.setAttribute('aria-describedby','night-shift-copy');
  const image=document.createElement('img');image.className='night-shift-art';image.src=options.image||'';image.alt='';image.decoding='async';
  const copy=document.createElement('div');copy.className='night-shift-copy';
  const heading=label('h1','night-shift-title',options.title||'Lights out');heading.id='night-shift-title';
  const detail=label('p','night-shift-detail',options.text||'Everyone is fast asleep. Go to bed too!');detail.id='night-shift-copy';
  copy.append(label('p','night-shift-kicker','☾   Lights out'),heading,detail,label('p','night-shift-hours','Back at 7am · UK time'));
  view.append(image,copy);view.addEventListener('cancel',e=>e.preventDefault());
  view.addEventListener('keydown',e=>{if(locked&&(e.key==='Escape'||e.key==='Tab'))e.preventDefault();});
  const ready=()=>{document.body.append(view);if(!closed())delete document.documentElement.dataset.nightClosed;check();};
  if(document.body)ready();else document.addEventListener('DOMContentLoaded',ready,{once:true});
  for(const event of ['pageshow','focus'])window.addEventListener(event,check);
  document.addEventListener('visibilitychange',check);
 }
 if(closed())document.documentElement.dataset.nightClosed='true';
 window.NightShift=Object.freeze({closed,install,check:wake});
})();
