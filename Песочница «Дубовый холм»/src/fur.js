// Pixel articulations. The hind feet and forepaws meet under the chest
// between bounds. The brush trails the pelvis and unfurls when stretched.
const fur={
 ink:[42,25,24],dark:[85,38,25],shade:[123,49,22],rust:[165,67,26],
 red:[196,91,32],light:[228,132,53],gold:[245,171,84],
 cream:[255,225,164],buff:[218,158,99],paw:[94,43,23]
};
function squirrelFrame(pose,frame,nut){
 const key=pose+frame+Number(nut);
 if(nutFrames.has(key))return nutFrames.get(key);
 const s=new Spr(36,36),C=fur;
 const dot=(x,y,c)=>s.set(18+x,18+y,C[c]);
 const line=(x,y,u,v,c)=>s.line(18+x,18+y,18+u,18+v,C[c]);
 const oval=(x,y,w,h,c)=>s.ell(18+x,18+y,w,h,C[c]);
 const run=pose==='bound',climb=pose==='climb',dig=pose==='dig',sit=pose==='watch';
 const a=frame*Math.PI/4,wave=Math.sin(a),sweep=Math.cos(a);
 const reach=run?[0,1,2,2,1,0,-1,-1][frame]:0;
 const rake=dig?[0,1,2,1,0,-1,-1,0][frame]:0;
 const rump=-2-reach*.45,ry=sit?-1:dig?-1:run&&frame>=5?-1:0;
 const x=sit?2:climb?4:4+reach*.6,y=sit?-6+(frame===6?1:0):dig?rake*.5-1:climb?-1:-2+(frame===4?1:0);
 // Brush centreline, reversed curl at the tip. Use layered tufts instead
 // of an outline around each section.
 const tail=[];
 for(let i=0;i<=16;i++){
  const u=i/16,bend=Math.sin(u*Math.PI),lag=Math.sin(a-2.6*u);
  const tx=rump-(run||climb?9+reach:3)*u-(run?1:climb?1.5:3.4)*bend+lag*u*.65;
  const ty=ry-(run?4:climb?2:11)*u-(run?2:climb?1:0)*bend+lag*u*(run?1.6:.58);
  tail.push([tx,ty,.48+2.1*Math.sin(Math.PI*u)**.8]);
 }
 for(const [x,y,w] of tail)oval(x,y,w,w,'shade');
 for(const [x,y,w] of tail)oval(x,y-.45,w*.79,w*.72,'red');
 for(let i=3;i<15;i++){
  const [u,v,w]=tail[i],side=run||climb?0:1;
  dot(u-w*side*.73,v-(1-side)*w*.77,i%3?'light':'gold');
  if(i%3===0)line(u,v,u+1,v+1,'rust');
 }
 const [tx,ty]=tail[16];dot(tx,ty,'buff');
 // Far legs are in shadow. Back feet overtake the shoulders on landing.
 const hind=run?[-3,-5,-6,-5,-3,-1,1,0][frame]:climb?-4+Math.round(wave*2):-1;
 const front=run?[2,4,6,6,5,3,1,1][frame]:climb?4+Math.round(sweep*2):dig?4+rake:2;
 const toe=run||climb?3:2;
 line(rump,ry,hind+1,toe,'dark');line(2,0,front-1,toe,'dark');
 oval(0,sit?-2:0,run?3.5+reach*.5:3,sit?3:2,'rust');
 line(-2,ry-2,x-1,y-1,'red');line(-1,ry-2,x-1,y-1,'light');
 oval(1,sit?-2:0,1.7,sit?2.8:1.55,'buff');
 line(0,1,x-1,y+1,'cream');
 oval(rump,ry,2.4,2.25,'red');oval(rump,ry-1,1.5,1.2,'light');
 line(rump-1,ry,rump,ry+1,'rust');line(rump,ry+1,hind,toe,'shade');
 line(hind,toe,hind+2,toe,'paw');
 line(1,y+1,front,sit?-2:toe,'rust');line(front,sit?-2:toe,front+1,sit?-2:toe,'paw');
 // Ear tufts, eye, cream cheek, tapered muzzle.
 const ear=frame===5&&!run?1:0;
 line(x,y-1,x+1,y-3,'shade');
 line(x-1,y-2,x-2-ear,y-4,'dark');
 line(x-1,y-1,x-1-ear,y-3,'red');
 oval(x,y,2.45,2.22,'red');line(x-1,y-2,x+1,y-2,'light');
 dot(x+1,y-2,'gold');dot(x+2,y-1,'light');
 line(x,y+1,x+2,y+1,'cream');dot(x+2,y,'gold');dot(x+3,y,'ink');
 dot(x,y,'light');dot(x+1,y-1,sit&&frame===6?'rust':'ink');
 dot(x+1,y,'cream');dot(x-1,y,'rust');
 if(nut){
  const ax=x+2,ay=y+2;
  oval(ax,ay,1.4,1.4,'shade');dot(ax,ay,'gold');
  line(ax-1,ay-1,ax+1,ay-1,'dark');dot(ax+1,ay-2,'paw');
  if(sit)line(2,-2,ax,-3,'paw');
 }
 s.outline(.55,.78);
 // Sample the painted 36 px frame once at 40% scale. Preserve a clear
 // eye and muzzle, which are smaller than a world pixel at this size.
 const cv=document.createElement('canvas');cv.width=cv.height=15;
 const g=cv.getContext('2d');
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(s.canvas(),-.2,-.2,14.4,14.4);
 const hx=7+Math.round(.4*x),hy=7+Math.round(.4*y);
 g.fillStyle='#ffdc96';g.fillRect(hx,hy,1,1);
 g.fillStyle='#2e1d18';g.fillRect(hx,hy-1,1,1);
 if(nut){
  g.fillStyle='#693917';g.fillRect(hx+1,hy,1,2);
  g.fillStyle='#d99944';g.fillRect(hx+1,hy+1,1,1);
 }
 nutFrames.set(key,cv);return cv;
}
function drawSquirrelTurn(D){
 const side=-D.oldDir;
 ctx.fillStyle='#8c431e';ctx.fillRect(side-1,-4,2,5);
 ctx.fillStyle='#cd702f';ctx.fillRect(-1,-2,3,3);
 ctx.fillStyle='#3c2119';ctx.fillRect(-1,-2,1,1);ctx.fillRect(1,-2,1,1);
 ctx.fillStyle=D.carrying?'#ae632a':'#ffe1a3';ctx.fillRect(0,-1,1,2);
}
function drawKits(){
 const D=den;
 for(let i=0;i<2;i++){
  const k=D.kits[i];if(!k.lift)continue;
  const x=D.oak.x-7+i*4,y=D.oak.y-34-Math.round(k.lift*(i?8:4));
  const rect=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+a,y+b,w,h)};
  const look=Math.sin(t*2+i*4)>.4?1:0;
  rect(-1,-1,2,2,'#b8531f');rect(-1,-2,1,1,'#e48636');
  rect(0,-2,1,1,'#9b421e');rect(-1+look,0,1,1,'#ffe0a2');
  if(k.wait%2>.12)rect(-1+look,-1,1,1,'#261914');
  if(k.lift>.85)rect(-1,1,2,1,'#d87b32');
 }
}
