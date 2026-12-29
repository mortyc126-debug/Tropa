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
 // Compare the same piece of road both ways. Height differences across
 // the verges are intentional, but the mill approach stays in the valley.
 const grades=id=>{
   const line=LAYER[id].line,result=[];
   for(let i=1;i<line.length;i++){
     const [a,b]=line[i-1],[x,y]=line[i],d=Math.hypot(x-a,y-b);
     for(let j=0;j<d;j+=6){
       const u=(x-a)/d,v=(y-b)/d,px=a+j*u,py=b+j*v;
       const h=k=>__SB.terrH(px+u*k,py+v*k,false);
       result.push((h(5)-h(-5))/10);
     }
   }
   return result;
 };
 const approach=grades('gorny/mill'),ascent=grades('gorny/switchback'),hill=grades('koltso/spiral');
 const peak=Math.max(...approach.map(Math.abs));
 assert(peak<.16,'Spurious mill approach grade '+peak);
 assert(Math.min(...ascent)<-.075&&Math.max(...hill)>.025,'Missing slope');
 const skiff=__SB.skiff;
 const origHour=__SB.DAY.h;
 __SB.stage1(skiff);
 for(const h of [7,18,8]){
   __SB.DAY.h=h;__SB.stepSkiff();
   const x=skiff.x,y=skiff.W.oy+331;
   assert((blocked(x,y,2.4)===skiff)===(h===18),'Skiff collision out of sync');
   for(let b=280;b<=340;b+=2)for(let a=-27;a<=27;a+=2){
     const ob=blocked(x+a,skiff.W.oy+b,1);
     assert(!ob||ob===true||ob===skiff,'Obstruction in launch lane '+ob?.id);
   }
 }
 __SB.DAY.h=origHour;__SB.stepSkiff();
 for(const w of PLW){
   const {id,spawn:s}=w.P,[x,y]=w.toW(s.x,s.y);
   assert(seen.has(id),'Unreachable '+id);
   assert(!blocked(x,y,2.4)&&!bikeBlocked(x,y,s.heading*Math.PI/180),'Blocked start '+id);
 }
 // A 22 px forest cell can straddle two 256 px regions. The candidate
 // belongs to exactly one of them, including in negative coordinates.
 const {OBJS,REGIONS,cellCand,FCELL,stage1,inSolid,objsIn,CROWN_R}=__SB;
 for(const w of PLW){
   const [x,y]=w.toW(w.P.spawn.x,w.P.spawn.y);
   for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)
     regionMake(Math.floor(x/RG)+i,Math.floor(y/RG)+j);
 }
 const ids=new Set();
 for(const o of OBJS){
   assert(!ids.has(o.id),'Duplicate '+o.id);
   ids.add(o.id);
   if(o.kind!=='prefab')continue;
   stage1(o);
   assert(o.mask.some(Boolean),'Empty sprite '+o.id);
   for(const s of o.solids){
     assert(blocked((s[0]+s[2])/2,(s[1]+s[3])/2,1),'Missing collision '+o.id);
     for(const t of objsIn(...s.slice(0,4)))if(t.kind==='gen'&&CROWN_R[t.t])
       assert(!inSolid(s,t.x,t.y,0),'Trunk in solid '+o.id+' '+t.id);
   }
 }
 for(const {i,j} of REGIONS.values()){
   const x=i*RG,y=j*RG;
   for(let b=Math.floor(y/FCELL);b*FCELL<y+RG;b++)for(let a=Math.floor(x/FCELL);a*FCELL<x+RG;a++){
     const c=cellCand(a,b);
     if(!c||c.x<x||c.y<y||c.x>=x+RG||c.y>=y+RG||matAt(c.x,c.y)==='beach')continue;
     assert(ids.has('f'+a+'_'+b),'Lost forest cell '+[a,b]);
   }
 }
 const roads=[...links,...WORLD_ROADS,{id:'dam',pts:DAMR.pts},{id:'mill',pts:DAMR.mill}];
 for(const r of roads){
   for(const p of [r.pts[0],r.pts.at(-1),r.pts[50],r.pts.at(-51)]){
     regionMake(Math.floor(p[0]/RG),Math.floor(p[1]/RG));
   }
 }
 const bridges=LAYERS.filter(l=>l.id?.startsWith('link-')&&l.mat==='bridge');
 assert(!LAYER['trail-east']&&!LAYERS.some(l=>l.trail||l.id?.startsWith('to-trail-')),'Prototype trail');
 assert(!PLW[0].P.exits.some(e=>e.id==='east'),'Stale exit at camp');
 const crossings=['elnino-prioz','prioz-koltso','zales-yuzhny','koltso-yuzhny'];
 assert(bridges.length===crossings.length,'Unexpected number of bridges');
 for(const id of crossings){
   const b=bridges.find(l=>l.id.startsWith('link-'+id+'-bridge-'));
   assert(b,'No crossing on '+id);
   const depths=b.line.map(p=>__SB.mapwD(...p));
   assert(depths[0]>0 && depths.at(-1)>0 && Math.min(...depths)<-12,'Dry bed or missing landing '+id);
   for(const [x,y] of b.line)regionMake(Math.floor(x/RG),Math.floor(y/RG));
 }
 for(const r of links)for(const [x,y] of r.pts){
   if(__SB.mapwD(x,y)<0)assert(matAt(x,y)==='bridge','Road over open water '+r.id);
 }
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
 const mill=PLW.find(w=>w.P.id==='mill'), rider=__SB.R, {x:ox,y:oy}=rider;
 for(const [id,name] of [['pond','Мельничный пруд'],['weir','Запруда']]){
   const poi=mill.P.poi.find(p=>p.id===id);
   const [x,y]=mill.toW(poi.x,poi.y);
   regionMake(Math.floor(x/RG),Math.floor(y/RG));
   assert(matAt(x,y)==='bridge'&&!blocked(x,y,2.4)&&!bikeBlocked(x,y,Math.PI/2),id+' inaccessible');
   rider.x=x;rider.y=y;__SB.hintUpdate();
   assert(!document.getElementById('hint').hidden&&document.getElementById('hintName').textContent===name,id+' hint lost');
 }
 rider.x=ox;rider.y=oy;__SB.hintUpdate();
 window.roads=roads;
 return roads.map(r=>r.id);
}"""

RIDE = """index=>{
 const {R,matAt,SLOPE,slopeStep,ride,SURF,roadContact}=__SB;
 const {id,pts}=roads[index];
 const metres=pts.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1])/10,0);
 const measured=[Math.round(metres)];
 for(const pace of [1,1.43])for(const path of [pts,pts.slice().reverse()]){
   const [[x,y],[a,b]]=path;
   Object.assign(R,{x,y,psi:Math.atan2(a-x,y-b),v:0,steer:0,autoRev:0,forceTurn:0,blockT:0,foot:false});
   Object.assign(SLOPE,{f:0,l:0,k:1,a:0,dx:0,dy:0});
   let goal=1,arrived=false;
   for(let tick=0;tick<path.length*25;tick++){
     const d=Math.hypot(path[goal][0]-R.x,path[goal][1]-R.y);
     if(goal===path.length-1 && d<7){arrived=true;measured.push(+(tick*.04).toFixed(2));break}
     if(goal<path.length-1 && d<21)goal++;
     const [tx,ty]=path[goal];
     slopeStep(.04);
     const mat=matAt(R.x,R.y);
     R.road=roadContact(R.x,R.y,mat,0);
     ride(R,.04,[tx-R.x,ty-R.y,pace],false,false,SURF[mat].v*R.road.speed,SLOPE,0);
   }
   if(!arrived)throw Error('Stalled '+id+' '+(path===pts?'out':'back')+' at '+[goal,R.x,R.y]);
 }
 return measured;
}"""

ATLAS = """()=>{
 const matrix=window.distances();
 for(const [i,row] of matrix.entries())for(const [j,d] of row.entries()){
   if(!(d>=0&&Number.isFinite(d)))throw Error('Missing road '+[i,j]);
   if(i<13&&Math.abs(d-matrix[j][i])>.001)throw Error('Asymmetric route '+[i,j]);
 }
 const buttons=document.querySelectorAll('#atlas nav button');
 if(buttons.length!==13)throw Error('Missing destinations');
 for(const b of buttons){
   document.getElementById('atlasHome').click();
   b.click();
   for(let z=0;z<4;z++){
     if(z)document.getElementById('atlasPlus').click();
     const [x,y,level]=window.mapProbe();
     if(level!==z||x<30||x>1470||y<30||y>1707)
       throw Error('Marker outside map '+[b.textContent,x,y,level]);
     if(z>=2&&(Math.abs(x-750)>1||Math.abs(y-868.5)>1))
       throw Error('Lost zoom anchor '+b.textContent);
   }
 }
}"""


def main():
    html = MAIN.read_text(encoding='utf-8').replace('window.__SB = {',
        'window.__SB = {stepSkiff,get skiff(){return skiff},hintUpdate,REGIONS,cellCand,FCELL,CROWN_R,inSolid,stage1,objsIn,links,PLW,WORLD_ROADS,LAYERS,LAYER,bikeBlocked,blocked,matAt,regionMake,RG,R,slopeStep,ride,SURF,roadContact,')
    html = html.replace(' function select(i){',
        ''' window.distances=()=>{
          const {x,y}=R;
          const rows=[...stops,{x:627,y:594}].map(s=>{
            R.x=s.x;R.y=s.y;fromHere=null;
            return stops.map((_,i)=>routeFor(i)?.length);
          });
          R.x=x;R.y=y;fromHere=null;return rows;
        };
        window.mapProbe=()=>[X(stops[pick].x),Y(stops[pick].y),level]; function select(i){''')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page()
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.add_init_script("window.__SKETCH=true;localStorage.setItem('trail.seed','67481')")
        page.route('**/*',lambda route:route.fulfill(body=html,content_type='text/html'))
        page.goto('http://localhost/index.html', timeout=120000)
        for i,key in enumerate(page.evaluate(PREP)):
            seconds=page.evaluate(RIDE,i)
            print(key, seconds,flush=True)
        page.evaluate(ATLAS)
        assert not errors, errors
        print('13 destinations at 4 scales OK')
        browser.close()


if __name__ == '__main__':
    main()
