// Fixed portrait stage on desktop too. Observe actual wrapped rows on small
// screens, including when a parked bike changes the set of action buttons.
function fieldWidth(){return Math.min(innerWidth,Math.round(innerHeight*.61))}
const hudRows=new ResizeObserver(entries=>{
  for(const entry of entries){
    const lower=entry.target.classList.contains('bottom');
    const h=entry.target.offsetHeight;
    if(lower&&!paused)pitHudHeight=h;
    document.documentElement.style.setProperty(lower?'--hudH':'--topH',h+'px');
  }
});
for(const row of document.querySelectorAll('.hud'))hudRows.observe(row);
const settingsButton=$('bSettings');
settingsButton.onclick=()=>settingsButton.setAttribute('aria-expanded',document.body.classList.toggle('tuning'));
let restTime=0;
function wakeTrail(){
  if(restTime>=30)document.body.classList.remove('rest');
  restTime=0;
}
for(const ev of ['keydown','pointerdown','pointermove','wheel'])
  addEventListener(ev,wakeTrail,{capture:true,passive:true});
function restCamera(dt,snap){
  if(snap||paused||INTRO.on||DEV.on||busyBike()||R.v||STICK.on||KEYS.size||
      document.body.classList.contains('tuning'))wakeTrail();
  else restTime+=dt;
  if(restTime<30)return [0,0];
  document.body.classList.add('rest');
  const u=restTime-30,q=smst(u/5)*Math.min(W,H);
  return [q*.105*Math.sin(u*.165),q*.064*Math.cos(u*.165)]
}
