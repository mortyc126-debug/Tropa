"""Shared by the individual scene and the continuous world."""

def tree(rep, local):
    rep("const T = scaleTree(TREE_KINDS[j.k]", "const T = j.summit || scaleTree(TREE_KINDS[j.k]")
    rep("const dx = bend * H * .045", "const dx = (T.fixedBase ? clamp((z-88)/42,0,1) : 1) * bend * H * .045", 2)
    rep("if (m.poses) {\n    if (!E.cv", "if (E.summit) return finishOakWind(E, m.frames);\n  if (m.poses) {\n    if (!E.cv")


def life(rep, local):
    rep("stepBirds(dt); stepTracks(dt)", "stepSquirrels(dt); stepBath(dt); stepBirds(dt); stepTracks(dt)")
    rep("list.push([rkey, null]);", "list.push([rkey, null]); queueSquirrels(list);")
    rep("if (o && o.bird) { drawBird(o.bird);", "if (o?.oakLife) { o.oakLife(); continue } if (o && o.bird) { drawBird(o.bird);")
    rep("treeBird && r < .32", "treeBird && !B.node?.hill && r < .32")
    rep("objsIn(cx0 - 60, cy0 - 20, cx0 + W + 60, cy0 + H + 110)", "objsIn(cx0 - 165, cy0 - 20, cx0 + W + 165, cy0 + H + 310)")
