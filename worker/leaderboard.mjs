const githubOrigin='https://mossrelay81.github.io';
const appOrigin='https://stupid-cat-game.classyjive2.chatgpt.site';
const api='/api/leaderboard';
const nameRe=/^[\p{L}\p{N}_-]+(?: [\p{L}\p{N}_-]+)*$/u;
function nickname(value){
 if(typeof value!=='string')return null;
 const s=value.normalize('NFKC').trim().replace(/ +/g,' ');
 return s.length>=2&&s.length<=18&&nameRe.test(s)?s:null;
}
async function readSmall(req,limit=400){
 const reader=req.body?.getReader();if(!reader)return null;
 let size=0,str='';const decoder=new TextDecoder('utf-8',{fatal:true});
 try{for(;;){const chunk=await reader.read();if(chunk.done)break;size+=chunk.value.byteLength;if(size>limit){await reader.cancel();return null;}str+=decoder.decode(chunk.value,{stream:true});}
 return JSON.parse(str+decoder.decode());
 }catch{return null;}
}
async function keyDigest(key){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))),b=>b.toString(16).padStart(2,'0')).join('');
}
export async function leaderboard(request,env){
 const url=new URL(request.url);
 if(url.pathname!==api)return null;
 const origin=request.headers.get('Origin');
 const fromWeb=!origin||origin===url.origin||origin===appOrigin||origin===githubOrigin;
 const headers=new Headers({'Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8',
   'X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex','Vary':'Origin'});
 if(origin&&fromWeb)headers.set('Access-Control-Allow-Origin',origin);
 const answer=(value,status=200)=>new Response(JSON.stringify(value),{status,headers});
 if(!fromWeb)return answer({error:'Origin not allowed.'},403);
 if(request.method==='OPTIONS'){
  headers.set('Access-Control-Allow-Methods','GET, POST, DELETE, OPTIONS');
  headers.set('Access-Control-Allow-Headers','Content-Type');return new Response(null,{status:204,headers});
 }
 if(!env.RILEY_SCORES)return answer({error:'Online scores are unavailable right now.'},503);
 const db=env.RILEY_SCORES;
 try{
  if(request.method==='GET'){
   // Prefer the best score for each displayed nickname. Only public fields are returned.
   const {results=[]}=await db.prepare('SELECT nickname AS name, duration_ms AS ms FROM (SELECT nickname, nickname_key, duration_ms, updated_at, ROW_NUMBER() OVER (PARTITION BY nickname_key ORDER BY duration_ms DESC, updated_at ASC) AS ord FROM riley_public_scores) WHERE ord=1 ORDER BY duration_ms DESC, updated_at ASC, nickname_key ASC LIMIT 20').all();
   return answer({scores:results});
  }
  if(!['POST','DELETE'].includes(request.method))return answer({error:'Method not allowed.'},405);
  if(!origin)return answer({error:'Open the game in your browser.'},403);
  if(!(request.headers.get('Content-Type')??'').toLowerCase().startsWith('application/json'))return answer({error:'Expected JSON.'},415);
  const body=await readSmall(request),name=nickname(body?.name),token=body?.key;
  if(!name||typeof token!=='string'||!/^[a-f0-9]{48}$/.test(token))return answer({error:'Use a nickname with 2–18 letters, numbers, spaces, hyphens or underscores.'},400);
  const owner=await keyDigest(token),canonical=name.toLowerCase();
  if(request.method==='DELETE'){
   await db.prepare('DELETE FROM riley_public_scores WHERE owner=? AND nickname_key=?').bind(owner,canonical).run();
   return answer({ok:true});
  }
  const ms=body.ms;
  if(!Number.isSafeInteger(ms)||ms<1000||ms>86400000||ms%100!==0)return answer({error:'Finish a run of at least one second to post a score.'},400);
  await db.prepare('INSERT INTO riley_public_scores (owner,nickname_key,nickname,duration_ms,updated_at) SELECT ?,?,?,?,? WHERE EXISTS (SELECT 1 FROM riley_public_scores WHERE owner=? AND nickname_key=?) OR (SELECT count(*) FROM riley_public_scores WHERE owner=?)<8 ON CONFLICT(owner,nickname_key) DO UPDATE SET nickname=excluded.nickname,duration_ms=excluded.duration_ms,updated_at=excluded.updated_at WHERE excluded.duration_ms>riley_public_scores.duration_ms').bind(owner,canonical,name,ms,Date.now(),owner,canonical,owner).run();
  const saved=await db.prepare('SELECT duration_ms AS ms FROM riley_public_scores WHERE owner=? AND nickname_key=?').bind(owner,canonical).first();
  return saved?answer({ok:true,best:saved.ms}):answer({error:'This device already has eight posted nicknames. Remove one first.'},409);
 }catch{return answer({error:'Online scores are unavailable right now. Your local score is safe.'},503);}
}
