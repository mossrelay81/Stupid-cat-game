'use strict';
// Recorded tracks have encoder padding; this chip tune wraps at one exact PCM sample.
window.RileyLoop=function(context){
 const sr=24000,step=4800,bars=8,samples=step*bars*8;
 const buffer=context.createBuffer(1,samples,sr),out=buffer.getChannelData(0);
 const tune=[
  [72,76,79,81,79,76,74,75],[76,72,69,72,76,75,74,67],
  [74,77,81,82,81,77,76,72],[71,74,77,76,74,71,67,0],
  [72,76,79,84,81,79,76,75],[76,81,84,81,79,76,74,72],
  [77,81,86,84,81,77,74,75],[76,72,69,67,71,74,75,0]
 ];
 const roots=[48,45,50,43,48,45,50,43];
 const hz=m=>440*2**((m-69)/12),sine=Math.sin,tau=Math.PI*2;
 let seed=8156;
 function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;}
 function note(at,len,level,m,voice,bend=0){
  const n=Math.round(len*sr),attack=Math.round((voice==='pulse'?.005:.008)*sr),tail=Math.round((voice==='bass'?.04:.025)*sr);
  const f=hz(m),delta=hz(m+bend)-f;
  for(let j=0;j<n;j++){
   const t=j/sr,angle=tau*(f*t+delta*t*t/(2*len));
   const env=Math.min(1,j/attack,(n-1-j)/tail)*(1-.46*j/n);
   let y;
   if(voice==='pulse')y=.70*sine(angle)+.24*sine(angle*2)+.14*sine(angle*3)-.12*sine(angle*5);
   else if(voice==='bass')y=.83*sine(angle)+.20*sine(angle*2)-.13*sine(angle*3);
   else y=.66*sine(angle)+.27*sine(angle*2)+.13*sine(angle*4);
   out[(at+j)%samples]+=y*env*level;
  }
 }
 function drum(at,k){
  const n=Math.round(sr*(k===0?.120:k===1?.061:.026));
  for(let j=0;j<n;j++){
    const t=j/sr,env=Math.min(1,j/28)*(1-j/n)**2;
    const y=k===0?sine(tau*(49*t+5*(1-Math.exp(-t*43)))):(noise()-.43*noise())*(k===1?.64:.35);
    out[(at+j)%samples]+=y*env*(k===0?.19:k===1?.127:.069);
  }
 }
 for(let bar=0;bar<bars;bar++)for(let u=0;u<8;u++){
  const at=(bar*8+u)*step+(u%2?430:0),m=tune[bar][u],root=roots[bar];
  if(m)note(at,u===0||u===4?.163:.108,.195,m,'pulse',u===6&&bar%2?-1.4:0);
  if(u===0||u===2||u===4||u===6)note(at,.176,.156,root+(u===2?7:u===6?12:0),'bass');
  if(u===3||u===7)note(at+400,.088,.073,root+24+(u===3?7:3),'bell',-1);
  if(u===0||u===4||(bar%2===1&&u===7))drum(at,0);
  if(u===2||u===6)drum(at,1);
  if(u%2)drum(at,2);
 }
 // The rising pickup deliberately spills into the next downbeat. Circular mix
 // carries the tail across the boundary, instead of cutting it or leaving a gap.
 note(samples-Math.round(.093*sr),.142,.125,71,'pulse',1);
 note(samples-Math.round(.051*sr),.092,.082,55,'bell',-6);
 for(let i=0;i<samples;i++)out[i]=Math.tanh(out[i]*1.17);
 let live=null,position=0,anchor=0,rate=1;
 const wrap=x=>((x%buffer.duration)+buffer.duration)%buffer.duration;
 const current=now=>wrap(position+Math.max(0,now-anchor)*rate);
 return {
  play(reset,volume){
   this.pause();
   if(reset){position=0;rate=1;}
   const now=context.currentTime,src=context.createBufferSource(),amp=context.createGain();
   src.buffer=buffer;src.loop=true;src.loopStart=0;src.loopEnd=buffer.duration;
   src.playbackRate.setValueAtTime(rate,now);
   amp.gain.setValueAtTime(0,now);amp.gain.linearRampToValueAtTime(volume,now+.034);
   src.connect(amp);amp.connect(context.destination);
   src.start(now,position);live={src,amp};anchor=now;
  },
  pause(){
   if(!live)return;
   const {src,amp}=live,now=context.currentTime;
   position=current(now);live=null;
   const gain=amp.gain;
   if(typeof gain.cancelAndHoldAtTime==='function')gain.cancelAndHoldAtTime(now);
   else{const value=gain.value;gain.cancelScheduledValues(now);gain.setValueAtTime(value,now);}
   gain.linearRampToValueAtTime(0,now+.034);src.stop(now+.038);
   src.onended=()=>{src.disconnect();amp.disconnect();};
  },
  setRate(next){
   if(Math.abs(next-rate)<.008)return;
   const now=context.currentTime;
   if(live){position=current(now);anchor=now;live.src.playbackRate.setValueAtTime(next,now);}
   rate=next;
  }
 };
};
