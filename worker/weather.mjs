// Town-scale model data, not any player's location. Source: Open-Meteo, CC BY 4.0.
const WEATHER_URL='https://api.open-meteo.com/v1/forecast?latitude=50.94&longitude=-2.63&current=weather_code,is_day,cloud_cover,precipitation,snowfall,wind_speed_10m,wind_direction_10m,temperature_2m&daily=sunrise,sunset&timezone=Europe%2FLondon&forecast_days=1&timeformat=unixtime';
const WX_TTL=12*60_000, WX_STALE=75*60_000;
let weatherMemo=null, weatherMemoUntil=0, weatherInflight=null;
const weatherClamp=(value,min,max,fallback=0)=>Number.isFinite(value)?Math.min(max,Math.max(min,value)):fallback;
const wxHeaders={
 'Content-Type':'application/json; charset=utf-8',
 'Access-Control-Allow-Origin':'*',
 'X-Content-Type-Options':'nosniff',
 Link:'<https://open-meteo.com/>; rel="https://creativecommons.org/ns#attributionURL", <https://creativecommons.org/licenses/by/4.0/>; rel="license"'
};
function parseWeather(data,now=Date.now()){
 const c=data?.current, t=c?.time;
 if(!Number.isInteger(t)||Math.abs(now-t*1000)>WX_STALE||!Number.isInteger(c.weather_code)||c.weather_code<0||c.weather_code>99||![0,1].includes(c.is_day))return null;
 const dawn=data?.daily?.sunrise?.[0],dusk=data?.daily?.sunset?.[0];
 return {at:t*1000,code:c.weather_code,day:c.is_day===1,cloud:weatherClamp(c.cloud_cover,0,100),
  precip:weatherClamp(c.precipitation,0,22),snow:weatherClamp(c.snowfall,0,20),wind:weatherClamp(c.wind_speed_10m,0,150),
  direction:weatherClamp(c.wind_direction_10m,0,360),temp:weatherClamp(c.temperature_2m,-40,55,10),
  sunrise:Number.isInteger(dawn)?dawn*1000:null,sunset:Number.isInteger(dusk)?dusk*1000:null};
}
async function refreshWeather(){
 try{
  const res=await fetch(WEATHER_URL,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(4500),cf:{cacheTtl:720,cacheEverything:true}});
  if(!res.ok)return null;
  const weather=parseWeather(await res.json());
  if(!weather)return null;
  weatherMemo=weather;weatherMemoUntil=Date.now()+WX_TTL;return weather;
 }catch{return null;}
}
export async function rileyWeather(request){
 if(new URL(request.url).pathname!=='/api/weather')return null;
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{...wxHeaders,Allow:'GET, HEAD'}});
 const now=Date.now();let data=weatherMemo;
 if(!data||now>=weatherMemoUntil){
  weatherInflight??=refreshWeather().finally(()=>{weatherInflight=null;});
  data=await weatherInflight??(data&&now-data.at<=WX_STALE?data:null);
 }
 if(!data)return new Response(request.method==='HEAD'?null:'{"available":false}',{status:503,headers:{...wxHeaders,'Cache-Control':'no-store'}});
 return new Response(request.method==='HEAD'?null:JSON.stringify(data),{headers:{...wxHeaders,'Cache-Control':'public, max-age=600, stale-while-revalidate=900'}});
}
