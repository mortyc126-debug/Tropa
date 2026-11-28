const INTRO_ON = /[?&]intro\b/.test(location.search) || typeof INTRO_PREVIEW !== 'undefined';
const HERO0 = INTRO_ON ? null : (() => { try { return localStorage.getItem('trail.hero') } catch (e) { return null } })(); let HERO = HEROES[HERO0] || HEROES.roma, HGEN = 0;
// the hero changed: their pictures made again (on foot at once as needed; on the bike in the background, the old ones dropped)
function setHero(id) { if (!HEROES[id]) return; try { localStorage.setItem('trail.hero', id) } catch (e) { } if (HERO.id === id) return; HERO = HEROES[id]; HGEN++; HSPR.clear();
  RSETS.clear(); RPND.clear(); SPR_ST.clear(); SPND.clear(); SQ.length = 0; RORDER = null; STAND.k = 0; STAND.go = 0; STAND.cv = null; $('bHero').innerHTML = 'Герой: <b>' + HERO.name + '</b>' }
// the choosing: the two of them standing side by side, large; a click (or a tap) on one
function heroPortrait(id) { const L = HEROES[id].look, sp = t3sprite(() => { const M = personModel(L, { sway: id === 'roma' ? 1 : -1, fine: 1 }); t3rot(M, id === 'roma' ? 210 : 150); t3scale(M, NPC_K * 3.2); return M }, [0])[0]; return sp.s.canvas() }
function heroPick(first) { const P = $('heroPick'); if (!P.dataset.made) { P.dataset.made = 1; for (const b of P.querySelectorAll('button[data-h]')) { const c = heroPortrait(b.dataset.h); c.className = 'por'; b.prepend(c); b.onclick = () => { setHero(b.dataset.h); P.hidden = true; paused = P.wasPaused; if (P.first) introStart(null) } } }
  P.first = first; P.wasPaused = first ? false : paused; paused = true; P.hidden = false }
