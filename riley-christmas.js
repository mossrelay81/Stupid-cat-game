(() => {
 'use strict';
 const active=(date=new Date())=>date.getMonth()===11;
 function draw(c,w,h,{night=false,poster=false,shape,smudge,blob}){
  if(!(w>0&&h>0))return;
  const outline=night?'#34304f':'#634448', pine=night?['#466451','#537461']:['#508456','#6e9b5d'], lights=night?['#e98a99','#ffda9a','#8bc7c5']:['#c5516a','#efb845','#57aaa9'];
  const tree=(x,y,s,seed)=>{
   c.save();c.translate(x,y);c.scale(s,s);c.rotate(seed%2?.045:-.047);
   shape(c,[[-6,-14],[5,-15],[7,1],[-6,0]],night?'#765365':'#94614b',outline,2);
   const layers=[[[-14,-32],[-26,-13],[-17,-11],[3,-14],[25,-11],[17,-27],[7,-37]],[[-11,-47],[-21,-24],[-13,-26],[0,-22],[19,-28],[13,-44],[3,-52]],[[1,-67],[-15,-42],[-6,-40],[1,-44],[15,-42],[10,-52]]];
   layers.forEach((a,i)=>smudge(c,a,pine[i%2],seed+i,outline));
   shape(c,[[-13,-25],[-4,-22],[9,-26],[15,-25]],null,'#ebb874',2);
   shape(c,[[-7,-44],[1,-42],[8,-46]],null,'#ebb874',1.8);
   [[-12,-18],[12,-17],[1,-32],[-7,-38],[8,-45]].forEach(([a,b],i)=>blob(c,a,b,2.4,2.7,lights[i%3],outline));
   shape(c,[[0,-76],[3,-70],[8,-69],[4,-66],[5,-61],[0,-64],[-5,-61],[-4,-66],[-8,-69],[-3,-70]],'#f8cb65',outline,1.5);c.restore();
  };
  const parcel=(x,y,s,colour,seed)=>{
   c.save();c.translate(x,y);c.scale(s,s);c.rotate(seed%2?.091:-.062);
   smudge(c,[[-10,-13],[10,-12],[10,1],[-11,1]],colour,seed,outline);
   shape(c,[[-1,-13],[-2,-5],[0,1]],null,'#ffdd9d',2.4);
   shape(c,[[-10,-7],[-1,-6],[11,-7]],null,'#ffdd9d',2.1);
   shape(c,[[0,-13],[-6,-19],[-8,-16],[0,-13],[5,-19],[8,-16],[0,-13]],null,'#ffdd9d',2.1);c.restore();
  };
  c.save();const edge=Math.min(w*.09,60),base=h*.855,s=Math.max(.34,Math.min(1,h/440));
  tree(edge,base,s,712);tree(w-edge,base+h*.008,s*(poster?.89:.97),891);
  parcel(edge+s*26,base+3*s,s*.75,lights[0],43);parcel(w-edge-s*24,base+2*s,s*.70,lights[2],30);
  if(!poster&&w/h>1.55){tree(w-edge*1.9,base-h*.018,s*.68,427);parcel(w-edge*1.9-s*22,base-h*.017,s*.54,lights[1],36);}
  for(const side of [-1,1]){
   const x=side===-1?0:w,dir=-side,reach=Math.min(w*.22,102),y=h*.036;
   const p=[[x,y],[x+dir*reach*.38,y+8*s],[x+dir*reach*.72,y+6*s],[x+dir*reach,y-3*s]];
   shape(c,p,null,outline,1.8);
   p.slice(1,-1).forEach(([a,b],i)=>{shape(c,[[a,b],[a-1,b+4*s]],null,outline,1.2);blob(c,a-1,b+6*s,2.2*s,3.2*s,lights[(i+(side===1?1:0))%3],outline);});
  }
  c.restore();
 }
 globalThis.RileyChristmas={active,draw};
})();
