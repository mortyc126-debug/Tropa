camera.position.set(-1.28,1.63,9.24);
let yaw=-.171,pitch=.022;
camera.rotation.order='YXZ';
const torch=new T.SpotLight(0xffedcc,0,19,.49,.79,1.65);
camera.add(torch,torch.target);torch.position.set(.13,-.17,-.09);torch.target.position.set(.02,-.04,-3);
let torchOn=false;
const hdr=renderer.extensions.has('EXT_color_buffer_float');
const rt=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(1,1)});
const fx=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
const U={frame:{value:rt.texture},depth:{value:rt.depthTexture},shadowTex:{value:null},
 pixel:{value:new T.Vector2()},world:{value:camera.matrixWorld},invP:{value:camera.projectionMatrixInverse},sunSpace:{value:light.shadow.matrix},cheap:{value:false}};
fx.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:U,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 #include <packing>
 varying vec2 v;
 uniform vec2 pixel;
 uniform mat4 world,invP,sunSpace;
 uniform sampler2D frame,depth,shadowTex;
 uniform bool cheap;
 float eye(vec2 uv){return -perspectiveDepthToViewZ(texture2D(depth,uv).r,.045,105.);}
 float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
 vec3 film(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){
  float d=eye(v);
  vec3 c=texture2D(frame,v).rgb;
  vec3 av=vec3(0.);
  for(int j=0;j<4;j++){
   vec2 offset=vec2(j==0?1.:j==1?-1.:0.,j==2?1.:j==3?-1.:0.);
   av+=texture2D(frame,v+offset*pixel*.83).rgb*.25;
  }
  c=mix(c,av,clamp(abs(lum(c-av))*1.6,.07,.45));
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  if(!cheap){
   float occl=0.;vec3 glow=vec3(0.);
   vec2 axis=vec2(cos(jitter*6.28),sin(jitter*6.28));
   for(int j=0;j<12;j++){
    float s=(float(j)+.5)/12.;
    axis=mat2(-.737,.675,-.675,-.737)*axis;
    vec2 p=axis*pixel;
    float dz=d-eye(v+p*(1.+s*min(36.,97./d)));
    occl+=smoothstep(.025,.18,dz)*(1.-smoothstep(.21,.98,dz));
    glow+=max(vec3(0.),texture2D(frame,v+p*(2.+s*16.)).rgb-.87);
   }
   c*=1.-occl*.062;
   c+=glow*.024;
   vec3 ray=(world*vec4((invP*vec4(v*2.-1.,1.,1.)).xyz,0.)).xyz;
   vec3 eyePos=world[3].xyz;
   float scatter=0.;
   for(int j=0;j<14;j++){
    vec3 loc=eyePos+ray*((float(j)+jitter)*min(d,23.)/14.);
    vec3 sp=(sunSpace*vec4(loc,1.)).xyz;
    if(all(greaterThan(sp,vec3(0.))) && all(lessThan(sp,vec3(1.)))){
     float q=unpackRGBAToDepth(texture2D(shadowTex,sp.xy));
     scatter+=step(sp.z,q);
    }
   }
   c+=vec3(1.,.72,.38)*scatter*min(17.,d)*.000135;
  }
  c*=vec3(1.025,1.,.991);
  c+=vec3(.001,.005,.011)*(1.-smoothstep(0.,.34,lum(c)));
  c=film(c*1.18); c=smoothstep(vec3(-.06),vec3(1.07),c)*.45+c*.55;
  c=mix(vec3(lum(c)),c,.90);
  c*=1.-.33*smoothstep(.12,.76,length(v-.5));
  gl_FragColor=vec4(c+(jitter-.5)*.004,1.);
  #include <colorspace_fragment>
 }`
})));
const particles=new T.BufferGeometry(),dust=new Float32Array(1260);
for(let i=0;i<dust.length;i+=3){dust[i]=R(-7,7);dust[i+1]=R(0,7);dust[i+2]=R(0,15)}
particles.setAttribute('position',new T.BufferAttribute(dust,3));
const motes=new T.Points(particles,new T.PointsMaterial({color:0xffe6ae,size:.016,opacity:.48,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
scene.add(motes);
const falling=new T.InstancedMesh(new T.CircleGeometry(.058,5),new T.MeshStandardMaterial({color:0xe37f18,side:T.DoubleSide}),42),tmp=new T.Object3D();
scene.add(falling);
let quality=0,scale=1,playing=false,time=0;
function resize(){
 const w=innerWidth,h=innerHeight;
 camera.aspect=w/h;camera.updateProjectionMatrix();
 let ratio=Math.min(devicePixelRatio,1.65,Math.sqrt((quality===2?2640000:quality===1?555000:1340000)/(w*h)))*(quality?1:scale);
 const W=Math.max(2,Math.round(w*ratio)),H=Math.max(2,Math.round(h*ratio));
 renderer.setSize(W,H,false);rt.setSize(W,H);U.pixel.value.set(1/W,1/H);
 U.cheap.value=quality===1||(!quality&&scale<.7);
}
function render(){
 for(let i=0;i<falling.count;i++){
  const t=time+i*84.2;
  tmp.position.set(6*sin(i*43)+.83*sin(t*.71),7-((t*.48)%7),8+6*cos(i*12)+.41*sin(t*.9));
  tmp.rotation.set(t*1.73,t*.74,t);tmp.scale.set(1,.66,1);tmp.updateMatrix();falling.setMatrixAt(i,tmp.matrix)
 }
 falling.instanceMatrix.needsUpdate=true;
 motes.position.set(.28*sin(time),.19*cos(time*.7),.12*sin(time*1.3));
 lamps.forEach(([l,k],i)=>l.intensity=k*(1+.04*sin(8*time+i)+.024*sin(time*19)));
 camera.rotation.set(pitch,yaw,0);
 renderer.setRenderTarget(rt);renderer.render(scene,camera);
 U.shadowTex.value=light.shadow.map.texture;
 renderer.setRenderTarget(null);renderer.render(fx,lens);
}
renderer.shadowMap.needsUpdate=true;resize();render();
$('load').remove();
const touch=matchMedia('(pointer:coarse)').matches;
if(touch)$('tips').textContent='Левый стик — идти　·　Проведите по экрану для осмотра';
let audioOn=true,ac,main,buffers={},steps=0;
function volume(){
 if(main)main.gain.setTargetAtTime(playing&&audioOn? .72 : 0,ac.currentTime,.11);
 $('audio').textContent='Звук · '+(audioOn?'вкл':'выкл')
}
function sound(){
 if(!window.AudioContext||!audioOn)return;
 if(ac){ac.resume();volume();return}
 ac=new AudioContext();main=ac.createGain();main.gain.value=0;main.connect(ac.destination);volume();
 for(const [name,data] of Object.entries(sounds)){
  const raw=atob(data.split(',')[1]),bytes=Uint8Array.from(raw,s=>s.charCodeAt(0));
  ac.decodeAudioData(bytes.buffer).then(buf=>{
   buffers[name]=buf;
   if(name==='wind_trees'||name==='birds'){
    const s=ac.createBufferSource(),g=ac.createGain();
    s.buffer=buf;s.loop=true;g.gain.value=name==='birds'?.32:.62;
    s.connect(g).connect(main);s.start();
   }
  }).catch(()=>{})
 }
}
function footstep(){
 if(!ac||!audioOn)return;
 const buf=buffers[abs(camera.position.x-rail(camera.position.z))<1.6?'gravel':'leaves'];
 if(!buf)return;
 const t=ac.currentTime,s=ac.createBufferSource(),g=ac.createGain();
 s.buffer=buf;s.playbackRate.value=R(.79,1.08);s.connect(g).connect(main);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.42,t+.018);g.gain.exponentialRampToValueAtTime(.001,t+.31);
 s.start(t,R(.2,buf.duration-.6),.39)
}
const keys=new Set(),stick={x:0,y:0};
let prev=0,lastScale=0,frames=0,walk=0,look=null,dragX,dragY,joy=null;
function pause(){
 if(!playing)return;playing=false;document.body.classList.remove('go');
 $('start').textContent='Продолжить　→';keys.clear();look=null;resetStick();volume();
 if(document.pointerLockElement)document.exitPointerLock();
}
function start(){
 if(playing)return;
 playing=true;document.body.classList.add('go');prev=lastScale=performance.now();frames=0;
 if(!touch)try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
 requestAnimationFrame(loop);sound();volume()
}
function rotate(dx,dy,rate=.0022){
 yaw-=dx*rate;pitch=max(-1.43,min(1.43,pitch-dy*rate))
}
function move(dx,dz){
 const p=camera.position;
 const blocked=(x,z)=>abs(x)>7.8||z<.15||z>16.5||blockers.some(o=>o.r?(x-o.x)**2+(z-o.z)**2<(o.r+.253)**2:abs(x-o.x)<o.a+.253&&abs(z-o.z)<o.b+.253);
 if(!blocked(p.x+dx,p.z))p.x+=dx;
 if(!blocked(p.x,p.z+dz))p.z+=dz
}
function loop(ms){
 if(!playing)return;
 const dt=min(.08,max(0,(ms-prev)/1000));prev=ms;time+=dt;
 const k=(a,b)=>Number(keys.has(a)||keys.has(b));
 const f=k('KeyW','ArrowUp')-k('KeyS','ArrowDown')-stick.y,side=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft')+stick.x;
 const dist=(keys.has('ShiftLeft')?3.9:2.28)*dt/max(1,Math.hypot(f,side));
 const p=camera.position,ox=p.x,oz=p.z;
 move((side*cos(yaw)-f*sin(yaw))*dist,(-f*cos(yaw)-side*sin(yaw))*dist);
 const delta=Math.hypot(p.x-ox,p.z-oz);steps+=delta;walk+=delta;
 if(steps>.79){steps%=.79;footstep()}
 const ty=ground(p.x,p.z)+1.63+.032*sin(walk*7.9)*min(1,delta*24)+.005*sin(time*1.9);
 p.y+=(ty-p.y)*min(1,dt*11);
 frames++;
 if(!quality&&ms-lastScale>1900){
  const fps=1000*frames/(ms-lastScale),old=scale;
  if(fps<26)scale=max(.54,scale-.16);else if(fps>53)scale=min(1,scale+.06);
  if(old!==scale)resize();frames=0;lastScale=ms;
 }
 render();requestAnimationFrame(loop)
}
function flashlight(){
 torchOn=!torchOn;torch.intensity=torchOn?20:0;
 $('lamp').textContent=torchOn?'Погасить':'Фонарь';
}
$('start').onclick=start;$('leave').onclick=pause;$('lamp').onclick=flashlight;
$('quality').onclick=()=>{
 quality=(quality+1)%3;scale=1;
 $('quality').textContent='Качество · '+['Авто','Низкое','Высокое'][quality];resize();render();
};
$('audio').onclick=()=>{audioOn=!audioOn;volume()};
onresize=()=>{resize();render()};
addEventListener('keydown',e=>{
 if(e.code==='Escape'){pause();return}
 if(!playing)return;
 if(e.code==='KeyF'&&!e.repeat)flashlight();
 if(e.code.startsWith('Arrow'))e.preventDefault();
 keys.add(e.code)
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&playing)pause()});
document.addEventListener('mousemove',e=>{if(playing&&document.pointerLockElement===canvas)rotate(e.movementX,e.movementY)});
canvas.onpointerdown=e=>{
 if(!playing){start();return}
 if(document.pointerLockElement)return;
 look=e.pointerId;dragX=e.clientX;dragY=e.clientY;canvas.setPointerCapture(look)
};
canvas.onpointermove=e=>{
 if(!playing||look!==e.pointerId||document.pointerLockElement)return;
 rotate(e.clientX-dragX,e.clientY-dragY,.004);
 dragX=e.clientX;dragY=e.clientY
};
canvas.onpointerup=canvas.onpointercancel=()=>look=null;
const pad=$('pad');
function resetStick(){joy=null;stick.x=stick.y=0;pad.firstChild.style.transform='none'}
function joystick(e){
 if(e.pointerId!==joy)return;
 const b=pad.getBoundingClientRect(),x=e.clientX-b.left-50,y=e.clientY-b.top-50,scale=max(35,Math.hypot(x,y));
 stick.x=x/scale;stick.y=y/scale;
 pad.firstChild.style.transform='translate('+stick.x*33+'px,'+stick.y*33+'px)'
}
pad.onpointerdown=e=>{joy=e.pointerId;pad.setPointerCapture(joy);joystick(e)};
pad.onpointermove=joystick;pad.onpointerup=pad.onpointercancel=resetStick;
