'use strict';
(() => {
 const ttl=75*60_000, fetchEvery=15*60_000, storageKey='riley-ambient-sky-v1';
 const publicHost='https://stupid-cat-game.classyjive2.chatgpt.site';
 // Fixed public town grid only. Weather model data: Open-Meteo, CC BY 4.0.
 const source='https://api.open-meteo.com/v1/forecast?latitude=50.94&longitude=-2.63&current=weather_code,is_day,cloud_cover,precipitation,snowfall,wind_speed_10m,wind_direction_10m,temperature_2m&daily=sunrise,sunset&timezone=Europe%2FLondon&forecast_days=1&timeformat=unixtime';
 const bounded=(x,min,max,d=0)=>Number.isFinite(x)?Math.max(min,Math.min(x,max)):d;
 function fromProvider(value){
  const w=value?.current, dawn=value?.daily?.sunrise?.[0], dusk=value?.daily?.sunset?.[0];
  if(!w||![0,1].includes(w.is_day))return null;
  return {at:w.time*1000,code:w.weather_code,day:w.is_day===1, cloud:bounded(w.cloud_cover,0,100),
   precip:bounded(w.precipitation,0,22),snow:bounded(w.snowfall,0,20),wind:bounded(w.wind_speed_10m,0,150),
   direction:bounded(w.wind_direction_10m,0,360),temp:bounded(w.temperature_2m,-40,55,10),
   sunrise:Number.isInteger(dawn)?dawn*1000:null,sunset:Number.isInteger(dusk)?dusk*1000:null};
 }
 async function fetchJson(url){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),5500);
  try{const r=await fetch(url,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'});return r.ok?await r.json():null;}
  catch{return null;}finally{clearTimeout(timer);}
 }

 const londonHour=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'numeric',hourCycle:'h23'});
 let reading=null,lastAttempt=-Infinity,mathMinute=-1,sceneCache,waiting=false;
 function valid(value,at=Date.now()){
  return value&&Number.isInteger(value.at)&&Math.abs(value.at-at)<=ttl&&Number.isInteger(value.code)&&value.code>=0&&value.code<=99&&typeof value.day==='boolean';
 }
 function classify(w,now=Date.now()){
  if(!valid(w,now))return {fresh:false,kind:'mixed',night:Number(londonHour.format(now))<7||Number(londonHour.format(now))>=19,cloud:35,precip:0,wind:0,direction:0,cold:false};
  const fog=w.code===45||w.code===48;
  const snow=w.snow>0||[71,73,75,77,85,86].includes(w.code);
  const storm=[95,96,99].includes(w.code);
  const rain=storm||(w.precip>0&&!snow)||[51,53,55,56,57,61,63,65,66,67,80,81,82].includes(w.code);
  const night=Number.isFinite(w.sunrise)&&Number.isFinite(w.sunset)&&Math.abs(now-(w.sunrise+w.sunset)/2)<86400000?
    (now<w.sunrise||now>=w.sunset):!w.day;
  const kind=snow?'snow':storm?'storm':rain?'rain':fog?'fog':w.code===3||w.cloud>=78?'overcast':w.code===0&&w.cloud<30?'clear':'mixed';
  return {fresh:true,kind,night,cloud:w.cloud,precip:w.precip,wind:w.wind,direction:w.direction,cold:w.temp<=1.5};
 }
 try{const cached=JSON.parse(localStorage.getItem(storageKey)||'null');if(valid(cached))reading=cached;}catch{}
 function read(){
  const stamp=Date.now(),minute=Math.floor(stamp/60000);
  if(sceneCache&&mathMinute===minute)return sceneCache;
  mathMinute=minute;return sceneCache=classify(reading,stamp);
 }
 async function refresh(){
  if(waiting||typeof fetch!=='function'||document.hidden||Date.now()-lastAttempt<fetchEvery)return;
  lastAttempt=Date.now();waiting=true;
  try{
   const origin=location.protocol==='file:'||location.hostname.endsWith('.github.io')?publicHost:'';
   let data=fromProvider(await fetchJson(source));
   if(!valid(data))data=await fetchJson(origin+'/api/weather');
   if(!valid(data))return;
   reading=data;sceneCache=null;
   try{localStorage.setItem(storageKey,JSON.stringify(data));}catch{}
   window.dispatchEvent(new Event('riley-sky-change'));
  }catch{}finally{waiting=false;}
 }
 if(typeof module!=='undefined'&&typeof document==='undefined'){module.exports={classify,fromProvider};return;}
 globalThis.RileyWeather={read};
 window.addEventListener('pageshow',refresh);
 window.addEventListener('focus',refresh);
 document.addEventListener('visibilitychange',refresh);
 setInterval(refresh,60_000);refresh();
})();
