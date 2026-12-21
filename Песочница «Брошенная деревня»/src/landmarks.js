// Local construction kit. Model axes are east, north, height, in decimetres.
const ZV = (() => {
 const ink=[49,41,38], iron=[62,68,65], chalk=[209,194,157], stone=[133,128,112],
       pine=[139,103,67], timber=[87,64,46], copper=[71,112,103], brass=[191,147,70];
 const wall=(base,seed)=>({tex:(x,n,z)=>{
  const u=x+n, course=Math.floor(z/2.1);
  const scar=vn(u*.096,z*.13,seed)+.26*vn(u*.33,z*.43,seed+7);
  if(scar>.72||z<4&&scar>.48){
   const b=u/5.3+course*.5;
   return z/2.1-course<.19||b-Math.floor(b)<.15?[124,102,84]:
     cmul([161,88,60],.86+.25*h2(Math.floor(b),course,seed));
  }
  return cmul(base,.80+.18*vn(u*.24,z*.04,seed+1)-(z<7?.14:0));
 }});
 const sheet=(col,seed)=>({tex:fvTin(col,seed)});
 const slab=(m,x,n,w,d,z,h,c,tex)=>t3box(m,x-w/2,n,z,x+w/2,n+d,z+h,c,tex);
 // The old set used 17–20 units for a doorway. Standing poses now
 // measure about 25. Raise walls before projecting to retain the plan,
 // the depth buffer and the steps. Transform normals by inverse transpose.
 function raise(m,k){
  if(k===1)return m;
  const seen=new Set(),lift=p=>{if(!seen.has(p)){seen.add(p);p[2]*=k}};
  for(const f of m.faces){
   f.pts.forEach(lift);
   f.c=[f.c[0],f.c[1],f.c[2]*k];
   f.nr=v3n([f.nr[0],f.nr[1],f.nr[2]/k]);
   const tex=f.tex;
   if(tex)f.tex=(x,n,z,...rest)=>tex(x,n,z/k,...rest);
  }
  for(const l of m.lines){lift(l.a);lift(l.b)}
  for(const [p] of m.dots)lift(p);
  return m;
 }
 function model(m,foot,signs=[],height=1){
  raise(m,height);
  const sp=t3sprite(()=>m,[0]);
  for(const [text,x,n,z,c] of signs)t3text(sp,text,[x,n,z*height],c);
  return {...sp[0],solids:foot.map(t3w)};
 }
 function roof(m,x,n,w,d,h,rise,c,seed,hip=0){
  const l=x-w/2,r=x+w/2, mid=n+d/2,top=h+rise;
  const a=[l,n,h],b=[r,n,h],e=[r,n+d,h],f=[l,n+d,h],u=[l+hip,mid,top],v=[r-hip,mid,top];
  const face=pts=>t3face(m,pts,c,[x,mid,h-2],{both:true,...sheet(c,seed)});
  face([a,b,v,u]);face([f,u,v,e]);face([a,u,f]);face([b,e,v]);
  t3limb(m,u,v,.88,.88,cmul(c,.68));
  for(const [p,q] of [[a,b],[a,u],[b,v],[u,f],[v,e]])t3line(m,p,q,cmul(c,.56));
 }
 function steps(m,x,w,n,count,c=stone){
  for(let i=0;i<count;i++){
   const depth=n-2.6*(count-i),width=w-i*1.2,z=1.3*(i+1);
   slab(m,x,depth,width,2.7,0,z,c);
   t3line(m,[x-width/2,depth,z],[x+width/2,depth,z],cmul(c,.68));
  }
 }
 function arch(m,x,n,z,w,h,trim,open=false){
  const rad=w/2;
  for(const [pad,d,c] of [[2.3,0,trim],[.8,.4,timber],[0,.8,open?[34,30,27]:[57,67,65]]]){
   const r=rad+pad,q=n-d;
   const pts=[[x-r,q,z-pad],[x+r,q,z-pad]];
   for(let j=0;j<=12;j++)pts.push([x+r*Math.cos(j*Math.PI/12),q,z+h-rad+r*Math.sin(j*Math.PI/12)]);
   t3face(m,pts,c,null,{both:true,zb:.3});
  }
  if(!open){
   for(const a of [-.42,.42])t3line(m,[x+rad*a,n-1,z],[x+rad*a,n-1,z+h-1],trim);
   for(const y of [z+h-rad,z+h*.43])t3line(m,[x-rad,n-1,y],[x+rad,n-1,y],trim);
   slab(m,x,n-1.6,w+5,2,z-2.4,1.5,trim);
  }
 }
 function pane(m,x,n,z,w,h,trim,seed,bars=3){
  slab(m,x,n-1,w+3,1.3,z-1, h+2,trim);
  const glass=(a,b,k)=>{
   const u=(a-x+w/2)/w,v=(k-z)/h,cell=Math.floor(u*bars)+Math.floor(v*3)*bars;
   if(h2(cell,seed,23)<.24 && v*3%1<.62+.3*Math.sin(a*2))return [43,38,33];
   return glassAt(a-x,k-z,w,h,.33);
  };
  slab(m,x,n-1.6,w,.8,z,h,iron,{tex:glass});
  for(let j=1;j<bars;j++)slab(m,x+w*(j/bars-.5),n-2,1,1,z,h,trim);
  for(const v of [.33,.68])slab(m,x,n-2,w,1,z+h*v,.92,trim);
  slab(m,x,n-2.5,w+5,3,z-2,1.5,trim);
 }
 function boarded(m,x,n,z,w,flip){
  for(const a of [-1,1]){
   const u=flip?-1:1;
   t3face(m,[[x-w,n,z+a*3-u*2],[x+w,n,z+a*3+u*2],[x+w,n,z+a*3+u*2+2],[x-w,n,z+a*3-u*2+2]],a>0?pine:timber,null,{both:true});
   for(const k of [-1,1])m.dots.push([[x+k*(w-1),n-.4,z+a*3+u*k*2+1],ink]);
  }
 }
 function door(m,x,n,z,w,h,c=timber){
  slab(m,x,n-1,w+3,2,z,h+2,ink);
  for(const i of [-1,1]){
   const cx=x+i*w*.25;
   slab(m,cx,n-1.7,w*.5-.5,1,z,h,c,{tex:fvBoards(c,2,123)});
   for(const y of [z+2,z+h-4])slab(m,cx,n-2,w*.5-1,.5,y,1.4,cmul(c,1.35));
   slab(m,x+i*1.9,n-2.4,.95,1,z+h*.47,3,brass);
  }
 }
 function star(m,x,n,z,r,c){
  const pts=Array.from({length:10},(_,i)=>{
   const a=i*Math.PI/5,k=i%2?r*.42:r;
   return [x+k*Math.sin(a),n,z+k*Math.cos(a)];
  });
  t3face(m,pts,c,null,{both:true,flat:true});
 }
 // Turn a series of circles into individually shaded ribs and copper panels.
 function lathe(m,x,n,z,profile,col,segments=16){
  const point=([r,h],i)=>[x+r*Math.cos(i*TAU/segments),n+r*Math.sin(i*TAU/segments),z+h];
  for(let j=1;j<profile.length;j++)for(let i=0;i<segments;i++){
   const a=point(profile[j-1],i),b=point(profile[j-1],i+1),c=point(profile[j],i+1),d=point(profile[j],i);
   t3face(m,[a,b,c,d],cmul(col,.93+.1*(i%2)),[x,n,z-1],{both:true});
   if(i%2===0)t3line(m,a,d,cmul(col,.62));
  }
 }
 function cupola(m,x,n,z,r,col){
  const top=z+r*2.15;
  lathe(m,x,n,z,[[.68,0],[.96,.38],[1,.69],[.85,1.06],[.48,1.47],[.16,1.86],[.055,2.15]].map(([u,v])=>[r*u,r*v]),col);
  t3ball(m,[x,n,top],2,2,2,brass);
  const line=(u,v)=>t3limb(m,[x+u[0],n,top+u[1]],[x+v[0],n,top+v[1]],.88,.8,brass);
  line([0,1],[0,20]);line([-6,12],[6,12]);line([-3,17],[3,17]);line([-3,7],[3,4]);
 }
 PF.zChurch=()=>{
  const m=T3(),lime=[211,195,158],white=[229,216,184],base=[135,113,91],patina=[65,103,92];
  m.seed=821;
  function nave(x,n,w,d,h,sd){
   slab(m,x,n,w,d,0,h,lime,wall(lime,sd));
   for(const [z,t,c,ext] of [[0,5,base,2],[5,1.8,chalk,3],[h-9,1.7,white,2],[h-5,2,base,2],[h-3,3,white,5]]){
    slab(m,x,n-ext/2,w+ext,d+ext,z,t,c);
   }
   for(let u=x-w/2+3;u<=x+w/2-2;u+=6)slab(m,u,n-2.2,3,3,h-8,4,white);
   for(const u of [x-w/2+2,x+w/2-2])slab(m,u,n-1.5,5,2,6,h-15,white);
  }
  // Refectory and chancel step back from the southern entrance.
  nave(-31,11,67,40,39,42);roof(m,-31,8,72,46,39,14,patina,7,9);
  for(const x of [-50,-33,-16])arch(m,x,10,12,7,17,white);
  nave(70,13,34,41,36,31);roof(m,70,10,39,47,36,16,patina,8,15);
  arch(m,78,12,10,7,17,white);
  nave(27,0,67,62,64,18);
  for(const x of [6,27,48])arch(m,x,-1,18,10,27,white);
  roof(m,27,-3,74,68,64,19,patina,39,28);
  t3cyl(m,27,31,16,76,103,lime,wall(lime,39));
  for(const z of [81,100,103])t3cyl(m,27,31,17.4,z,z+2,white);
  for(let i=0;i<12;i++){
   const a=TAU*i/12;
   t3limb(m,[27+15.7*Math.cos(a),31+15.7*Math.sin(a),86],[27+15.7*Math.cos(a),31+15.7*Math.sin(a),97],1.65,1.65,iron);
  }
  cupola(m,27,31,105,19,patina);
  // West belfry with a surviving bell, timber louvers and a small spire.
  nave(-70,1,34,36,74,113);
  arch(m,-70,0,6,14,24,white,true);door(m,-70,-1.1,5,13,19);
  arch(m,-70,0,42,7,17,white);
  for(const x of [-83,-57])for(const n of [4,34])slab(m,x,n-3,6,6,74,23,white,wall(lime,27));
  t3limb(m,[-82,10,93],[-58,10,93],1.8,1.8,timber);
  lathe(m,-70,10,78,[[6,0],[4,2],[3,9],[1,11]],brass);
  t3line(m,[-70,10,86],[-70,10,76],ink);
  slab(m,-70,0,37,38,96,4,chalk);
  lathe(m,-70,19,100,[[26,0],[21,4],[7,35],[6,37]],patina,8);
  cupola(m,-70,19,137,8,copper);
  steps(m,-70,27,0,4);
  // South porch beneath a small triangular pediment.
  slab(m,27,-9,26,10,0,26,lime,wall(lime,61));door(m,27,-9,5,15,19);
  roof(m,27,-13,32,16,26,7,patina,19);
  steps(m,27,31,-9,4);
  zVines(m,-83,-2,39,71,1);zVines(m,51,-2.5,35,102,-1);
  zAbandon(m,'church');
  return model(m,[[-87,-37,-53,0],[-54,-51,-6,-11],[-7,-62,61,0],[60,-54,87,-13],
    [-83,0,-57,11],[12,0,42,19]],[],1.38);
 };


 PF.zClub=()=>{
  const m=T3(),ochre=[191,139,92],tin=[125,74,52],cream=[222,205,166],blue=[61,95,101];
  m.seed=492;
  slab(m,0,0,164,82,0,50,ochre,wall(ochre,44));
  for(const [z,h,w,c] of [[0,5,166,stone],[5,1.5,168,cream],[40,2,166,cream],[47,3,169,cream]])
   slab(m,0,-1,w,84,z,h,c);
  // The roof rests on a broken ridge beam. Build separate sheets so the
  // western end can cave in without stretching the intact eastern wing.
  const end=(u,v)=>[u,v,50],ridge=x=>[x,41,69-9*smst(1-Math.abs(x+37)/26)];
  for(const n of [-3,85]){
   for(let j=0;j<26;j++){
    const a=j/26,b=(j+1)/26,p=end(173*a-86.5,n),q=end(173*b-86.5,n);
    const l=ridge(111*a-55.5),r=ridge(111*b-55.5);
    for(const pts of [[p,q,r],[r,l,p]])t3face(m,pts,tin,[0,41,10],sheet(tin,48));
    t3line(m,l,r,cmul(tin,.58));
   }
  }
  for(const s of [-1,1])t3face(m,[end(s*86.5,-3),end(s*86.5,85),ridge(s*55.5)],tin,[0,41,0],sheet(tin,48));
  for(const x of [-80,-60,-40,40,60,80])slab(m,x,-2,4,3,5,42,cream,wall(cream,18));
  for(const x of [-70,-50,50,70]){
   pane(m,x,-.5,11,11,24,chalk,x+90);
   if(x===50||x===-70)boarded(m,x,-3,17,8,x>0);
  }
  for(const n of [16,36,56]){
   slab(m,82,n,1,11,12,22,iron);
   for(const z of [11,23,34])slab(m,82,n-1,2,13,z,1.4,chalk);
  }
  slab(m,0,-14,81,15,0,7,stone);
  steps(m,0,72,-14,5);
  for(const x of [-16,0,16]){
   door(m,x,-1,7,12,21,blue);
   pane(m,x,-1,30,10,5,cream,x+30);
  }
  for(const x of [-33,-25,25,33]){
   for(const [r,z,h,c] of [[3.3,7,10,stone],[2.25,10,39,cream],[3,39,41,stone],[3.6,41,43,cream]])
    t3cyl(m,x,-11,r,z,h,c);
  }
  slab(m,0,-16,78,17,42,11,cream);
  slab(m,0,-17,80,2,52,2,chalk);
  const a=[-41,-17,54],b=[41,-17,54],top=[0,-17,68];
  t3face(m,[a,b,top],ochre,null,{both:true,...wall(ochre,98)});
  for(const p of [a,b]){
   t3face(m,[p,top,[0,27,68],[p[0],14,54]],tin,[0,0,32],sheet(tin,72));
   t3limb(m,p,top,1.55,1.55,cream);
  }
  star(m,0,-17.5,59,5,[147,53,36]);
  for(let x=-35;x<37;x+=4)slab(m,x,-17.3,2,1.4,51,2,cream);
  // Torn movie bills on either side of the doors.
  for(const x of [-38,38]){
   slab(m,x,-3,8,2,12,14,ink);
   slab(m,x,-3.6,7,1,13,12,chalk,{tex:(a,b,z)=>vn(a*.74,z*.29,34)>.55?chalk:[176,67,48]});
  }
  const flue=[146,81,60];
  slab(m,53,51,9,10,53,20,flue,wall(flue,78));slab(m,53,50,11,12,73,2,stone);
  zVines(m,-80,-3.3,46,61,1);zVines(m,74,-3.4,28,916,-1);
  zAbandon(m,'club');
  return model(m,[[-82,-82,82,0],[-41,0,41,14],[-36,14,36,27]],
    [['ДОМ КУЛЬТУРЫ',0,-16,47,[99,49,32]]],1.29);
 };
 PF.zMemorial=()=>{
  const m=T3(),granite=[95,85,78],gran=(x,n,z)=>cmul(granite,.78+h2(Math.round(x+n),Math.round(z),19)*.42);
  for(const [z,w,d,c] of [[0,62,28,stone],[1.8,56,25,granite],[3.5,50,22,stone],[5,23,16,iron],[7,19,14,granite]])
   slab(m,0,-d/2,w,d,z,2,c);
  for(const dx of [-17,17]){
   slab(m,dx,-3,14,5,5,15,iron,{tex:gran});
   for(let z=8;z<19;z+=2)for(let i=0;i<9;i++)
    if(h2(i,z,dx+18)>.27)m.dots.push([[dx-4+i,-3.5,z],chalk]);
  }
  const ring=(i,w,z)=>[i===0||i===3?-w:w,i<2?-w:w,z];
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   t3face(m,[ring(i,7,9),ring(j,7,9),ring(j,3.8,48),ring(i,3.8,48)],stone,[0,0,10],wall([185,164,139],29));
   t3face(m,[ring(i,3.8,48),ring(j,3.8,48),[0,0,53]],brass,[0,0,40]);
  }
  star(m,0,-5,40,4.2,[160,38,27]);
  slab(m,0,-8,14,3,12,14,iron);
  for(let j=0;j<20;j++){
   const a=j*TAU/20;
   t3ball(m,[10+4*Math.cos(a),-9+Math.sin(a),6+3*Math.sin(a)],1.2,1.3,1.35,
    j%4===0?[161,41,28]:[56,78,47]);
  }
  zTangle(m,-22,-12,14,265,5);zAge(m,17,true);
  return model(m,[[-31,-14,31,14]],[['1941',0,-8,22,chalk],['1945',0,-8,15,chalk]]);
 };
 PF.zShop=()=>{
  const m=T3(),mint=[84,126,116],ox=[137,67,46];
  slab(m,0,0,110,56,0,35,mint,{tex:fvBoards(mint,3.1,45)});
  slab(m,0,-1,112,58,0,4,stone);
  roof(m,0,-3,118,62,35,13,[97,99,88],53,22);
  for(const x of [-35,35]){
   pane(m,x,0,9,30,15,chalk,48+x,4);
   boarded(m,x,-2.8,14,16,x<0);
  }
  door(m,0,0,4,14,20,[89,75,56]);
  slab(m,0,-13,108,13,0,4,pine,{tex:fvBoards(pine,3,83)});
  steps(m,0,30,-13,3);
  for(const x of [-50,-17,17]){
   t3cyl(m,x,-9,1.25,3,30,mint);
   t3limb(m,[x,-9,24],[x+(x<0?6:-6),-9,30],.9,.9,chalk);
  }
  const lip=[[ -56,-11,30],[22,-11,30],[39,-12,27],[56,-11,17]];
  for(let i=1;i<lip.length;i++){
   const a=lip[i-1],b=lip[i],c=[a[0],1,33],d=[b[0],1,33];
   for(const pts of [[a,b,d],[d,c,a]])t3face(m,pts,ox,[0,0,0],sheet(ox,46));
   t3limb(m,a,b,1.2,1.2,i===3?timber:chalk);
  }
  t3limb(m,[42,-9,4],[51,-9,21],1.2,.95,mint);
  slab(m,0,-11,52,2,31,10,ox);
  for(const x of [-22,22])slab(m,x,-12,1,2,33,6,brass);
  // A pair of battered milk churns and a crate behind the porch rail.
  for(const x of [-37,-30]){
   lathe(m,x,-8,4,[[2.6,0],[2.8,6],[1.65,7],[1.6,8]],stone,10);
   t3cyl(m,x,-8,1.9,12,13,iron);
  }
  for(let i=0;i<3;i++)slab(m,42,-10,12,7,4+2*i,1.5,pine);
  for(const x of [37,47])slab(m,x,-11,1.7,2,4,6,timber);
  zVines(m,48,-12,28,41,-1);
  zAbandon(m,'shop');
  return model(m,[[-55,-56,55,0],[-54,0,54,13],[-15,13,15,21]],[['МАГАЗИН',0,-11,36,chalk]],1.37);
 };
 return {model,raise,roof,slab,steps,door,pane,boarded,wall,iron,stone,chalk,pine,timber,ink};
})();
