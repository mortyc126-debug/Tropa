// Plan coordinates relative to the oak. Height is independent of depth, so
// the landing shadow stays on the grass throughout the leap.
const den={oak:null,kits:[{wait:1,lift:0,blink:2.8},{wait:2.1,lift:0,blink:4.7}],state:'home',delay:3.6,
 x:-5,y:5,z:44,dir:-1,pitch:Math.PI/2,phase:0,carrying:false,delivered:0,
 elapsed:0,turn:1,hop:0,route:[],index:0};
const nutFrames=new Map();
function oakState(state,delay=0){
 den.state=state;den.elapsed=0;den.delay=delay;
}
function oakClear(x,y,u,v){
 const O=den.oak,n=Math.ceil(Math.hypot(u-x,v-y)/1.4);
 for(let i=1;i<=n;i++)
  if(blocked(O.x+x+(u-x)*i/n,O.y+y+(v-y)*i/n,1.3))return false;
 return true;
}
function oakTrip(){
 const D=den,O=D.oak;
 const foot=[bRand(-26,-20),bRand(13,17)];
 if(blocked(O.x+foot[0],O.y+foot[1],1.3))return;
 const path=[foot],count=2+Math.floor(Math.random()*3);
 let [x,y]=foot;
 for(let k=0;k<32&&path.length<=count;k++){
  const u=bRand(-78,9),v=bRand(18,65),dist=Math.hypot(u-x,v-y);
  if(dist<15||dist>51||Math.hypot(O.x+u-R.x,O.y+v-R.y)<25)continue;
  if(path.some(([a,b])=>Math.hypot(a-u,b-v)<12))continue;
  if(oakClear(x,y,u,v)){path.push([u,v]);x=u;y=v}
 }
 if(path.length<2)return;
 D.route=path;D.index=0;D.returning=false;D.dir=-1;D.turn=1;D.pitch=Math.PI/2;
 D.grip=bRand(-12,-9);D.height=bRand(8,10);D.bow=bRand(-4,1);
 D.progress=0;D.phase=0;D.rate=0;D.pauseAt=bRand(.36,.68);
 oakState('descend');
}
function oakClimb(dt){
 const D=den,up=D.state==='ascend';
 if(D.delay>0)return;
 const u=D.progress;
 D.rate=Math.min(D.rate+dt*3.8,up?1.12:.9,Math.sqrt(6*Math.max(0,up?u:1-u)));
 const step=D.rate*dt*(1+.21*Math.sin(TAU*D.phase));
 D.progress=clamp(u+(up?-step:step),0,1);
 D.phase+=Math.abs(D.progress-u)*4.5;
 const v=D.progress;
 D.x=-5+(D.grip+5)*v+D.bow*Math.sin(Math.PI*v);
 D.y=5+4*v;D.z=44+(D.height-44)*v;
 D.pitch=(up?-1:1)*(Math.PI/2+Math.atan((D.grip+5+D.bow*Math.PI*Math.cos(Math.PI*v))/(44-D.height)));
 if(!up&&u<D.pauseAt&&v>=D.pauseAt){D.delay=bRand(.08,.27);D.rate=0}
 if(up&&v===0){
  if(D.carrying)D.delivered++;
  D.carrying=false;oakState('home',bRand(4,8));
 }else if(!up&&v===1){
  D.startPitch=D.pitch;oakState('pushOff',bRand(.16,.3));
 }
}
// Gravity in decimetres per second squared. Both directions use the same
// endpoints, with a higher launch speed from the ground to reach the bark.
function oakLeap(){
 const D=den,up=D.state==='jumpUp',u=Math.min(1,D.elapsed/D.duration);
 const [x,y]=D.route[0],v=up?u:1-u;
 D.x=x+(D.grip-x)*v;D.y=y+(9-y)*v;
 D.z=D.height*v+49*D.duration**2*u*(1-u);
 D.pitch=up?-.58-.80*smst(u):-.22+1.07*smst(u)-.85*smst((u-.76)/.24);
 D.phase=.1+.58*u;
 if(u===1){
  D.rate=0;D.phase=0;
  if(up)oakState('ascend',.12);
  else oakState('land',bRand(.15,.31));
 }
}
// Turn in place before accelerating. A head-on view bridges the two profiles.
function oakTurn(next,dir,pitch,alarm){
 const D=den;
 D.after=next;D.oldDir=D.dir;D.newDir=dir;
 D.startPitch=D.pitch;D.endPitch=pitch;
 D.duration=(dir===D.dir?.11:bRand(.25,.39))*(alarm?.68:1);
 oakState('turn');
}
function oakGround(target,alarm){
 const D=den,[x,y]=D.route[target],dx=x-D.x,dy=y-D.y,L=Math.hypot(dx,dy);
 const dir=Math.abs(dx)<1?D.dir:Math.sign(dx);
 const run={x:D.x,y:D.y,dx,dy,L,target,speed:alarm?50:bRand(28,38),travel:0};
 // A shallow arc between patches. Keep the straight, checked line as fallback.
 const bow=bRand(-.16,.16);
 run.bx=-dy*bow;run.by=dx*bow;
 // Test the actual arc. Straight chords can miss a grazing collision.
 const samples=Math.ceil(L*2.5);
 for(let i=1;i<=samples;i++){
  const u=i/samples,k=4*u*(1-u),p=D.x+dx*u+k*run.bx,q=D.y+dy*u+k*run.by;
  if(blocked(D.oak.x+p,D.oak.y+q,1.3)){run.bx=run.by=0;break}
 }
 D.run=run;D.rate=0;D.phase=0;
 oakTurn('run',dir,.48*dy/Math.max(1,L),alarm);
}
function oakReturn(alarm){
 const D=den;
 D.returning=true;
 if(Math.hypot(D.x-D.route[0][0],D.y-D.route[0][1])<.01){
  oakTurn('crouch',1,0,alarm);return;
 }
 // Skip visited patches on the way home if the shortcut is clear.
 let target=0;
 while(target<D.index-1&&!oakClear(D.x,D.y,...D.route[target]))target++;
 oakGround(target,alarm);
}
function oakRun(dt,alarm){
 const D=den,r=D.run,left=r.L-r.travel;
 D.rate=r.brake?Math.max(0,D.rate-185*dt):Math.min(D.rate+dt*135,alarm?50:r.speed,Math.sqrt(2*152*left));
 if(r.brake&&!D.rate){
  // If startled mid-arc, stop before turning. A blocked shortcut can
  // always be escaped by following the already traversed arc backwards.
  D.hop=0;
  if(oakClear(D.x,D.y,...D.route[0])){D.index=0;oakReturn(true);return}
  const u=r.travel/r.L;
  if(u===0){oakReturn(true);return}
  D.run={x:D.x,y:D.y,dx:r.x-D.x,dy:r.y-D.y,bx:r.bx*u*u,by:r.by*u*u,
   L:r.travel,travel:0,speed:45,target:D.index};
  oakTurn('run',-D.dir,-D.pitch,true);return;
 }
 const step=Math.min(left,D.rate*dt*(1-.18*Math.cos(TAU*D.phase)));
 r.travel+=step;
 const u=r.travel/r.L,k=4*u*(1-u);
 D.x=r.x+r.dx*u+r.bx*k;D.y=r.y+r.dy*u+r.by*k;
 D.pitch=.48*(r.dy+4*r.by*(1-2*u))/r.L*smst(left/5);
 D.phase+=step/8.4;
 D.hop=Math.sin(Math.PI*(D.phase%1))**2*Math.min(1,D.rate/29);
 if(step<left)return;
 D.index=r.target;D.hop=0;D.pitch=0;
 if(D.returning)oakReturn(alarm);
 else{oakState('search',bRand(1.6,3.35));D.sniff=bRand(.46,.93)}
}
function stepSquirrels(dt){
 const D=den;
 if(!D.oak?.ready)D.oak=OBJS.find(o=>o.p==='ancientOak');
 const O=D.oak;
 if(!O?.ready)return;
 oakWind(O);
 if(!O.leafPts)Object.assign(O,{leafPts:O.sp.leafPts,pix:O.sp.s.d,lsp:'oak',canopy:122});
 const near=Math.hypot(R.x-O.x,R.y-O.y);
 if(near>460)return;
 const quiet=near>46&&LT.day>.36&&WX.rain<.6;
 // Leave the opening clear when the adult crosses the threshold.
 const occupied=(D.state==='descend'||D.state==='ascend'||D.state==='reverse')&&D.progress<.23;
 for(const [i,kit] of D.kits.entries()){
  if(!quiet){kit.peek=false;kit.wait=i?3.7:2;kit.lift=0;continue}
  kit.wait-=dt;
  if(kit.wait<=0){
   kit.peek=!kit.peek;
   kit.wait=kit.peek?bRand(2.4,4.6):bRand(3.5,8);
   kit.glance=bRand(.55,1.35);
  }
  kit.blink-=dt;
  if(kit.blink<-.1)kit.blink=bRand(2,5);
  if(kit.peek)kit.glance-=dt;
  if(kit.peek&&kit.glance<=0){kit.look=!kit.look;kit.glance=bRand(.8,2.2)}
  const target=kit.peek?(occupied?0:1):0;
  kit.lift+=clamp(target-kit.lift,-dt*(occupied?8:4),dt*(i?1.7:2.1));
 }
 D.delay-=dt;
 if(D.state==='home'){
  if(quiet&&D.delay<=0)oakTrip();
  return;
 }
 const alarm=Math.hypot(O.x+D.x-R.x,O.y+Math.max(0,D.y)-R.y)<23||!quiet;
 D.elapsed+=dt;
 if(alarm&&!D.returning){
  D.returning=true;
  if(D.state==='turn'&&D.after==='run')D.after='retreat';
  if(D.state==='run')D.run.brake=true;
 }
 switch(D.state){
 case 'descend':
  if(alarm){
   D.startPitch=D.pitch;D.rate=0;oakState('reverse');
   break;
  }
  oakClimb(dt);break;
 case 'reverse':
  D.pitch=D.startPitch-Math.PI*smst(D.elapsed/.28);
  if(D.elapsed>=.28){D.dir=1;D.pitch=-D.startPitch;oakState('ascend')}
  break;
 case 'ascend':oakClimb(dt);break;
 case 'pushOff':
  D.pitch=D.startPitch+(-.22-D.startPitch)*smst(D.elapsed/(D.elapsed+D.delay));
  if(D.delay<=0){D.duration=bRand(.54,.60);oakState('jumpDown')}
  break;
 case 'jumpDown':case 'jumpUp':oakLeap();break;
 case 'land':
  if(D.delay<=0){
   if(D.returning)oakReturn(alarm);else oakGround(1,false);
  }
  break;
 case 'turn':{
  const u=smst(D.elapsed/D.duration);
  D.turn=D.oldDir===D.newDir?1:Math.abs(1-2*u);
  D.dir=u<.5?D.oldDir:D.newDir;
  D.pitch=D.startPitch+(D.endPitch-D.startPitch)*u;
  if(u===1)oakState(D.after);
  break;
 }
 case 'retreat':oakReturn(true);break;
 case 'crouch':
  D.pitch=-.58*smst(D.elapsed/.18);
  if(D.elapsed>=.18){D.duration=bRand(.51,.58);oakState('jumpUp')}
  break;
 case 'run':oakRun(dt,alarm);break;
 case 'search':
  if(D.returning){oakReturn(true);break}
  // Toss ordinary oak leaves. The same leaves settle and react to wheels and wind.
  if(D.delay>D.sniff&&leaves.length<240&&Math.random()<dt*2.7){
   const x=O.x+D.x+2*motherScale*D.dir,y=O.y+D.y;
   leaves.push({x,y,gy:y,state:2,tt:0,vx:-D.dir*bRand(5,11),vy2:bRand(-5,5),
    hop:0,life:bRand(12,21),k:lkPick('oak',Math.random).id,rot:Math.floor(Math.random()*8),age:.2});
  }
  if(D.delay>0)return;
  if(D.index===D.route.length-1){D.carrying=true;oakState('collect',.53)}
  else oakGround(D.index+1,false);
  break;
 case 'collect':if(alarm||D.delay<=0)oakReturn(alarm);break;
 }
}

function drawForager(){
 const D=den,state=D.state;
 const climb=state==='ascend'||state==='descend'||state==='reverse';
 const air=state==='jumpDown'||state==='jumpUp';
 const low=state==='land'||state==='crouch'||state==='pushOff';
 const pose=climb?'climb':air||state==='run'||low?'bound':
  state==='search'&&D.delay>D.sniff?'dig':'watch';
 const frame=low?7:Math.floor((climb||air||state==='run'?D.phase*8:D.elapsed*(pose==='dig'?10:5)))%8;
 const x=Math.round(D.oak.x+D.x),y=Math.round(D.oak.y+D.y);
 if(D.z<11){
  ctx.fillStyle='rgba(29,20,10,.34)';ctx.beginPath();
  ctx.ellipse(x,y,(2.4-D.z*.1)*motherScale,.85*motherScale,0,0,TAU);ctx.fill();
 }
 if(pose==='dig'&&D.index===D.route.length-1){
  ctx.fillStyle='#653d1c';ctx.fillRect(x+D.dir*3*motherScale,y-2,2,2);
 }
 ctx.save();
 ctx.translate(x,Math.round(y-motherScale-D.z-D.hop));
 if(D.turn<.45){ctx.scale(motherScale,motherScale);drawSquirrelTurn(D)}
 else{
  ctx.scale(D.dir*(.56+.44*D.turn),low?.79:1);
  ctx.rotate(D.pitch);
  ctx.drawImage(squirrelFrame(pose,frame,D.carrying),-motherAnchor,-motherAnchor);
 }
 ctx.restore();
}
function queueSquirrels(list){
 const D=den,O=D.oak;
 if(!O?.ready||Math.abs(O.x-CAM.x-W/2)>W/2+110||Math.abs(O.y-CAM.y-H/2)>H/2+110)return;
 list.push([O.y+.1,{oakLife:drawKits}]);
 if(D.state!=='home')list.push([O.y+Math.max(.2,D.y),{oakLife:drawForager}]);
}
