// The same damp line crosses the boards, joints, pilasters and plaster.
// Apply this once when building a sprite. It doesn't run during a frame.
function zAge(m,seed,masonry=false){
 for(const f of m.faces){
  const source=f.tex, horizontal=f.nr[2]>.5, exposed=f.c[2]>15;
  if(f.inside||f.flat)continue;
  f.tex=(x,n,z,base,glow)=>{
   const c=source?source(x,n,z,base,glow):base;
   if(!c||c.flat===true)return c;
   const a=x+n*.51,b=horizontal?n:z;
   const broad=vn(a*.085,b*.105,seed+21),grain=vn(a*.37,b*.42,seed);
   const patch=broad*.72+grain*.28;
   let out=c;
   if(horizontal&&exposed){
    // Lichen along the laps, rusty runnels from the raised seams.
    const lap=vn(x*.61,n*.066,seed+16);
    if(patch>.61)out=cmix(out,patch>.69?[70,74,40]:[105,100,61],.67);
    else if(lap>.66)out=cmix(out,[112,57,38],.49);
    if(grain<.19)out=cmul(out,.77);
    return cmul(out,.77+lap*.2);
   }
   const runoff=vn(a*.41,b*.046,seed+12);
   if(runoff>.56)out=cmul(out,1-(runoff-.56)*.9);
   if(z<4+8*patch&&grain>.25)out=cmix(out,[59,59,32],.65);
   else if(!masonry&&patch>.61)out=cmix(out,[114,104,86],.6);
   return cmul(out,.96+.2*patch);
  };
 }
 return m;
}

// A gaping patch in a pitched roof. Cut away cladding only. The heavy beams
// cross the opening at their real depth, with the attic floor beneath.
function zCave(m,x,n,z,sz,depth,pitch,seed,material){
 const rand=mulberry(seed);
 const t=(u,v)=>z+v*pitch;
 const broken=(u,v)=>{
  const panel=Math.floor((u-x)/4.3);
  const a=Math.abs((panel+.5)*4.3/sz),b=Math.abs((v-n)/depth);
  return a<.99&&b<(.42+.62*h2(panel,2,seed))*(1-.38*a*a);
 };
 const test=(u,v,w)=>broken(u,v)&&Math.abs(w-t(u,v))<6;
 for(const f of m.faces){
  if(f.nr[2]<.4)continue;
  const original=f.tex;
  f.tex=(u,v,w,c,l)=>{
   if(test(u,v,w))return null;
   return original?original(u,v,w,c,l):c;
  };
 }
 const pt=(i,j,drop)=>[x+i*sz,n+j*depth,t(x+i*sz,n+j*depth)-drop];
 const face=(pts,c)=>t3face(m,pts,c,null,{both:true});
 face([pt(-1,-1,5),pt(1,-1,5),pt(1,1,5),pt(-1,1,5)],[42,34,29]);
 for(let j=0;j<8;j++){
  const i=-.95+j*.27,h=rand()*2.2;
  t3limb(m,pt(i,-1,1),pt(i+.07,rand()>.42?1:rand()*.65-.36,1.3+h),.8,.7,[100,67,42]);
  const v=.38+.49*rand();
  face([pt(i,v,1),pt(i+.21,v-.12,1.7),pt(i+.21,1,-.55),pt(i,1,-.4)],cmul(material,.75+rand()*.38));
 }
 t3limb(m,pt(-.9,.05,2),pt(.27,-.32,2.4),.84,.93,[132,86,52]);
}

// Broken plaster with brick courses visible through the gaps.
function zBrick(x,n,z,seed){
 const a=x+n,b=z/1.94,row=Math.floor(b),f=a/4.7+row*.5;
 return b-row<.19||f-Math.floor(f)<.13?[110,85,66]:
   cmul([165,87,56],.68+.46*h2(Math.floor(f),row,seed));
}
function zCrack(m,x,n,z,depth,seed){
 const rand=mulberry(seed);
 for(let i=0;i<depth;i+=2){
  const u=x+rand()*3-1.6;
  t3line(m,[x,n,z-i],[u,n,z-i-2],[65,48,42]);
  if(rand()<.21)t3line(m,[x,n,z-i],[x-3,n,z-i-4],[93,70,53]);
  x=u;
 }
}
function zTangle(m,x,n,span,seed,h=6){
 const rand=mulberry(seed);
 for(let i=0;i<span*1.1;i++){
  const a=x+(rand()-.5)*span,b=n+rand()*3;
  const height=(.23+rand()*.77)*h;
  const c=[[89,81,39],[129,110,52],[121,126,60],[76,80,40]][Math.floor(rand()*4)];
  for(const s of [-1,1])t3line(m,[a,b,.4],[a+rand()*s*3,b,height*rand()],c);
  if(rand()<.43)t3line(m,[a,b,.4],[a+.8,b,height],[151,121,62]);
 }
}
function zDrain(m,x,n,top,broken){
 const pipe=[98,83,66];
 for(let z=broken?13:1;z<top;z+=7){
  const lean=broken&&z===13?3:0;
  t3limb(m,[x+lean,n,z],[x,n,Math.min(z+7,top)],1,1.05,pipe);
  t3limb(m,[x,n,z+6],[x,n,z+6.6],1.27,1.27,[58,51,43]);
 }
 if(broken)t3limb(m,[x,n,1],[x+10,n-2,1],1,1,pipe);
}
function zAbandon(m,kind){
 const {boarded,slab,timber,iron}=ZV;
 if(kind==='church'){
  // Missing strips of copper along the right eave. Blackened
  // roof boards show through, with one strip curled back.
  for(let i=0;i<4;i++){
   const x=36+i*4,n=4+(i%3)*3,top=n+6+(i%2)*5;
   const pt=(a,b,h)=>[a,b,64+(b+3)*19/34+h];
   t3face(m,[pt(x,n,.5),pt(x+4,n,.5),pt(x+4,top,.5),pt(x,top,.5)],i===2?timber:iron,null,{both:true});
   t3line(m,pt(x,n,.9),pt(x,top,.8),[39,39,30]);
   if(i===1)t3face(m,[pt(x,n,1),pt(x+4,n,1),pt(x+5,n+6,3),pt(x-1,n+4,4)],[87,99,67],null,{both:true});
  }
  zCave(m,-33,17,39-8*14/23,10,7,14/23,246,iron);
  for(const [x,n,z,len] of [[-60,-.1,62,27],[14,-1,55,33],[38,-1,46,16],[83,12,29,17]])
   zCrack(m,x,n,z,len,577+x);
  for(const x of [6,48])boarded(m,x,-3,27,8,x===6);
  boarded(m,-33,7,18,6,true);
  zDrain(m,-4,-3,61,true);
  zTangle(m,-35,7,36,101,9);zTangle(m,62,-4,30,721,9);
  // Crossed planks barring the south entrance.
  for(const s of [-1,1])t3limb(m,[18,-12,13+s*6],[36,-12,13-s*6],1.3,1,timber);
  for(let i=0;i<7;i++)slab(m,55+i*3,-4-i%3,2+i%2,3,0,1.3+i%3,[152,80,49]);
  zAge(m,731,true);
 }else if(kind==='club'){
  zCave(m,-47,22,50+3*19/44,23,19,19/44,432,[123,64,43]);
  zCave(m,43,57,69+41*19/44,12,10,-19/44,731,iron);
  zCrack(m,46,-1,40,26,988);zCrack(m,-75,-1,42,18,527);
  zDrain(m,81,-3,49,true);
  for(const x of [-33,25])for(let i=0;i<5;i++)
   slab(m,x+(i%2),-13.4,2.4,1,12+i*1.7,1.8,[119,80,55]);
  zTangle(m,59,-5,41,454,9);zTangle(m,-51,-7,31,37,8);
  zTangle(m,27,-26,13,35,5);
  for(let i=0;i<6;i++)slab(m,-41-i*2,-9-(i%3)*3,3,2,0,1+i%3,i%2?[153,78,50]:[118,109,91]);
  t3limb(m,[-72,-6,1],[-45,-16,1.8],1.25,1,iron);
  zAge(m,199,true);
 }else if(kind==='shop'){
  for(let i=0;i<3;i++){
   const a=20+i*6,b=5+3*i;
   const p=(u,v,h)=>[u,v,35+(v+3)*13/31+h];
   t3face(m,[p(a,b,1),p(a+6,b,1),p(a+6,b+15,2),p(a,b+15,2)],
    i===1?[121,71,49]:iron,null,{both:true});
   t3line(m,p(a,b,1.3),p(a,b+15,2.4),timber);
  }
  zTangle(m,29,-16,39,47,10);zTangle(m,-46,-15,21,363,7);
  t3limb(m,[12,-13,4],[20,-10,28],1.1,1.3,timber);
  boarded(m,0,-3,14,9,false);
  zDrain(m,-54,-2,32,false);
  zAge(m,54);
 }else if(kind==='well'){
  for(const x of [-6,-2,3,7])t3limb(m,[x,-8,10],[x-2,8,10],1.3,1.3,timber);
  zTangle(m,-6,-10,16,600,8);zTangle(m,32,-4,20,723,8);
  zVines(m,20,-3,24,33,-1);
  zAge(m,86);
 }
}
