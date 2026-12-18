// A stone basin with a carved acorn foot and a copper lip.
PF.birdbath=()=>{
 const s=new Spr(40,37),stone=[144,128,100],shadow=[76,64,50],rim=[216,196,142];
 s.ell(20,30,12,5,shadow);s.ell(20,29,11,4,stone);
 s.ell(20,27,8,3,rim);s.ell(20,26,7,3,shadow);
 s.rect(16,14,24,26,shadow);s.rect(16,14,21,25,stone);
 s.line(17,17,17,25,rim);s.line(20,18,20,25,[183,158,104]);
 s.ell(20,20,6,2,[113,95,61]);s.ell(20,19,6,1,rim);
 s.ell(20,12,14,7,shadow);s.ell(19,11,13,6,stone);
 s.ell(20,10,16,6,[58,87,74]);s.ell(20,9,16,6,rim);
 s.ell(20,9,14,5,[61,76,65]);s.ell(20,10,13,4,[68,132,142]);
 s.ell(18,10,10,3,[108,168,173]);s.line(10,9,16,9,[212,233,205]);
 for(const x of [6,9,27,30])s.ell(x,30+x%3,3,2,[98,104,41]);
 s.outline();return {s,ax:20,ay:31,solids:[[-11,-6,11,3]]};
};
const bowl=PLACES.koltso.objects.find(o=>o.p==='birdbath');
const bathBirds=[{side:-1,flight:0,delay:1},{side:1,flight:0,delay:2.6}];
function stepBathBirds(dt){
 const w=PLACES.koltso.W;
 if(!w)return;
 const d=Math.hypot(R.x-w.ox-bowl.x,R.y-w.oy-bowl.y);
 for(const b of bathBirds){
  if(d<(b.side<0?34:27)||WX.rain>.35||LT.day<.41)b.wait=b.delay;
  else if(d>43)b.wait=Math.max(0,(b.wait||0)-dt);
  b.flight=clamp(b.flight+dt*(b.wait?1.12:-.79),0,1);
 }
}
function drawBathBirds(){
 const w=PLACES.koltso.W;
 if(!w)return;
 const x=w.ox+bowl.x,y=w.oy+bowl.y-21;
 if(x<CAM.x-150||x>CAM.x+W+150||y<CAM.y-8||y>CAM.y+H+150)return;
 for(const b of bathBirds){
  const k=b.flight,s=b.side,phase=(t+b.delay)%4.4;
  if(k>=1)continue;
  const u=Math.round(x+s*(13+k*104)),v=Math.round(y-3-k*114-18*Math.sin(k*3.14));
  const dip=k===0&&phase<.63;
  const dot=(i,j,c,width=1)=>{ctx.fillStyle=c;ctx.fillRect(u+i*s-(s<0?width-1:0),v+j,width,1)};
  const ink='#29242a',wing=s<0?'#687c91':'#976449';
  dot(3,-2,ink,4);dot(-2,1,ink,5);dot(-2,-3,wing,4);dot(-1,-4,ink,3);
  dot(-3,0,s<0?"#f6ce46":"#cd5425",5);
  dot(2,-1,ink,4);dot(-2,0,ink,5);dot(-2,-1,wing,5);dot(-1,-2,wing,3);
  dot(-2,0,s<0?'#ffd55d':'#ed8739',3);
  const a=dip?0:-4;
  dot(-4,a-1,ink,3);dot(-4,a,ink,3);dot(-4,a+1,ink,3);dot(-4,a+1,'#eee4c6',2);dot(-3,a,'#fff6dc');dot(-5,a+1,'#eeb353');
  if(k>0)dot(0,Math.sin(t*35)>0?-3:1,wing,4);
  if(!k&&phase<1.4){
   const r=Math.floor(phase*3);
   dot(-6-r,2,'#d7f0dc',2);dot(-6+r,3,'#b6e3df',2);
  }
 }
}
