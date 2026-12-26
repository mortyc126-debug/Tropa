"""Regression checks for the hill, village, weather station, oxbow, ranger outpost, lookout, quarry and approach trails."""
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SCENES = {"hill": "Дубовый холм", "village": "Брошенная деревня", "weather": "Метеостанция",
          "oxbow": "Стоянка у старицы", "ranger": "Кордон лесника", "lookout": "Пожарная вышка",
          "quarry": "Бирюзовый карьер"}
URL = "http://localhost/index.html"

CHECK = """scene => {
    const {OBJS, blocked, bikeBlocked, moveFoot, LAYER} = __SB;
    const find = id => OBJS.find(o => o.id === id);
    function solid(id, dx, dy) {
        const o = find(id), x = o.x + dx, y = o.y + dy;
        if (blocked(x, y, 2.4)?.id !== id || !bikeBlocked(x, y, 0))
            throw Error('Missing solid ' + [id, dx, dy, 'hit', blocked(x,y,2.4)?.id]);
    }
    const hill = scene === 'hill';
    if (hill) {
        const oak = find('oak');
        for (const [id, dx, dy] of [
            ['oak', 0, 17], ['oak', -12, 20], ['oak', 13, 17], ['oak', -47, 0],
            ['bath', 14, 0], ['lookout', 56, 0], ['peak', 0, 0], ['fork', 0, 0],
            ['rotunda', 0, 4], ['rotunda', -23, -20]
        ]) solid(id, dx, dy);
        for (const dx of [-12, 0, 12]) {
            const walker = {x: oak.x + dx, y: oak.y + 36, v: 30};
            for (let k = 0; k < 70; k++) moveFoot(walker, walker.x, walker.y - .5, 2.4);
            const stop = walker.y - oak.y;
            if (stop < 21 || stop > 25) throw Error('Oak stop ' + [dx, stop]);
        }
        for (let dy = -25; dy <= 23; dy++)
            if (blocked(oak.x + 40, oak.y + dy, 2.4)) throw Error('Gazebo passage ' + dy);
    } else {
        const weather = scene === 'weather';
        const counts = weather
            ? {wxOffice:1,wxHangar:1,wxMast:1,wxSock:2,wxScreen:1,wxGauge:1,wxSun:1,
               van:1,wxKit:1,wxPlane:1,wxWing:1,wxLamp:4,wxGateLight:2,wxBox:1,wxLogger:1,wxRadiometer:1,ktp:1}
            : scene === 'oxbow'
            ? {oxShelter:1,fire:1,oxSeat:5,oxChop:1,oxPack:2,oxBlind:1,oxHammock:1,
               oxRail:2,oxPost:4,oxBasket:1,oxRod:1,oxMarker:2,oxCreel:2,oxDry:1}
            : scene === 'ranger'
            ? {frHouse:1,frRails:10,frKennel:1,frMail:1,frSaw:1,frPails:2,frRack:1,frSalt:1,frBed:6,barrier:1,
               frTools:1,frTea:1,fireboard:1}
            : scene === 'quarry'
            ? {azDigger:1,azPump:1,azIntake:1,azMarker:6,azWarning:1,azPile:6,azBelt:1,azSpoil:7,azGate:1,
               azFence:3,azWire:3,azTripod:1,azRack:1,azArrow:2,azWinch:1}
            : scene === 'lookout'
            ? {mtTower:1,mtDesk:1,mtStore:1,mtRadio:1,mtBench:2,mtMarker:28,mtCairn:3,fireboard:1}
            : {house:12,zChurch:1,zClub:1,zShop:1,zMemorial:1,zBath:4,zCellar:6,loo:8,
               zStore:4,zGreenhouse:5,zCar:3,zStop:1};
        for (const [type, count] of Object.entries(counts)) {
            const group = OBJS.filter(o => o.p === type);
            if (group.length !== count) throw Error('Wrong count for ' + type);
            for (const o of group) {
                if (type === 'wxPlane') solid(o.id, 0, -95);
                else if (type === 'azDigger') {
                    for (const x of [-29,36,128]) solid(o.id,x,-14);
                    if (blocked(o.x+77,o.y-16,2.4)) throw Error('Blocked space under boom');
                } else if (type === 'azBelt') {
                    for (const x of [0,56,129,185]) solid(o.id,x,-8);
                } else if (type === 'azWire') {
                    const b = o.solids[2];
                    solid(o.id,(b[0]+b[2])/2-o.x,(b[1]+b[3])/2-o.y);
                } else if (type === 'azPile' && o.y-__SB.OY<1575) {
                    if (!blocked(o.x,o.y,2.4)) throw Error('Open mooring '+o.id);
                } else if (type === 'azIntake') solid(o.id,0,-5);
                else if (type === 'wxWing') solid(o.id, 0, -22);
                else if (type === 'oxDry') {
                    for (const dx of [-21,21]) solid(o.id, dx, 0);
                } else if (type === 'oxRail') solid(o.id, 100, 0);
                else if (type === 'fireboard') {
                    solid(o.id, 0, 0);
                    solid(o.id, 32, -4);
                    // The five-letter stencil must be inset in the red front panel.
                    const {s, ax, ay} = o.sp;
                    const pixels = [];
                    for (let y=0;y<s.h;y++) for (let x=ax+11;x<s.w;x++) {
                        const [r,g,b,a] = s.get(x,y);
                        if (a && r>200 && g>180 && b>150) pixels.push([x-ax,y-ay]);
                    }
                    const xs=pixels.map(([x])=>x), ys=pixels.map(([,y])=>y);
                    if (Math.min(...xs)!==14 || Math.max(...xs)!==32 ||
                        Math.min(...ys)!==-6 || Math.max(...ys)!==-2) throw Error('Sand stencil');
                } else if (type === 'mtTower') {
                    for (const x of [-39,39]) solid(o.id,x,0);
                    solid(o.id,-18,9);
                    solid(o.id,-38,20);
                } else if (type === 'mtStore') {
                    solid(o.id,-39,-3);
                    solid(o.id,0,-10);
                } else if (type === 'mtDesk') {
                    for (const x of [-17,17]) solid(o.id,x,-6);
                } else if (type === 'frRails') solid(o.id, 36, 0);
                else if (type === 'frHouse') {
                    solid(o.id, 0, -32);
                    solid(o.id, 30, 21);
                } else if (type === 'fire') solid(o.id, 0, -5);
                else solid(o.id, 0, scene === 'village' ? -8 : 0);
            }
        }
        // Exercise every yard, even outside the camera and its loaded buckets.
        const fixtures = OBJS.filter(o => o.kind === 'prefab');
        fixtures.forEach(o => __SB.stage1(o));
        const trees = OBJS.filter(o => o.id?.startsWith('tree-') || o.id?.startsWith('apple-') ||
            (['oxbow','ranger','lookout','quarry'].includes(scene) && /^(birch|aspen|rowan|spruce|pine)-/.test(o.id)));
        const joint = o => ['zHedge', 'zGate', 'zRail', 'zPicket', 'wattle', 'fence', 'wxFence'].includes(o.p);
        for (const a of fixtures) {
            if (a.p === 'zCar' && (a.mw < 70 || a.solids[0].raw[2] < 30))
                throw Error('Car size ' + a.id);
            for (const s of a.solids) {
                for (const tree of trees) {
                    const x = s.raw ? tree.x - s.ox + .3 * (tree.y - s.oy) : tree.x;
                    const bounds = s.raw || s;
                    if (tree.y > s[1]-4 && tree.y < s[3]+4 && x > bounds[0]-4 && x < bounds[2]+4)
                        throw Error('Trunk inside ' + a.id + ' ' + tree.id);
                }
                for (const b of fixtures) {
                    if (a.id >= b.id) continue;
                    for (const t of b.solids) {
                        const dx = Math.min(s[2],t[2])-Math.max(s[0],t[0]);
                        const dy = Math.min(s[3],t[3])-Math.max(s[1],t[1]);
                        if (dx <= 0 || dy <= 0) continue;
                        if (joint(a) && joint(b) && dx < 6 && dy < 6) continue;
                        throw Error('Footprint overlap ' + [a.id,b.id,dx,dy]);
                    }
                }
            }
        }
        // Bucket traversal must not decide ties between a gate and its fence.
        const order = items => items.map(o => [o.y,o]).sort(__SB.sceneOrder).map(a => a[1].id).join();
        if (order(fixtures) !== order([...fixtures].reverse())) throw Error('Unstable scenery order');
        // A plant can fill gaps between spokes, but cannot paint over the frame.
        const img = document.createElement('canvas');
        img.width = img.height = 5;
        const c = img.getContext('2d');
        c.fillRect(0,0,1,5); c.fillRect(4,0,1,5);
        const hole = __SB.outsidePose({img,w:5,h:5}, false);
        if (!c.isPointInPath(hole, .5, 2.5) || c.isPointInPath(hole, 2.5, 2.5) ||
            !c.isPointInPath(hole, 4.5, 2.5)) throw Error('Pose clipping');
        for (const [name, x, y] of __SB.zStops) {
            for (let a = 0; a < 2*Math.PI; a += Math.PI/8) {
                if (bikeBlocked(x+__SB.OX, y+__SB.OY, a)) throw Error('Blocked stop ' + name);
            }
        }
    }
    if (scene === 'quarry') {
        const {OX,OY,pitDistance,pitFaces,bWater,terrH} = __SB;
        for (const [x,y] of [[1052,1199],[1539,1183],[2090,1155]]) {
            if (!blocked(OX+x,OY+y,2.4) || !bikeBlocked(OX+x,OY+y,0) || !bWater(OX+x,OY+y))
                throw Error('Open pit water '+[x,y]);
        }
        for(const o of OBJS.filter(o=>/^(birch|pine|rock|grass|juniper|lowshrub)-/.test(o.id))) {
            const x=o.x-OX,y=o.y-OY;
            if (pitDistance(x,y)<1 || pitFaces(x).some(b=>y>b.top&&y<b.base))
                throw Error('Misplaced vegetation '+o.id);
        }
        for(let x=938;x<2220;x+=7) {
            for(const {top,base} of pitFaces(x)) {
                const y=OY+(top+base)/2;
                if(blocked(x+OX,y,2.4)?.id!=='pit-wall'||!bikeBlocked(x+OX,y,0))
                    throw Error('Open quarry ledge '+[x,y]);
            }
        }
        // A clear centre line can still be unrideable on a steep grade.
        // Steer the real bike towards successive bends at 40 Hz.
        const {R,ride,SLOPE,slopeStep,matAt,SURF,stepCam,CAM,viewHeight}=__SB;
        const saved={...R},grade={...SLOPE};
        for (const key of ['inlet','rim','terrace','west','east','heap']) {
            const path=LAYER[key].line;
            for (const route of [path,path.slice().reverse()]) {
                const [[x,y],[u,v]]=route;
                Object.assign(R,{x,y,psi:Math.atan2(u-x,y-v),v:0,steer:0,autoRev:0,forceTurn:0,blockT:0});
                Object.assign(SLOPE,{f:0,l:0,k:1,a:0,dx:0,dy:0});
                let goal=1,arrived=false;
                for(let tick=0;tick<6000;tick++){
                    const d=Math.hypot(route[goal][0]-R.x,route[goal][1]-R.y);
                    if(goal===route.length-1 && d<6){arrived=true;break}
                    if(goal<route.length-1 && d<20)goal++;
                    const [tx,ty]=route[goal];
                    slopeStep(1/40);
                    if(Math.abs(SLOPE.f)>.30)throw Error('Steep approach '+[key,R.x,R.y,SLOPE.f]);
                    ride(R,1/40,[tx-R.x,ty-R.y,1],false,false,(SURF[matAt(R.x,R.y)]||SURF.bor).v,SLOPE,0);
                }
                if (!arrived) throw Error('Stalled on '+[key,goal,R.x,R.y]);
            }
        }
        for (const [,x,y] of __SB.zStops) for (const psi of [0,Math.PI]) {
            Object.assign(R,{x:OX+x,y:OY+y,psi,v:45});
            stepCam(0,true);
            const screenY=(R.y-CAM.y)/viewHeight();
            if (screenY<.18||screenY>.82) throw Error('Rider off screen '+[x,y,psi,screenY]);
        }
        Object.assign(R,saved);
        Object.assign(SLOPE,grade);
        stepCam(0,true);
        const elevations=[[1545,575],[1500,790],[1548,1380]].map(([x,y])=>terrH(OX+x,OY+y));
        if (elevations[0]-elevations[1]<125 || elevations[1]-elevations[2]<145) throw Error('Flat quarry');
        const walker = {x: OX+2100, y: OY+1505, v: 30};
        for(let i=0;i<60;i++) moveFoot(walker,walker.x,walker.y-.5,2.4);
        if(walker.y-OY<1485||walker.y-OY>1488||!bikeBlocked(OX+2100,OY+1491,0))
            throw Error('Jetty edge '+(walker.y-OY));
    }
    if (scene === 'lookout') {
        const {OX,OY,terrH,escarpment} = __SB;
        const path = LAYER.switchback.line;
        if (terrH(...path[0])!==315 || terrH(...path[path.length-1])!==0) throw Error('Wrong ascent');
        for (let i=0;i<4;i++) {
            for(let x=850;x<1250;x+=13){
                const {top,base} = escarpment(i,x);
                const y = OY+(top+base)/2;
                if (blocked(OX+x,y,2.4)?.id!=='cliff' || !bikeBlocked(OX+x,y,0))
                    throw Error('Open ledge '+[i,x]);
            }
        }
        for(const [x,y] of path) {
            if (blocked(x,y,2.4)) throw Error('Footpath '+[x,y]);
        }
    }
    if (scene === 'ranger') {
        const {NPCS, DOGS, HENS, SMOKERS, LIGHTS, stepNpcs, stepDogs, R, OX, OY} = __SB;
        const house = OBJS.find(o => o.p === 'frHouse');
        if (SMOKERS.length !== 1 || house.sp.wins.length !== 3 ||
            !LIGHTS.some(s => s.o===house && s.k==='lamp')) throw Error('Cabin lighting or smoke');
        if (DOGS.length !== 1 || HENS.length !== 5 || NPCS.length !== 1) throw Error('Inhabitants');
        const dog = DOGS[0], ranger = NPCS[0];
        const start = [R.x,R.y];
        R.x = dog.hx + 38; R.y = dog.hy;
        for (let i=0;i<180;i++) stepDogs(1/30);
        if (!dog.bark || dog.state!=='wag') throw Error('Dog did not settle');
        for (let a=0;a<Math.PI*2;a+=Math.PI/16) {
            if (blocked(dog.hx+dog.r*Math.cos(a),dog.hy+dog.r*Math.sin(a),2))
                throw Error('Dog range blocked');
        }
        R.x=OX+380; R.y=OY+934;
        const visited=new Set();
        for (let i=0;i<12000;i++) {
            stepNpcs(1/30);
            NPCS.pop(); // Exclude the walker himself from the collision query.
            const hit=blocked(ranger.x,ranger.y,2);
            NPCS.push(ranger);
            if (hit) throw Error('Ranger route ' + [ranger.i,hit.id]);
            visited.add(ranger.i);
            if (visited.size===ranger.route.length && !ranger.i) break;
        }
        if (visited.size!==ranger.route.length || ranger.i) throw Error('Ranger did not return');
        [R.x,R.y]=start;
    }
    if (scene === 'oxbow') {
        const {OX,OY,FIRES,bWater} = __SB;
        if (FIRES.length !== 1 || FIRES[0].kind !== 'tripod') throw Error('Missing fire');
        for (const [x,y] of [[1050,960],[526,550],[1570,580],[1490,411]]) {
            if (!blocked(OX+x,OY+y,2.4) || !bikeBlocked(OX+x,OY+y,0) || !bWater(OX+x,OY+y))
                throw Error('Open water ' + [x,y]);
        }
        // The bike's front wheel stops first. On foot the full deck is usable.
        const walker = {x: OX+1280, y: OY+929, v: 30};
        for (let k=0;k<60;k++) moveFoot(walker,walker.x,walker.y-.5,2.4);
        const stop = walker.y-OY;
        if (stop<909 || stop>912) throw Error('Pier edge ' + stop);
        if (!bikeBlocked(OX+1280,OY+915,0)) throw Error('Front wheel over water');
    }
    if (scene === 'weather') {
        const {PL,OX,OY,WIRES,LIGHTS,lightLevel} = __SB;
        const fixture = type => OBJS.find(o => o.p === type);
        const office = fixture('wxOffice'), hangar = fixture('wxHangar');
        const apronX = hangar.x - OX;
        const [x0,y0,x1,y1] = PL.ground.find(l => l.id === 'runway').rect;
        const distances = [Math.hypot(office.x-hangar.x,office.y-hangar.y),
            Math.hypot(x0+OX-office.x,y0+OY-office.y)];
        if (distances.some(d=>d<4000||d>5000)) throw Error('Station distance ' + distances);
        const connected = new Set([fixture('ktp').id]);
        const links = [...PL.power.spans,...PL.power.drops];
        for (const [a,b] of links) {
            if (connected.has(a.split(':')[0])) connected.add(b);
        }
        if (!connected.has(hangar.id) || !connected.has(office.id) || WIRES.length < links.length)
            throw Error('Missing service drop');
        for (const lamp of OBJS.filter(o=>o.p==='wxLamp')) {
            const lights = LIGHTS.filter(l=>l.o===lamp);
            if (!connected.has(lamp.id) || !lights.some(l=>l.glare) || !lights.some(l=>l.r>80) ||
                lights.some(l=>lightLevel(l,0)!==0 || lightLevel(l,1)<.9)) throw Error('Yard lighting');
        }
        const pad=PL.ground.find(l=>l.id==='yard').rect;
        for(const type of ['wxMast','wxSun','wxScreen','wxGauge','wxBox','wxLogger','wxRadiometer']){
            const {x,y}=fixture(type);
            if(x-OX<pad[0]||x-OX>pad[2]||y-OY<pad[1]||y-OY>pad[3]||
               LAYER.yard.mat!=='gravel') throw Error('Off slab '+type);
        }
        // Clearance for the entire exit lane, not just its yellow guide.
        for (let x=apronX-45; x<=apronX+45; x+=7) {
            for (let y=hangar.y-OY+27; y<=y0+40; y+=3) {
                if (bikeBlocked(x+__SB.OX,y+__SB.OY,0) || bikeBlocked(x+__SB.OX,y+__SB.OY,Math.PI))
                    throw Error('Obstructed apron ' + [x,y]);
            }
        }
        const plane = OBJS.find(o => o.p === 'wxPlane');
        solid(plane.id, 16, -59); // near wheel
        solid(plane.id, -49, -17); // lower wing
        if (blocked(plane.x+4,plane.y-25,2.4)) throw Error('No gap to detached wing');
        for (const sun of [0,4,8]) {
            const {cv,dx,dy} = __SB.objShadow(plane,sun);
            // The projected shadow must stay under the wheel at every sun angle.
            const alpha = cv.getContext('2d').getImageData(-dx+16,-dy-59,1,1).data[3];
            if (alpha < 20) throw Error('Floating wheel at sun position ' + sun);
        }
        for (let x = x0+12; x < x1-2; x++) {
            for (const a of [-Math.PI/2, Math.PI/2]) {
                if (bikeBlocked(x+__SB.OX,(y0+y1)/2+OY,a)) throw Error('Runway ' + x);
            }
        }
        const {WIND,stepInstruments} = __SB, saved = WIND.s;
        WIND.s = 1;
        for (let i=0;i<60;i++) stepInstruments(1/60);
        if (__SB.rotorSpeed < 1) throw Error('Stalled anemometer');
        WIND.s = 0;
        for (let i=0;i<180;i++) stepInstruments(1/60);
        if (__SB.rotorSpeed > .02) throw Error('Rotor spinning without wind');
        WIND.s = saved;
    }
    if (scene === 'village') {
        for (const o of OBJS.filter(o => o.p === 'zGate')) {
            for (let y = -12; y <= 8; y++) {
                if (blocked(o.x, o.y + y, 2.4)) throw Error('Gate obstructed ' + o.id);
            }
        }
        // Detached cycles cannot be rented. Tools left flat on the ground
        // should be safe to step over. Raised chopping blocks remain solid.
        const cycles = OBJS.filter(o => o.p === 'zCycle');
        if (cycles.length !== 5) throw Error('Lost cycle prop');
        for (const cycle of cycles) solid(cycle.id, 0, 0);
        for (const o of OBJS.filter(o => o.p === 'zTools')) {
            if (o.params.kind === 'wood') solid(o.id, -4, -3);
            else if (blocked(o.x, o.y, 1)?.id === o.id) throw Error('Solid loose tool');
        }
        solid('sweep', 0, 0);
        solid('sweep', 22, 0);
        solid('pales-6', 45, 0);
    }
    // Test permanent clearance independently of the ranger crossing the lane.
    const walkers = scene === "ranger" ? __SB.NPCS.splice(0) : [];
    const paths = hill ? ['spiral', 'west', 'south', 'east', 'steps']
                       : __SB.PL.ground.filter(l => l.line).map(l => l.id);
    for (const key of paths) {
        const line = LAYER[key].line;
        for (let i = 1; i < line.length; i++) {
            const [x, y] = line[i-1], [u, v] = line[i], angle = Math.atan2(u-x, y-v);
            // Load roadside trees as well as the persistent prefabs on the long ride.
            if (scene === 'weather' && key === 'link') __SB.regionsAbout(x,y,true);
            const count = Math.max(1, Math.ceil(Math.hypot(u-x, v-y)));
            for (let j = 0; j <= count; j++) {
                const px = x + (u-x)*j/count, py = y + (v-y)*j/count;
                if (scene === 'quarry') {
                    if (key === 'jetty' && py < __SB.OY+1498) continue;
                    // Piles occupy the outer edges of the jetty.
                    const margin=LAYER[key].w*(key==='jetty'?.60:.83);
                    for (const side of [-margin,margin]) {
                        const obstacle=blocked(px+side*Math.cos(angle),py+side*Math.sin(angle),2.4);
                        if(obstacle)throw Error('Narrow road '+[key,px,py,obstacle.id]);
                    }
                }
                if (scene === 'oxbow' && key === 'pier' && py < __SB.OY+924) continue;
                const walk = ['steps', 'yard', 'chapel', 'instruments'].includes(key) ||
                    key.startsWith('home-') || key.endsWith('door');
                const hit = walk ? blocked(px, py, 2.4)
                    : bikeBlocked(px, py, angle) || bikeBlocked(px, py, angle + Math.PI);
                if (hit) throw Error('Blocked path ' + [key, px, py, hit.id]);
            }
        }
    }
    if (walkers.length) __SB.NPCS.push(...walkers);
}"""


def check(browser, scene):
    html = (ROOT / f'Песочница «{SCENES[scene]}»' / 'index.html').read_text(encoding="utf-8")
    html = html.replace("const { blocked, ride, moveFoot }", "const { blocked, ride, moveFoot, bikeBlocked }")
    html = html.replace("window.__SB = {", "window.__SB = {bikeBlocked, moveFoot,")
    if scene != 'hill':
        prefix = {'weather': 'wx', 'oxbow': 'ox', 'village': 'z', 'ranger': 'fr', 'lookout': 'mt', 'quarry': 'az'}[scene]
        extra = "regionsAbout,WIRES,LIGHTS,lightLevel,objShadow, stepInstruments, get rotorSpeed(){return rotorSpeed}," if scene == 'weather' else ''
        if scene == 'oxbow':
            extra = "FIRES,bWater,"
        if scene == 'ranger':
            extra = "NPCS,SMOKERS,LIGHTS,stepNpcs,stepDogs,"
        if scene == 'quarry':
            extra = "pitDistance,pitFaces,bWater,terrH,ride,SLOPE,slopeStep,matAt,SURF,stepCam,CAM,viewHeight:()=>H,"
        if scene == 'lookout':
            extra = "terrH,escarpment,"
        html = html.replace("window.__SB = {", "window.__SB = {" + extra +
                            f"zStops:{prefix}Stops, PL, OX, OY, stage1, sceneOrder, outsidePose,")
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", lambda route: route.fulfill(body=html, content_type="text/html")
               if route.request.url == URL else route.abort())
    page.add_init_script("addEventListener('error', e => { window.sceneError = e.message })")
    page.goto(URL)
    page.wait_for_function('window.sceneError || document.getElementById("loading").hidden', timeout=120000)
    assert not errors, errors
    page.evaluate(CHECK, scene)
    if scene == 'lookout':
        assert not page.locator('#mtView, #mtSky').count()
        page.keyboard.press('v')
        assert not page.locator('dialog[open]').count()
    if scene != 'hill':
        page.keyboard.press('m')
        page.locator(f'#{prefix}Survey nav button').nth(1).click()
        assert page.evaluate("""() => {
            const {R, zStops, OX, OY} = __SB;
            return !document.querySelector('dialog[open]') &&
                R.x === OX + zStops[1][1] && R.y === OY + zStops[1][2];
        }""")
        if scene == 'ranger':
            page.keyboard.press('m')
            page.evaluate("""() => {
                const {NPCS,zStops,OX,OY} = __SB;
                const [,x,y] = zStops[4];
                Object.assign(NPCS[0],{x:x+OX,y:y+OY,wait:10});
            }""")
            page.locator('#frSurvey nav button').nth(4).click()
            assert page.evaluate("""() => {
                const {R,NPCS,bikeBlocked} = __SB;
                const d = Math.hypot(R.x-NPCS[0].x,R.y-NPCS[0].y);
                return d>0 && d<30 && !bikeBlocked(R.x,R.y,R.psi);
            }""")
        if scene == 'weather':
            page.keyboard.press('m')
            page.evaluate("""() => {
                const canvas = document.querySelector('#wxSurvey canvas'), b = canvas.getBoundingClientRect();
                const scale = Math.min(b.width/canvas.width,b.height/canvas.height);
                const {PL,zStops} = __SB, [,x,y] = zStops[10];
                canvas.dispatchEvent(new MouseEvent('click', {
                    clientX:b.x+b.width/2+(x-PL.size[0]/2)*1464/PL.size[0]*scale,
                    clientY:b.y+b.height/2+(180-canvas.height/2+(y-PL.size[1]/2)*1464/PL.size[0])*scale
                }));
            }""")
            assert page.evaluate("""() => {
                const {R, zStops, OX, OY} = __SB;
                return !document.querySelector('dialog[open]') &&
                    R.x === OX + zStops[10][1] && R.y === OY + zStops[10][2];
            }""")
        page.click(f'#{prefix}MapBtn')
        page.keyboard.press('Escape')
        page.wait_for_selector(f'#{prefix}Survey', state='hidden')
        if scene == 'quarry':
            page.set_viewport_size({"width": 375, "height": 667})
            page.wait_for_function("__SB.viewHeight() === Math.ceil(innerHeight / 2) + 1")
            for i in range(9):
                page.keyboard.press('m')
                page.locator('#azSurvey nav button').nth(i).click()
                page.evaluate("""i => {
                    const {R, CAM, zStops, viewHeight} = __SB;
                    const hint = document.getElementById('hint');
                    const scale = document.getElementById('scene').clientHeight / viewHeight();
                    const bottom = (R.y - CAM.y + 20) * scale;
                    if (hint.hidden || document.getElementById('hintName').textContent !== zStops[i][0]
                        || bottom > hint.getBoundingClientRect().top)
                        throw Error('Rider obscured or wrong hint at ' + zStops[i][0]);
                }""", i)
    assert not errors, errors
    page.close()
    print(SCENES[scene], 'OK', flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        for scene in sys.argv[1:] or SCENES:
            check(browser, scene)
        browser.close()
