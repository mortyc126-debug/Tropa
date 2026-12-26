"""Shared by the individual scene and the continuous world."""

def blocks(rep, local):
    # Retain the normal shadow cache and include the back of each stone in tile bounds.
    rep("const c = castShadowV(o.mask, o.mw", "const c = o.sp?.boxBase ? boxShadow(o,v) : castShadowV(o.mask, o.mw")
    rep("function shadowBounds(o, v) {", """function shadowBounds(o, v) {
  if (o.sp?.boxBase) {
    const {cv,dx,dy}=objShadow(o,v), left=Math.round(o.x)+dx, top=Math.round(o.y)+dy;
    return {left,top,right:left+cv.width,bottom:top+cv.height};
  }""")
    rep("path.ellipse(x, y, rx, Math.max(1.6, rx * .42), 0, 0, Math.PI * 2);", """if(o.sp?.boxBase){
        const {l,r,depth}=o.sp.boxBase, back=depth*o.sp.boxBase.shear;
        path.moveTo(x+l-1,y+1); path.lineTo(x+r+1,y+1);
        path.lineTo(x+r+1+back,y-depth-1); path.lineTo(x+l-1+back,y-depth-1);
        path.closePath();
      }else path.ellipse(x, y, rx, Math.max(1.6, rx * .42), 0, 0, Math.PI * 2);""")
