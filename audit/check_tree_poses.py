"""Compare full worker images with cropped Canvas poses in Chromium."""
import json
import shutil

from playwright.sync_api import sync_playwright
from bench import ROOT, CAMP

CHECK = """
async ({worker, renderer}) => {
  const {treePose, paintPose, poseMask, treeBitmapSource} = Function(renderer +
    '\\nreturn {treePose, paintPose, poseMask, treeBitmapSource}')();
  const url = URL.createObjectURL(new Blob([worker, treeBitmapSource()], {type:'text/javascript'}));
  const w = new Worker(url);
  const job = data => new Promise((resolve,reject) => {
    w.onmessage = event => resolve(event.data);
    w.onerror = event => reject(Error(event.message));
    w.postMessage(data);
  });
  const canvas = (width,height) => {
    const c = document.createElement('canvas');
    c.width = width; c.height = height;
    return c.getContext('2d',{willReadFrequently:true});
  };
  let before=0, after=0, poses=0, offsets=0, blends=0;
  const same = (a,b,label) => {
    if (a.length !== b.length || a.some((v,i)=>v!==b[i])) throw Error(label);
  };
  function check(width,height,pixels,box,previous,bitmap) {
    const ref = canvas(width,height);
    ref.putImageData(new ImageData(pixels,width,height),0,0);
    const frame = bitmap || treePose(width,height,pixels,box);
    same(poseMask(frame),poseMask(ref.canvas),'branch mask');
    const render = (img, prior, shear=0, beam=false) => {
      const c = canvas(width+20,height+8);
      if (beam) {
        c.fillRect(0,0,width+20,height+8);
        c.globalCompositeOperation = 'destination-out';
      }
      c.transform(1,0,shear,1,0,0);
      if (prior) {
        paintPose(c,prior,4,3);
        c.globalAlpha = .63;
      }
      paintPose(c,img,4,3);
      return c.getImageData(0,0,width+20,height+8).data;
    };
    same(render(frame),render(ref.canvas),'full pose');
    same(render(frame,null,0,true),render(ref.canvas,null,0,true),'headlight');
    if (previous) {
      same(render(frame,previous.frame,0),render(ref.canvas,previous.canvas,0),'blend');
      same(render(frame,previous.frame,.125),render(ref.canvas,previous.canvas,.125),'shear');
      blends++;
    }
    poses++;
    before += width * height;
    after += frame.tile.width * frame.tile.height;
    if (frame.dx || frame.dy) offsets++;
    return {frame,canvas:ref.canvas};
  }
  try {
    check(8,8,new Uint8ClampedArray(256),[8,8,-1,-1]);
    const edge = new Uint8ClampedArray(256);
    edge[3]=1; edge[255]=255;
    check(8,8,edge,[0,0,7,7]);
    before = after = 0; // Exclude synthetic edge cases from storage estimates.
    for (const k of ['oak','birch','spruce','pine','maple','linden','aspen','hazel','snag']) {
      const input = {id:1,k,seed:1234,sc:.45};
      const {w:width,h:height,ax,ay} = await job(input);
      const bends = Array.from({length:16},(_,i)=>(i-7.5)/7.5);
      const {frames,bounds} = await job({...input,box:{w:width,h:height,ax,ay},bends});
      const {poses:tiles} = await job({...input,box:{w:width,h:height,ax,ay},bends,bitmaps:true});
      if (!tiles || tiles.length !== 16) throw Error('Missing transferred poses');
      let prev, last;
      for(let i=0;i<16;i++) last=check(width,height,frames[i],bounds[i],last,tiles[i]);
      for (const pose of tiles) pose.tile.close();
      for(let i=0;i<16;i++) prev=check(width,height,frames[i],bounds[i],prev);
    }
    return {poses,blends,offsets,before,after};
  } finally { w.terminate(); URL.revokeObjectURL(url); }
}
"""


if __name__ == '__main__':
    source = (ROOT / CAMP / 'index.html').read_text()
    worker = json.loads(source.split('const TREE_WSRC = ',1)[1].splitlines()[0][:-1])
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        result = browser.new_page().evaluate(CHECK, dict(
            worker=worker, renderer=(ROOT / 'engine/canvas2d.js').read_text()))
        assert result['poses'] == 290 and result['offsets'] and result['after'] < result['before']
        print(json.dumps(result))
        browser.close()
