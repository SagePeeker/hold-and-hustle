/* Local trials and recent results. This module never modifies campaign rewards. */
'use strict';
(() => {
  // Existing times were earned against the original seven. Give the harder
  // rematches their own record without duplicating the training roster.
  const fights = window.HH_DATA.LEVELS.filter(l => l.isBoss);
  const bosses = fights.filter(l => !l.rematch);
  const rematches = fights.filter(l => l.rematch);
  const circuits = [
    { id:'classic', title:'Old Money', bosses:bosses.filter(l => l.id <= 32), scene:3 },
    { id:'overtime', title:'Night Shift', bosses:bosses.filter(l => l.id > 32), scene:9 },
    { id:'all', title:'Hostile Takeover', bosses, scene:12 },
    { id:'encore', title:'Encore', bosses:rematches, bonusChapter:14 }
  ];
  const count = n => Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  const finishTime = seconds => {
    const tenths = Math.round(seconds * 10);
    return Math.floor(tenths/600) + ':' + String(Math.floor(tenths/10)%60).padStart(2,'0') + '.' + tenths%10;
  };
  function start(id) {
    const track = circuits.find(c => c.id === id);
    if (!track) return null;
    return { track, cleared:0, elapsed:0, clean:0, over:false };
  }
  function score(race, result, state) {
    if (race.over || race.track.bosses[race.cleared]?.id !== result.levelId) return null;
    race.elapsed += Math.max(0, Number(result.elapsed) || 0);
    if (result.won) {
      race.cleared++;
      if (!result.lastHit) race.clean++;
    }
    const id = race.track.id;
    const total = race.track.bosses.length;
    const complete = race.cleared === total;
    race.over = complete || !result.won;
    if (!race.over) return { next:race.track.bosses[race.cleared] };
    const prev = state.bossBest?.[id] || {};
    const fastest = complete && (!(prev.time > 0) || race.elapsed < prev.time);
    const best = {
      time:fastest ? race.elapsed : Number(prev.time) || 0,
      cleared:Math.max(count(prev.cleared),race.cleared),
      wins:count(prev.wins) + Number(complete),
      clean:Math.max(count(prev.clean),race.clean)
    };
    state.bossBest = { ...state.bossBest, [id]:best };
    return { complete, fastest, best };
  }
  function record(state, result, name, detail) {
    const prior = recent(state);
    state.recentRuns = [{
      name, detail, won:!!result.won,
      source:result.lastHit?.source || '', tip:result.lastHit?.counter || '',
      cash:count(result.total), elapsed:count(Math.round(result.elapsed * 10)) / 10,
      near:count(result.nearMisses), dips:count(result.dips)
    }, ...prior.slice(0,11)];
  }
  function recent(state) {
    return Array.isArray(state.recentRuns) ? state.recentRuns.filter(v => v && typeof v.name === 'string').slice(0,12) : [];
  }
  window.HH_TRIALS = { bosses, circuits, start, score, record, recent, finishTime };
})();
