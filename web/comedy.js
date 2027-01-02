/* All lines here use installed recordings. Story narration has its own preferences. */
'use strict';
window.HH_COMEDY = (() => {
  const cast = {leo:'Leo',maya:'Maya',mom:'Mom',dad:'Dad',brokely:'Brokely',narrator:'Narrator',boss:'Baron Crash'};
  const names = {
    10:'Recession Dragon',20:'Crash Sovereign',32:'Cosmic Inflation',36:'Token King',
    40:'Sky Baron',44:'Deep Debt',48:'Golden Goose',52:'Clockwork King',56:'Midnight Sun'
  };
  const transcript = window.HH_VOICE_MANIFEST.transcripts;
  function line(speaker,index,tag=cast[speaker]) {
    const voiceKey = 'vo_' + speaker + '_' + index;
    return { speaker, tag, voiceKey, text:transcript[voiceKey] };
  }
  const leo = n=>line('leo',n), maya = n=>line('maya',n), mom = n=>line('mom',n);
  const bro = n=>line('brokely',n), news = n=>line('narrator',n), baron = n=>line('boss',n);
  const spy = leo(0);
  const pause = spy.text.indexOf('! ') + 1;
  spy.extra = spy.text.slice(pause+1);
  spy.text = spy.text.slice(0,pause);
  const wins = [maya(0),{...mom(0),speaker:'dad',tag:cast.dad},leo(1),bro(0),news(0),leo(2),mom(1),maya(1),baron(0),leo(3),news(1),bro(1)];
  const losses = [maya(2),mom(2),leo(4),baron(1),bro(2),news(2),leo(5),mom(3),maya(3),bro(3),news(3),leo(6)];
  const records = [maya(6),leo(10),mom(5)];
  const newWins = [leo(11),maya(7),mom(6),bro(4),news(5),baron(2)];
  const newLosses = [leo(12),maya(8),mom(7),bro(5),news(6),baron(3)];
  const replies = {10:leo(7),20:maya(4),32:news(4),36:leo(8),40:mom(4),44:maya(5),48:leo(9),52:leo(13),56:maya(9)};
  const bosses = {}, cues = {}, styles = {};
  for (const level of window.HH_DATA.LEVELS.filter(l=>l.isBoss)) {
    const id = level.id;
    // The returning king and black hole keep their actors and get new dialogue.
    const source = ({52:20,56:32})[id] || id;
    if (!level.rematch) styles[level.bossStyle] = id;
    const voiced = n=>({
      ...line('boss'+source, (level.rematch ? 3 : 0) + n,names[id]), speaker:'boss'+id
    });
    bosses[id] = [replies[id],voiced(0)];
    cues[id] = [voiced(1),voiced(2)];
  }
  function battle(level, rage = false) {
    if (!level?.isBoss) return null;
    const id = level.rematch ? level.id : styles[level.bossStyle];
    return cues[id]?.[Number(rage)] || null;
  }
  const studio = {win:[],loss:[]};
  for (const kind of ['win','loss']) {
    for (let i=0;i<6;i++) {
      const voiceKey = 'quip_' + kind + '_' + i;
      studio[kind].push({voiceKey, tag:'Studio', text:transcript[voiceKey]});
    }
  }
  // Preserve all 54 existing sampler positions for returning players.
  const all = [spy,...studio.win,...studio.loss,...wins,...losses,...records,
    ...Object.values(bosses).flat(),...newWins,...newLosses,...Object.values(cues).flat()];
  function next(state, opts) {
    if (state.prefs.voiceFrequency === 'off') return null;
    if (!state.comedy || typeof state.comedy !== 'object' || Array.isArray(state.comedy)) state.comedy = {};
    const c = state.comedy;
    function tick(key) {
      const n = Number.isSafeInteger(c[key]) && c[key] >= 0 ? c[key] : 0;
      c[key] = n + 1;
      return n;
    }
    const auto = tick('plays') % 2 === 0 || state.prefs.voiceFrequency !== 'rare';
    const kind = opts.won ? 'win' : 'loss';
    const cut = () => studio[kind][tick(kind + 'Cut') % studio[kind].length];
    let q;
    if (opts.boss && bosses[opts.boss]) {
      q = tick(kind + opts.boss) % 2 ? cut() : bosses[opts.boss][opts.won ? 0 : 1];
    } else if (opts.record) {
      q = records[tick('record') % records.length];
    } else if (opts.won && !c.spyVoiced && !opts.endless) {
      c.spyVoiced = true;
      q = spy;
    } else {
      const turn = tick(kind) % 6;
      if (turn === 0) q = cut();
      else if (turn === 1) {
        const pool = opts.won ? newWins : newLosses;
        q = pool[tick(kind+'Meta') % pool.length];
      } else if (turn === 4 && opts.original) q = { ...opts.original(), tag:'Studio' };
      else {
        const pool = opts.won ? wins : losses;
        q = pool[tick(kind+'Script') % pool.length];
      }
    }
    return { ...q, auto };
  }
  return { all, next, bosses, cues, battle };
})();
