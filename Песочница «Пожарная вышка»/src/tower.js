(()=>{
 const box=t3box,rod=t3limb,face=t3face,line=t3line;
 const dark=[74,52,40],pine=[135,91,55],cut=[197,149,89],white=[222,209,171],
  iron=[59,67,65],tin=[125,136,135],red=[159,56,36],blue=[61,100,107];
 function finish(m,solids,extra={}){
  return {...t3sprite(()=>m,[0])[0],shadowModel:m,solids:solids.map(t3w),...extra};
 }
 // The fire watch is built as one open structure. Depth, night lighting
 // and cast shadows use the same beams and landings as the daytime sprite.
 const ochre=[194,128,56],teal=[49,87,83],coal=[43,39,37],amber=[247,179,73];
 const beam=(m,a,b,w,c)=>rod(m,a,b,w,w,c,{seg:6});
 function lamp(m,lights,x,n,z,r){
  box(m,x-2,n-2,z,x+2,n+2,z+5,amber,{inside:true});
  for(const a of [z-1,z+5])t3cyl(m,x,n,3,a,a+1,iron);
  for(const dx of [-2,2])line(m,[x+dx,n-2,z],[x+dx,n-2,z+5],dark);
  const [u,v]=t3p([x,n,z+2]);
  lights.push({x:u,y:v,r:12,a:.86,c:'255,198,112',k:'lamp',glare:true},
   {x:u,y:v+10,r,sy:.75,a:.65,c:'255,161,67',k:'lamp',fall:'sq'});
 }
 function rail(m,x0,n0,x1,n1,z,count){
  for(let i=0;i<=count;i++){
   const x=x0+(x1-x0)*i/count,n=n0+(n1-n0)*i/count;
   box(m,x-1,n-1,z,x+1,n+1,z+12,pine);
   box(m,x-1.3,n-1.3,z+11,x+1.3,n+1.3,z+12.6,cut);
  }
  for(const h of [5,11])beam(m,[x0,n0,z+h],[x1,n1,z+h],h===5?.77:1.26,h===5?dark:cut);
 }
 function stairs(m){
  // Three flights outside the frame, braced back to the four main legs.
  for(let i=0;i<3;i++){
   const z=4+i*42,s=i%2?-1:1;
   const at=(u,n,h)=>[s*(u*62-31),n,z+u*42+h];
   for(const n of [-17,-4]){
    beam(m,at(0,n,-1),at(1,n,-1),2,dark);
    beam(m,at(0,n,10),at(1,n,10),1.1,cut);
    for(let k=0;k<=6;k++){
     beam(m,at(k/6,n,0),at(k/6,n,10),.75,pine);
     line(m,at(k/6,n,3),at(k/6,n,4),white);
    }
   }
   for(let j=0;j<21;j++){
    const [x,n,h]=at((j+.5)/21,-17,0);
    box(m,x-1.65,n,h-1.35,x+1.65,-4,h,j%4?pine:cut);
   }
   if(i===2)continue;
   const x=s*42,h=z+42;
   for(let j=0;j<6;j++)box(m,x-11,-19+j*4,h-2,x+11,-15.3+j*4,h,cmul(pine,1.08+j*.04));
   for(const a of [x-10,x+10])beam(m,[a,-18,h-2],[s*34,1,h-22],1.6,dark);
   rail(m,x-10,-18,x+10,-18,h,2);
   rail(m,s*52,-18,s*52,3,h,2);
   box(m,x-11,-20,h-3,x+11,-18,h-1,red);
  }
 }
 function cabin(m,lights){
  // Projecting wraparound deck, with an open bay for the last stair.
  for(let i=0;i<21;i++){
   const n=-21+4*i;
   box(m,-58,n,127,i<5?30:58,n+3.8,130,cmul(pine,1.14+.24*h2(i,1,55)));
   if(i<5)box(m,44,n,127,58,n+3.8,130,cut);
  }
  for(const n of [-21,61])box(m,-59,n,124,59,n+2,130,dark);
  for(const x of [-57,57]){
   box(m,x-1,-21,124,x+1,63,130,pine);
   rail(m,x,-20,x,62,130,7);
   for(const n of [2,43])beam(m,[Math.sign(x)*31,n,101],[x,n,126],2.35,pine);
   beam(m,[Math.sign(x)*32,1,102],[Math.sign(x)*46,-20,125],2,cut);
  }
  rail(m,-57,-20,57,-20,130,10);
  rail(m,-57,62,57,62,130,9);
  rail(m,44,-18,44,0,130,2);
  // Tongue-and-groove cladding, a deep sill and banks of reflective glazing.
  box(m,-41,-2,130,41,44,172,ochre,{tex:plankX(ochre,3)});
  box(m,-42,-3,142,42,45,165,teal);
  for(const z of [132,141,164,170])box(m,-42,-3.6,z,42,45,z+1.8,z===141?white:dark);
  const glass=(x,n,z,c,lit)=>{
   const u=x+n*1.8;
   if(lit){
    const glow=vn(u*.055,z*.11,4);
    if(z<149&&Math.sin(u*.32)>.35)return [102,67,48];
    if(u< -24||u>48)return cmix([108,76,58],[215,132,62],glow);
    return cmix([210,113,51],[255,227,144],glow);
   }
   const band=(u-z*.76+320)%31;
   const sky=cmix([38,68,76],[115,162,165],smst((z-146)/20));
   if(z<149+vn(u*.25,1,31)*5)return [44,68,66];
   return band<2||band>26?cmix(sky,white,.28):sky;
  };
  for(let x=-38;x<38;x+=13){
   box(m,x,-3.8,144,x+11,-3,163,blue,{tex:glass,flat:true});
   box(m,x-1.9,-4,143,x,-3,165,white);
   line(m,[x,-4.2,158],[x+11,-4.2,158],dark);
  }
  for(let n=0;n<41;n+=10){
   box(m,42,n,144,42.6,n+8.6,163,blue,{tex:glass,flat:true});
   box(m,42.6,n,143,43.5,n+1,165,white);
  }
  // Recessed door at the stair end, with a glazed upper panel.
  box(m,24,-4.6,130,39,-4,161,white);
  box(m,25,-5,130,38,-4.6,160,teal);
  box(m,27,-5.3,146,36,-5,158,blue,{tex:glass,flat:true});
  for(const z of [133,141,152])line(m,[26,-5.5,z],[37,-5.5,z],iron);
  box(m,35,-6,140,37,-5,142,amber);
  box(m,23,-8,130,40,-4,131.5,cut);
  // Folded storm shutters and the gallery equipment.
  for(const x of [-42,41])box(m,x-1,-4,131,x+1,0,172,white);
  for(let x=-38;x<38;x+=13){
   face(m,[[x,-4,166],[x+12,-4,166],[x+12,-11,169],[x,-11,169]],teal,[0,0,140],{both:true});
   line(m,[x,-3,161],[x,-11,169],iron);
  }
  for(const x of [-32,-12,8,28])lights.push({x,y:-150,r:22,sy:.86,a:.54,k:'lamp',c:'255,182,89'});
  lamp(m,lights,39,-6,151,35);
  // A spotting scope on a tripod at one end of the balcony.
  for(const x of [-54,-49,-44])beam(m,[x,-13,130],[-49,-10,147],.8,iron);
  rod(m,[-44,-10,146],[-61,-9,152],1.5,2.4,teal);
  rod(m,[-60,-9,152],[-63,-9,153],2.8,2.8,coal);
  // A woollen blanket drying over the rail.
  for(let x=-28;x<-11;x++)box(m,x,-22,131+Math.sin(x),x+1,-19,143,x%6===0?white:x%3===0?ochre:red);
  // Broad low hipped roof. Seams follow the pitch of each individual sheet.
  const eaves=[[-48,-9,173],[48,-9,173],[48,51,173],[-48,51,173]];
  const ends=[[-18,21,192],[18,21,192]];
  for(let k=0;k<4;k++){
   const a=eaves[k],b=eaves[(k+1)%4],q=ends[k===0||k===1?1:0];
   const points=k%2?[a,b,q]:[a,b,q,ends[k/2]];
   face(m,points,red,[0,20,145],{tex:(x,n,z)=>{
    const u=(k%2?n:x)+60,f=u%6;
    if(f<.85)return [92,48,35];
    const v=.88+.23*h2(Math.floor(u/6),k,111)+.13*vn(x*.14,n*.17,168);
    return cmul(red,v+(f<1.6?.18:0));
   }});
   beam(m,a,b,1.9,dark);line(m,[a[0],a[1],174],[b[0],b[1],174],cut);
   beam(m,b,q,1.3,pine);
  }
  beam(m,...ends,1.6,dark);
  // Flue with a rain cap, radio aerial and a short pennant staff.
  t3cyl(m,-29,26,2.3,178,204,iron);
  for(const z of [189,199,204])t3cyl(m,-29,26,2.8,z,z+1,tin);
  t3cyl(m,-29,26,4,206,208,dark);
  t3cyl(m,0,21,1,190,218,iron);
  t3cyl(m,0,21,2.1,216,220,red);
  beam(m,[52,8,131],[52,8,213],1,iron);
  for(let j=0;j<5;j++)line(m,[41+j,8,190+5*j],[63-j,8,190+5*j],tin);
  line(m,[52,8,183],[42,8,154],coal);
  // A numbered enamel plate on the front beam.
  box(m,-9,-22,119,10,-20,130,white);
  box(m,-8,-22.6,120,9,-22,129,teal);
 }
 PF.mtTower=()=>{
  const m=T3(),lights=[],footings=[];
  const post=(s,d,z)=>[s*(39-z*.067),21+d*(21-z*.014),z];
  for(const s of [-1,1])for(const d of [-1,1]){
   const [x,n]=post(s,d,0);
   box(m,x-5,n-5,0,x+5,n+5,6,tin);
   footings.push([x-5,-n-5,x+5,-n+5]);
   beam(m,[x,n,5],post(s,d,128),3,pine);
   for(const z of [6,11,45,86,125]){
    const [u,v]=post(s,d,z);
    box(m,u-3.3,v-3.3,z,u+3.3,v+3.3,z+2,iron);
    line(m,[u-1,v-3.3,z+1],[u,v-3.3,z+1],white);
   }
  }
  for(let i=0;i<3;i++){
   const z=4+42*i;
   for(const s of [-1,1]){
    for(const d of [-1,1])beam(m,post(s,d,z),post(s,-d,z+40),1.6,dark);
    beam(m,post(s,1,z+40),post(s,-1,z+40),2,pine);
    beam(m,post(-1,s,z+40),post(1,s,z+40),2.3,pine);
    beam(m,post(s,1,z),post(-s,1,z+40),1.6,dark);
    beam(m,post(s,-1,z+40),post(-s,-1,z),1.35,pine);
   }
  }
  stairs(m);cabin(m,lights);
  // The aerial feed runs to the radio mast 120 east and 39 north.
  const cable=u=>[57+(120+9-39*T3S-57)*u,38+11*u,124-71*u-4*23*u*(1-u)];
  for(let j=0;j<18;j++)line(m,cable(j/18),cable((j+1)/18),coal);
  t3cyl(m,57,38,2,122,126,white);
  // First steps are scenery. Stop the player at the treads, not the overhanging deck.
  for(let j=0;j<4;j++)box(m,-42,-25+j*4,0,-24,-21+j*4,j+1,cut);
  box(m,-42,-12,0,-24,0,4,pine);
  footings.push([-42,4,-24,25],[-30,3,7,17],[-31,-41,31,2]);
  for(const x of [-41,-25])box(m,x-1,-18,2,x+1,-16,13,pine);
  for(const x of [-41,-25])line(m,[x,-17,12],[-33,-17,9],iron);
  box(m,-36,-18,7,-30,-16,11,red);
  line(m,[-35,-18.3,9],[-31,-18.3,9],white);
  lamp(m,lights,-39,-5,19,44);
  const frames=t3sprite(()=>m,[0,1]);
  t3text(frames,'07',[.5,-23,125],white);
  return {...frames[0],night:frames[1].s,solids:footings.map(t3w),smoke:[t3p([-29,26,208])],lights,shadowModel:m};
 };
 // A field desk with the watchman's route on a folded survey map.
 PF.mtDesk=()=>{
  const m=T3(),paper=[221,204,154],moss=[118,141,87];
  for(const x of [-19,19]){
   for(const n of [1,13])box(m,x-1.6,n-1.5,0,x+1.6,n+1.5,10,dark);
   box(m,x-1,0,3,x+1,14,5,pine);
  }
  for(let j=0;j<5;j++)box(m,-23,-2+j*4,9,23,1.8+j*4,11,cmul(cut,.81+.05*(j%3)));
  box(m,-17,2,0,-5,12,7,pine);
  for(const z of [1,4,6])box(m,-17,1.6,z,-5,2,z+1,cut);
  for(let j=0;j<3;j++){
   const x=-13+8*j;
   box(m,x,0,11,x+8,15,11.4,j===1?white:paper,{tex:(x,n,z,c)=>vn(x*.4,n*.34,25)>.54?moss:c});
  }
  for(const x of [-5,3])line(m,[x,0,11.6],[x,15,11.6],[165,154,123]);
  const route=[[-11,3],[-7,6],[-4,4],[1,11],[6,9],[9,13]];
  for(let i=1;i<route.length;i++)line(m,[...route[i-1],12],[...route[i],12],red);
  box(m,6,8,11.6,8,10,12.2,red);
  // Radio receiver, speaker grille, telescopic aerial, flask and enamel mug.
  box(m,12,9,11,21,14,18,iron);
  for(let z=12;z<=16;z+=2)line(m,[13,8.8,z],[17,8.8,z],coal);
  box(m,18,8.5,15,20,9,17,amber);
  beam(m,[19,12,18],[21,12,29],.53,tin);
  t3cyl(m,-18,11,2.4,11,20,teal);
  t3cyl(m,-18,11,2,20,22,tin);
  t3cyl(m,-18,4,2,11,14,white);
  t3cyl(m,-18,4,1.5,14,14.4,dark);
  line(m,[-20,4,13],[-21,4,12],white);
  return finish(m,[[-22,-16,22,1]]);
 };
 // Split timber and fire equipment kept dry under a patched lean-to.
 PF.mtStore=()=>{
  const m=T3(),slate=[78,100,95];
  for(let i=0;i<14;i++)box(m,-28+i*4,18,2,-24.3+i*4,20,37,cmul(pine,.7+.3*h2(i,4,27)));
  for(const x of [-28,0,28]){
   for(const n of [0,18])box(m,x-1.5,n-1,0,x+1.5,n+2,29+n*.43,dark);
   beam(m,[x,0,28],[x,19,37],2,cut);
  }
  box(m,-29,-1,1,29,20,3,dark);
  for(let j=0;j<4;j++)for(let i=0;i<5-j%2;i++){
   const x=-24+i*5+2*(j%2),z=5+j*4.3,n=h2(i,j,53)*3;
   beam(m,[x,n,z],[x,17,z],2.55,dark);
   beam(m,[x,n-.5,z],[x,n+.35,z],2.06,cmul(cut,.77+.38*h2(i,j,25)));
  }
  for(const x of [6,13]){
   t3cyl(m,x,4,3.2,3,15,red);t3cyl(m,x,4,3.3,9,12,white);
   t3cyl(m,x,4,1.3,15,18,iron);
   box(m,x-1,3,17,x+3,5,18,coal);
   line(m,[x,4,17],[x-3,3,12],coal);
  }
  const rope=[198,147,67];
  for(const r of [3,4.6,6.2])for(let i=0;i<16;i++){
   const p=j=>[20+r*Math.cos(j*TAU/16),10,20+r*Math.sin(j*TAU/16)];
   beam(m,p(i),p(i+1),.92,rope);
  }
  beam(m,[24,-3,1],[29,-2,19],1,cut);
  box(m,25,-3,17,33,-1,21,tin);
  box(m,25,-3.3,17,30,-3,21,red);
  for(let i=0;i<8;i++){
   const x=-32+i*8,c=i===2||i===6?[122,88,66]:slate;
   face(m,[[x,-4,28],[x+8,-4,28],[x+8,23,40],[x,23,40]],c,[0,8,4]);
   beam(m,[x,-4,28],[x,23,40],.7,tin);
  }
  box(m,-32,-4,26,32,-3,28,pine);
  // A water butt and two hoops, a dipper set across the rim.
  t3cyl(m,-39,3,8.4,0,18,teal);
  for(const z of [2,13,18])t3cyl(m,-39,3,8.7,z,z+1,tin);
  t3cyl(m,-39,3,7.4,19,19.1,blue);
  line(m,[-43,6,19.3],[-40,6,19.3],tin);
  beam(m,[-37,0,20],[-28,-2,20],.9,cut);
  t3cyl(m,-38,0,2.4,19,21,tin);
  return finish(m,[[-29,-20,30,2],[-47,-11,-31,5]]);
 };
 PF.mtGranite=({size,seed})=>{
  const m=T3(),r=mulberry(seed),w=size*18,h=size*(9+r()*12);
  const shade=[118+r()*32,111+r()*25,98+r()*25];
  const ring=Array.from({length:9},(_,i)=>{
   const a=i*TAU/9;
   return [Math.cos(a)*w*(.78+.22*r()),Math.sin(a)*w*.63];
  });
  const top=ring.map(([x,y])=>[.65*x-2,.66*y,h*(.78+.22*r())]);
  const tex=(x,n,z)=>{
   const v=vn(x*.21,n*.21+z*.16,seed);
   return v>.7&&z>h*.55?[163,157,86]:cmul(shade,.91+.2*v);
  };
  for(let i=0;i<9;i++){
   const j=(i+1)%9,a=[...ring[i],0],b=[...ring[j],0];
   face(m,[a,b,top[j]],shade,[0,0,3],{tex});
   face(m,[a,top[j],top[i]],shade,[0,0,3],{tex});
   face(m,[top[i],top[j],[-1,0,h]],shade,[0,0,3],{tex});
  }
  return finish(m,[[-w*.78,-w*.5,w*.77,w*.5]]);
 };
 PF.mtMarker=()=>{
  const m=T3();box(m,-1.7,-1.7,0,1.7,1.7,13,dark);
  for(const z of [8,12])box(m,-1.9,-1.9,z,1.9,1.9,z+2,white);
  box(m,-2,-2,10,2,2,12,red);
  return finish(m,[[-2,-2,2,2]]);
 };
 PF.mtCairn=({small,seed})=>{
  const m=T3(),r=mulberry(seed);
  for(let j=0;j<(small?4:7);j++){
   const w=10-j*1.1;
   t3ball(m,[r()*3-1,0,2+j*3.6],w,w*.7,2.64,cmul(tin,.71+r()*.49),{seg:7,vs:3});
  }
  return finish(m,[[-9,-6,9,6]]);
 };
 PF.mtBench=()=>{
  const m=T3();
  for(const x of [-18,18]){
   t3cyl(m,x,0,2,0,15,dark);
   rod(m,[x,0,13],[x,10,19],1,1,cut);
  }
  for(let j=0;j<4;j++)box(m,-22,j*3,5,22,j*3+2.7,7,pine);
  for(let i=0;i<3;i++)box(m,-21,10,8+i*3,21,12,10+i*3,cut);
  box(m,-22,-1,16,22,1,18,pine);
  face(m,[[-25,-3,16],[25,-3,16],[25,14,24],[-25,14,24]],pine,[0,0,0],{tex:plankX(pine,5)});
  return finish(m,[[-22,-12,22,2]]);
 };
 PF.mtRadio=()=>{
  const m=T3();
  box(m,-16,0,0,16,17,4,tin);
  box(m,-14,1,4,14,16,23,iron);
  for(const x of [-7,7]){
   box(m,x-6,.5,5,x+6,1,22,[97,117,107]);
   for(let z=8;z<13;z+=2)line(m,[x-4,0,z],[x+4,0,z],iron);
  }
  box(m,-15,0,23,15,17,25,tin);
  t3cyl(m,9,10,1.3,24,80,iron);
  for(let z=57;z<=78;z+=5)line(m,[9-(82-z)*.6,10,z],[9+(82-z)*.6,10,z],tin);
  for(const x of [-21,23])line(m,[9,10,53],[x,0,0],dark);
  face(m,[[-17,-2,28],[17,-2,28],[17,13,39],[-17,13,39]],[54,79,98],[0,0,0],{tex:plankX(blue,6)});
  for(const x of [-12,12])rod(m,[x,9,25],[x,9,37],.8,.8,iron);
  for(let n=-2;n<=13;n+=5)line(m,[-17,n,28+(n+2)*.74],[17,n,28+(n+2)*.74],tin);
  return finish(m,[[-16,-17,16,0]]);
 };
})();
function drawSignal(o){
 const x=Math.round(o.x+6),y=Math.round(o.y-238);
 const gust=clamp(WIND.s*(.76+gustNow()*.5),0,1),len=6+gust*16;
 const dir=Math.cos(WIND.a),stretch=Math.sin(WIND.a);
 for(let i=1;i<=23;i++){
  const u=i/23,dx=dir*u*len,dy=u*(1-gust)*14+stretch*len*u*.52+Math.sin(7*u-t*5)*u*(1+gust*2);
  ctx.fillStyle=i<8?'#d5683b':i<14?'#dfce99':'#b6321c';
  ctx.fillRect(x+Math.round(dx),y+5+Math.round(dy),2,Math.ceil(7-5*u));
 }
 if(LT.dark>.25&&t%2.6<.55){ctx.fillStyle='#ff5330';ctx.fillRect(x-1,y-2,3,3)}
}
