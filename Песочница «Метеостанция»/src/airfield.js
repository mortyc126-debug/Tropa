// The same UAZ that carries camping gear elsewhere, on station duty.
const wxVanScale=1.48;
// Sort the aeroplane by its closest wingtip. Offset the geometry by the
// same amount so the depth buffer still measures from that anchor.
const wxPlanePivot=[T3S*95,95];
function equipVan(m){
 const ink=[47,50,45],strap=[192,157,92],caseC=[171,78,41];
 t3box(m,-2,3,21,9,10,26,caseC);
 for(const x of [0,7])t3box(m,x,2.8,21,x+.9,10.2,26.4,ink);
 for(let i=0;i<3;i++)t3roll(m,-14,10,11+i,.53,i===1?ink:strap,{z0:24});
 for(const x of [-10,6])t3line(m,[x,10,25],[x,14,25],ink);
 t3box(m,-17,-.3,9,18,0,10.5,strap);
 t3box(m,-7,-.5,6,0,-.3,11,[219,211,172]);
 t3line(m,[-6,-.7,7],[-2,-.7,10],ink);t3line(m,[-5,-.7,10],[-2,-.7,7],ink);
}
PF.wxKit=()=>{
 const m=T3(),ink=[55,56,52],leather=[139,83,44],steel=[155,159,135];
 for(const [x,n,w,h,c] of [[-8,1,11,8,leather],[4,0,8,6,steel],[-7,2,9,4,[87,98,77]]]){
  const z=w===9?8:0;
  t3box(m,x,n,z,x+w,n+6,z+h,c);
  t3box(m,x-.3,n-.4,z+h-2,x+w+.3,n+6,z+h-1,ink);
  for(const u of [x+2,x+w-2])t3line(m,[u,n-1,z+h],[u,n-1,z+h-3],steel);
  t3box(m,x+3,n+2,z+h,x+w-3,n+3,z+h+1,ink);
 }
 for(const x of [-3,0,3])t3limb(m,[x-4,-2,0],[6,-1,18],.65,.85,x?leather:ink);
 t3ball(m,[6,-1,18],2,1.3,1.8,ink);
 return {...t3sprite(()=>m,[0])[0],shadowModel:m,solids:[t3w([-8,-7,12,2])]};
};

// An-2. Dimensions in model units along the fuselage, span and height.
// Both wing pieces share the airfoil, rib spacing and painted tip bands.
(()=>{
 const cream=[203,192,154],blue=[61,100,119],stripe=[184,72,41],glass=[52,76,83],
  iron=[71,69,61],rubber=[38,37,35],bronze=[145,82,43],silver=[149,153,138],gold=[226,165,57];
 const patina=(x,n,z,c)=>{
  const oxide=vn(x*.18+n*.04,z*.19+n*.12,374);
  return oxide>.845?cmix(c,bronze,.58):oxide<.15?cmul(c,.83):c;
 };
 const planePoint=(u,v,z)=>[.925*u+.38*v-wxPlanePivot[0],-.38*u+.925*v+wxPlanePivot[1],z];
 const scrapPoint=(u,v,z)=>[v+73-.12*u,u-.1*v+3,z+.028*(v+122)];
 function wing(m,P,top,from,to,z){
  const chord=top?39:31,front=top?33:22;
  const pt=(s,v,h=0)=>P(front-chord*s,v,z+h);
  const stations=[from,to];
  for(const sign of [-1,1])for(const d of [5,14,18,21]){
   const v=sign*((top?122:96)-d);
   if(v>from&&v<to)stations.push(v);
  }
  stations.sort((a,b)=>a-b);
  const profile=[[0,1],[.08,3.4],[.37,4.2],[.76,2.3],[1,.65],[.14,0],[0,1]];
  for(let i=1;i<stations.length;i++){
   const a=stations[i-1],b=stations[i],d=(top?122:96)-Math.abs((a+b)/2);
   for(let j=1;j<profile.length;j++){
    const [s,h]=profile[j-1],[t,k]=profile[j];
    const c=d<5||d>14&&d<18?stripe:j===1?blue:j===4?[179,170,139]:cream;
    t3face(m,[pt(s,a,h),pt(t,a,k),pt(t,b,k),pt(s,b,h)],c,pt(.35,(a+b)/2,1.5),{tex:patina,clean:true});
   }
  }
  for(const v of [from,to])t3face(m,profile.slice(0,-1).map(([s,h])=>pt(s,v,h)),iron,pt(.4,0,1),{both:true});
  for(let v=Math.ceil((from+1)/9)*9;v<to;v+=9){
   t3line(m,pt(.37,v,4.25),pt(.76,v,2.35),[163,150,123]);
   t3line(m,pt(.76,v,2.35),pt(1,v,.7),silver);
  }
  t3line(m,pt(.76,from,2.45),pt(.76,to,2.45),iron);
  if(top){
   const v=from===-20?from:to,dir=v===from?-1:1;
   for(const [s,len] of [[.12,8],[.34,4],[.55,9],[.81,5]]){
    const a=pt(s,v,2),b=pt(s+.03,v+dir*len,1);
    t3limb(m,a,b,1.2,.7,bronze);
    t3face(m,[a,b,pt(s+.16,v,3)],cream,null,{both:true});
   }
  }
 }
 PF.wxWing=()=>{
  const m=T3();
  wing(m,scrapPoint,true,-122,-24,0);
  const rnd=mulberry(819);
  for(let i=0;i<16;i++){
   const v=-121+rnd()*101,a=scrapPoint(-7,v,0);
   a[2]=0;
   for(let j=0;j<4;j++)t3line(m,a,[a[0]+rnd()*6-3,a[1]-1,3+rnd()*8],j%2?[116,119,53]:[156,125,58]);
  }
  const solids=[];
  for(let v=-122;v<-24;v+=7){
   const [x,n]=scrapPoint(0,v,0);
   const u=x+T3S*n;
   solids.push([u-1,-n-33,u+12,-n+6]);
  }
  return {...t3sprite(()=>m,[0])[0],shadowModel:m,solids};
 };
 PF.wxPlane=()=>{
  const m=T3(),P=planePoint;
  const face=(pts,c,opts={})=>t3face(m,pts.map(a=>P(...a)),c,null,{both:true,...opts});
  const rod=(a,b,r,c)=>t3limb(m,P(...a),P(...b),r,r,c);
  const line=(a,b,c)=>t3line(m,P(...a),P(...b),c);
  // Tapered cabin and the stepped radial engine cowling.
  const rings=[[-89,2,17],[-72,6,19],[-31,13,28],[20,15,34],[49,15,37],[57,13,38],[60,15,38],[74,15,38],[77,13,38]];
  const at=([u,r,z],i)=>P(u,r*Math.cos(i*TAU/20),z+r*Math.sin(i*TAU/20));
  for(let j=1;j<rings.length;j++){
   const a=rings[j-1],b=rings[j];
   for(let i=0;i<20;i++){
    const c=j>=6?(j===6?bronze:j===8?blue:cream):i===9?stripe:i>=12&&i<19?blue:cream;
    t3face(m,[at(a,i),at(b,i),at(b,i+1),at(a,i+1)],c,P(a[0],0,a[2]),{tex:patina});
    if(j>=5||j===2)t3line(m,at(b,i),at(b,i+1),j>=5?iron:silver);
   }
  }
  // Portholes, access door and cockpit glazing.
  for(let i=0;i<6;i++){
   const u=-22+i*10,z=31+i*1.3,n=-13.6-.32*i;
   t3ball(m,P(u,n,z),3.7,3.7,3.7,silver);
   t3ball(m,P(u,n-1.3,z),3,3,3,glass);
   m.dots.push([P(u,n-3.7,z+1),cream]);
  }
  for(const u of [-28,-17])line([u,-14,20],[u,-14,39],iron);
  for(const z of [20,39])line([-28,-14,z],[-17,-14,z],iron);
  const roof=[[28,-10,58],[47,-10,59],[47,10,59],[28,10,58]];
  const base=[[27,-14,40],[56,-13,43],[56,13,43],[27,14,40]];
  face(roof,cream);
  for(let i=0;i<4;i++){
   const k=(i+1)%4;
   face([roof[i],roof[k],base[k],base[i]],glass);
   rod(roof[i],base[i],1,cream);rod(base[i],base[k],1,blue);
   rod(roof[i],roof[k],1,cream);
   const mid=(arr,f)=>arr[i].map((q,j)=>q*(1-f)+arr[k][j]*f);
   for(const f of [.34,.68]){
    rod(mid(roof,f),mid(base,f),.8,silver);
    line(mid(roof,f+.05),mid(base,f+.21),[115,151,154]);
   }
  }
  // Swept rudder, elevators and tailwheel.
  face([[-91,0,15],[-94,0,45],[-89,0,51],[-76,0,51],[-54,0,21]],cream,{tex:patina});
  face([[-94,-.5,44],[-89,-.5,51],[-76,-.5,51],[-71,-.5,44]],stripe);
  line([-88,-1,44],[-82,-1,18],iron);
  line([-90,0,47],[29,0,61],iron);
  for(const s of [-1,1]){
   face([[-91,0,20],[-90,32*s,20],[-83,35*s,20],[-62,0,20]],cream,{tex:patina});
   line([-86,0,21],[-86,32*s,21],silver);
  }
  rod([-77,0,16],[-81,0,4],1.3,iron);t3ball(m,P(-81,0,4),4,3,4,rubber);
  wing(m,P,true,-20,122,56);wing(m,P,false,-96,96,19);
  for(const u of [2,20]){
   rod([u,65,21],[u+5,73,58],1.35,blue);
   line([u,15,23],[u+5,73,57],iron);line([u,65,23],[u+5,13,58],iron);
   rod([u,-65,22],[u+6,-70,27+(u===2?10:1)],1.2,bronze);
  }
  // Slack cables at the broken root, a bent strut and a pair of chocks.
  for(const u of [3,17]){
   line([u,-23,57],[u+2,-27,38],iron);
   line([u+2,-27,38],[u-3,-31,31],iron);
  }
  rod([2,-70,37],[-5,-79,33],1.2,bronze);
  for(const s of [-1,1]){
   const w=[38,s*23,8];
   rod([18,s*9,23],w,1.4,iron);rod([46,s*10,30],w,1.9,silver);
   rod([38,s*20,8],[38,s*26,8],8,rubber);
   rod([38,s*26,8],[38,s*27,8],4,silver);
   rod([46,s*18,1.5],[46,s*28,1.5],1.8,[169,112,41]);
  }
  // Radial cylinders behind the four black, yellow-tipped blades.
  rod([76,0,38],[77.4,0,38],12,rubber);
  for(let i=0;i<9;i++){
   const a=i*TAU/9;
   rod([78,4*Math.cos(a),38+4*Math.sin(a)],[78,11*Math.cos(a),38+11*Math.sin(a)],1.3,iron);
  }
  for(let i=0;i<4;i++){
   const a=i*TAU/4+.48;
   const blade=r=>[82,r*Math.cos(a),38+r*Math.sin(a)];
   rod(blade(1),blade(22),1.85,rubber);rod(blade(22),blade(26),1.65,gold);
  }
  t3ball(m,P(83,0,38),4,4,4,silver);
  // Ground strips follow the diagonal airframe. The high wing is walkable under.
  const solids=[];
  function strip(u,v,U,V,r){
   const count=Math.ceil(Math.hypot(U-u,V-v)/6);
   for(let i=0;i<=count;i++){
    const [x,y]=t3p(P(u+(U-u)*i/count,v+(V-v)*i/count,0));
    solids.push([x-r,y-r,x+r,y+r]);
   }
  }
  strip(-85,0,-48,0,6);strip(-44,0,71,0,13);strip(7,-82,7,82,14);
  strip(-80,-25,-80,25,7);strip(38,-22,38,22,7);strip(81,-22,81,22,3);
  return {...t3sprite(()=>m,[0])[0],shadowModel:m,solids};
 };
})();

// A sprite silhouette projects everything from the anchor. For the long
// airframe, project the model itself so the wheels stay on their contact
// patches while the shadow of each wing moves with the sun.
function wxShadowBounds(o,v){
 const model=o.sp.shadowModel;
 if(!model.extent){
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,h=0;
  const include=([x,n,z])=>{
   const u=x+T3S*n;
   x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,-n);y1=Math.max(y1,-n);h=Math.max(h,z);
  };
  for(const f of model.faces)for(const p of f.pts)include(p);
  for(const l of model.lines){include(l.a);include(l.b)}
  model.extent={x0,x1,y0,y1,h};
 }
 const {x0,x1,y0,y1,h}=model.extent,[sx,sy]=SUNV[v],x=Math.round(o.x),y=Math.round(o.y);
 return {left:x+Math.floor(x0+Math.min(sx*h,0))-3,right:x+Math.ceil(x1+Math.max(sx*h,0))+3,
  top:y+Math.floor(y0)-3,bottom:y+Math.ceil(y1+sy*h)+3};
}
function wxShadow(o,v){
 const m=o.sp.shadowModel,[sx,sy]=SUNV[v],cv=document.createElement('canvas');
 const {left,right,top,bottom}=wxShadowBounds(o,v);
 const dx=left-Math.round(o.x),dy=top-Math.round(o.y);
 cv.width=right-left;cv.height=bottom-top;
 const ctx=cv.getContext('2d');
 function vertex([x,n,z],first){
  const u=x+T3S*n+sx*z-dx,w=sy*z-n-dy;
  if(first)ctx.moveTo(u,w);else ctx.lineTo(u,w);
 }
 for(const {pts} of m.faces){
  ctx.beginPath();
  for(let i=0;i<pts.length;i++)vertex(pts[i],i===0);
  ctx.closePath();ctx.fill();
 }
 ctx.beginPath();
 for(const l of m.lines){vertex(l.a,true);vertex(l.b,false)}
 ctx.stroke();
 return {cv,dx,dy};
}
