"""Compose the location sources with the shared game, without the preview UIs."""
from pathlib import Path
import importlib.util
import re
import sandbox_layers
import sandbox_motion

ENGINE = Path(__file__).resolve().parent
SITES = {
    'borovoe': ('Пасека в бору', 'apiary bees'),
    'shahty': ('Старая штольня', 'weathering derrick blocks quarry mine'),
    'koltso': ('Дубовый холм', 'relief hill oak fur squirrels bath'),
    'zales': ('Брошенная деревня', 'patina landmarks yards houses relics public plots village'),
    'yuzhny': ('Метеостанция', 'yard weather airfield field'),
    'prioz': ('Стоянка у старицы', 'shadows camp oxbow'),
    'elnino': ('Кордон лесника', 'shadows lodge forest'),
    'gorny': ('Пожарная вышка', 'shadows tower mountain'),
    'almaz': ('Бирюзовый карьер', 'shadows machinery quarry'),
}


def compose(base):
    html = base
    def rep(old, new, n=1):
        nonlocal html
        if html.count(old) != n:
            raise ValueError(f'Campaign expected {n}, found {html.count(old)}: {old[:100]}')
        html = html.replace(old, new)

    # Work on the base factories in isolation. Keep occupied homes, vehicles
    # and windows elsewhere on the map in their original condition.
    def variants(hook, local, models):
        nonlocal html
        saved = html
        fragments = []
        for model, end in models.items():
            i = saved.index('PF.'+model+' = ')
            fragments.append(saved[i:saved.index('// ---- '+end, i)])
        html = '\n'.join(fragments)
        hook(rep, local)
        for model in models:
            rep('PF.'+model+' = ', 'PF.'+models_prefix[model]+' = ')
        result = html
        html = saved
        return result

    models_prefix = {'house':'zHouse', 'loo':'zLoo', 'van':'wxVan'}
    modules = []
    for key, (name, sources) in SITES.items():
        path = ENGINE.parent/f'Песочница «{name}»'/'src'
        def local(file):
            return (path/file).read_text(encoding='utf-8')
        if (path/'hooks.py').exists():
            spec = importlib.util.spec_from_file_location(key, path/'hooks.py')
            hooks = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(hooks)
        if key == 'koltso':
            hooks.tree(rep, local)
            hooks.life(rep, local)
        if key == 'shahty':
            hooks.blocks(rep, local)
        if key == 'borovoe':
            hooks.bees(rep, local)
        if key == 'zales':
            hooks.apple(rep, local)
            modules.append(variants(hooks.buildings, local, {'house':'the watermill:', 'loo':'the district van'}))
        if key == 'yuzhny':
            hooks.mast(rep, local)
            modules.append(variants(hooks.van, local, {'van':'a cardboard box'}))
        js = '\n'.join(local(f+'.js') for f in sources.split())
        # In a preview OX,OY are the spawn origin. Each venue has its own in play.
        js = re.sub(r'\bO([XY])\b', lambda m: key+'O'+m[1], js)
        js = js.replace('LAYER.pool', "LAYER['shahty/pool']")
        modules.append(f'// {name}\n'+js+f'\nconst [{key}OX,{key}OY] = locate(PLACES.{key});\n')
    sandbox_motion.apply(rep)
    sandbox_layers.apply(rep)
    rep('for (const o of OBJS) if (pred(o))', 'for (const o of (SX.roofs ||= OBJS.filter(o=>["tent","van","car","zCar","wxVan"].includes(o.p)))) if (pred(o))')
    rep("near(o => o.p === 'van' || o.p === 'car')", "near(o => o.p !== 'tent')")
    rep('!base.flat ', 'base.flat !== true ')
    rep('f.flat || base.flat ?', 'f.flat || base.flat === true ?')
    rep('live && !R.foot ? R.v / 30', 'live && !R.foot ? Math.abs(R.v) / 30')
    rep('SND.master.gain.setTargetAtTime(0, SND.ctx.currentTime, .1);', 'muteApiaryMaster();')
    rep('last = performance.now(); resetFrameTiming() });', 'last = performance.now(); resetFrameTiming(); if (document.hidden && SND.ready) muteApiaryMaster() });')
    rep('stepSquirrels(dt); stepBath(dt);', "if (nearSite('koltso',R.x,R.y)) { stepSquirrels(dt); stepBath(dt) }")
    rep('!document.hidden) stepApiary(dt);', "!document.hidden && nearSite('borovoe',R.x,R.y)) stepApiary(dt);")
    rep('if (o.sp && o.sp.pour) drawPour(o);', """if (o.p === 'wxBarograph' || o.p === 'wxSock') drawInstruments(o);
    if (o.p === 'mtTower') drawSignal(o);
    if (o.p === 'oxRod') drawFloat(o);
    if (o.sp && o.sp.pour) drawPour(o);""")
    rep('function stepBirds(dt) { if (!BSTART) bInit();', "function stepBirds(dt) { if (!BSTART) bInit(); if (nearSite('prioz',R.x,R.y)) visitCove(dt);")
    rep('drawWater(cx0, cy0); drawCulvertFlow', "drawWater(cx0, cy0); if (nearSite('prioz',R.x,R.y)) drawPads(cx0,cy0); drawCulvertFlow")
    rep('  drawTracks(cx0, cy0);', "  if (nearSite('shahty',R.x,R.y)) drawMineRails(); drawTracks(cx0, cy0);")
    rep('function shadowBounds(o, v) {', 'function shadowBounds(o, v) { if(o.sp?.shadowModel)return siteShadows[o.W.P.id][0](o,v);')
    rep('boxShadow(o,v) : castShadowV(o.mask,', 'boxShadow(o,v) : o.sp?.shadowModel ? siteShadows[o.W.P.id][1](o,v) : castShadowV(o.mask,')
    rep(html[html.index('// the woods round the places'):html.index("// ---- the map's water:")], '')
    # Keep one-site previews on their authored stands. The complete world
    # has the map anchors, shoreline and neighbouring catchments for ecology.
    start=html.index('// the wood: the first place')
    end=html.index('function inPlace(',start)
    rep(html[start:end],(ENGINE/'biomes.js').read_text()+'\n'+(ENGINE/'understory.js').read_text()+'\n')
    rep("c.S.bt && c.tree ? { bt: c.S.bt } : null",
        "fieldHint(t,c.x,c.y,c.seed,c.S) || (c.S.bt && c.tree ? {bt:c.S.bt} : null)")
    rep("t, x, y, seed, 1, 'scatter').W",
        "t, x, y, seed, 1, 'scatter', fieldHint(t,x,y,seed)).W")
    rep("t === 'mush' ? 'conif' :", "t === 'mush' ? (extra?.guild || 'conif') :")
    rep("if (sid === 'spruce') c =", """if (S.open || S===BIOMES.scree || S===BIOMES.ridge || S===BIOMES.heath || S===BIOMES.young || S===BIOMES.bank)
      c = openFloor(S,x,y,g);
    else if (sid === 'spruce') c =""")
    rep("const p = (mat === 'road' || mat === 'gravel' ? .07", """const cover = mat==='forest' ? standAt(x,y) : null;
    trailFind(set,x,y,mat,cover);
    if(cover && (cover.open || cover===BIOMES.scree || cover===BIOMES.heath)) meadowDetail(set,x,y,cover,hh);
    const p = (mat === 'road' || mat === 'gravel' ? .07""")
    rep("mat === 'forest' ? .7 : .34","cover ? .7*cover.litter : .34")
    rep("const p = { forest: .22, bor:", "const p = mat==='forest' ? .22*standAt(x,y).litter : { bor:")
    rep("if (S.id === 'spruce') return r() < .3", """if (S===BIOMES.pine || S===BIOMES.heath || S===BIOMES.ridge || S===BIOMES.scree)
    return r()<.83 ? 'needle' : 'birch';
  if (S===BIOMES.birch || S===BIOMES.bank || S===BIOMES.young || S.open)
    return r()<.72 ? 'birch' : 'aspen';
  if (S===BIOMES.oak && r()<.7) return 'oak';
  if (S.id === 'spruce') return r() < .74""")
    rep("const id = standAt(x, y).id; c[id === 'bor'", """const stand = standAt(x,y),id=stand.id;
    if(stand.open || stand===BIOMES.scree)c.g=1;
    else c[id === 'ridge' || id === 'heath' || id === 'bor'""")
    rep("({ spruce: 'Ельник', mixed: 'Смешанный лес', hazel: 'Орешник', bor: 'Сосновый бор', birch: 'Березняк' })[S.id]", "S.name")

    rep("? 'Лесная дорога' : 'Просёлок'", "? 'Дорога · '+S.name : 'Просёлок'")

    # Use the same model-to-world ratio as the cars in Zales. Apply after
    # extracting the station van, whose doors and gear have their own bounds.
    for model, scale in [('car',1.4),('van',1.4),('oldcar',1.32)]:
        start = html.index('PF.'+model+' = ')
        end = html.index(']].map(t3w)',start)+len(']].map(t3w)')
        vehicle = html[start:end]
        finish = ('return M' if model=='van' else 'return flip ? t3flipX(M) : M')+' }, [0]);'
        if vehicle.count(finish)!=1:
            raise ValueError(f'Unexpected factory for {model}')
        rep(vehicle,vehicle.replace(finish,f't3scale(M, {scale}); '+finish)
            .replace('.map(t3w)',f'.map(box => t3w(box.map(v => v * {scale})))'))
    rep('const PL = PLACES[', '\n'.join(modules)+'\n'+(ENGINE/'sites.js').read_text()+'\nconst PL = PLACES[')
    # The coarse map includes an old pond near Almaz. Only the surveyed
    # shoreline is authoritative for physics, painting and water sounds here.
    rep("const S = new Int32Array((W + 1) * (H + 1));", """const [qx,qy]=PLACES.almaz.mapAt;
  for(let j=qy-10;j<=qy+24;j++)m.fill(0,j*W+qx-32,j*W+qx+1);
  const S = new Int32Array((W + 1) * (H + 1));""")
    rep('function placeOf(x, y) { let best', """function placeOf(x, y) {
  for(const l of layersNear(x,y))if(l.W && l.mat==='glade' && layerD(l,x,y)<30)return l.W;
  let best""")
    rep('function drawMap() {', (ENGINE/'cartography.js').read_text()+'\nfunction drawMap() {')
    mini = html.index('function drawMap() {')
    a = html.index('  if (MAPW.on)',mini)
    b = html.index("  g.fillStyle = '#f2e4c8'",a)
    rep(html[a:b], '  chartTerrain(g,x0,y0,K,true);\n')
    rep("здесь тропа уйдёт в общую карту", "по тропе")
    rep("турбаза, деревушка и дорога между ними остаются", "дороги и все места сохраняются")
    rep("const PLACE_OBJS = [];", """const PLACE_OBJS = [];
// The forest asks this for each candidate. Index static neighbours once,
// before the first region is made, instead of scanning the entire district.
function siteIndex(items,getX,getY){
  const grid=new Map();
  for(const o of items){
    const x=getX(o),y=getY(o);
    for(let i=Math.floor((x-100)/256);i<=Math.floor((x+100)/256);i++)
      for(let j=Math.floor((y-100)/256);j<=Math.floor((y+100)/256);j++){
        const k=lkey(i,j);if(!grid.has(k))grid.set(k,[]);
        grid.get(k).push(o);
      }
  }
  return (x,y)=>grid.get(lkey(Math.floor(x/256),Math.floor(y/256)))||NOLAYERS;
}""")
    rep("const nearObj = (x, y, m) => PLACE_OBJS.some", "const nearObj = (x, y, m, objects=PLACE_OBJS) => objects.some")
    rep("const nearPlaceThing = nearObj;", """const thingsAt=siteIndex(PLACE_OBJS,o=>o.x,o=>o.y);
const nearPlaceThing=(x,y,m)=>nearObj(x,y,m,thingsAt(x,y));""")
    rep("const hides = (x, y) => PREF_SEEN.some", """const buildingsAt=siteIndex(PREF_SEEN,o=>o.x,o=>o.y);
const hides = (x, y) => buildingsAt(x,y).some""")
    rep("const placeTreeNear = (x, y, rr) => TPLACED.some", """const treesAt=siteIndex(TPLACED,o=>o[0],o=>o[1]);
const placeTreeNear = (x, y, rr) => treesAt(x,y).some""")
    rep("mapRoad('road-mill', V, 12, 978)", "mapRoad('road-mill', V, 12, 978, DAMR.mill=[])")
    rep('function mapRoad(id, V, w, sd) {','function mapRoad(id, V, w, sd, route) {')
    rep('wroad: id }); return len }','wroad: id }); if(route)route.push(...C); return len }')
    rep('if (GAMEMODE) damPlan();', 'if (GAMEMODE) { damPlan(); linkSites() }')
    rep("if (L.mat === 'path' || L.mat === 'road' && L.id !== 'road') o.line", "if (!L.fixed && L.id !== 'spiral' && (L.mat === 'path' || L.mat === 'road' && L.id !== 'road')) o.line")
    rep('if (L.mapw) return mapwD(x, y);', '''if (L.mapw) return mapwD(x, y);
  if (L.oxbow || L.pit) return localWater(L,x,y)-L.bank;
  if (L.jetty || L.planks) {
    const [a,b]=L.line;
    return L.bridge.ux!==0 ? Math.max(a[0]-x,x-b[0],Math.abs(y-a[1])-L.w)
                           : Math.max(a[1]-y,y-b[1],Math.abs(x-a[0])-L.w);
  }''')
    rep('const dw = MAPW.on ? mapwD(x, y) : -1, wet = dw < 0;', 'const dw = localWater(L,x,y), wet = dw < 0;')
    rep('c = bayColor(x, y, bayDist(x, y));', 'c = L.pit ? pitWater(x,y,d) : L.oxbow ? oxbowColor(x,y,d) : bayColor(x, y, bayDist(x, y));')
    rep('if (hh < p) { const lr', 'if (hh < p && siteScatter(x,y,hh,p)) { const lr')
    rep('col = groundShade(groundColor(x, y, hit), x, y, grid)', 'col = siteSurface(groundShade(groundColor(x, y, hit), x, y, grid),x,y)')
    rep('function terrH(x, y, full = true) {', '''function terrH(x, y, full = true) {
  const z = hillHeight(x,y) ?? ridgeHeight(x,y) ?? pitLevel(x,y);
  if (z !== null) return z;
  if (nearSite('shahty',x,y)) return terrainBase(x,y,full,true);
  return terrainBase(x,y,full) }
function terrainBase(x,y,full,mine=false) {''')
    rep('return (tLarge(x, y) + (tMid(x, y)', 'return ((mine?quarryGrade(x,y):0) + tLarge(x, y) + (tMid(x, y)')
    rep('ssm(6, 150, d) + rel', '(mine ? quarryShore(x,y) : ssm(6,150,d)) + rel')
    rep('return deckBlocked(x, y, rad) || npcBlocks(x, y, rad);', 'return hillHit(x,y,rad) || ridgeHit(x,y,rad) || pitHit(x,y,rad) || deckBlocked(x, y, rad) || npcBlocks(x, y, rad);')
    rep('partOfDay(DAY.h) + slopeText()', "partOfDay(DAY.h) + (DEV.on?slopeText()+hillReadout()+ridgeReadout():'')")
    rep('else if (st < .03) c = PAL.stone[2] }', """else if (st < .03) c = PAL.stone[2];
    if (L.id === 'zales/square') c=zSquare(c,x,y);
    if (L.id === 'yuzhny/runway' || L.id === 'yuzhny/hangar-pad') c=runwayPixel(x-yuzhnyOX,y-yuzhnyOY,c);
    if (L.id === 'yuzhny/yard') c=yardPixel(x-yuzhnyOX,y-yuzhnyOY); }""")
    rep("if (layerD(W.C, x, y) < pad) return true;", "if (layerD(W.C, x, y) < pad || (W.P.id==='yuzhny' && edgeD(x,y)<pad)) return true;")
    rep('for (const W of PLW) { const d = layerD(W.C, x, y); if (d < m) m = d', "for (const L of layersNear(x,y)) { if(L.mat!=='glade')continue; const d = layerD(L,x,y); if (d < m) m = d")
    rep('ty = R.y - Math.cos(R.psi) * lead - H * .55;', 'ty = R.y - Math.cos(R.psi) * lead - H * .55 - siteLook(H,lead);')
    rep('tx = R.x + Math.sin(R.psi) * lead - W / 2,', 'tx = R.x + Math.sin(R.psi) * lead - W / 2 + Math.min(W*.18,82)*smst(1-Math.hypot((R.x-almazOX-2493)/310,(R.y-almazOY-1281)/260)),')
    rep('@media (max-width:640px){#hint{bottom:', '@media (max-width:640px){#hint{box-sizing:border-box;width:calc(100vw - 32px);bottom:')
    rep("hb.offsetHeight + 'px'", "(pitHudHeight = hb.offsetHeight) + 'px'")
    rep('<button id="bSeed"', '<button id="bAtlas" type="button">Карта <b>M</b></button><button id="bSeed"')
    rep('background:var(--plate);pointer-events:none}', 'background:var(--plate);cursor:pointer}')
    rep(html[html.index('  // the signposts of the roads between'):html.index("  // the bridges' railing posts")], '')
    rep("Вниз от указателя идёт", "Вдоль рельсов вниз идёт")
    rep("За указателем поворот на вершину.", "Здесь поворот на вершину.")
    rep("До Залесья три километра на север.", "На север уходит дорога к Залесью.")
    rep("(e.km ? e.km.toString().replace('.', ',') + ' км · ' : '') + ", "")
    rep('bDev.onclick = toggleDev;', 'bDev.onclick = toggleDev;\n'+(ENGINE/'routes.js').read_text()+'\n'+(ENGINE/'atlas.js').read_text())
    rep('</style>\n<canvas id="scene"', (ENGINE/'portrait.css').read_text()+'\n</style>\n<canvas id="scene"')
    rep('<button id="bPause"', '<button id="bSettings" type="button" aria-label="Погода, время и лес" aria-expanded="false">···</button><button id="bPause"')
    rep('function resize() { const cw = innerWidth,', (ENGINE/'portrait.js').read_text()+'\nfunction resize() { const cw = fieldWidth(),')
    rep('fxSize(W * SC, H * SC);', """fxSize(W * SC, H * SC);
  for(const el of [cvs,devCv,FX.v,FX.w,FX.c,FX.g,FX.b])el.style.left='var(--edge)';""")
    rep('innerWidth<=640', 'fieldWidth()<=640',2)
    rep('innerWidth * .94 / CARD.W', 'fieldWidth() * .94 / CARD.W')
    rep('function stepCam(dt, snap) { const lead', 'function stepCam(dt, snap) { const [idleX,idleY]=restCamera(dt,snap); const lead')
    rep('tx = R.x + Math.sin(R.psi) * lead', 'tx = R.x + idleX + Math.sin(R.psi) * lead')
    rep('ty = R.y - Math.cos(R.psi) * lead', 'ty = R.y + idleY - Math.cos(R.psi) * lead')
    return '\n'.join(line.rstrip() for line in html.split('\n'))
