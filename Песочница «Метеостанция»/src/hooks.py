"""Shared by the individual scene and the continuous world."""

def van(rep, local):
    # Reuse the game's open-backed van with the station's kit and wheelbase.
    rep("PF.van = () => { const sp = t3sprite", "PF.van = () => { let shadowModel; const sp = t3sprite")
    rep("""    return M }, [0]);
  return { s: sp[0].s, ax: sp[0].ax, ay: sp[0].ay, solids: [[-28, -16, 24, 4]].map(t3w) } };""",
        """    equipVan(M); t3scale(M,wxVanScale); shadowModel=M; return M }, [0]);
  return {...sp[0],shadowModel,solids:[[-22,-15,23,1],[-28,-5,-22,3]].map(a=>t3w(a.map(v=>v*wxVanScale)))} };""")


def mast(rep, local):
    # The animated parts can extend beyond the narrow, stationary mast.
    rep("if (x0 > cx0 + W + 2 || x0 + o.mw < cx0 - 2 || y0 > cy0 + H + 2 || y0 + o.mh < cy0 - 2) continue; VIS.push(o)",
        """const pad = o.p === 'wxSock' ? 50 : o.p === 'wxMast' ? 24 : 2;
    if (x0 > cx0 + W + pad || x0 + o.mw < cx0 - pad || y0 > cy0 + H + pad || y0 + o.mh < cy0 - pad) continue; VIS.push(o)""")
