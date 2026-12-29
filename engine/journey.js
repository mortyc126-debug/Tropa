// Only the caretaker can issue a bicycle. A parked frame is always the
// rider model that finished the dismount, including its crank and tilt.
let BIKE=null, ACTK='', issued=!R.foot, caretakerTalk=false, noticeUntil=0;
const busyBike=()=>!!(R.dm||R.offReq||R.mountReq);
function clearControls(){
  KEYS.clear();REVHOLD=false;STICK.on=false;STICK.id=-1;
  STICK.dx=STICK.dy=0;elStick.hidden=true;
  R.handBrake=false;
}
function announce(text){
  noticeUntil=t+3;
  elHint.hidden=false;elHintN.textContent='Велосипед';elHintT.textContent=text;
}
function hasGround(x,y){
  const m=matAt(x,y);
  return m!=='lake'&&m!=='river'&&m!=='pond'&&m!=='weir'&&m!=='brook'&&!walkHole(x,y);
}
function landingClear(x,y,ranges){
  if(blocked(x,y,FOOT.rad,ranges)||!hasGround(x,y))return false;
  const r=FOOT.rad;
  return hasGround(x+r,y)&&hasGround(x-r,y)&&hasGround(x,y+r)&&hasGround(x,y-r);
}
function frameSegment(x,y,a){
  const u=Math.sin(a),v=-Math.cos(a);
  return [x-u*7.5,y-v*7.5,x+u*12,y+v*12,1.65];
}
function parkingPlan(x,y,yi){
  const a=yi*YSTEP*D2R,u=Math.cos(a),v=Math.sin(a),ranges=[];
  const front=stDefaultSide(yi),choices=[];
  for(const fs of [front,-front]){
    const [dx,dy]=dmFeet(yi,fs);
    if(Math.abs(dx*u+dy*v)<=FOOT.rad+1.65)continue;
    let ok=true;
    for(let i=1;i<=6;i++){
      if(!landingClear(x+dx*i/6,y+dy*i/6,ranges)){ok=false;break}
    }
    if(!ok)continue;
    // The landing must clear the parked frame. Keep a continuous
    // outward corridor, allowing diagonal exits along a wall or a gate.
    let exit=false;
    for(const angle of [0,.55,-.55,1.12,-1.12,1.57,-1.57]){
      const ex=fs*Math.cos(a+angle),ey=fs*Math.sin(a+angle);
      let i=1;
      for(;i<=11;i++)if(!landingClear(x+dx+ex*i,y+dy+ey*i,ranges))break;
      if(i>11){exit=true;break}
    }
    if(!exit)continue;
    // Probe the opposite side at the saddle and bars. Only a fixed support
    // can hold the bicycle. Never lean it towards the rider's landing.
    let tilt=0;
    for(let d=2.5;d<=5.5&&!tilt;d+=.5){
      for(const f of [-2,1,6]){
        const support=blocked(x+v*f-fs*u*d,y-u*f-fs*v*d,.4,ranges);
        if(!support)continue;
        if(CROWN_R[support.t]||support.sp?.drip||/fence|house|lodge|shed|wall/i.test(support.p||''))
          tilt=-fs*Math.round(Math.asin((d-.4)/15)*180/Math.PI);
        break;
      }
    }
    if(tilt){
      // A trunk at the saddle may be a useful prop, but do not lean the
      // handlebar or frame across a second object or over a bank.
      const lean=Math.sin(tilt*D2R);
      for(const f of [-6,-3,0,4,8,11]){
        const d=lean*(f===11?9:13);
        const px=x+v*f+u*d,py=y-u*f+v*d;
        if(!hasGround(px,py)||blocked(px,py,.16,ranges)){tilt=0;break}
      }
    }
    choices.push({fs,tilt,yi});
  }
  return choices.find(c=>c.tilt)||choices[0]||null;
}

PF.riderbike=({key})=>{
  const c=SPR_ST.get(key),s=new Spr(RW,RH);
  if(c)s.d.set(c.getContext('2d').getImageData(0,0,RW,RH).data);
  return {s,ax:ROXS,ay:ROYS,solids:[]};
};
function offStep(){
  R.v=0;R.walk=false;R.autoRev=0;STAND.gt=3;STAND.gp=0;
  if(STAND.k!==ST_N||STAND.go||STAND.g)return;
  const {yi,f0}=STAND;
  if(!dmReady(yi,f0)){stWantD(yi,f0,true);return}
  R.offReq=false;
  const check=parkingPlan(R.x,R.y,yi);
  if(!check||check.fs!==R.park.fs){
    R.park=null;announce('Здесь тесно. Отъедь на свободное место.');return;
  }
  R.dm={k:'off',t:0,yi,f0,fs:R.park.fs};
}
function mountPoint(){
  const o=BIKE;
  if(!o||Math.hypot(o.x-R.x,o.y-R.y)>17)return null;
  const [dx,dy]=dmFeet(o.params.yi,o.params.fs);
  const x=o.x+dx,y=o.y+dy,dist=Math.hypot(x-R.x,y-R.y);
  const steps=Math.max(1,Math.ceil(dist)),ranges=[];
  for(let i=1;i<=steps;i++)
    if(!landingClear(R.x+(x-R.x)*i/steps,R.y+(y-R.y)*i/steps,ranges))return null;
  return {x,y,dist};
}
function mountTry(dt=0){
  const o=BIKE,pt=mountPoint();
  if(!pt){R.mountReq=false;AUTOW=null;R.mwT=0;return}
  const P=o.params;
  R.mountReq=true;
  if(!dmReady(P.yi,P.f0)||!stReady(P.yi,P.f0)){
    if(!SQ.length)stWant(P.yi,P.f0);
    return;
  }
  if(pt.dist>1.3){
    R.mwT=(R.mwT||0)+dt;
    if(R.mwT>3){AUTOW=null;R.mountReq=false;R.mwT=0;return}
    AUTOW=[(pt.x-R.x)/pt.dist,(pt.y-R.y)/pt.dist,pt.dist<4 ? .32 : .65];
    return;
  }
  AUTOW=null;R.mwT=0;R.mountReq=false;R.xf=null;
  o.gone=true;BQ.remove(o);bucketRemove(o);shadowDirty(o);
  const k=OBJS.indexOf(o);if(k>=0)OBJS.splice(k,1);
  BIKE=null;
  Object.assign(R,{foot:false,x:o.x,y:o.y,yi:P.yi,li:0,psi:P.yi*YSTEP*D2R,v:0,steer:0,walk:false,autoRev:0,f:P.f0});
  RORDER=null;
  Object.assign(STAND,{k:ST_N,go:0,yi:P.yi,f0:P.f0,t:0,w:0,g:null,gp:0,gt:3,m:0,mt:0});
  R.dm={k:'on',t:0,yi:P.yi,f0:P.f0,fs:P.fs};
}
function stepDM(dt){
  const D=R.dm;
  R.v=0;
  const u=clamp((D.t+dt)/DMDUR,0,1),j=Math.round((D.k==='off'?u:1-u)*DM_N);
  const pose=j?SPR_ST.get(stKey(D.yi,D.f0,'d'+j)):stGet(ST_N);
  if(!pose){stWant(D.yi,D.f0);return}
  D.t+=dt;STAND.cv=pose;
  if(u<1)return;
  R.dm=null;
  if(D.k==='off'){
    const key=stKey(D.yi,D.f0,'pb');
    const b=addPrefab('bike-own','riderbike',R.x,R.y,{key,yi:D.yi,f0:D.f0,fs:D.fs},'world');
    b.caps=[frameSegment(b.x,b.y,D.yi*YSTEP*D2R)];
    bucketAdd(b);while(!stage2(b));BIKE=b;
    R.xf={cv:pose,ax:ROXS,ay:ROYS,x:R.x,y:R.y,t:0,k:'hold'};
    const [ox,oy]=dmFeet(D.yi,D.fs);
    R.x+=ox;R.y+=oy;R.hd16=Math.round(R.psi/TAU*HDIRS+HDIRS)%HDIRS;
    R.foot=true;R.gp=0;R.settle=false;R.ia='idle';R.it=1.5;
    Object.assign(STAND,{k:0,go:0,cv:null});
  }else Object.assign(STAND,{k:ST_N,go:0,cv:stGet(ST_N)});
  ACTK='';heroActHud();
}
function heroActNow(){
  if(paused||INTRO.on||busyBike())return null;
  if(!R.foot)return Math.abs(R.v)<2&&!R.walk?{k:'off',t:'Слезть с велосипеда'}:null;
  if(BIKE)return mountPoint()?{k:'mount',t:'Сесть на велосипед'}:null;
  if(issued)return null;
  const w=NPCS.find(n=>n.id==='warden');
  if(w&&Math.hypot(w.x-R.x,w.y-R.y)<23)
    return caretakerTalk?{k:'accept',t:'Взять велосипед'}:{k:'talk',t:'Поговорить со смотрителем'};
  return null;
}
function heroAct(){
  const a=heroActNow();if(!a)return;
  if(a.k==='off'){
    const yi=STAND.k?STAND.yi:R.yi;
    const plan=parkingPlan(R.x,R.y,yi);
    if(!plan){announce('Здесь не сойти. Отъедь на свободное место.');return}
    R.park=plan;R.offReq=true;R.v=0;R.autoRev=0;R.walk=false;R.steer=0;
    stWant(yi,STAND.k?STAND.f0:R.f);
  }else if(a.k==='mount'){
    R.v=0;mountTry();
  }else if(a.k==='talk'){
    caretakerTalk=true;noticeUntil=0;
    const w=NPCS.find(n=>n.id==='warden');
    w.wait=Math.max(w.wait,14);
  }else if(a.k==='accept'){
    // Hand the same old teal bike over in open space beside the warden.
    let facing=null;
    for(const deg of [180,90,270,0,135,225,45,315]){
      const psi=deg*D2R;
      if(!bikeBlocked(R.x,R.y,psi)&&parkingPlan(R.x,R.y,Math.round(deg/YSTEP)%NY)){facing=deg;break}
    }
    if(facing===null){announce('Отойди чуть в сторону, чтобы поставить велосипед.');return}
    issued=true;caretakerTalk=false;noticeUntil=0;
    Object.assign(R,{foot:false,psi:facing*D2R,yi:Math.round(facing/YSTEP)%NY,v:0,steer:0,walk:false,autoRev:0,li:0});
    RORDER=null;
  }
  ACTK='';heroActHud();hintUpdate();
}
function heroActHud(){
  const a=heroActNow(),k=a?.k||'-';
  if(k===ACTK)return;
  ACTK=k;
  const b=$('bAct');b.hidden=!a;
  if(a)b.innerHTML=a.t+' <b>E</b>';
  $('bBack').hidden=R.foot||busyBike();
  $('bBrake').hidden=R.foot||busyBike();
}
