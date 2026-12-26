// The same geometry drives the sprite, projected shadow and depth mask.
(()=>{
 const box=t3box,line=t3line,face=t3face,rod=t3limb;
 const coal=[46,44,43],iron=[77,75,69],tin=[139,151,145],cream=[222,211,172],
  rust=[150,66,34],yellow=[220,145,48],red=[160,55,33],wood=[126,89,60],teal=[57,103,103];
 const beam=(m,a,b,r,c)=>rod(m,a,b,r,r,c,{seg:8});
 function finish(m,solids,text){
  const frames=t3sprite(()=>m,[0]);
  if(text)t3text(frames,...text);
  return {...frames[0],solids:solids.map(t3w),shadowModel:m};
 }
 const worn=(c,amount=.42)=>({tex:(x,n,z)=>{
  const a=vn(x*.18+n*.04,z*.19+n*.17,342),b=vn(x*.45,n*.3+z*.44,28);
  return a*.7+b*.3<amount?cmix([75,48,37],rust,b):cmul(c,.84+b*.28);
 }});
 const glazing={tex:(x,n,z)=>{
  const band=(x+80+n+z*.54)%13;
  return band>10?[123,157,153]:cmix([33,57,58],[89,133,145],smst((z-30)/16));
 }};
 function plate(m,points,n0,n1,c,opts={}){
  const ctr=[0,(n0+n1)/2,0];
  for(const [x,z] of points){ctr[0]+=x/points.length;ctr[2]+=z/points.length}
  const side=n=>points.map(([x,z])=>[x,n,z]),a=side(n0),b=side(n1);
  face(m,a,c,ctr,opts);face(m,b,c,ctr,opts);
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length;
   face(m,[a[i],a[j],b[j],b[i]],c,ctr,opts);
  }
 }
 function disc(m,x,n,z,r,c){
  beam(m,[x,n,z],[x,n+1.5,z],r,c);
 }
 PF.azDigger=()=>{
  const m=T3(),paint=worn(yellow,.49);
  // Double crawler with individual shoes, drive sprockets and return rollers.
  for(const n of [0,25]){
   plate(m,[[-35,6],[-29,0],[26,0],[32,5],[30,12],[25,14],[-30,14]],n,n+9,coal);
   for(let j=0;j<8;j++){
    const x=-29+7.8*j,r=j===0||j===7?5:3.4;
    disc(m,x,n-1,6,r,iron);disc(m,x,n-2,6,r*.57,rust);disc(m,x,n-3,6,1.3,tin);
   }
   for(let i=0;i<15;i++){
    const x=i*3.8-29;
    for(const z of [0,12])box(m,x,n-1,z,x+3.4,n+10,z+2,iron,worn(iron,.36));
   }
   for(const x of [-32,30])for(const z of [3,7,10])box(m,x-2,n,z,x+1,n+10,z+2,iron);
  }
  box(m,-23,8,6,21,26,15,coal);t3cyl(m,-1,17,14,13,18,iron);
  box(m,-37,1,17,24,33,21,rust,worn(rust));
  // Counterweight, ventilated engine cover and exhaust with angled cap.
  plate(m,[[-40,23],[-36,18],[-28,18],[-28,37],[-37,37],[-40,34]],2,32,yellow,paint);
  box(m,-30,3,21,0,31,37,yellow,paint);
  box(m,-26,1,25,-9,3,34,iron);
  for(let z=26;z<34;z+=2)line(m,[-25,0,z],[-10,0,z],coal);
  box(m,-27,8,37,-9,26,38,iron);
  for(let x=-25;x<-10;x+=3)line(m,[x,9,38.2],[x,25,38.2],coal);
  t3cyl(m,-7,22,2.4,36,45,iron);t3cyl(m,-7,22,1.5,45,50,coal);
  beam(m,[-7,22,50],[-10,22,52],1.4,iron);
  // The door has a split window and a lower kick plate.
  plate(m,[[-3,21],[21,21],[22,31],[17,49],[-3,49]],-1,14,yellow,worn(yellow,.32));
  box(m,-1,-2,31,16,-1,46,teal,glazing);
  for(const x of [0,10,16])box(m,x-1,-2.5,30,x,0,47,iron);
  face(m,[[22,0,32],[22,13,32],[18,13,46],[18,0,46]],teal,[0,3,32],glazing);
  box(m,-5,-3,48,19,16,50,cream,worn(cream,.38));
  box(m,0,-2.4,22,15,-1,29,teal,worn(teal,.25));
  line(m,[0,-3,33],[8,-3,39],coal);
  line(m,[12,-3,28],[15,-3,28],cream);
  box(m,16,-2,45,19,1,48,cream);
  for(const x of [-6,0])beam(m,[x,-4,9],[x,-4,25],.78,iron);
  for(const z of [10,14,18,22])beam(m,[-6,-4,z],[0,-4,z],.7,tin);
  // Articulated boom, pinned dipper, paired rams and exposed hoses.
  plate(m,[[12,21],[5,26],[28,69],[37,67]],16,25,yellow,paint);
  plate(m,[[28,69],[32,58],[76,68],[77,76],[67,78]],16,25,yellow,paint);
  plate(m,[[69,85],[77,85],[96,13],[89,12]],14,23,yellow,paint);
  const ram=(a,b)=>{
   const mid=a.map((v,i)=>v*.43+b[i]*.57);
   beam(m,a,mid,2.6,rust);beam(m,mid,b,1.36,tin);
   for(const [x,n,z] of [a,b])disc(m,x,n-2,z,2.35,iron);
  };
  ram([22,13,22],[41,13,61]);ram([32,19,69],[72,19,84]);ram([82,19,65],[100,19,23]);
  for(const [x,z] of [[11,26],[33,64],[74,72],[92,14]]){
   disc(m,x,12,z,3.8,rust);disc(m,x,11,z,2.1,tin);
  }
  for(const n of [16,20]){
   const hose=[[2,n,32],[6,n,44],[22,n,65],[29,n,72],[48,n,77],[65,n,80],[72,n,77],[78,n,63]];
   for(let i=1;i<hose.length;i++)line(m,hose[i-1],hose[i],coal);
  }
  plate(m,[[76,3],[91,14],[98,22],[106,17],[104,6],[97,1],[80,1]],6,31,iron,worn(iron,.62));
  beam(m,[100,18,22],[94,18,13],2,rust);
  for(let n=6;n<32;n+=5)box(m,72,n,0,82,n+2,3,tin,worn(tin));
  line(m,[80,5,4],[101,5,5],tin);
  // Tufts push up between links and a trail of smaller chips lies at the teeth.
  const r=mulberry(129);
  for(const x of [-28,-19,8,22])for(let i=0;i<9;i++)
   line(m,[x,-3,0],[x+r()*8-4,-3,2+6*r()],i%2?[97,111,55]:[156,138,69]);
  for(let j=0;j<12;j++)stone(m,r,68+r()*23,1+r()*6,0,r()*3.8+1);
  return finish(m,[[-35,-34,33,2],[73,-31,106,-6]],['24',[7,-3,25.5],cream]);
 };
 // Broken sorting conveyor. The belt lies slack between the last rollers.
 PF.azBelt=()=>{
  const m=T3(),copper=[133,65,41];
  const track=(i,n,d)=>[i*12,n,10+i*4+d];
  for(const n of [0,14]){
   for(const i of [0,3,7,10]){
    const [x,,z]=track(i,n,0);
    box(m,x-3,n-3,0,x+3,n+3,4,tin);
    beam(m,[x,n,3],[x,n,z],1.6,copper);
    if(i>0)beam(m,[x-12,n,3],[x,n,z-3],1.2,iron);
   }
   for(const h of [-4,3])beam(m,track(0,n,h),track(10,n,h),1.2,copper);
   for(let i=0;i<10;i++)beam(m,track(i,n,i%2?3:-4),track(i+1,n,i%2?-4:3),.82,iron);
  }
  for(let i=0;i<=10;i++){
   beam(m,track(i,-1,1),track(i,15,1),1.7,tin);
   if(i===10||i===7)continue;
   face(m,[track(i,0,3),track(i,14,3),track(i+1,14,3),track(i+1,0,3)],coal,[0,0,0],{both:true});
  }
  for(const i of [7,8]){
   const lower=n=>[i*12+(i===7?4:-2),n,17];
   face(m,[track(i,0,3),track(i,14,3),lower(14),lower(0)],coal,null,{both:true});
  }
  for(const n of [-2,16])for(const x of [-10,13])beam(m,[x,n,0],[x,n,26],1.6,rust);
  plate(m,[[-16,35],[20,35],[9,17],[-6,17]],-3,17,copper,worn([166,89,44]));
  box(m,-16,-4,34,20,18,37,iron);box(m,-14,-2,37,18,16,37.4,coal);
  for(const x of [-12,0,12])line(m,[x,-3.6,34],[x*.45,-3.6,19],tin);
  for(const z of [21,29])line(m,[-8,-4,z],[11,-4,z],iron);
  return finish(m,[[-13,-18,16,4],[16,-17,50,3],[69,-17,88,3],[106,-17,123,3]]);
 };
 PF.azWarning=()=>{
  const m=T3();
  box(m,-1,-1,0,1,1,24,iron);
  box(m,-13,-2,13,13,0,24,red);
  box(m,-12,-2.5,14,12,-2,23,cream,worn(cream,.22));
  return finish(m,[[-2,-2,2,2]],['ОБРЫВ',[0,-3,18.5],red]);
 };
 PF.azMarker=()=>{
  const m=T3();box(m,-2,-2,0,2,2,14,tin,worn(tin,.24));
  for(const z of [7,11])box(m,-2.2,-2.2,z,2.2,2.2,z+2,z===7?coal:cream);
  return finish(m,[[-2,-2,2,2]]);
 };
 PF.azPile=({gauge,moored})=>{
  const m=T3();
  t3cyl(m,0,0,2.4,0,9,wood);t3cyl(m,0,0,2.7,6,8,iron);
  if(moored){
   line(m,[0,0,7],[6,5,3],wood);line(m,[6,5,3],[13,13,8],wood);
  }
  if(gauge){
   box(m,-1,-2,0,2,0,26,cream);
   for(let z=1;z<26;z+=2)line(m,[-1,-2.2,z],[z%4===1?1.5:0,-2.2,z],z<11?red:coal);
  }
  return finish(m,[[-2,-2,2,2]]);
 };
 function stone(m,r,x,n,z,s){
  const ring=Array.from({length:7},(_,i)=>{
   const a=TAU*(i+r()*.36)/7;
   return [s*Math.cos(a),s*.68*Math.sin(a)];
  });
  const col=cmix([94,95,96],[210,190,154],r()),mid=[x,n,z+s*.24];
  const base=ring.map(([a,b])=>[x+a,n+b,z]);
  const top=ring.map(([a,b])=>[x+a*.6-s*.14,n+b*.63,z+s*(.41+.38*r())]);
  const tex=(u,v,h)=>cmul(col,.79+.31*vn(u*.22,v*.24+h*.15,131)+.15*h2(Math.floor(u),Math.floor(v+h),51));
  for(let j=0;j<7;j++){
   const k=(j+1)%7;
   face(m,[base[j],base[k],top[k]],col,mid,{tex});
   face(m,[base[j],top[k],top[j]],col,mid,{tex});
   face(m,[top[j],top[k],[x-s*.1,n,z+s*.8]],col,mid,{tex});
  }
 }
 PF.azStone=({size,seed})=>{
  const m=T3(),r=mulberry(seed),w=size*14;
  stone(m,r,0,0,0,w);
  return finish(m,[[-w*.87,-w*.58,w*.87,w*.58]]);
 };
 PF.azSpoil=({size,seed})=>{
  const m=T3(),r=mulberry(seed),s=size;
  for(let i=0;i<69;i++){
   const a=i*2.4,d=1-i/70,x=48*d*Math.cos(a),n=25*d*Math.sin(a);
   stone(m,r,x*s,n*s,Math.max(0,29*(1-d)-8)*s,(6+r()*10)*s);
  }
  return finish(m,[[-46*s,-19*s,46*s,19*s],[-32*s,-28*s,32*s,28*s]]);
 };
 function handwheel(m,x,n,z){
  const pt=i=>[x+4*Math.cos(i*TAU/12),n,z+4*Math.sin(i*TAU/12)];
  for(let i=0;i<12;i++){
   beam(m,pt(i),pt(i+1),.8,red);
   if(i%3===0)line(m,pt(i),[x,n,z],red);
  }
 }
 PF.azIntake=()=>{
  const m=T3();
  for(const x of [-14,3])box(m,x-3,0,0,x+3,12,8,tin,worn(tin,.23));
  beam(m,[-48,6,9],[6,6,9],4,rust);
  beam(m,[-48,6,9],[-52,6,0],4,iron);
  for(const x of [-46,-29,-11,0])beam(m,[x,6,9],[x+2,6,9],5,iron);
  t3cyl(m,-7,6,2,10,19,iron);handwheel(m,-7,3,18);
  beam(m,[6,6,9],[10,6,0],4,iron);
  return finish(m,[[-48,-10,11,-1]]);
 };
 PF.azPump=()=>{
  const m=T3(),brick=[166,93,64];
  box(m,-42,0,0,42,37,5,tin);
  box(m,-40,1,5,40,36,39,brick,{tex:(x,n,z)=>{
   const row=Math.floor(z/3.3),b=(x+n+60+row%2*4)/8;
   if(z/3.3%1<.15||b%1<.12)return [153,130,103];
   const faded=vn(x*.062,n*.07+z*.07,91)+z*.005>.67;
   return cmul(faded?[199,184,147]:brick,.77+.38*h2(Math.floor(b),row,56));
  }});
  for(const x of [-33,14]){
   box(m,x-1,0,14,x+17,1,32,iron);
   box(m,x,-.4,16,x+16,0,31,teal,glazing);
   for(let j=0;j<=16;j+=4)line(m,[x+j,-1,15],[x+j,-1,31],iron);
   line(m,[x,-1,24],[x+16,-1,24],tin);
   box(m,x-2,-2,14,x+18,0,15,tin);
  }
  box(m,-11,-1,1,9,2,29,teal,worn(teal,.47));
  line(m,[-1,-1.2,2],[-1,-1.2,29],coal);
  box(m,-4,-1.5,12,-2,-1,14,cream);
  box(m,-12,-6,0,10,0,2,tin);
  box(m,-14,-8,31,12,2,33,iron);
  for(let j=0;j<15;j++){
   const x=-45+j*6;
   face(m,[[x,-4,40],[x+6,-4,40],[x+6,40,47],[x,40,47]],iron,[0,20,0],worn([88,110,111],.42));
   beam(m,[x,-4,40],[x,40,47],.86,tin);
  }
  box(m,-45,-4,38,45,-3,40,iron);
  t3cyl(m,25,24,4,43,59,iron);t3cyl(m,25,24,5,59,61,tin);
  for(const n of [9,23]){
   beam(m,[-39,n,10],[-58,n,10],4,rust);
   beam(m,[-58,n,10],[-61,n,0],4,rust);
   beam(m,[-48,n,10],[-46,n,10],5,iron);
   t3cyl(m,-51,n,1.5,12,20,iron);handwheel(m,-51,n-2,20);
  }
  return finish(m,[[-41,-36,41,1],[-12,0,10,6],[-63,-28,-39,-4]]);
 };
 PF.azGate=()=>{
  const m=T3();
  for(const x of [-24,24])box(m,x-3,0,0,x+3,24,6,iron);
  box(m,-29,0,6,29,25,34,teal,worn([89,131,117],.36));
  for(let x=-28;x<28;x+=4)line(m,[x,-.3,7],[x,-.3,34],iron);
  box(m,-24,-1,15,-3,0,30,cream);
  box(m,-23,-1.5,16,-4,-1,29,teal,glazing);
  for(const x of [-17,-11])line(m,[x,-2,16],[x,-2,29],cream);
  box(m,6,-1,6,21,0,30,wood,worn(wood));
  box(m,8,-2,16,10,-1,18,tin);
  for(let j=0;j<3;j++)box(m,4,-10+3*j,0,22,-7+3*j,2+j*2,wood);
  box(m,-32,-3,34,32,28,37,iron,worn(tin));
  for(let x=-31;x<=31;x+=5)line(m,[x,-3,37],[x,28,37],iron);
  box(m,-21,-4,31,4,-3,40,red);
  t3cyl(m,24,17,1,37,64,iron);
  line(m,[17,17,61],[31,17,61],tin);
  return finish(m,[[-29,-25,29,1],[4,0,22,10]],['КПП',[-8,-5,35],cream]);
 };
})();
