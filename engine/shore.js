// The eastern skiff moves across the sand on two runners. Keep the same
// object, fitted collision boxes and draw order throughout the haul.
const skiff=OBJS.find(o=>o.id==='buhta/boat-1');
function stepSkiff(){
  if(!skiff)return;
  const o=skiff,h=DAY.h,land=smst((h-17.7)/.04)+1-smst((h-6.65)/.04);
  const target=o.W.oy+245+Math.round(86*land);
  if(o.y===target)return;
  // A time preset can cross a whole evening in a few frames. Don't pull
  // through either Roma or the bike even if the destination itself is free.
  const occupied=p=>p&&Math.abs(p.x-o.x)<42&&p.y>Math.min(o.y,target)-24&&p.y<Math.max(o.y,target)+24;
  if(occupied(R)||occupied(BIKE))return;
  const dy=target-o.y;
  bucketRemove(o);
  if(o.s1){
    shadowDirty(o);
    for(const box of o.solids){box[1]+=dy;box[3]+=dy;if(box.raw)box.oy+=dy}
  }
  o.y=target;o.wy+=dy;o._wk=o._lf=undefined;
  bucketAdd(o);
  if(o.s1)shadowDirty(o);
}
function skiffSand(cx,cy){
  if(!skiff||skiff.x<cx-25||skiff.x>cx+W+25)return;
  const ox=skiff.x,oy=skiff.W.oy;
  if(oy+331<cy||oy+268>cy+H)return;
  const h=DAY.h,back=1-smst((h-7.5)/4.3);
  const end=h<12?331:skiff.y;
  ctx.save();
  for(let y=oy+269;y<=end;y++){
    const wobble=Math.round(1.3*Math.sin((y-oy)*.096));
    for(const sign of [-1,1]){
      const x=ox+sign*13+wobble;
      if(matAt(x,y)!=='beach')continue;
      const grain=h2(x,y,SEED+280);
      ctx.globalAlpha=(.28+.36*grain)*(h<12?back:1);
      ctx.fillStyle='#63412a';ctx.fillRect(x,y,grain<.3?1:2,1);
      ctx.fillStyle='#ecd8a5';ctx.fillRect(x-1,y,1,1);
      if(grain>.8){ctx.fillStyle='#ab8053';ctx.fillRect(x+2,y,2,1)}
    }
  }
  ctx.restore();
}
