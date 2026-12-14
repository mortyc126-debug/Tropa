// Append a second message type to the existing tree worker. The worker already
// contains the generators and Spr. Use the same pose selection as the game.
function plantWorkerSource() {
  return `
const swayU = ${swayU}, smst = ${smst}, SE = ${JSON.stringify(SE)};
const distinctPose = ${distinctPose};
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
