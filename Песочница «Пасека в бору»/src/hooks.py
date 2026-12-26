"""Shared by the individual scene and the continuous world."""

def bees(rep, local):
    rep("function drawLife() { worldT();", "function drawLife() { worldT(); drawApiaryBees();")

    rep("  sndUpdate(dt);", "  if (!paused && !document.hidden) stepApiary(dt);\n  sndUpdate(dt);")
    rep("sndCamp(dt); if (!SND.on", "sndCamp(dt); updateApiaryAudio(dt); if (!SND.on")
    # Leave space in the mix near the hives. The forest keeps its original levels.
    rep("lvl(SND.windT, (.075", "const clearingMix = apiaryPresence();\n  lvl(SND.windT, (1 - .28 * clearingMix) * (.075")
    rep("lvl(SND.birds, .33 * act", "lvl(SND.birds, (1 - .35 * clearingMix) * .33 * act")
