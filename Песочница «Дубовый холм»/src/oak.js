// Each limb is a tapered bundle of bark ridges, following the same knots.
PF.ancientOak=()=>{
 const s=new Spr(324,310),r=mulberry(3178),X=159,Y=289;
 const wood=[[47,35,29],[63,46,36],[79,56,41],[95,68,48],[117,84,53],[140,105,66]];
 function limb(...points){
  const n=Math.ceil(points[0][2]*3);
  for(let i=0;i<=n;i++){
   const f=i/n*2-1;
   let prev,shade=0;
   for(let j=1;j<points.length;j++){
    const [x,y,a]=points[j-1],[u,v,b]=points[j],len=Math.hypot(u-x,v-y);
    for(let k=0;k<=len;k+=.85){
     const t=k/len,h=a+(b-a)*t,off=f*h+Math.sin((y+k)*.28+i*.38)*h*.055;
     const px=X+x+(u-x)*t+(v-y)*off/len,py=Y+y+(v-y)*t-(u-x)*off/len;
     if(!prev||r()<.095)shade=Math.floor(r()*3)-1;
     const c=wood[clamp(Math.round(2.4+1.5*f+shade+Math.sin(i*1.72)*.75),0,5)];
     if(prev)s.line(...prev,px,py,c,2);
     prev=[px,py];
    }
   }
  }
 }
 limb([1,-31,17],[-12,-81,14],[-7,-109,12],[-20,-143,10],[6,-199,6],[3,-254,1]);
 limb([-9,-92,10],[-40,-124,9],[-77,-134,6],[-91,-171,4],[-126,-196,1]);
 limb([-20,-144,9],[26,-164,8],[66,-201,4],[119,-217,1]);
 limb([-6,-44,11],[-28,-68,8],[-59,-79,5],[-86,-79,3],[-116,-104,1]);
 limb([-63,-79,4],[-68,-103,2],[-92,-120,1]);
 limb([-7,-55,13],[25,-84,10],[65,-79,7],[98,-91,5],[125,-89,3],[149,-108,1]);
 limb([31,-83,7],[58,-111,5],[57,-137,3],[99,-169,1]);
 limb([99,-90,4],[119,-116,3],[145,-126,1]);
 limb([0,-3,19],[-6,-26,15],[0,-48,14],[-10,-75,10],[-9,-100,4]);
 for(const d of [-1,1]){
  limb([d*6,-23,10],[d*14,-6,7],[d*23,0,4],[d*34,3,1]);
  limb([d*4,-21,6],[d*6,1,6],[d*15,8,1]);
 }
 s.ell(X-5,Y-39,6,10,wood[3]);s.ell(X-5,Y-39,5,8,wood[1]);s.ell(X-5,Y-40,4,7,[37,29,25]);
 for(let i=0;i<120;i++){
  const x=X+Math.floor(r()*56)-28,y=Y-Math.floor(r()*16);
  if(s.has(x,y))s.ell(x,y,1,1,r()<.5?[77,78,35]:[102,101,43]);
 }
 // High, open autumn crown with hanging sprays of leaves.
 for(const [x,y,size] of [[0,-229,74],[-76,-208,61],[76,-206,62],[-70,-164,37],[98,-163,39],[-109,-111,17],[135,-127,14],[56,-137,22]]){
  for(let j=0;j<size*1.3;j++){
   const a=r()*Math.PI*2,d=Math.sqrt(r())*size,u=X+x+Math.cos(a)*d,v=Y+y+Math.sin(a)*d*.64,w=3+r()*size*.19;
   const shade=clamp(1+(Y+y-v)/size,.65,1.3);
   for(let i=0;i<w*6;i++){
    const f=shade*(.65+r()*.45+i/w*.052);
    s.ell(u+(r()-.5)*w*2,v+(r()-.5)*w*1.4-i*.035,1+r()*2,1+r(),[149*f,86*f,30*f]);
   }
  }
 }
 for(const x of [X-56,X-40]){
  s.line(x,Y-80,x,Y-10,[154,121,75]);s.line(x+1,Y-78,x+1,Y-10,wood[1]);
  for(let i=0;i<3;i++)s.line(x-1,Y-78+i*2,x+2,Y-79+i*2,[180,141,88]);
 }
 s.rect(X-58,Y-12,X-38,Y-8,wood[1]);s.rect(X-58,Y-12,X-38,Y-11,wood[5]);
 s.line(X-55,Y-10,X-42,Y-10,wood[3]);
 const nx=X+91,ny=Y-95;
 s.ell(nx,ny,9,4,wood[0]);
 for(const i of [-3,1,4])s.ell(nx+i,ny-2,1.6,2.1,[188,202,166]);
 for(let i=0;i<33;i++){
  const a=Math.floor(r()*13)-8,b=Math.floor(r()*4);
  s.line(nx+a,ny+b,nx+a+5,ny+b+(i%2?2:-2),wood[1+i%5]);
 }
 s.outline(.58,.8);
 return {s,ax:X,ay:Y,solids:[[-16,-10,15,4],[-22,-4,22,2],[-58,-4,-38,1]]};
};
