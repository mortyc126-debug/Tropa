// The original survey omitted water beneath road symbols and parts of
// the floodplain. Restore only surveyed reaches, before building the
// shoreline index. Coordinates and half widths are in MAPW cells.
function completeChannels(mask, width, height) {
  function channel(...points) {
    // Round bends and taper the width together. Overlapping discs also
    // cover diagonal cells, which must survive the shoreline blur.
    for (let pass = 0; pass < 3; pass++) {
      const curve = [points[0]];
      for (let i = 1; i < points.length; i++) {
        const a = points[i-1], b = points[i];
        curve.push(a.map((v,k) => .75*v + .25*b[k]), b.map((v,k) => .75*v + .25*a[k]));
      }
      curve.push(points.at(-1));
      points = curve;
    }
    for (let i = 1; i < points.length; i++) {
      const [x,y,r] = points[i-1], [u,v,s] = points[i];
      const steps = Math.max(1, Math.ceil(Math.hypot(u-x,v-y)*2));
      for (let j = 0; j <= steps; j++) {
        const f = j/steps, cx = x+(u-x)*f, cy = y+(v-y)*f, radius = r+(s-r)*f;
        for (let b = Math.max(0,Math.floor(cy-radius)); b < Math.min(height,cy+radius); b++)
          for (let a = Math.max(0,Math.floor(cx-radius)); a < Math.min(width,cx+radius); a++)
            if ((a+.5-cx)**2 + (b+.5-cy)**2 <= radius**2) mask[b*width+a] = 1;
      }
    }
  }

  // The river downstream of the mill bends back towards the bay.
  channel([1017,499,4.7],[1031,498,4.1],[1043,492,5.3],[1054,493,4.6],[1069,481,4.8]);

  // Western floodplain. The two backwaters feed the bend below the fork.
  channel([411,415,6],[418,405,5.2],[430,407,4.6],[443,402,5.4],[460,401,5.3]);
  channel([372,428,5.4],[357,413,5.2],[346,412,6.1],[336,425,5.3]);
  channel([331,395,4.8],[326,402,3.8],[324,416,3.1],[337,425,4.9]);
  channel([378,396,4.2],[367,400,3.7],[374,412,3.2],[371,426,4.6]);
  channel([337,478,6.6],[334,493,5.1],[340,504,5.4],[338,515,6.2]);

  // Keep the campsite's cut-off oxbow and its footbridge intact.
  // The main channel meanders west of camp, then turns east again.
  channel([332,762,5.2],[346,775,6.3],[345,790,5],[324,802,4.8],[312,817,5.6],
    [319,840,6.7],[337,857,4.7],[331,876,5.4],[313,892,4.5],[322,901,4.2],
    [346,894,4],[361,895,3.8],[380,890,3.4],[387,903,3.5],[390,920,4.1]);
  channel([417,1020,4.5],[428,1007,5.5],[430,993,7.2],[440,989,4.6]);

  // A long, narrow floodplain lake is separate from the main channel.
  // Replace its straight survey strip between the two remaining pools.
  for (let y = 688; y < 804; y++) mask.fill(0, y*width+210, y*width+221);
  channel([216,691,3.5],[215,704,5.8],[207,715,4.7],[204,735,6.1],
    [211,754,4.3],[222,764,5.2],[222,780,3.5],[214,797,5.4]);

  // Southern river, across both approaches to the weather station.
  channel([159,1418,3.7],[173,1419,3.6],[184,1416,3.4],[197,1418,3.6]);
  channel([214,1414,3.2],[224,1414,3.2],[235,1427,3.2],[255,1429,3.4],
    [272,1413,3.6],[284,1398,3.4],[295,1397,3.2],[310,1382,4.1]);
  channel([354,1426,5.6],[368,1422,4.9],[380,1425,4.4],[393,1420,5.4],[405,1418,7.3]);

  // Carry the three open ends through the blank border of the survey.
  channel([1490,646,7.6],[1502,646,7.6]);
  channel([10,1469,7.6],[-2,1468,7.5]);
  channel([580,1722,8],[597,1735,8],[612,1739,8]);
}
