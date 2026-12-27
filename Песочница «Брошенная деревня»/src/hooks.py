"""Shared by the individual scene and the continuous world."""

def apple(rep, local):
    # A tree species available to both renderers, including the default worker.
    import json
    apple=local("apple.js")
    rep("const TREE_KINDS = { oak:", "const TREE_KINDS = { apple:growApple, oak:",2)
    rep("function growBroad(seed, o, P) { const r = mulberry(seed), S = [], LV = [], MK = [];\n",
        apple+"\nfunction growBroad(seed, o, P) { const r = mulberry(seed), S = [], LV = [], MK = [];\n")
    # Keep one JSON literal for the renderer and the standalone worker tests.
    prefix='const TREE_WSRC = '+json.dumps('"use strict";')[:-1]
    rep(prefix,prefix+json.dumps("\n"+apple+"\n")[1:-1])
    rep("function newKind(o) {", "function newKind(o) { if(o.hint?.bt==='apple')return {k:'apple'};")
    rep("T.BER) sp.push({ c: p, R: .75", "T.BER) sp.push({ c: p, R: T.fruitRadius || .75",2)
    rep("const NEW_LSP = { oak:", "const NEW_LSP = { apple:'oak', oak:")
    rep("TREE_N = { spruce:", "TREE_N = { apple:8, spruce:")


def buildings(rep, local):
    # The damaged roofs use the original house walls, weathering and projection.
    rep("shutBad = [], fallen = 0,", "shutBad = [], form = null, collapse = null, fallen = 0,")
    rep("    // the roof: two slopes, a ridge, the gables", """    if(collapse) brokenRoof(M,HW,D,WALL,RIDGE,roofCol,roofP,collapse,seed);
    else {
    // the roof: two slopes, a ridge, the gables""")
    rep("    // the chimney: brick, or a tin pipe with a cap","    }\n    // the chimney: brick, or a tin pipe with a cap")
    rep("    return M };\n  const sp = t3sprite(build, [0]), ax = sp[0].ax, ay = sp[0].ay;\n  const P = (x, n, z) => t3p([x, n, z]);\n  const L = [], WINS = []; wins.forEach",
        """    if(form)zHouseDetails(M,form,HW,D,WALL,RIDGE,col,trim,roofCol,seed,wins);
    zTangle(M,door<0?HW-10:-HW+10,-6,18,seed,7);
    return ZV.raise(zAge(M,seed),1.43) };
  const sp = t3sprite(build, [0]), ax = sp[0].ax, ay = sp[0].ay;
  const P = (x, n, z) => t3p([x, n, z]);
  const L = [], WINS = []; wins.forEach""")
    rep("  // the things set about it are in the way too", """  if(form==='porch')solids.push([-35,0,9,13]);
  if(form==='shed')solids.push([HW,-D+4,HW+21,0]);
  // the things set about it are in the way too""")
    rep("door - 4.5, -.4", "door - 5.6, -.4", 2)
    rep("door + 4.5, -.4", "door + 5.6, -.4", 2)
    # Keep the original vent and bucket, vary the repairs on each outhouse.
    rep("PF.loo = () =>", "PF.loo = ({seed=1}) =>")
    rep("// a bucket by the wall\n    return M }, [0]);", """// a bucket by the wall
    if(seed%3===0)ZV.boarded(M,0,-1.4,6,6,true);
    if(seed%3===1)zVines(M,-6,-2,14,seed,1);
    zTangle(M,5,-2,7,seed,6);
    return ZV.raise(zAge(M,seed),1.38) }, [0]);""")
    # Cold stoves and unlit windows throughout the village.
    rep("smoke: chim === 'none' ? [] : [[ch[0], ch[1]]]", "smoke: []")
    rep("lights: L, wins: WINS, drip: [[e0[0], e0[1], e1[0], e1[1], eave]]",
        "lights: [], wins: [], drip: [[e0[0], e0[1]-.43*eave, e1[0], e1[1]-.43*eave, 1.43*eave]]")
