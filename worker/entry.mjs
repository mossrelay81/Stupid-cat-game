import { leaderboard } from './leaderboard.mjs';
import { rileyWeather } from './weather.mjs';
export function gameWorker(files){
 const cache=new Map();
 function decode(path,b64){
  let bytes=cache.get(path);if(bytes)return bytes;
  const raw=atob(b64);bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  cache.set(path,bytes);return bytes;
 }
 return {async fetch(request,env){
  const sky=await rileyWeather(request);if(sky)return sky;
  const online=await leaderboard(request,env);
  if(online)return online;
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
  const url=new URL(request.url),path=url.pathname==='/'?'/index.html':url.pathname;
  const a=Object.hasOwn(files,path)?files[path]:null;
  if(!a)return new Response('Not found',{status:404});
  const [type,b64]=a,bytes=decode(path,b64);
  const headers=new Headers({'Content-Type':type,'Content-Length':String(bytes.length),'X-Content-Type-Options':'nosniff',
    'Cache-Control':path==='/sw.js'||path==='/index.html'?'no-cache':'public, max-age=900'});
  if(path.endsWith('.mp3')){
   headers.set('Accept-Ranges','bytes');
   const range=request.headers.get('Range');
   if(range){
    const m=/^bytes=(\d*)-(\d*)$/.exec(range);
    const start=m?.[1]?Number(m[1]):Math.max(0,bytes.length-Number(m?.[2]||0));
    const end=m?.[1]&&m?.[2]?Math.min(bytes.length-1,Number(m[2])):bytes.length-1;
    if(!m||(!m[1]&&!m[2])||start>=bytes.length||end<start){
     headers.set('Content-Range','bytes */'+bytes.length);headers.delete('Content-Length');return new Response(null,{status:416,headers});
    }
    headers.set('Content-Range','bytes '+start+'-'+end+'/'+bytes.length);
    headers.set('Content-Length',String(end-start+1));
    return new Response(request.method==='HEAD'?null:bytes.slice(start,end+1),{status:206,headers});
   }
  }
  return new Response(request.method==='HEAD'?null:bytes,{headers});
 }};
}
