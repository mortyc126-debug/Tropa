// Local coordinates are relative to the foot of the oak. The path back
// retraces checked ground segments and the same footholds in reverse.
const den={oak:null,kits:[{wait:1},{wait:2.4}],state:'home',delay:3.6,
 x:-5,y:-39,dir:-1,phase:0,carrying:false,delivered:0,route:[],index:0};
const nutFrames=new Map();
function oakTrip(){
 const D=den,O=D.oak;
 const path=[[-5,-39],[-11,-32],[-14,-23],[-9,-13],[-12,0],[-13,14]];
 let [x,y]=path[path.length-1];
 for(let k=0;k<24&&path.length<9;k++){
  const u=Math.round(bRand(-78,9)),v=Math.round(bRand(16,65)),dist=Math.hypot(u-x,v-y);
  if(dist<14||dist>55||Math.hypot(O.x+u-R.x,O.y+v-R.y)<25)continue;
  let clear=true;
  const n=Math.ceil(dist/2);
  for(let i=1;i<=n;i++){
   const hit=blocked(O.x+x+(u-x)*i/n,O.y+y+(v-y)*i/n,1.3);
   if(hit){clear=false;break}
  }
  if(clear){path.push([u,v]);x=u;y=v}
 }
 if(path.length<7)return;
 D.route=path;D.index=1;D.state='out';D.delay=0;D.phase=0;
}
function stepSquirrels(dt){
 const D=den;
 if(!D.oak?.ready)D.oak=OBJS.find(o=>o.p==='ancientOak');
 const O=D.oak;
 if(!O?.ready)return;
 if(!O.leafPts)Object.assign(O,{leafPts:O.sp.leafPts,pix:O.sp.s.d,lsp:'oak',canopy:122});
 const near=Math.hypot(R.x-O.x,R.y-O.y);
 if(near>460)return;
 const quiet=near>46&&LT.day>.36&&WX.rain<.6;
 for(const kit of D.kits){
  if(!quiet){kit.peek=false;kit.wait=kit===D.kits[0]?2:3.7;kit.lift=0;continue}
  kit.wait-=dt;
  if(kit.wait<=0){
   kit.peek=!kit.peek;
   kit.wait=kit.peek?bRand(1.7,4):bRand(4,11);
  }
  kit.lift=clamp((kit.lift||0)+(kit.peek?dt:-dt)*4,0,1);
 }
 D.delay-=dt;
 if(D.state==='home'){
  if(quiet&&D.delay<=0)oakTrip();
  return;
 }
 const alarm=Math.hypot(O.x+D.x-R.x,O.y+Math.max(0,D.y)-R.y)<23||!quiet;
 if(alarm&&D.state!=='back'){
  if(D.state==='out')D.index--;
  D.state='back';D.delay=0;
 }
 if(D.state==='search'){
  // Toss ordinary oak leaves. The same leaves settle and react to wheels and wind.
  if(D.delay>.42&&leaves.length<240&&Math.random()<dt*2.7){
   const x=O.x+D.x+5*D.dir,y=O.y+D.y;
   leaves.push({x,y,gy:y,state:2,tt:0,vx:-D.dir*bRand(9,18),vy2:bRand(-5,5),
    hop:0,life:bRand(12,21),k:lkPick('oak',Math.random).id,rot:Math.floor(Math.random()*8),age:.2});
  }
  if(D.delay>0)return;
  if(D.index===D.route.length-1){
   D.carrying=true;D.state='back';D.index--;D.delay=.48;
  }else{D.index++;D.state='out'}
  return;
 }
 if(D.delay>0&&!alarm)return;
 const [x,y]=D.route[D.index],dx=x-D.x,dy=y-D.y,d=Math.hypot(dx,dy);
 const climb=D.y<11;
 const step=dt*(alarm?61:climb?26:D.carrying?37:33);
 D.phase+=step/(climb?7:10);
 if(Math.abs(dx)>.35)D.dir=Math.sign(dx);
 if(d>step){D.x+=step*dx/d;D.y+=step*dy/d;return}
 D.x=x;D.y=y;
 if(D.state==='back'){
  if(D.index===0){
   if(D.carrying)D.delivered++;
   D.carrying=false;D.state='home';D.delay=bRand(4,8);
  }else D.index--;
 }else if(D.index>=6){
  D.state='search';D.delay=bRand(1.5,3.4);
 }else{
  if(D.index===2||D.index===5)D.delay=bRand(.24,.62);
  D.index++;
 }
}

// A tufted profile with an articulated tail, pale belly and grasping forepaws.
function squirrelFrame(pose,frame,nut){
 const key=pose+frame+Number(nut);
 if(nutFrames.has(key))return nutFrames.get(key);
 const s=new Spr(27,25),ink=[51,29,20],red=[174,74,26],back=[125,47,19],
  sun=[222,117,43],bib=[246,195,120],tip=[247,222,171];
 const e=(x,y,w,h,c)=>s.ell(13+x,13+y,w,h,c);
 const dot=(x,y,c)=>s.set(13+x,13+y,c);
 const run=pose==='bound',dig=pose==='dig',high=pose==='watch';
 const spring=run&&frame%2, dip=dig&&frame%2;
 const h=high?-5:dip?1:dig?0:-2, nose=high?2:5;
 const tail=run?-4+frame%3:-8+frame%2;
 for(let i=0;i<8;i++){
  const a=i/7,x=-2-6*Math.sin(a*2.15),y=1+tail*a;
  e(x,y,1+a,1+a,back);e(x,y-.8,1+a,1,red);
  dot(x-1,y-1,sun);
 }
 e(-7,tail,1.5,1.1,sun);dot(-6,tail-1,bib);
 e(0,0,spring?4:3,2,red);e(-2,0,2,2,back);e(-2,-1,1.6,1.4,sun);
 e(1,h/2,2,high?3:1.6,red);e(2,h/2+1,1,1.6,bib);
 e(-2-(spring?2:0),2,1.5,.9,back);e(3+(spring?2:0),high?0:2,1,.8,red);
 e(nose-1,h-2,1,1.4,back);dot(nose-1,h-4,ink);
 e(nose,h,2,2,sun);e(nose+1,h+1,1.3,1,bib);
 dot(nose+1,h-1,ink);dot(nose+3,h,ink);
 if(nut){e(nose+2,h+2,1.5,1.5,[126,75,29]);e(nose+2,h+1,1.5,.6,ink);dot(nose+2,h+2,tip)}
 s.outline(.46,.64);
 const cv=s.canvas();nutFrames.set(key,cv);return cv;
}
function drawKits(){
 const D=den;
 for(let i=0;i<2;i++){
  const k=D.kits[i];
  if(!k.lift)continue;
  const x=D.oak.x-7+i*4,y=D.oak.y-34-Math.round(k.lift*(i?8:4));
  const rect=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+a,y+b,w,h)};
  rect(-2,-2,4,4,'#a94b1d');rect(-2,-4,1,3,'#c16426');rect(1,-4,1,3,'#c16426');
  rect(-1,-2,2,2,'#ee9445');rect(-1,0,2,1,'#ffdea2');
  if(k.wait%2>.12){rect(-2,-1,1,1,'#201712');rect(1,-1,1,1,'#201712')}
  rect(-1,1,1,1,'#37221a');
 }
}
function drawForager(){
 const D=den,climb=D.y<9,search=D.state==='search',stop=D.delay>0;
 const x=Math.round(D.oak.x+D.x),y=Math.round(D.oak.y+D.y);
 const frame=Math.floor((stop?t*9:D.phase*4))%4;
 const pose=stop&&!climb?(search&&D.delay>.42?'dig':'watch'):'bound';
 const hop=climb||stop?0:Math.round(Math.abs(Math.sin(D.phase*Math.PI))*2);
 if(!climb){
  ctx.fillStyle='rgba(29,20,10,.35)';ctx.beginPath();ctx.ellipse(x,y,5,1.5,0,0,TAU);ctx.fill();
 }
 if(pose==='dig'&&D.index===D.route.length-1){
  ctx.fillStyle='#653d1c';ctx.fillRect(x+D.dir*7,y-1,3,2);
  ctx.fillStyle='#d99543';ctx.fillRect(x+D.dir*7+1,y-1,1,1);
 }
 ctx.save();ctx.translate(x,y-3-hop);
 if(climb)ctx.rotate(D.state==='back'?-Math.PI/2:Math.PI/2);
 else ctx.scale(D.dir,1);
 ctx.drawImage(squirrelFrame(pose,frame,D.carrying),-13,-13);ctx.restore();
}
function queueSquirrels(list){
 const D=den,O=D.oak;
 if(!O?.ready||Math.abs(O.x-CAM.x-W/2)>W/2+110||Math.abs(O.y-CAM.y-H/2)>H/2+110)return;
 list.push([O.y+.1,{oakLife:drawKits}]);
 if(D.state!=='home')list.push([O.y+Math.max(.2,D.y),{oakLife:drawForager}]);
}
