/* Endless and Daily. Keep the date, arena, director and draft random streams independent. */
'use strict';
window.HH_RUNS = (() => {
  const DATA = window.HH_DATA;
  const treats = DATA.LIFE_TREATS;
  const dailySeed = () => +new Date().toISOString().slice(0, 10).replace(/-/g, '');
  function random(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffled(list, rng) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const triggers = {
    coin: 'Coin', dip: 'Dip', dash: 'Dash', parry: 'Parry', hit: 'Hit',
    near: 'Near miss', flex: 'Flex blast'
  };
  const names = { cash: 'cash', charge: 'Flex', calm: 'Rush', zen: 'Zen', shield: 'shield', sprint: 'dash cooldown' };
  const formatGain = (type, n) => {
    const sign = type === 'calm' || type === 'sprint' ? '−' : '+';
    const unit = type === 'shield' || type === 'sprint' ? 's' : '';
    return sign + (+n.toFixed(2)) + unit + ' ' + names[type];
  };
  function grant(p, type, n) {
    if (type === 'cash') p.bonusCash += Math.round(n);
    if (type === 'charge') p.flexCharge = Math.min(100, p.flexCharge + n);
    if (type === 'calm') p.rush = Math.max(0, p.rush - n);
    if (type === 'zen') p.zen = Math.min(100, p.zen + n);
    if (type === 'shield') p.invuln = Math.max(p.invuln, n);
    if (type === 'sprint') p.dashCd = Math.max(0, p.dashCd - n);
  }

  // Rank II plus the listed treat unlocks a Signature for the rest of this run.
  const signatures = [
    ['Green Light',    'Parries reset Dash.',                'parry', 'sprint', 5],
    ['Sunday Dinner',  'First Dip each wave heals 1 HP.',    'dip',   'heal',   1],
    ['Fresh Air',      'Dashes clear all Rush.',             'dash',  'calm', 100],
    ['Iron Will',      'Flex blasts restore all Zen.',       'flex',  'zen',  100],
    ['Rain Check',     'Hits refill Flex.',                  'hit',   'charge',100],
    ['Plus One',       'First coin each wave heals 1 HP.',   'coin',  'heal',   1],
    ['Encore',         'Flex blasts refund 35 Flex.',        'flex',  'charge',35],
    ['Shooting Star',  'Near misses shield you for 0.75s.',  'near',  'shield',0.75]
  ];
  // Perk, trigger, payout, amount, treat index, tier IV trigger, Duo partner, Duo name.
  const rules = {
    float:  ['Float',          'coin',  'charge',  5, 0],
    sidestep:['Sidestep',      'dash',  'calm',    7, 2],
    nerve:  ['Nerves of Gold', 'near',  'cash',   24, 3],
    rebate: ['Rebate',         'parry', 'charge', 10, 1],
    cushion:['Soft Landing',   'hit',   'zen',    16, 4],
    pocket: ['Pocket Change',  'dip',   'sprint',0.65, 5],
    home:   ['Rent Control',   'hit',   'cash',   66, 1, 'parry', 'float',   'House Money'],
    food:   ['Second Helping', 'dip',   'zen',    24, 0, 'coin',  'rebate',  'Free Lunch'],
    drip:   ['Gold Lining',    'flex',  'cash',   38, 6, 'dip',   'nerve',   'Dressed to Bill'],
    ride:   ['Turbo Tax',      'dash',  'charge',  8, 2, 'near',  'float',   'Fare Share'],
    social: ['Referral Fee',   'coin',  'cash',   13, 5, 'dip',   'sidestep','Group Rate'],
    mind:   ['Clear Head',     'parry', 'zen',    22, 4, 'near',  'nerve',   'Cold Read'],
    hustle: ['Side Gig',       'dip',   'cash',   42, 5, 'near',  'rebate',  'Double Shift'],
    tech:   ['Hot Swap',       'coin',  'sprint',0.38, 0, 'dip',   'sidestep','Fast Track'],
    health: ['Runner’s High',  'near',  'calm',   17, 3, 'dash',  'float',   'Paid Leave'],
    crew:   ['Bodyguard',      'dip',   'shield',0.46, 1, 'flex',  'rebate',  'Safety Net'],
    brand:  ['Hype Cycle',     'flex',  'sprint',1.15, 6, 'parry', 'sidestep','Prime Time'],
    luck:   ['Lucky Break',    'near',  'charge',  9, 7, 'coin',  'rebate',  'Jackpot'],
    shoes:  ['Quick Change',   'dash',  'zen',    14, 4, 'coin',  'nerve',   'Sole Trader'],
    aura:   ['Afterglow',      'parry', 'shield',0.67, 7, 'dip',   'float',   'Golden Hour']
  };
  const ids = Object.keys(rules);
  const basics = ids.filter(id => !rules[id][5]);
  const category = id => DATA.LIFE_UPGRADES.find(u => u.id === id);
  const icon = id => ({ float:'◈', sidestep:'➤', nerve:'✦', rebate:'↺', cushion:'◒', pocket:'◆' }[id] || category(id).icon);
  const perkName = id => rules[id][0];
  const rank = n => n > 1 ? 'II' : 'I';
  const pair = id => treats[rules[id][4]];
  function describe(id, tier, power = 1) {
    const [,trigger,type,amount,,second] = rules[id];
    const events = triggers[trigger] + (second && tier >= 4 ? ' or ' + triggers[second].toLowerCase() : '');
    const cost = type === 'cash' ? ' · +' + Math.ceil(4 / power) + ' Rush' : '';
    return events + ' → ' + formatGain(type, amount * power) + cost;
  }
  function upgrade(id, tier) {
    const [name,,,,,second,,duo] = rules[id];
    return ['', 'Draft ' + name, 'Focus packs ' + pair(id).name, name + ' quirk',
      name + ' on ' + triggers[second], 'Duo · ' + duo, name + ' quirk II'][tier] || '';
  }
  const duos = [
    ['float', 'sidestep', 'Petty Cash', 'dash', 'cash', 18],
    ['nerve', 'rebate', 'Counteroffer', 'parry', 'calm', 50],
    ['cushion', 'pocket', 'Grace Period', 'flex', 'calm', 24]
  ];
  for (const id of ids) {
    const [,,type,amount,,trigger,partner,name] = rules[id];
    if (partner) duos.push([id, partner, name, rules[partner][1], type, amount]);
  }
  const duoText = d => triggers[d[3]] + ' → ' + formatGain(d[4], d[5]);
  const interest = [
    ['Elite payroll', '20% more elite chance for richer drops. +20% cash.'],
    ['Fast money', 'Enemies move 10% faster. +15% cash.'],
    ['Open market', 'Reinforcements build up 20% faster. +20% cash.']
  ];
  const interestBonus = choices => (choices[0] ? 20 : 0) + (choices[1] ? 15 : 0) + (choices[2] ? 20 : 0);
  const clauses = [
    ['Head hunters', '20% more elite chance', 0.3],
    ['Overtime', 'Enemies move 10% faster', 0.2],
    ['Hiring spree', 'Reinforcements build up 20% faster', 0.25]
  ];
  const contracts = [
    ['Minimalist', '+1× cash after each wave without a treat, up to 4×. Spend one to reset.'],
    ['No-Touch Streak', '+50% cash per clean wave, up to +200%. A hit resets the streak.']
  ];
  const twists = ['FAST CYCLES', 'DOUBLE WAVE', 'AGGRESSIVE', 'SHARP TURNS', 'MIXED STORM'];
  const traps = {
    'PAPER TEAR': '✂', 'TICKER BELT': '⇉', 'AUDIT LASER': '✳', 'BURNER LLC': '▣',
    'TRUST VAULT': '⌾', 'BEAR FOG': '☁', 'BOSS':'♛'
  };
  function meta(state) {
    const old = state.stockroom;
    if (!old || typeof old !== 'object' || Array.isArray(old)) state.stockroom = {};
    const m = state.stockroom;
    if (!Array.isArray(m.codex)) m.codex = [];
    if (!Array.isArray(m.interest)) m.interest = [];
    if (!m.quirks || typeof m.quirks !== 'object' || Array.isArray(m.quirks)) m.quirks = {};
    return m;
  }
  function pack(state, id) {
    if (treats.some(t => t.id === id)) meta(state).packed = id;
  }

  function start(state, save, daily = false) {
    const m = meta(state);
    const seed = daily ? dailySeed() : Math.floor(Math.random() * 4294967296);
    const levels = {};
    for (const id of ids) {
      const tier = Math.floor(Number((state.upgrades || {})[id]) || 0);
      levels[id] = daily || basics.includes(id) ? 6 : Math.max(0, Math.min(6, tier));
    }
    const focus = !daily && ids.includes(m.focus) && levels[m.focus] ? m.focus : null;
    const quirk = daily ? 'float' : m.quirks[state.avatar] || 'float';
    const first = ids.includes(quirk) && levels[quirk] >= 3 ? quirk : 'float';
    const skills = { [first]: !basics.includes(first) && levels[first] >= 6 ? 2 : 1 };
    const pantry = new Set();
    if (focus && levels[focus] >= 2) pantry.add(rules[focus][4]);
    const packed = treats.findIndex(t => t.id === m.packed);
    if (!daily && packed >= 0) {
      pantry.add(packed);
      delete m.packed;
      save();
    }
    const difficulty = interest.map((_,i) => !daily && !!m.interest[i]);
    return buildRun(state, save, { daily, seed, levels, focus, skills, pantry, difficulty });
  }

  // Only the between-wave build is persisted. Arena state and banked cash belong
  // to the engine. Reject expired Daily runs and partial or unknown save formats.
  const integer = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
  const flags = (a, n) => Array.isArray(a) && a.length === n && a.every(v => typeof v === 'boolean');
  function restore(state, save, data) {
    if (!data || data.version !== 1 || typeof data.daily !== 'boolean' ||
        !integer(data.seed, 0, 0xffffffff) || (data.daily && data.seed !== dailySeed()) ||
        !flags(data.difficulty, interest.length) || !flags(data.signed, contracts.length) ||
        !integer(data.rerolls, 0, 2) || !integer(data.debt, 0, 11) ||
        !integer(data.loop, -1, clauses.length - 1) || !integer(data.clean, 0, 4) ||
        !integer(data.thrift, 0, 3) || typeof data.spent !== 'boolean' ||
        !Array.isArray(data.pantry) || !data.pantry.every(i => integer(i, 0, treats.length - 1))) return null;
    const { levels, skills } = data;
    if (!levels || !skills || !Object.keys(skills).length ||
        !ids.every(id => integer(levels[id], data.daily || basics.includes(id) ? 6 : 0, 6)) ||
        !Object.keys(skills).every(id => ids.includes(id) && levels[id] && integer(skills[id], 1, 2)) ||
        ![data.focus, data.banished].every(id => id === null || (ids.includes(id) && levels[id])) ||
        (data.daily && (data.focus || data.difficulty.some(Boolean)))) return null;
    return buildRun(state, save, data, true);
  }

  function buildRun(state, save, data, restoring = false) {
    const { daily, seed, focus } = data;
    const levels = { ...data.levels }, skills = { ...data.skills };
    const level = id => levels[id];
    const pool = ids.filter(id => level(id) >= 1);
    const pantry = new Set(data.pantry);
    const mods = { cash: 1, flex: 1, speed: 1, pressure: 1, elite: 0 };
    const difficulty = data.difficulty.slice();
    const signed = restoring ? data.signed.slice() : [false, false];
    const moves = new Set(), deals = new Set(), healed = new Set();
    let { debt = 0, loop = -1, clean = 0, thrift = 0, spent = false,
      rerolls = 2, banished = null } = data;
    let damaged = false;
    function snapshot() {
      return {
        version: 1, daily, seed, focus, levels: { ...levels }, skills: { ...skills },
        pantry: [...pantry], difficulty: difficulty.slice(), signed: signed.slice(),
        debt, loop, clean, thrift, spent, rerolls, banished
      };
    }
    const leverage = () => 1 + debt / 10;
    function update() {
      mods.elite = Math.min(0.75, (difficulty[0] ? 0.2 : 0) + (loop === 0 ? 0.2 : 0) + debt * 0.04);
      mods.speed = 1 + (difficulty[1] ? 0.1 : 0) + (loop === 1 ? 0.1 : 0);
      mods.pressure = 1 + (difficulty[2] ? 0.2 : 0) + (loop === 2 ? 0.2 : 0);
      mods.flex = 1 + (loop === -1 ? 0 : clauses[loop][2]);
      mods.cash = (1 + interestBonus(difficulty) / 100) * (1 + clean * 0.5 + thrift);
    }
    update();

    function discover(silent = false) {
      const lines = [];
      function record(name, text, type) {
        if (silent) return;
        lines.push({ name, text, type });
        const { codex } = meta(state);
        if (!codex.includes(name)) codex.push(name);
      }
      for (const id in skills) {
        const i = rules[id][4];
        if (skills[id] === 2 && pantry.has(i) && !moves.has(i)) {
          moves.add(i);
          record(signatures[i][0], signatures[i][1], 'signature');
        }
      }
      for (const d of duos) {
        if (level(d[0]) >= 5 && skills[d[0]] && skills[d[1]] && !deals.has(d)) {
          deals.add(d);
          record(d[2], duoText(d), 'duo');
        }
      }
      if (lines.length) save();
      return lines;
    }
    const opening = discover(restoring);

    function event(kind, p) {
      if (kind === 'start' && opening.length) sound(opening[0].type);
      if (kind === 'hit') {
        damaged = true;
        clean = 0;
        update();
      }
      for (const id in skills) {
        const [,trigger,type,amount,,second] = rules[id];
        if (trigger !== kind && !(second === kind && level(id) >= 4)) continue;
        const power = skills[id] * leverage();
        grant(p, type, amount * power);
        if (type === 'cash') p.rush = Math.min(100, p.rush + Math.ceil(4 / power));
      }
      for (const d of deals) if (d[3] === kind) grant(p, d[4], d[5]);
      for (const i of moves) {
        const [,,trigger,type,n] = signatures[i];
        if (trigger !== kind) continue;
        if (type !== 'heal') grant(p, type, n);
        else if (!healed.has(i)) {
          p.hp = Math.min(p.hp + 1, p.maxHp);
          healed.add(i);
        }
      }
    }

    function wave(w) {
      const rng = random(seed ^ Math.imul(w, 0x9e3779b1));
      const def = DATA.generateEndlessWave(w, Math.floor(rng() * 4294967296));
      def.seed = Math.floor(rng() * 4294967296);
      def.twist = def.isBoss ? 'BOSS FLOOR' : w === 1 ? 'WARM-UP' : twists[Math.floor(rng() * twists.length)];
      return def;
    }
    function preview(w) {
      const def = wave(w);
      const trap = window.HH_COMBAT.trap(def);
      return 'W' + w + ' · ' + def.twist + (traps[trap] ? '  ' + traps[trap] + ' ' + trap : '');
    }
    // The initial deal, optional rerolls and arena generation use separate streams.
    // Spending a reroll never advances the sequence for the next wave.
    const eligible = () => pool.filter(id => id !== banished);
    function offers(w) {
      const round = Math.floor((w - 1) / 2);
      const rng = random(seed ^ Math.imul(round + 1, 0x85ebca6b));
      const deck = shuffled(pool, rng);
      const featured = focus && round === 0 ? focus : deck[0];
      const other = deck.filter(id => id !== featured);
      // Keep every unrelated seeded slot unchanged when a perk is banished.
      const slots = [featured, other[(w - 1) % 2], other[2]];
      const removed = slots.indexOf(banished);
      if (removed >= 0) slots[removed] = deck.find(id => !slots.includes(id));
      const choices = slots.slice(0, 2);
      const contract = (round + (seed & 1)) % 2;
      // The next round opens with the treat for the previous featured pair.
      const treat = w > 1 && w % 2 ? rules[offers(w - 1).choices[0]][4] : rules[w === 1 ? choices[0] : choices[1]][4];
      return { choices, contract, treat, extra: slots[2] };
    }
    function summary() {
      const names = Object.keys(skills).map(id => perkName(id) + ' ' + rank(skills[id]));
      return names.concat(signatures.filter((_,i) => moves.has(i)).map(s => s[0]), duos.filter(d => deals.has(d)).map(d => d[2]),
        contracts.filter((c,i) => signed[i]).map(c => c[0]), debt ? ['Debt ' + debt] : [],
        loop >= 0 ? [clauses[loop][0]] : []).join(' · ');
    }

    function draft(info, resume) {
      const w = info.waveCleared, next = info.nextWave;
      const player = info.player;
      if (signed[0]) thrift = spent ? 0 : Math.min(3, thrift + 1);
      if (signed[1]) clean = damaged || info.damaged ? 0 : Math.min(4, clean + 1);
      spent = damaged = false;
      healed.clear();
      update();
      if (w % 5 === 0) rerolls = Math.min(2, rerolls + 1);
      let deal = offers(w);
      let borrowing = false, roll = 0;
      const extraSlot = () => !daily && !roll && signed[deal.contract];
      const displayed = () => extraSlot() ? [...deal.choices, deal.extra] : deal.choices;
      function reroll() {
        if (!rerolls) return;
        rerolls--;
        const rng = random(seed ^ Math.imul(w, 0x27d4eb2f) ^ Math.imul(++roll, 0x165667b1));
        const previous = displayed();
        const deck = shuffled(eligible(), rng);
        // The smallest pool has three remaining perks. In that case keep one
        // familiar option and rotate the contract and treat as well.
        const fresh = deck.filter(id => !previous.includes(id));
        const choices = fresh.concat(deck.filter(id => previous.includes(id))).slice(0, 2);
        const pairId = choices.concat(deck).find(id => rules[id][4] !== deal.treat);
        deal = { choices, contract: 1 - deal.contract, treat: rules[pairId][4] };
        sound('draft');
        showDraft();
      }
      function chooseBanish() {
        if (banished) return;
        const paper = dialog('Banish a perk', 'ONCE PER RUN', showDraft, 'Cancel banish');
        el(paper, 'p', 'run-note', 'Replace one perk now and keep it out of future drafts this run. You keep earned ranks and still pick a deal.');
        const shown = displayed();
        const deck = shuffled(eligible(), random(seed ^ Math.imul(w, 0x9e3779b9) ^ roll));
        const replacement = deck.find(id => !shown.includes(id));
        for (const id of shown) {
          card(paper, icon(id), perkName(id), 'BANISH', 'Replace with ' + perkName(replacement), () => {
            banished = id;
            if (deal.extra === id) deal.extra = replacement;
            deal.choices = deal.choices.map(key => key === id ? replacement : key);
            // Always leave a possible recipe for the offered treat.
            if (!pool.some(key => rules[key][4] === deal.treat && (key !== id || skills[key] === 2))) {
              deal.treat = rules[replacement][4];
            }
            sound('draft');
            showDraft();
          });
        }
        button(paper, 'run-next', 'Keep all perks', showDraft);
      }
      function finish() {
        close();
        resume();
      }
      function ready(lines) {
        if (!lines.length) return finish();
        sound(lines[0].type);
        const paper = dialog('Deal struck', 'NEW THIS RUN');
        for (const line of lines) {
          const seal = el(paper, 'div', 'run-seal');
          el(seal, 'small', '', line.type === 'duo' ? 'DUO DEAL' : 'SIGNATURE MOVE');
          el(seal, 'h3', '', line.name);
          el(seal, 'p', '', line.text);
        }
        button(paper, 'run-next', 'Play wave ' + next, finish);
      }
      function pick(type, effect) {
        if (borrowing) debt++;
        effect();
        update();
        const lines = discover();
        if (!lines.length) sound(borrowing ? 'debt' : type);
        ready(lines);
      }
      function showDraft() {
        const paper = dialog('Pick a deal', 'WAVE ' + w + ' BANKED  ·  $' + info.waveCash.toLocaleString());
        el(paper, 'div', 'run-preview', preview(next));
        const stats = el(paper, 'details', 'run-status');
        el(stats, 'summary', '', 'Your build  ·  ' + (+mods.cash.toFixed(2)) + '× cash  ·  ' + (+mods.flex.toFixed(2)) + '× Flex');
        el(stats, 'p', '', summary());
        if (pantry.size) el(stats, 'p', '', 'Treats · ' + [...pantry].map(i => treats[i].name).join(', '));
        if (signed[0]) el(stats, 'p', '', 'Minimalist · ' + thrift + ' saved waves');
        if (signed[1]) el(stats, 'p', '', 'No-Touch · ' + clean + ' clean waves');
        el(stats, 'p', '', 'Reroll changes this deal. Each boss restores one reroll, up to two.');
        el(stats, 'p', '', banished ? 'Banished this run · ' + perkName(banished) :
          'Banish replaces one perk for the rest of this run.');
        const tools = el(paper, 'div', 'run-tools');
        button(tools, 'run-reroll', '↻ Reroll · ' + rerolls, reroll).disabled = !rerolls;
        button(tools, 'run-banish', '⊘ Banish · ' + (banished ? 0 : 1), chooseBanish).disabled = !!banished;
        const addPerk = id => {
          const n = (skills[id] || 0) + 1;
          if (n > 2) {
            card(paper, icon(id), perkName(id), 'MAXED', 'Cash out for +35 Flex and clear Rush.', () =>
              pick('draft', () => { grant(player, 'charge', 35); grant(player, 'calm', 100); }));
            return;
          }
          const power = n * (leverage() + (borrowing ? 0.1 : 0));
          const i = rules[id][4];
          const hint = n === 2 && pantry.has(i) ? '★ ' + signatures[i][0] : 'II + ' + pair(id).name;
          const duo = duos.find(d => level(d[0]) >= 5 && !deals.has(d) &&
            ((d[0] === id && skills[d[1]]) || (d[1] === id && skills[d[0]])));
          const btn = card(paper, icon(id), perkName(id) + ' ' + rank(n), 'PERK',
            describe(id, level(id), power), () => pick('draft', () => { skills[id] = n; }));
          el(btn.lastChild, 'em', '', duo ? '★ Duo · ' + duo[2] : hint);
        };
        deal.choices.forEach(addPerk);
        const c = deal.contract;
        if (extraSlot()) addPerk(deal.extra);
        else if (signed[c]) card(paper, '✒', contracts[c][0], 'RENEW',
          'Keep the streak. Restore 30 Flex and clear Rush.', () => pick('contract', () => {
            grant(player, 'charge', 30);
            grant(player, 'calm', 100);
          }), 'contract');
        else card(paper, '✒', contracts[c][0], 'CONTRACT', contracts[c][1], () =>
          pick('contract', () => { signed[c] = true; }), 'contract');
        const t = treats[deal.treat];
        const links = pool.filter(id => pair(id) === t && (id !== banished || skills[id] === 2)).map(perkName);
        const snack = card(paper, t.icon, t.name, 'TREAT', '+1 HP and +30 Flex. Resets Minimalist.', () =>
          pick('draft', () => {
            player.hp = Math.min(player.maxHp, player.hp + 1);
            grant(player, 'charge', 30);
            pantry.add(deal.treat);
            spent = true;
            thrift = 0;
          }), 'treat');
        el(snack.lastChild, 'em', '', '★ ' + signatures[deal.treat][0] + ' with rank II ' + links.join(' or '));
        if (debt < 11) {
          const charge = button(paper, 'run-borrow', '', () => {
            borrowing = !borrowing;
            showDraft();
          });
          charge.setAttribute('aria-pressed', String(borrowing));
          el(charge, 'strong', '', (borrowing ? '✓ ' : '+ ') + 'Overleveraged · Debt ' + (debt + 1));
          el(charge, 'span', '', (leverage() + 0.1).toFixed(1) + '× perk power, lower Rush cost. +4% elite chance.');
        } else el(paper, 'p', 'run-note', 'Max debt · 2.1× perk power');
      }
      if (w % 5 === 0) {
        const paper = dialog('Raise the stakes', 'BOSS DOWN  ·  LOOP ' + (1 + w / 5));
        el(paper, 'div', 'run-preview', preview(next));
        el(paper, 'p', 'run-note', 'Pick one enemy advantage for the next five waves. Your previous choice expires.');
        clauses.forEach(([name, effect, bonus], i) => {
          card(paper, ['♛', '»', '✚'][i], name, '+' + Math.round(bonus * 100) + '% FLEX', effect, () => {
            loop = i;
            update();
            sound('contract');
            showDraft();
          }, 'contract');
        });
      } else showDraft();
    }
    return { daily, seed, mods, event, wave, draft, summary, preview, offers, snapshot };
  }

  // Native buttons and a scrollable sheet stay usable with touch, a keyboard or a short viewport.
  let overlay, previousFocus, dismiss;
  const busy = () => !!overlay;
  const sound = kind => window.HH_AUDIO.playEvent(kind);
  function el(parent, tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    parent.appendChild(node);
    return node;
  }
  function button(parent, className, label, onClick) {
    const node = el(parent, 'button', className, label);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  }
  function card(parent, symbol, name, tag, detail, click, style = '') {
    const tile = click ? button(parent, 'run-card ' + style, '', click) : el(parent, 'div', 'run-card ' + style);
    const glyph = el(tile, 'span', 'run-icon', symbol);
    glyph.setAttribute('aria-hidden', 'true');
    const body = el(tile, 'span', 'run-body');
    el(body, 'small', '', tag);
    el(body, 'strong', '', name);
    el(body, 'span', '', detail);
    return tile;
  }
  function close() {
    overlay.remove();
    overlay = null;
    dismiss = null;
    if (previousFocus) previousFocus.focus({ preventScroll: true });
  }
  function back() {
    if (!overlay) return false;
    if (dismiss) dismiss();
    return true;
  }
  function dialog(title, stamp, onClose, closeLabel = 'Close stockroom') {
    dismiss = onClose;
    if (!overlay) {
      previousFocus = document.activeElement;
      overlay = el(document.body, 'section', 'run-overlay');
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.addEventListener('keydown', e => {
        e.stopPropagation();
        if (e.key === 'Escape') back();
        if (e.key === 'Tab') {
          const links = overlay.querySelectorAll('button:not(:disabled), summary');
          if (links.length && ((e.shiftKey && (e.target === links[0] || e.target === overlay.firstChild)) ||
            (!e.shiftKey && e.target === links[links.length - 1]))) {
            e.preventDefault();
            links[e.shiftKey ? links.length - 1 : 0].focus();
          }
        }
      });
    }
    overlay.setAttribute('aria-label', title);
    overlay.textContent = '';
    const paper = el(overlay, 'div', 'run-paper');
    paper.tabIndex = -1;
    paper.focus({ preventScroll: true });
    const head = el(paper, 'div', 'run-head');
    el(head, 'small', '', stamp);
    el(head, 'h2', '', title);
    if (dismiss) button(head, 'run-close', '×', dismiss).setAttribute('aria-label', closeLabel);
    return paper;
  }

  function stockroom(state, save, tab = 'desk', onClose) {
    const m = meta(state);
    const avatar = DATA.AVATARS.find(a => a.id === state.avatar) || DATA.AVATARS[0];
    const level = id => basics.includes(id) ? 6 : Number((state.upgrades || {})[id]) || 0;
    const tabs = { desk: 'Draft', closet: 'Quirk', safe: 'Safe', debt: 'Debt', book: 'Codex' };
    function finish() {
      close();
      if (onClose) onClose();
    }
    function show(page, y = 0) {
      const paper = dialog('Stockroom', 'ENDLESS  ·  ' + avatar.name.toUpperCase(), finish);
      paper.classList.add('run-stockroom');
      const bar = el(paper, 'div', 'run-tabs');
      for (const key in tabs) {
        const b = button(bar, '', tabs[key], () => show(key));
        b.setAttribute('aria-pressed', String(key === page));
      }
      const body = el(paper, 'div', 'run-list');
      function refresh() {
        save();
        sound('draft');
        show(page, body.scrollTop);
      }
      if (page === 'debt') {
        const pct = interestBonus(m.interest);
        el(body, 'h3', '', 'Debt interest · +' + pct + '% cash');
        el(body, 'p', 'run-note', 'Stack any risks for your next Endless run. Daily keeps its own rules.');
        interest.forEach(([name,text], i) => {
          const selected = !!m.interest[i];
          const tile = card(body, selected ? '✓' : '+', name, 'TIER ' + (i + 1), text, () => {
            m.interest[i] = !selected;
            refresh();
          });
          tile.setAttribute('aria-pressed', String(selected));
        });
      } else if (page === 'book') {
        const count = signatures.concat(duos.map(d => [d[2]])).filter(d => m.codex.includes(d[0])).length;
        el(body, 'h3', '', 'Synergy Codex · ' + count + '/' + (signatures.length + duos.length));
        el(body, 'p', 'run-note', 'Discoveries stay here. Moves last one run. Daily lets you try every recipe.');
        signatures.forEach(([name,text], i) => {
          const known = m.codex.includes(name);
          const recipe = treats[i].name + ' + rank II ' + ids.filter(id => rules[id][4] === i).map(perkName).join(' or ');
          const tile = card(body, treats[i].icon, name, known ? 'SIGNED' : 'SIGNATURE', recipe, null, known ? 'earned' : '');
          el(tile.lastChild, 'em', '', text);
        });
        el(body, 'h3', '', 'Duo Deals');
        for (const d of duos) {
          const known = m.codex.includes(d[2]);
          const need = level(d[0]) < 5 ? ' · ' + category(d[0]).name + ' tier 5' : '';
          const tile = card(body, '✦', d[2], known ? 'SIGNED' : 'DUO',
            perkName(d[0]) + ' + ' + perkName(d[1]) + need, null, known ? 'earned' : '');
          el(tile.lastChild, 'em', '', duoText(d));
        }
      } else if (page === 'safe') {
        const today = dailySeed();
        const treat = treats[Math.floor(random(today)() * treats.length)];
        const claimed = m.lastMail === today;
        const packed = treats.find(t => t.id === m.packed);
        el(body, 'h3', '', 'Today’s parcel');
        el(body, 'p', 'run-note', 'Pack one treat for your next Endless run. A purchase in Live Life replaces it. The parcel changes at midnight UTC.');
        const tile = card(body, treat.icon, treat.name, claimed ? 'CLAIMED' : 'FREE', signatures[treats.indexOf(treat)][1] + ' Pair with a matching rank II perk.',
          claimed ? null : () => {
            pack(state, treat.id);
            m.lastMail = today;
            refresh();
          }, 'treat');
        if (!claimed) el(tile.lastChild, 'em', '', 'Tap to pack this treat');
        el(body, 'p', 'run-note', 'Packed · ' + (packed ? packed.name : 'Empty'));
      } else {
        const closet = page === 'closet';
        el(body, 'h3', '', closet ? avatar.name + '’s starting quirk' : 'Focus a perk');
        el(body, 'p', 'run-note', closet ?
          'Start with one perk. Upgrade a lifestyle to tier 3 for more quirks, then tier 6 for rank II.' :
          'Your focus appears in the first two drafts. Tier 2 packs its treat. Tier 4 adds a trigger and tier 5 opens a Duo Deal.');
        const selected = closet ? m.quirks[avatar.id] || 'float' : m.focus;
        for (const id of ids) {
          const tier = level(id), need = closet ? 3 : 1;
          const base = basics.includes(id);
          const active = id === selected;
          const tag = tier < need ? category(id).name + ' ' + need : active ? '✓ ON' : base ? 'BASE' : category(id).name;
          const n = closet && tier >= 6 && !base ? 2 : 1;
          const tile = card(body, icon(id), perkName(id) + (closet ? ' ' + rank(n) : ''), tag,
            describe(id, tier, n), tier < need ? null : () => {
              if (closet) m.quirks[avatar.id] = id;
              else m.focus = active ? '' : id;
              refresh();
            }, tier < need ? 'locked' : '');
          if (tier >= need) tile.setAttribute('aria-pressed', String(active));
          if (!closet && tier >= 2) el(tile.lastChild, 'em', '', 'Packs ' + pair(id).name);
        }
      }
      body.scrollTop = y;
    }
    show(tab);
  }
  return { start, restore, random, stockroom, pack, upgrade, busy, back };
})();
