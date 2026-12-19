// Simulation uses eight phase units per stride for footprints and sounds.
// Sample Roma's run twice as often without changing that clock.
function heroFrames(kind) {
  if (kind === 'run' && HERO.id === 'roma') return 2 * NPC_WALKN;
  return kind === 'run' || kind === 'walk' ? NPC_WALKN : 2;
}

// One shoe relative to the hip, starting at mid-stance. During support
// the shoe moves backwards at ground speed in model coordinates.
function romaStride(phase) {
  const pitch = HERO_RUN / (NPC_K * 16);
  const keys = [[0,0],[pitch,0],[2*pitch,0],[3.32,.42],
    [4.1,1.35],[4.12,2.4],[3.35,2.95],[2.12,2.7],
    [.55,2.24],[-1.28,1.8],[-2.85,1.42],[-3.73,.95],
    [-3.88,.5],[-3*pitch,.08],[-2*pitch,0],[-pitch,0]];
  const pose = {run:phase, lean:1.04, legs:{}, arms:{}};
  const angle = TAU * phase;
  pose.rise = -.34 + .46 * Math.sin(angle)**2;
  const h = HERO.look.h, hip = h*.42 + .2 + pose.rise;
  for (const side of [-1,1]) {
    const i = (Math.round(phase*16) + (side>0 ? 8 : 0)) % 16;
    const [back,up] = keys[i], x = side*1.12, drop = hip - .6 - up;
    // Solve the two equal leg segments in the sagittal plane.
    const d = Math.hypot(back,drop);
    const bend = Math.sqrt(Math.max(0,(h*.214)**2 - d*d/4))/d;
    pose.legs[side] = {
      k:[x,1+back*.5-drop*bend,hip-drop*.5-back*bend],
      f:[x,1+back,.6+up]
    };
    // Counter-swing from the shoulder. Keep the hands below the chest.
    const swing = side*Math.sin(angle+.18);
    const upper = .34 + .66*swing, fore = -.25 - .18*swing;
    const el = [side*2.88,1-pose.lean+3.1*Math.sin(upper),
      h-h/4.5*1.05-.8+pose.rise-3.1*Math.cos(upper)];
    pose.arms[side] = [[side*2.48,el[1]-2.7*Math.cos(fore),el[2]+2.7*Math.sin(fore)],el];
  }
  return pose;
}
