(()=>{
 const box=t3box,rod=t3limb,face=t3face,line=t3line;
 const dark=[74,52,40],pine=[135,91,55],cut=[197,149,89],white=[222,209,171],
  iron=[59,67,65],tin=[125,136,135],red=[159,56,36],blue=[61,100,107];
 function finish(m,solids,extra={}){
  return {...t3sprite(()=>m,[0])[0],shadowModel:m,solids:solids.map(t3w),...extra};
 }
 PF.mtTower=()=>{
  const m=T3(),rnd=mulberry(568);
  const post=(s,d,z)=>[s*(39-z*.119),21+d*(21-z*.036),z];
  const beam=(a,b,w,c)=>rod(m,a,b,w,w,c,{seg:6});
  const footings=[];
  for(const s of [-1,1])for(const d of [-1,1]){
   const [x,n]=post(s,d,0);
   box(m,x-5,n-5,0,x+5,n+5,5,tin);
   footings.push([x-5,-n-5,x+5,-n+5]);
   beam([x,n,5],post(s,d,143),2.65,pine);
   for(const z of [6,10,38,72,106,138]){
    const [u,v]=post(s,d,z);
    box(m,u-3,v-3,z,u+3,v+3,z+1.6,iron);
    line(m,[u-1,v-3,z+1],[u,v-3,z+1],white);
   }
  }
  for(let i=0;i<4;i++){
   const z=4+i*34,h=z+34,dir=i%2?-1:1;
   for(const s of [-1,1]){
    for(const d of [-1,1])beam(post(s,d,z),post(s,-d,h),1.25,dark);
    beam(post(s,1,h),post(s,-1,h),1.8,pine);
    beam(post(-1,s,h),post(1,s,h),1.9,pine);
    beam(post(s,1,z),post(-s,1,h),1.4,dark);
   }
   // Clear the front opening for the stairs. Gussets brace each landing.
   for(const s of [-1,1]){
    const [u,v]=post(s,-1,h);
    beam(post(s,-1,h-15),[u-s*14,v,h],1.7,cut);
   }
   for(const n of [10,22]){
    beam([-dir*17,n,z-1],[dir*17,n,h],1.6,dark);
    beam([-dir*17,n,z+8],[dir*17,n,h+9],.85,cut);
    for(let k=0;k<=4;k++){
     const x=dir*(-17+k*8.5),a=z+k*8.5;
     line(m,[x,n,a],[x,n,a+9],pine);
    }
   }
   for(let j=0;j<16;j++){
    const x=dir*(-16+j*2.125);
    box(m,x-1.6,9,z+j*2.125-1,x+1.6,23,z+j*2.125,j%3?pine:cut);
   }
   for(let j=0;j<5;j++)box(m,dir*18-6,7+j*3.5,h-2,dir*18+6,10+j*3.5,h,pine);
  }
  // Wraparound observation gallery and handrails.
  for(let j=0;j<19;j++)box(m,-34,-10+j*3.3,140,34,-7+j*3.3,143,cmul(pine,1+rnd()*.4));
  for(const n of [-10,52])for(let x=-33;x<=33;x+=11)box(m,x-1,n-1,143,x+1,n+1,155,pine);
  for(const x of [-33,33])for(let n=0;n<50;n+=10)box(m,x-1,n-1,143,x+1,n+1,155,pine);
  for(const z of [148,154])for(const s of [-1,1]){
   box(m,-34,20+s*31,z,34,22+s*31,z+1.3,cut);
   box(m,s*33-1,-10,z,s*33+1,52,z+1.3,cut);
  }
  box(m,-23,4,143,23,39,173,pine,{tex:plankX(pine,3)});
  box(m,-24,3,155,24,40,170,blue);
  for(let i=-23;i<=23;i+=8){
   box(m,i-1,2,154,i+1,4,171,white);
   line(m,[i+1,2,164],[i+6,2,167],tin);
   line(m,[i+1,2,161],[i+4,2,163],tin);
  }
  for(let n=4;n<=38;n+=7)box(m,23,n,154,25,n+1,171,white);
  for(const z of [154,168])box(m,-25,2,z,25,40,z+1.5,cut);
  // Hipped standing-seam roof, lightning conductor and signal mast.
  const corners=[[-29,-2,173],[29,-2,173],[29,44,173],[-29,44,173]];
  for(let k=0;k<4;k++){
   const a=corners[k],b=corners[(k+1)%4],peak=[0,21,191];
   face(m,[a,b,peak],red,[0,21,161],{tex:(x,n,z)=>cmul(red,.83+.27*vn(x*.18,n*.17,134))});
   beam(a,b,1.4,dark);
   for(let j=0;j<6;j++)line(m,[a[0]+(b[0]-a[0])*j/6,a[1]+(b[1]-a[1])*j/6,174],peak,j?dark:cut);
  }
  t3cyl(m,0,21,1,190,218,iron);
  t3cyl(m,0,21,2.1,216,220,red);
  beam([31,6,141],[31,6,195],.86,iron);
  for(let z=177;z<=194;z+=5)line(m,[25,6,z],[37,6,z],tin);
  line(m,[30,6,171],[24,7,153],iron);
  // Front steps and deck, separate from the projecting upper cabin.
  for(let j=0;j<4;j++)box(m,-28,-8+j*4,0,-8,-4+j*4,j+1,cut);
  box(m,-27,-1,0,-10,11,4,pine);
  for(const x of [-27,-10]){
   t3cyl(m,x,-7,1,0,9,dark);
   beam([x,-7,9],[x,10,13],.9,cut);
  }
  footings.push([-24,-24,24,-8],[-28,-8,-8,8]);
  const wins=[-19,-11,-3,5,13].map(x=>({x0:x-3,x1:x+3,y0:-169,y1:-159,cx:x,cz:-164}));
  const lights=wins.map(({cx,cz},win)=>({x:cx,y:cz,r:12,c:'255,189,102',a:.47,k:'window',win}));
  return finish(m,footings,{lights,wins});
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
