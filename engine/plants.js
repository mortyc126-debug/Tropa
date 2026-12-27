// Append a second message type to the existing tree worker. The worker already
// contains the generators and Spr. Use the same pose selection as the game.
function plantWorkerSource() {
  return `
const swayU = ${swayU}, smst = ${smst}, SE = ${JSON.stringify(SE)};
const distinctPose = ${distinctPose};
(${installWildPlants})();
(${installPlantHandler})(${uniquePlantFrame}, ${cropPoses});
`;
}

function cropPoses(frames) {
  let left = Infinity, top = Infinity, right = -1, bottom = -1;
  for (const f of frames) {
    const [x0, y0, x1, y1] = f.bbox();
    if (x1 < 0) continue;
    left = Math.min(left, x0); top = Math.min(top, y0);
    right = Math.max(right, x1); bottom = Math.max(bottom, y1);
  }
  return { dx:left, dy:top, frames:frames.map(f => f.cropTo(left, top, right, bottom)) };
}

function installPlantHandler(makePose, crop) {
  const treeMessage = self.onmessage;
  self.onmessage = event => {
    const job = event.data;
    if (!job.plant) return treeMessage(event);
    try {
      const poses = [];
      for (let k = 0; k < NF; k++) poses.push(makePose(job, k, poses));
      const {dx, dy, frames} = crop(poses);
      const data = frames.map(f => f.d);
      self.postMessage({plant:job.plant, dx, dy, w:frames[0].w, h:frames[0].h, data},
        data.map(d => d.buffer));
    } catch (error) {
      self.postMessage({plant:job.plant, error:String(error)});
    }
  };
}

// A result belongs to one object instance. A region can disappear and be
// re-created with the same map IDs while the previous job is still running.
function createPlantJobs(queue) {
  const types = new Set(['barebush', 'grass', 'fern', 'reed', 'rosehip']);
  const jobs = new Map();
  let serial = 0, completed = 0, failed = 0, cancelled = 0;
  function submit(o, workers) {
    if (!types.has(o.t) || o.localPlant || !o.g?.frames || o.g.cs || o.g.frames.length) return false;
    let worker;
    for (const w of workers) {
      if (!w.dead && w.busy < 2 && (!worker || w.busy < worker.busy)) worker = w;
    }
    if (!worker) return false;
    const plant = ++serial;
    try {
      worker.postMessage({plant, type:o.t, seed:o.seed, hint:o.hint});
    } catch {
      failed++;
      o.localPlant = true;
      return false;
    }
    worker.busy++;
    jobs.set(plant, {o, worker});
    o.plantJob = plant;
    o.waiting = true;
    return true;
  }
  function finish(msg) {
    const job = jobs.get(msg.plant);
    if (!job) return;
    jobs.delete(msg.plant);
    const o = job.o;
    o.plantJob = 0;
    o.waiting = false;
    if (msg.error) {
      o.localPlant = true;
      failed++;
    } else {
      o.g.frames = msg.data.map(d => new Spr(msg.w, msg.h, d));
      o.g.crop = {dx:msg.dx, dy:msg.dy};
      completed++;
    }
    // Canvas upload, lighting and collision masks stay in the frame budget.
    queue.resume(o);
  }
  function cancel(o) {
    if (jobs.delete(o.plantJob)) cancelled++;
    o.plantJob = 0;
    o.waiting = false;
  }
  function failWorker(worker) {
    for (const [plant, job] of jobs) if (job.worker === worker) finish({plant, error:true});
  }
  function stats() { return {pending:jobs.size, completed, failed, cancelled}; }
  return {submit, finish, cancel, failWorker, stats};
}

// Keep the existing grass collision/brush response. The same generator and
// fixed anchor are used for the rest pose, the worker and synchronous fallback.
function installWildPlants() {
  const ordinary=MAKERS.grass;
  const green=[[50,53,25],[74,79,31],[100,103,41],[144,134,54]];
  const straw=[[74,49,26],[119,82,35],[163,119,53],[196,158,88]];
  const russet=[[74,39,24],[118,52,29],[157,72,37],[189,107,56]];
  const rush=[[39,49,23],[55,76,34],[89,106,47],[133,138,69]];
  const mauve=[[82,45,54],[114,59,71],[162,86,103],[199,136,135]];
  MAKERS.grass=(r,seed,hint,sw=0)=>{
    const kind=hint?.herb;
    if(!kind)return ordinary(r,seed,hint,sw);
    const s=new Spr(37,29),ax=18,ay=27;
    const dot=(x,y,c)=>s.set(ax+x,ay-y,c);
    const wet=kind==='rush'||kind==='cattail',dry=kind==='oats'||kind==='umbel';
    const pal=wet?rush:dry?straw:kind==='dock'?russet:green;
    const aspect=.74+r()*.36;
    // Keep roots fixed. Stems bend most at the top and the seed heads
    // follow their tips without changing the random sequence between frames.
    const tip=(x,h,lean,y)=>x+lean*y/h+sw*2.65*(y/h)**2;
    const blades=wet?12:kind==='heather'?9:6;
    for(let i=0;i<blades;i++){
      const x=r()*7-3.5,h=Math.round((3+r()*(wet?10:4))*aspect);
      const lean=(i%2?1:-1)*(1+r()*4),col=r()<.2?straw:pal;
      for(let y=0;y<=h;y++){
        const u=tip(x,h,lean,y);
        dot(u,y,col[y<2?0:y<h*.62?1:2]);
        if(y>1&&y<h-1&&i%3===0)dot(u+1,y,col[1]);
      }
    }
    const stems=kind==='rush'?0:kind==='heather'?6:kind==='cattail'?2:3+Math.floor(r()*2);
    for(let i=0;i<stems;i++){
      const x=r()*5-2.5,lean=1.6*x+r()*2-1;
      const h=Math.round((kind==='cattail'?15:kind==='heather'?6:10)*aspect+r()*3);
      for(let y=1;y<=h;y++){
        const u=tip(x,h,lean,y);
        dot(u,y,pal[y<3?0:y>h*.55?2:1]);
        if(!dry&&!wet&&y%3===1&&y<h-2){
          const dir=(y+i)%2?1:-1;
          dot(u+dir,y,pal[1]);dot(u+2*dir,y+1,pal[2]);dot(u+dir,y+1,pal[2]);
        }
      }
      const u=tip(x,h,lean,h),dir=lean<0?-1:1;
      if(kind==='cattail'){
        for(let j=0;j<5;j++){
          dot(u,j+h,russet[0]);dot(u+1,j+h,j===4?straw[2]:straw[1]);
        }
        dot(u,h+5,straw[3]);
      }else if(kind==='umbel'||kind==='tansy'){
        const bloom=kind==='tansy'?[212,144,36]:[195,173,133];
        for(let j=-2;j<=2;j++){
          const v=h+(Math.abs(j)===2?1:2);
          dot(u+j*.5,h+1,pal[2]);dot(u+j,v,straw[1]);
          if(r()>.12)dot(u+j,v+1,bloom);
        }
      }else if(kind==='oats'){
        for(let j=0;j<5;j++){
          const a=u+dir*j*.65;
          dot(a,h+j,straw[2]);dot(a+dir,h+j-(j%2),straw[3]);
        }
      }else{
        const head=kind==='heather'||kind==='fireweed'?mauve:russet;
        const n=kind==='heather'?4:6;
        for(let j=0;j<n;j++){
          const a=u+dir*j*.25;
          dot(a,h+j,head[1]);
          if(r()>.2)dot(a+(j%2?1:-1),h+j,head[2+(j%3===0?1:0)]);
        }
        dot(u+dir*n*.25,h+n,kind==='fireweed'?[205,184,147]:head[3]);
      }
    }
    return {s,ax,ay,shadowR:3};
  };
}
installWildPlants();
