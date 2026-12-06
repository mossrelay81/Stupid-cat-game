'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const board=$('online-board'),list=$('online-ranking'),status=$('online-status'),form=$('online-form');
 const input=$('online-nickname'),submit=$('online-submit'),remove=$('online-remove'),post=$('post-score');
 const base='https://stupid-cat-game.classyjive2.chatgpt.site';
 const endpoint=(location.hostname==='mossrelay81.github.io'?base:'')+'/api/leaderboard';
 const keyName='stupid-cat-public-key-v1',nickName='stupid-cat-last-public-nick-v1';
 let duration=0,busy=false,currentView=0;
 const get=k=>{try{return localStorage.getItem(k);}catch{return null;}};
 const set=(k,v)=>{try{localStorage.setItem(k,v);return true;}catch{return false;}};
 function owner(create){
  let key=get(keyName);
  if(!key&&create){
   key=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
   if(!set(keyName,key))throw Error('Allow site storage before posting so you can remove your score later.');
  }
  return key;
 }
 function format(ms){
  const s=Math.floor(ms/1000);
  return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+'.'+Math.floor(ms%1000/100);
 }
 async function api(method,body){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),7500);
  try{
   const init={method,signal:controller.signal,cache:'no-store',credentials:'omit'};
   if(body){init.headers={'Content-Type':'application/json'};init.body=JSON.stringify(body);}
   const response=await fetch(endpoint,init);
   const json=await response.json().catch(()=>null);
   if(!response.ok||!json)throw Error(json?.error||'Online scores are unavailable.');
   return json;
  } finally{clearTimeout(timer);}
 }
 function render(scores){
  list.replaceChildren();
  for(const score of scores){
   const row=document.createElement('li'),name=document.createElement('span'),time=document.createElement('b');
   name.textContent=score.name;time.textContent=format(score.ms);row.append(name,time);list.append(row);
  }
  if(!scores.length){const row=document.createElement('li');row.textContent='Nobody’s posted a score yet.';list.append(row);}
 }
 async function refresh(view,message=''){
  if(!message)status.textContent='Loading online scores…';
  try{const data=await api('GET');if(view!==currentView)return;render(data.scores);status.textContent=message;}
  catch{if(view===currentView)status.textContent=(message?message+' ':'')+'Couldn’t load the board. Your local scores are safe.';}
 }
 function controls(){
  const hasKey=!!owner(false);
  form.hidden=!duration&&!hasKey;
  submit.hidden=!duration;submit.disabled=busy;
  remove.hidden=!hasKey;remove.disabled=busy;
 }
 function open(ms=0){
  duration=ms;const view=++currentView;
  input.value=get(nickName)||'';
  list.replaceChildren();controls();board.showModal();void refresh(view);
 }
 $('online-scores').onclick=()=>open();
 post.onclick=()=>{const ms=Number(post.dataset.score);if(ms>=1000)open(ms);};
 board.addEventListener('close',()=>{currentView++;});
 form.onsubmit=async e=>{
  e.preventDefault();if(!duration||busy)return;
  const view=++currentView;busy=true;controls();status.textContent='Posting…';
  try{
   const name=input.value.trim(),key=owner(true),result=await api('POST',{name,key,ms:duration});
   set(nickName,name);
   if(view===currentView)await refresh(view,'Posted. Your online best is '+format(result.best)+'.');
  }catch(e){if(view===currentView)status.textContent=(e.name==='AbortError'?'Couldn’t reach the board. Please try again.':e.message)+' Your local score is safe.';}
  finally{busy=false;controls();}
 };
 remove.onclick=async()=>{
  if(busy||!input.reportValidity())return;
  const view=++currentView;busy=true;controls();
  try{
   await api('DELETE',{name:input.value.trim(),key:owner(false)});
   if(view===currentView)await refresh(view,'Removed any score this device posted under that nickname.');
  }catch{if(view===currentView)status.textContent='Couldn’t remove that score. Please try again.';}
  finally{busy=false;controls();}
 };
})();
