// Nearest terrace on each side of the spiral. d increases downhill.
// Fade both ends to avoid a seam where the spiral meets the level paths.
function hillBank(r,angle,outer){
 const pitch=359/turn, step=pitch*2*Math.PI;
 const base=hillOuter+angle*pitch+(outer?62:-57);
 return base+Math.round((r-base)/step)*step;
}
function bankWeight(center,outer){
 return smst((center-(outer?76:109))/43)*smst((429-center)/49);
}

// Squeeze the height contours into the banks. This leaves the grade along
// the riding line unchanged and flattens the landings above and below.
function terraceRadius(r,angle){
 for(const outer of [true,false]){
  const center=hillBank(r,angle,outer),d=r-center;
  if(Math.abs(d)<39){
   const strength=bankWeight(center,outer);
   return r+strength*9*Math.sin(d*Math.PI/39);
  }
 }
 return r;
}

// Baked with the ground once per tile, before natural leaf litter and shadows.
function hillSurface(c,x,y){
 const w=PLACES.koltso.W;
 if(!w)return c;
 const X=x-w.ox-hillX,Y=y-w.oy-hillY,r=Math.hypot(X,Y);
 if(r>480)return c;
 const angle=Math.atan2(Y,X);
 const level=1-smst((r-73)/360);
 const haze=1-smst((r-405)/75);
 const light=1+(-.16+.26*level)*haze;
 let red=c[0]*light+9*level,green=c[1]*light+8*level,blue=c[2]*light+10*(1-level)*haze;
 for(const outer of [true,false]){
  const center=hillBank(r,angle,outer),d=r-center;
  if(d< -35||d>52)continue;
  const weight=bankWeight(center,outer);
  if(!weight)continue;
  const grain=h2(x,y,397),side=Math.sin(angle),sun=-.54*Math.cos(angle)-.84*side;
  const ridge=(vn(X*.035,Y*.035,631)-.5)*16+(vn(X*.14,Y*.14,381)-.5)*5;
  const width=(outer?23:14)*(1+.47*side)*(.72+.5*vn(X*.02,Y*.02,318))*weight;
  const a=d-ridge+width*.48+grain*1.7, toe=a-width;
  if(a< -10||toe>22)continue;
  const turf=vn(X*.16,Y*.16,72), roots=vn(X*.32,Y*.13,173);
  const lip=1.6+roots*4+turf*3;
  const fade=weight*smst((a+10)/8);
  let R,G,B;
  if(a<lip){
   const edge=smst((a+10)/9);
   const v=1.12+.25*edge+.25*sun;
   const lush=smst((a+3)/5);
   R=red*v*(1-lush)+(125+grain*45+sun*26)*lush;
   G=green*v*(1-lush)+(123+grain*36+sun*27)*lush;
   B=blue*v*(1-lush)+(47+grain*19+sun*10)*lush;
   if(a>lip-2){R*=.55;G*=.57;B*=.56}
  }else if(toe<0){
   const depth=(a-lip)/(width-lip);
   const vein=vn(X*.08+Y*.04,Y*.1,561), crack=vn(X*.2,Y*.19,766);
   const slab=Math.floor((a+4*vein+2*crack)/5);
   const v=(.72+sun*.21)*(.51+.49*smst((a-lip)/4))*(1-.38*depth*depth);
   const line=(a+4*vein+2*crack)%5;
   const tone=(107+grain*35+vein*49+((slab%2)?12:-13))*(crack<.18?.57:1)*(line<.9?.64:1);
   const rock=smst((vein-.38)*4);
   R=tone*v;G=R*(.60+.28*rock);B=R*(.36+.40*rock);
   if(roots>.68&&depth<.6){G+=16;R*=.83}
  }else{
   const f=.4+.6*smst(toe/(12+7*side+5*turf));
   R=red*f;G=green*f;B=blue*f;
  }
  red+=(R-red)*fade;green+=(G-green)*fade;blue+=(B-blue)*fade;
 }
 return [red,green,blue];
}
