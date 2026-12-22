// Project each timber and bough onto the ground at the current sun angle.
function rangerShadowBounds(o,v){
 const model=o.sp.shadowModel;
 if(!model.extent){
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,h=0;
  const include=([x,n,z])=>{
   const u=x+T3S*n;
   x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,-n);y1=Math.max(y1,-n);h=Math.max(h,z);
  };
  for(const f of model.faces)for(const p of f.pts)include(p);
  for(const l of model.lines){include(l.a);include(l.b)}
  model.extent={x0,x1,y0,y1,h};
 }
 const {x0,x1,y0,y1,h}=model.extent,[sx,sy]=SUNV[v],x=Math.round(o.x),y=Math.round(o.y);
 return {left:x+Math.floor(x0+Math.min(sx*h,0))-3,right:x+Math.ceil(x1+Math.max(sx*h,0))+3,
  top:y+Math.floor(y0)-3,bottom:y+Math.ceil(y1+sy*h)+3};
}
function rangerShadow(o,v){
 const m=o.sp.shadowModel,[sx,sy]=SUNV[v],cv=document.createElement('canvas');
 const {left,right,top,bottom}=rangerShadowBounds(o,v);
 const dx=left-Math.round(o.x),dy=top-Math.round(o.y);
 cv.width=right-left;cv.height=bottom-top;
 const ctx=cv.getContext('2d');
 function vertex([x,n,z],first){
  const u=x+T3S*n+sx*z-dx,w=sy*z-n-dy;
  if(first)ctx.moveTo(u,w);else ctx.lineTo(u,w);
 }
 for(const {pts} of m.faces){
  ctx.beginPath();
  for(let i=0;i<pts.length;i++)vertex(pts[i],i===0);
  ctx.closePath();ctx.fill();
 }
 ctx.beginPath();
 for(const l of m.lines){vertex(l.a,true);vertex(l.b,false)}
 ctx.stroke();
 return {cv,dx,dy};
}
