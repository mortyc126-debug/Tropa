"""Drive the inter-site routes in both directions using the actual game physics."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MAIN = ROOT/'Осенняя тропа (2)'/'index.html'

PREP = """()=>{
 const {links,PLW,DAMR,WORLD_ROADS,LAYERS,LAYER,bikeBlocked,blocked,matAt,regionMake,RG}=__SB;
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 assert(PLW.length===12 && links.length===12,'missing location or road');
 const seen=new Set(['kluchi','buhta','mill']);
 for(let i=0;i<links.length;i++)for(const r of links){
   if(seen.has(r.from))seen.add(r.to);
   if(seen.has(r.to))seen.add(r.from);
 }
 for(const w of PLW){
   const {id,spawn:s}=w.P,[x,y]=w.toW(s.x,s.y);
   assert(seen.has(id),'Unreachable '+id);
   assert(!blocked(x,y,2.4)&&!bikeBlocked(x,y,s.heading*Math.PI/180),'Blocked start '+id);
 }
 const roads=[...links,...WORLD_ROADS,{id:'dam',pts:DAMR.pts},{id:'mill',pts:DAMR.mill}];
 for(const r of roads){
   for(const p of [r.pts[0],r.pts.at(-1),r.pts[50],r.pts.at(-51)]){
     regionMake(Math.floor(p[0]/RG),Math.floor(p[1]/RG));
   }
 }
 const bridges=LAYERS.filter(l=>l.id?.startsWith('link-')&&l.mat==='bridge');
 assert(bridges.length===2,'Missing plank crossing');
 for(const b of bridges)for(const [x,y] of b.line)regionMake(Math.floor(x/RG),Math.floor(y/RG));
 for(const k of ['trail-west','buhta/path-beach','mill/walk','borovoe/road-n','shahty/ridge',
   'koltso/spiral','zales/corn','yuzhny/north','prioz/south','elnino/north','gorny/switchback',
   'almaz/heap','almaz/west']){
   const l=LAYER[k];
   for(let i=1;i<l.line.length;i++){
     const [a,b]=l.line[i-1],[u,v]=l.line[i],n=Math.ceil(Math.hypot(u-a,v-b)/4),h=Math.atan2(u-a,b-v);
     for(let j=0;j<=n;j++){
       const x=a+(u-a)*j/n,y=b+(v-b)*j/n,hit=blocked(x,y,2.4)||bikeBlocked(x,y,h)||bikeBlocked(x,y,h+Math.PI);
       assert(!hit,k+' '+(hit?.id||matAt(x,y))+' at '+[x,y]);
     }
   }
 }
 window.roads=roads;
 return roads.map(r=>r.id);
}"""

RIDE = """index=>{
 const {R,matAt,SLOPE,slopeStep,ride,SURF}=__SB;
 const {id,pts}=roads[index];
 for(const path of [pts,pts.slice().reverse()]){
   const [[x,y],[a,b]]=path;
   Object.assign(R,{x,y,psi:Math.atan2(a-x,y-b),v:0,steer:0,autoRev:0,forceTurn:0,blockT:0,foot:false});
   Object.assign(SLOPE,{f:0,l:0,k:1,a:0,dx:0,dy:0});
   let goal=1,arrived=false;
   for(let tick=0;tick<path.length*25;tick++){
     const d=Math.hypot(path[goal][0]-R.x,path[goal][1]-R.y);
     if(goal===path.length-1 && d<7){arrived=true;break}
     if(goal<path.length-1 && d<21)goal++;
     const [tx,ty]=path[goal];
     slopeStep(.04);
     ride(R,.04,[tx-R.x,ty-R.y,1],false,false,SURF[matAt(R.x,R.y)].v,SLOPE,0);
   }
   if(!arrived)throw Error('Stalled '+id+' '+(path===pts?'out':'back')+' at '+[goal,R.x,R.y]);
 }
}"""

def main():
    html = MAIN.read_text(encoding='utf-8').replace('window.__SB = {',
        'window.__SB = {links,PLW,WORLD_ROADS,LAYERS,LAYER,bikeBlocked,blocked,matAt,regionMake,RG,R,slopeStep,ride,SURF,')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page()
        page.add_init_script("window.__SKETCH=true;localStorage.setItem('trail.seed','67481')")
        page.route('**/*',lambda route:route.fulfill(body=html,content_type='text/html'))
        page.goto('http://localhost/index.html', timeout=120000)
        for i,key in enumerate(page.evaluate(PREP)):
            page.evaluate(RIDE,i)
            print(key, 'OK',flush=True)
        browser.close()


if __name__ == '__main__':
    main()
