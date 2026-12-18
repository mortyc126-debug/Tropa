const T=THREE,$=s=>document.getElementById(s),canvas=$('view'),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x);
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
const scene=new T.Scene(), camera=new T.PerspectiveCamera(63,1,.045,105);
scene.add(camera);scene.background=C(0xf6d9ac);scene.fog=new T.FogExp2(0xb9c3c4,.034);
let seed=39029;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),R=(a,b)=>a+rand()*(b-a),pick=a=>a[Math.floor(rand()*a.length)],pi=Math.PI,tau=pi*2,{sin,cos,pow,abs,sqrt,max,min}=Math;
const textures={};
await Promise.all(Object.entries(assets).map(async([name,data])=>{
 const img=new Image();img.src=data;await img.decode();
 const tex=new T.Texture(img);tex.wrapS=tex.wrapT=T.RepeatWrapping;
 if(name.endsWith('diff'))tex.colorSpace=T.SRGBColorSpace;
 tex.anisotropy=4;tex.needsUpdate=true;textures[name]=tex;
}));
const M={};
function mat(id,name,col,normal=.7,opts={}){
 const m=new T.MeshStandardMaterial({roughness:.88,color:col,vertexColors:true,...opts});
 if(name){m.map=textures[name+'_diff'];m.normalMap=textures[name+'_nor_gl']||null;m.normalScale.set(normal,normal)}
 return M[id]=m;
}
mat('stone','rock_face_03',0xdcdfeb,1.3);mat('moss','mossy_rock',0xb1b68c,1.05);
mat('timber','rough_wood',0xe8c097,.93);
mat('bark','pine_bark',0xa08470,.94);
mat('iron','rust_coarse_01',0xaaaeb8,.72,{metalness:.25,roughness:.57});
mat('rust','rust_coarse_01',0xf1dfd4,.9,{metalness:.12,roughness:.68});
mat('trim',null,0xa9a399,0,{metalness:.55,roughness:.4});
mat('plain',null,0xffffff);mat('earth','forest_ground_04',0xcfc3b4,.86);
M.earth.onBeforeCompile=s=>{
 s.uniforms.leaf={value:textures.dry_decay_leaves_diff};s.uniforms.leafN={value:textures.dry_decay_leaves_nor_gl};
 s.fragmentShader='uniform sampler2D leaf,leafN;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float blend=smoothstep(.15,.83,vColor.g+(texture2D(leaf,vMapUv*1.6).r-.23)*.9);
 diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(leaf,vMapUv*1.6).rgb*vec3(.97,.82,.59),blend);`).replace('#include <color_fragment>','diffuseColor.rgb*=vColor.r;').replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replace('texture2D( normalMap, vNormalMapUv )','mix(texture2D(normalMap,vNormalMapUv),texture2D(leafN,vNormalMapUv*1.6),blend)'));
};
M.iron.color.multiplyScalar(2.4); M.rust.color.multiplyScalar(2.1);M.trim.color.multiplyScalar(1.8);M.timber.color.multiplyScalar(1.32);
const light=new T.DirectionalLight(0xffdaa0,4.7);light.position.set(-16,14,10);light.target.position.set(0,0,3);scene.add(light,light.target);
light.castShadow=true; Object.assign(light.shadow.camera,{left:-16,right:16,top:15,bottom:-15,near:.2,far:54});
light.shadow.mapSize.set(2048,2048);light.shadow.normalBias=.021;light.shadow.bias=-.0002;
scene.add(new T.HemisphereLight(0xc0dcff,0xaf9890,2.05));
const batches={},blockers=[];
const rect=(x,z,a,b)=>blockers.push({x,z,a,b}), circle=(x,z,r)=>blockers.push({x,z,r});
const Y=V(0,1,0),white=C(0xffffff);
function batch(id){
 return batches[id]??={positions:[],normals:[],uv:[],colors:[],index:[]}
}
function vertex(b,x,y,z,n,u,v,c,ao=1){
 if(!Number.isFinite(x+y+z+n.x+n.y+n.z+u+v+ao))throw Error("Invalid vertex "+[x,y,z,u,v,ao]);
 b.positions.push(x,y,z);b.normals.push(n.x,n.y,n.z);b.uv.push(u,v);b.colors.push(c.r*ao,c.g*ao,c.b*ao)
}
function finish(){
 for(const [id,b] of Object.entries(batches)){
  let g=new T.BufferGeometry();
  for(const [name,data,size] of [['position',b.positions,3],['normal',b.normals,3],['uv',b.uv,2],['color',b.colors,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
  g.setIndex(b.index);
  let o=new T.Mesh(g,M[id]);o.receiveShadow=true;o.castShadow=!['earth','grass','debris','far','fern','pine'].includes(id);scene.add(o);delete batches[id]
 }
}
const unit=new T.BoxGeometry(),cylinders={};
function add(g,id,pos,q,scale,color=0xffffff,uvScale=1,axis='y'){
 const b=batch(id),base=b.positions.length/3,{position:p,normal:n,uv}=g.attributes,c=C(color),off=rand(),ov=rand();
 const a=V(),d=V();
 for(let i=0;i<p.count;i++){
  a.fromBufferAttribute(p,i).multiply(scale);d.fromBufferAttribute(n,i);
  let u,v;
  if(g===unit){
   u=d.x?a.z:a.x;v=d.y?a.z:a.y;
   if(axis!=='x')[u,v]=[v,u];
  }else{u=uv.getX(i)*scale.x*pi;v=uv.getY(i)*scale.y}
  a.applyQuaternion(q).add(pos);d.applyQuaternion(q);
  const occ=max(.12,min(1,.38+(a.y-ground(a.x,a.z))*1.5))*(a.z<-.4?max(.09,1+a.z*.26):1);
  vertex(b,a.x,a.y,a.z,d,off+u*uvScale,ov+v*uvScale,c,occ)
 }
 for(const i of g.index.array)b.index.push(base+i)
}
function box(id,x,y,z,w,h,d,col=0xffffff,ax=0,ay=0,az=0,uv=.72){
 const q=new T.Quaternion().setFromEuler(new T.Euler(ax,ay,az,'YXZ'));
 add(unit,id,V(x,y,z),q,V(w,h,d),col,uv,w>h?'x':'y')
}
function beam(id,a,b,w,d,color){
 const dir=b.clone().sub(a), L=dir.length();
 add(unit,id,a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(Y,dir.normalize()),V(w,L,d),color,.67)
}
function rod(id,a,b,r,c=0xffffff,n=10,taper=1){
 const dir=b.clone().sub(a),L=dir.length(),key=n+'_'+taper;
 const g=cylinders[key]??=new T.CylinderGeometry(taper,1,1,n);
 add(g,id,a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(Y,dir.normalize()),V(r,L,r),c,id==='bark'?.38:1.3)
}
function wire(points,r,id='iron',c=0xffffff){
 const g=new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length*4,r,6,false);
 add(g,id,V(),new T.Quaternion(),V(1,1,1),c)
}
function lineZ(x,y,z,r,len,c){rod('iron',V(x,y,z),V(x,y,z+len),r,c,6)}
function ground(x,z){
 const wave=.087*sin(1.13*x+.2*z)*cos(z*.78)+.044*sin(2.13*z+x)*cos(3*x)+.016*sin(7*x+1.6*z);
 return (wave+.042*(abs(x)-2)+max(0,abs(x)-6)*.23+max(0,z-13)*.11)*min(1,max(0,(abs(x)-1.9)*.39),max(0,(abs(x-rail(z))-1)*.86))+.008*sin(x*11+z)*cos(z*9);
}
function rail(z){return z<0?0:z<7?.068*z*z:3.332+(z-7)*.952}
