/* Hold & Hustle • The floor director. All clocks are in simulation seconds. */
'use strict';

window.HH_COMBAT = (() => {
  const W = window.HH_DATA.WORLD_W, TAU = 2 * Math.PI;
  const INK = '#211915', RED = '#e03524', GOLD = '#ffca47', PAPER = '#f9ecd1';
  const CAP = 10;
  const reduceMotion = () => !!window.HH_ACCESS?.reduceMotion;
  const highContrast = () => !!window.HH_ACCESS?.highContrast;

  // Use the attacker at collision time. A shot can outlive its shooter, and a
  // boss's body and expanding rings have different counters.
  const CONTACT = {
    slime: ['Debt Slime', 'Let the slime cross your lane, then walk behind it.'],
    gremlin: ['Gremlin', 'Wait for the hop, then cross behind the gremlin.'],
    saturation: ['Market Saturation', 'Stay outside the circle until it shrinks, then cross.'],
    inflation: ['Inflation', 'Slow down and pass when the balloon deflates.'],
    imp: ['Impulse Imp', 'Use HOLD near the imp to make it back off.'],
    banshee: ['Banshee', 'Pass behind the banshee and avoid touching it.'],
    fomo: ['FOMO', 'Use HOLD to stop the chase, then move around it.'],
    shark: ['Shark', 'Wait for the shark to pass and cross behind its tail.'],
    creep: ['Lifestyle Creep', 'Use HOLD to resist the pull and move away.'],
    siren: ['Siren', 'Use HOLD to resist the pull and move away.'],
    drone: ['Drone', 'Cross the flight path just after the drone passes.'],
    spinner: ['Roulette Arm', 'Follow a rotating arm into the gap or dash through it.'],
    warden: ['Warden', 'Avoid the marked endpoints when the warden switches sides.'],
    dragon: ['Boss contact', 'Cast FLEX from just outside the boss’s body.'],
    bull: ['Bull', 'Step out of the horizontal charge lane.'],
    landlord: ['Landlord', 'Circle around the landlord and keep clear of the door.'],
    troll: ['Patent Troll', 'Keep your distance from the troll and parry its shot.'],
    rugpull: ['Rug Pull', 'Go around the rug, even when the warning ring is gone.'],
    fragment: ['Subprime Fragment', 'Move away before using FLEX. It splits into droplets.'],
    drop: ['Ink Droplet', 'Dash away as the fragment splits, then parry the swarm.'],
    syndicate: ['VC Syndicate', 'Use FLEX on a linked foe to stagger the whole group.'],
    leech: ['Inflation Leech', 'Parry the leech or use FLEX to recover stolen coins.']
  };
  const ATTACK = {
    summons: ['Patent summons', 'Step sideways when the aim line locks or parry the shot.'],
    audit: ['Audit laser', 'Leave the marked row before the beam fires.'],
    sweeper: ['Audit sweeper', 'Parry as the rotating beam reaches you to stop it.'],
    charge: ['Bull charge', 'Move above or below the dashed lane before the charge.'],
    meteor: ['Flash Crash', 'Leave the dotted circle before the center closes.'],
    rugpull: ['Rug Pull burst', 'Move outside the full warning circle before it turns solid.'],
    burnout: ['Banshee cone', 'Move behind the banshee when its cone lights up.'],
    hype: ['Crypto slash', 'Wait for SLASH, then tap HOLD just before the strike.'],
    rent: ['Rent Hike', 'Move out of the marked circle before the rent wash lands.'],
    stomp: ['Landlord stomp', 'Dash through the expanding ring or parry at its edge.'],
    shockwave: ['Boss shockwave', 'Tap HOLD as the expanding ring reaches you.'],
    echo: ['Boss echo', 'Watch for the second ring. Parry it as it reaches you.'],
    lateFee: ['Landlord echo', 'Wait for the second ring before moving in.'],
    tear: ['Paper Tear', 'Go around the dashed strip or dash across the opening.'],
    fog: ['Bear Fog', 'Follow the light between the two dashed lines.']
  };
  function lesson(enemy, attack) {
    const signature = window.HH_SIGNATURES?.guide(attack);
    if (signature) return { source:signature.name, counter:signature.counter, attacker:enemy?.name || '' };
    const [source, counter] = ATTACK[attack] || CONTACT[enemy?.type] ||
      ['Contact', 'Dash away from the crowd and wait for a clear lane.'];
    return { source, counter, attacker: enemy && !enemy.extra ? enemy.name || '' : '' };
  }
  const ROLE = { syndicate: 'VC SYNDICATE', fragment: 'SUBPRIME', leech: 'INFLATION LEECH',
    influencer: 'CRYPTO HYPE', troll: 'PATENT TROLL', landlord: 'RENT HIKE' };
  const TRAPS = ['TICKER BELT', 'BURNER LLC', 'TRUST VAULT', 'PAPER TEAR', 'AUDIT LASER', 'BEAR FOG'];
  const CHAPTERS = { arcade: 'LANTERN LANE', skyport: 'JET STREAM', reef: 'AIR BUBBLE', relay: 'SATELLITE',
    clocktower: 'MINUTE HAND', aurora: 'STAR LINK' };
  const CARDS = [
    { type: 'fragment', cost: 3, weight: 3 },
    { type: 'troll', cost: 5, weight: 2 },
    { type: 'leech', cost: 4, weight: 3 },
    { type: 'syndicate', cost: 4, weight: 2 },
    { type: 'influencer', cost: 4, weight: 3 },
    { type: 'landlord', cost: 5, weight: 1 }
  ];
  // Reservations span the windup AND active hitbox, including shots in flight.
  const ACTION = {
    dragon:     { slot: 'heavy', warn: 0.75, active: 1.2 },
    landlord:   { slot: 'heavy', warn: 0.78, active: 1.4 },
    bull:       { slot: 'heavy', warn: 0.68, active: 0.64 },
    influencer: { slot: 'heavy', warn: 1.12, active: 0.22 },
    meteor:     { slot: 'ranged', warn: 0.9, active: 0.42 },
    auditor:    { slot: 'ranged', warn: 0.7, active: 0.65 },
    troll:      { slot: 'ranged', warn: 1.0, active: 1.6 },
    banshee:    { slot: 'ranged', warn: 0.56, active: 0.7 },
    sweeper:    { slot: 'ranged', warn: 0.8, active: 3.4 },
    rugpull:    { slot: 'heavy', warn: 0.65, active: 0.85 }
  };
  function trap(def) {
    const n = def.wave || def.id;
    if (def.trap) return def.trap;
    if (def.theme && CHAPTERS[def.theme.propType]) return CHAPTERS[def.theme.propType];
    if (def.isBoss || def.bossLabel) return 'BOSS';
    if (n < (def.isEndless ? 2 : 5)) return 'WARM-UP';
    return TRAPS[(n - (def.isEndless ? 2 : 5)) % TRAPS.length];
  }

  function create(def, host) {
    const { player: p, enemies, pickups, mods, gain, hurt, parry, popup, burst, clamp, seg, random } = host;
    const extra = window.HH_EXPANSION?.create(def, host);
    const H = def.height, n = def.wave || def.id;
    const floor = trap(def);
    const gimmick = Object.values(CHAPTERS).includes(floor) ? floor : '';
    const bonus = { x: W/2, y: H - 188, ready: 0, side: 1 };
    const bubbles = [0,1,2].map(i => ({ x: 0, y: 0, phase: i, ready: 0 }));
    let jet = 0, lane = 100;
    const storm = def.twist === 'MIXED STORM';
    const budget = def.isEndless ? Math.min(22, 5 + n + (storm ? 4 : 0)) : 5;
    const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const slots = { heavy: new Set(), ranged: new Set() };
    let time = 0, credits = 1, spent = 0, taxed = false, nextId = enemies.length, queued;
    let tearX = W / 2, tearTime = 0, vault = 0, fogTime = 0;
    let beam = null, tilt = 1;
    const cabinets = [];
    const center = { x: W / 2, y: H / 2 };
    // Keep room for a player on either side of the objective.
    const free = (x, y) => !(def.obstacles || []).some(o =>
      x > o.x - 24 && x < o.x + o.w + 24 && y > o.y - 24 && y < o.y + o.h + 24);
    for (const offset of [0, 50, -50, 90, -90]) {
      if (free(center.x, H / 2 + offset)) { center.y = H / 2 + offset; break; }
    }
    if (floor === 'BURNER LLC') {
      for (const side of [-1, 1]) {
        const x = center.x + side * 66;
        for (const dy of [side * 90, 0, -side * 90]) {
          if (free(x, center.y + dy)) { cabinets.push({ x, y: center.y + dy, hp: 2 }); break; }
        }
      }
    }
    function newBeam(y) {
      return { x: W / 2, y, type: 'sweeper', delay: 0.3, cycle: 5.8, parryBlockCd: 0, stun: 0, angle: 0 };
    }
    if (floor === 'AUDIT LASER') beam = newBeam(center.y);

    function prepare(e) {
      e.elite = e.type !== 'dragon' && e.type !== 'drop' && random() < (mods.elite || 0);
      e.armor = Number(['bull','landlord','dragon'].includes(e.type)) + Number(e.elite);
      e.delay = 0.25 + ((e.phase || e.id * 0.21) % 1) * 1.25;
      e.tax = 0;
      return e;
    }
    enemies.forEach(prepare);
    const alive = () => enemies.reduce((count, e) => count + Number(!e.dead), 0);
    function spawn(type, x, y) {
      if (alive() >= CAP) return;
      const e = prepare({
        type, id: nextId++, x, y, homeX: x, homeY: y, r: type === 'drop' ? 9 : type === 'landlord' ? 27 : 20,
        cycle: 3.6, name: type, timer: 0, stun: 0, parryBlockCd: 0, arrival: 0.65, extra: true
      });
      enemies.push(e);
      if (ROLE[type]) popup(x, y - 28, ROLE[type], GOLD, 12);
      return e;
    }

    function cancel(e) {
      if (e.action) slots[e.action.slot].delete(e);
      e.action = null;
      e.delay = Math.max(0.48, e.delay);
      e.telegraph = e.laserOn = e.trapHot = e.tollHot = e.impacting = e.charging = e.windup = false;
      if (e.type === 'banshee') e.alert = false;
      e.charge = e.meteorProg = 0;
    }

    function breakLinks(e) {
      const vc = e.type === 'syndicate' ? e : e.banker;
      if (!vc) return;
      for (const a of enemies) {
        if (a === vc || a.banker === vc) {
          a.stun = Math.max(a.stun, 1.25);
          a.banker = null;
          cancel(a);
        }
      }
      popup(vc.x, vc.y - 28, 'LINK BROKEN', GOLD, 12);
    }
    function refund(e) {
      if (!e.tax) return;
      gain(12 * e.tax);
      p.inflation = Math.max(0, p.inflation - e.tax);
      for (const c of pickups) if (c.heldBy === e) c.heldBy = null;
      e.tax = 0;
    }
    function kill(e, clean = false) {
      if (e.dead || e.type === 'dragon') return;
      cancel(e);
      breakLinks(e);
      refund(e);
      e.dead = true;
      p.bonusCash += e.elite ? 85 : 12;
      if (e.elite) { gain(25); popup(e.x, e.y - 32, 'ELITE +25 FLEX', GOLD); }
      burst(e.x, e.y, e.elite ? GOLD : '#614a58', 10, 100);
      if (e.type === 'fragment' && !clean) {
        for (const d of [-1, 1]) spawn('drop', clamp(e.x + 24 * d, 32, W - 32), e.y);
      }
    }
    function strike(e, source) {
      if (e.dead || e.arrival > 0) return;
      refund(e);
      breakLinks(e);
      if (e.type === 'sweeper') { cancel(e); e.delay = 2; return; }
      if (source === 'reflect' && e.type !== 'dragon') {
        kill(e, true);
        p.bonusCash += 45;
        popup(e.x, e.y - 20, 'RETURN TO SENDER!', GOLD, 12);
        return;
      }
      if (e.armor > 0) {
        e.armor--;
        burst(e.x, e.y, '#8797a3', 8, 110);
        popup(e.x, e.y - 36, e.armor ? 'ARMOR CRACK' : 'ARMOR BREAK!', PAPER, 12);
        if (e.armor) {
          cancel(e);
          e.stun = Math.max(e.stun, 0.45);
          return;
        }
      } else if ((e.extra || e.elite || source === 'surge') && e.type !== 'dragon' &&
                 !(e.type === 'troll' && source === 'parry')) {
        kill(e);
        return;
      }
      // A timed parry cancels the current attack. A reflected shot lives independently.
      cancel(e);
      e.stun = Math.max(e.stun, source === 'flex' ? host.stunDur : 0.82);
      if (e.type !== 'dragon') {
        const scale = 54 / Math.max(1, near(e, p));
        e.x = clamp(e.x + (e.x - p.x) * scale, 35, W - 35);
        e.y = clamp(e.y + (e.y - p.y) * scale, 90, H - 88);
      }
    }
    function blast(source, radius) {
      for (const a of enemies) if (near(a, p) < radius + (a.r || 20)) strike(a, source);
    }
    function enrage() {
      if (def.id >= 33 && !def.isEndless) {
        // Each chapter's second phase calls a different assistant.
        const guard = { arcade: 'troll', skyport: 'influencer', reef: 'leech', relay: 'syndicate',
          clocktower:'fragment', aurora:'leech' };
        spawn(guard[def.theme.propType] || 'troll', p.x > 210 ? 68 : W - 68, 335);
        if (def.theme.propType === 'relay') beam = newBeam(360);
      }
      if (!def.isEndless) return;
      const loop = Math.floor(n / 5);
      const side = loop % 2 ? 75 : W - 75;
      const type = ['influencer', 'troll', 'syndicate', 'leech'][loop % 4];
      spawn(type, side, 330);
      if (loop >= 2) { beam = newBeam(270); tilt = loop % 2 ? -1 : 1; }
      if (loop >= 3) spawn(type === 'troll' ? 'syndicate' : 'troll', W - side, 340);
    }

    function director(dt) {
      if (floor === 'WARM-UP' || floor === 'BOSS' || def.isBoss) return;
      const attracted = p.flexCharge >= 90 && !taxed;
      if (attracted) { credits += 2; taxed = true; }
      credits += dt * (mods.pressure || 1) * (storm ? 1.3 : 1) * (vault > 0 ? 1.9 : 1) * Math.min(1.35, 0.85 + 0.04 * n);
      if (spent + 3 > budget || credits < 3 || alive() >= CAP) return;
      // Queue one weighted card and save up for it. Always buying the cheapest
      // affordable unit would leave the more expensive roles starved of credit.
      if (!queued) {
        if (floor === 'BURNER LLC' && !spent) queued = CARDS[1];
        else if (budget - spent >= 4 && p.flexCharge >= 90 && !enemies.some(a => a.type === 'leech' && !a.dead)) queued = CARDS[2];
        else if (!spent) queued = CARDS[(n - 2) % CARDS.length];
        else {
          const choices = CARDS.filter(c => c.cost <= budget - spent);
          let roll = random() * choices.reduce((sum, c) => sum + c.weight, 0);
          queued = choices.find(c => (roll -= c.weight) < 0) || choices[0];
        }
      }
      const card = queued;
      if (credits < card.cost) return;
      queued = null;
      const x = p.x < W / 2 ? W - 68 : 68;
      let y = clamp(p.y - 170, 145, H - 132);
      if (Math.hypot(p.x - x, p.y - y) < 140) y += 125;
      if (!free(x, y)) y = clamp(y + 58, 145, H - 94);
      const e = spawn(card.type, x, y);
      if (card.type === 'leech' && p.flexCharge >= 90) {
        e.elite = true;
        e.armor = Math.max(1, e.armor);
      }
      spent += card.cost;
      credits -= card.cost;
    }

    const shots = [];
    function shatter(c) {
      if (c.hp <= 0 || --c.hp) return;
      burst(c.x, c.y, PAPER, 20, 135);
      popup(c.x, c.y - 16, 'PAPER CUT!', GOLD);
      for (const e of enemies) if (near(c, e) < 125) strike(e, 'surge');
    }
    function projectiles(dt) {
      for (let i = shots.length - 1; i >= 0; i--) {
        const s = shots[i];
        if (s.target) {
          if (s.target.dead) { shots.splice(i, 1); continue; }
          s.angle = Math.atan2(s.target.y - s.y, s.target.x - s.x);
        }
        const step = dt * (s.target ? 500 : 260);
        s.x += step * Math.cos(s.angle);
        s.y += step * Math.sin(s.angle);
        s.life -= dt;
        if (s.target) {
          if (near(s, s.target) < 24) { strike(s.target, 'reflect'); s.life = 0; }
        } else {
          const cabinet = cabinets.find(c => c.hp && near(c, s) <= 25);
          if (cabinet) { shatter(cabinet); s.life = 0; }
          else if (near(p, s) < p.r + 8) {
            const before = p.parries;
            if (!parry(s.owner, 'SUMMONS', dt)) hurt(1, 'SUMMONS!', s.x, s.y, s.owner, 'summons');
            if (p.parries > before) {
              s.target = enemies.find(e => !e.dead && !(e.arrival > 0) && (e.banker || e.armor || e.type === 'fragment')) || s.owner;
              s.life = 1.6;
            } else s.life = 0;
          }
          if (s.life <= 0 || s.target) slots.ranged.delete(s);
        }
        if (s.life <= 0) shots.splice(i, 1);
      }
    }

    function hazards(dt) {
      if (floor === 'LANTERN LANE') {
        lane = Math.floor(time / 3.4) % 2 ? 320 : 100;
        if (Math.abs(p.x - lane) < 39) {
          p.zen = Math.min(100, p.zen + 40 * dt);
          p.rush = Math.max(0, p.rush - 25 * dt);
          if (p.zen >= 28) p.zenBroken = false;
        }
      } else if (floor === 'JET STREAM') {
        jet = time % 3.2;
        if (jet > 2.25 && Math.abs(p.x - W/2) < 39 && !p.holding) {
          // Resolve gusts against walls in the same movement pass as ordinary input.
          p.jetBoost = 135;
        } else p.jetBoost = 0;
      } else if (floor === 'AIR BUBBLE') {
        for (const b of bubbles) {
          b.x = 210 + Math.sin(time * 1.25 + b.phase * 4) * 123;
          b.y = H - 135 - (time * 40 + (H - 265) * b.phase / 3) % (H - 265);
          if (b.ready <= time && near(b, p) < p.r + 16) {
            b.ready = time + 5;
            p.invuln = Math.max(p.invuln, 1.8);
            p.bubbleTime = 1.8;
            burst(p.x,p.y,'#99f4ef',10,72);
            popup(p.x,p.y-49,'AIR SHIELD!',PAPER);
          }
        }
      } else if (floor === 'SATELLITE') {
        bonus.x = 210 + 135 * Math.cos(time * 1.3);
        bonus.y = (bonus.side === 1 ? H - 205 : 300) + 80 * Math.sin(time * 1.3);
        if (time > bonus.ready && near(bonus,p) < p.r + 21) {
          bonus.side *= -1;
          bonus.ready = time + 1.5;
          gain(45);
          burst(p.x,p.y,GOLD,10,95);
          popup(p.x,p.y-49,'SIGNAL +45 FLEX',GOLD);
        }
      } else if (floor === 'PAPER TEAR') {
        tearTime -= dt;
        if (tearTime <= 0) {
          tearTime = 3.8;
          tearX = clamp(p.x, 82, W - 82);
        }
        if (tearTime < 3 && tearTime > 1) {
          const falls = a => Math.abs(a.x - tearX) < 50 && Math.abs(a.y - center.y) < 22;
          for (const e of enemies) if (!e.dead && falls(e)) kill(e, true);
          if (falls(p) && p.dashTimer <= 0) hurt(1, 'MARGIN CALL!', tearX, center.y, null, 'tear');
        }
      } else if (floor === 'TICKER BELT') {
        for (const a of [p, ...enemies]) {
          const dy = a.y - center.y;
          if (Math.abs(Math.abs(dy) - 80) < 28) a.x = clamp(a.x + Math.sign(dy) * dt * 90, 32, W - 32);
        }
      } else if (floor === 'BURNER LLC') {
        for (const c of cabinets) if (c.hp && p.dashTimer > 0 && near(c, p) < 35) shatter(c);
      } else if (floor === 'TRUST VAULT') {
        const holding = p.holding && near(p, center) < 46;
        vault = clamp(vault + dt * (holding ? 1 : -2), 0, 1);
        if (vault >= 1) {
          gain(35 * dt);
          for (const e of enemies) refund(e);
        }
      } else if (floor === 'BEAR FOG') {
        center.x = W / 2 + 78 * Math.sin(time * 0.9);
        const outside = Math.abs(p.x - center.x) > 103;
        fogTime = outside ? fogTime + dt : 0;
        if (fogTime > 0.9) { hurt(1, 'BEAR FOG!', center.x, p.y, null, 'fog'); fogTime = 0; }
      }
    }
    function tick(dt) {
      time += dt;
      p.bubbleTime = Math.max(0, (p.bubbleTime || 0) - dt);
      director(dt);
      hazards(dt);
      extra?.tick(dt);
      projectiles(dt);
      for (const e of enemies) {
        if (e.action && (e.stun > 0 || e.dead)) cancel(e);
        if (e.banker && (e.banker.dead || e.banker.stun > 0 || near(e, e.banker) > 235)) e.banker = null;
      }
      if (beam) {
        beam.parryBlockCd = Math.max(0, beam.parryBlockCd - dt);
        act(beam, dt, near(p, beam));
      }
    }

    function approach(e, a, speed, dt) {
      const k = Math.min(1, speed * dt / Math.max(1, near(e, a)));
      e.x += (a.x - e.x) * k; e.y += (a.y - e.y) * k;
    }
    function special(e, dt, d, speed = 1) {
      if (e.arrival > 0) { e.arrival -= dt; return true; }
      if (e.type === 'syndicate') {
        for (const a of enemies) {
          if (!a.dead && !a.banker && a.type !== 'syndicate' && near(a, e) < 205) a.banker = e;
        }
        if (d > 130) approach(e, p, 38 * speed, dt);
      } else if (e.type === 'leech') {
        const coin = pickups.find(c => c.kind === 'coin' && !c.collected && !c.heldBy && near(c, e) < 175);
        if (coin && e.tax < 3) {
          approach(e, coin, 60 * speed, dt);
          if (near(e, coin) < 16) {
            coin.heldBy = e;
            p.inflation++;
            e.tax++;
            popup(e.x, e.y - 28, 'TAX +1', PAPER, 12);
          }
        } else approach(e, p, 63 * speed, dt);
        if (d < 88) p.flexCharge = Math.max(0, p.flexCharge - dt * 6);
      } else if (e.type === 'fragment' || e.type === 'drop') {
        approach(e, p, (e.type === 'drop' ? 90 : 62) * speed, dt);
      } else return false;
      if (d < e.r + p.r && !parry(e, 'INK', dt, true)) hurt(1, 'INK!', e.x, e.y, e);
      return true;
    }

    function act(e, dt, d, speed = 1) {
      const spec = ACTION[e.type];
      if (!spec) return false;
      const boss = e.type === 'dragon', rent = e.type === 'landlord';
      const direction = e.side === 'right' ? -1 : 1;
      if (boss && e.action?.signature) {
        // Brace for the strike. Pause the movement clock as well, so the
        // attack stays attached to its caster and movement resumes smoothly.
        e.timer -= dt * speed;
      } else if (boss) {
        const t = e.timer * (e.style === 'cosmic' ? 1.18 : 0.92) * (e.enraged ? 1.32 : 1);
        e.x = W / 2 + Math.sin(t) * (e.enraged ? 124 : 108);
        e.y = e.homeY + (e.enraged ? Math.sin(t * 2) * 14 : 0);
      }
      if (!e.action) {
        e.delay -= dt * speed;
        if (e.type === 'influencer' && d > 60) approach(e, p, 74 * speed, dt);
        if (e.type === 'bull') e.x = direction > 0 ? 52 : W - 52;
        const pool = slots[spec.slot];
        const range = e.type === 'influencer' ? 95 : boss ? 365 : e.type === 'troll' ? 330 : 260;
        if (e.delay <= 0 && d < range && pool.size < (spec.slot === 'heavy' ? 1 : 2)) {
          pool.add(e);
          e.action = { slot: spec.slot, age: -spec.warn, x: e.x, y: e.y, aim: Math.atan2(p.y - e.y, p.x - e.x) };
          if (boss && window.HH_SIGNATURES?.guide(e.style)) {
            // Use the same heavy reservation and cooldown as the ring it replaces.
            // The first cast in each phase introduces the boss's signature move.
            if (!e.ringNext || e.lastPhase !== !!e.enraged) {
              e.action.signature = window.HH_SIGNATURES.create(e, p, H, def.obstacles);
              e.ringNext = true;
            } else e.ringNext = false;
            e.lastPhase = !!e.enraged;
          }
          if (rent) { e.action.x = p.x; e.action.y = p.y; }
          if (e.type === 'meteor') {
            e.x = clamp(0.58 * e.homeX + 0.42 * p.x, 54, W - 54);
            e.y = clamp(0.75 * e.homeY + 0.25 * p.y, 140, H - 130);
          }
        }
      }
      const a = e.action;
      if (a) {
        const last = a.age;
        a.age += dt;
        const t = a.age, warning = t < 0;
        e.telegraph = warning;
        const hit = (attack, name, hard = false) => {
          if (!parry(e, name, dt, hard)) hurt(1, name + '!', e.x, e.y, e, attack);
        };
        if (a.signature) {
          e.charge = warning ? .68 + (1 + t / spec.warn) * .22 : 0;
          const move = a.signature;
          const contact = window.HH_SIGNATURES.step(move, t, p, dt);
          if (contact && !move.resolved && !parry(e, move.name, dt)) {
            const before = p.hp;
            hurt(1, move.name.toUpperCase()+'!', contact.x, contact.y, e, move.style);
            // A single cast, including its second-phase follow-up, can cost
            // at most one hit. A timed parry instead cancels the entire cast.
            move.resolved = p.hp < before;
          }
        } else if (e.type === 'troll') {
          if (t < -0.5) {
            a.aim = Math.atan2(p.y - e.y, p.x - e.x);
            a.targetDx = p.x - e.x; a.targetDy = p.y - e.y;
          }
          e.tollHot = t >= -0.5;
          if (!warning && last < 0) {
            const shot = { owner: e, x: e.x, y: e.y, angle: a.aim, life: 1.6 };
            shots.push(shot);
            cancel(e);
            slots.ranged.add(shot);
            e.delay = 2.4;
          }
        } else if (e.type === 'auditor') {
          e.laserOn = !warning;
          e.y = e.homeY + (n > 6 && !warning ? 14 * Math.sin(t * 4) : 0);
          if (e.laserOn && Math.abs(p.y - e.y) < 16) hit('audit', 'AUDIT');
        } else if (e.type === 'bull') {
          e.charging = !warning;
          if (warning) e.crouch = 0.65;
          else e.x = a.x + direction * (W - 104) * t / spec.active;
        } else if (e.type === 'meteor') {
          e.meteorProg = 1 + t / spec.warn;
          e.impacting = !warning;
          if (!warning && d < e.r) hit('meteor', 'FLASH CRASH', true);
        } else if (e.type === 'rugpull') {
          e.trapHot = !warning;
          if (!warning && d < 42) hit('rugpull', 'RUG PULL');
        } else if (e.type === 'banshee') {
          e.windup = warning; e.alert = !warning;
          const dx = (p.x - e.x) * e.facingDir;
          if (!warning && dx > 0 && dx < e.coneLen && Math.abs(p.y - e.y) < dx * 0.399) hit('burnout', 'BURNOUT');
        } else if (e.type === 'influencer') {
          if (!warning && d < 96) hit('hype', 'HYPE', true);
        } else if (e.type === 'sweeper') {
          if (!warning) {
            e.angle += tilt * dt * 1.25;
            if (seg(p.x, p.y, e.x, e.y, e.x + Math.cos(e.angle) * 190, e.y + Math.sin(e.angle) * 190) < p.r + 4) hit('sweeper', 'AUDIT');
          }
        } else if (rent || boss) {
          if (warning) e.charge = 0.68 + (1 + t / spec.warn) * 0.22;
          else {
            e.charge = 0;
            if (last < 0 && boss) { a.x = e.x; a.y = e.y; }
            if (rent && near(p, a) < 44) hit('rent', 'RENT HIKE');
            if (e.action) {
              const r = (boss ? 42 : 24) + t * (boss ? 310 : 165);
              const range = boss ? 235 : 154;
              const distance = near(p, boss ? a : e);
              const echo = boss ? e.enraged : n >= 8 || def.twist === 'DOUBLE WAVE';
              a.r = r < range ? r : 0;
              a.r2 = echo && t > 0.5 && r - (boss ? 155 : 82.5) < range ? r - (boss ? 155 : 82.5) : 0;
              if (a.r && Math.abs(distance - a.r) < 13) hit(boss ? 'shockwave' : 'stomp', 'SHOCKWAVE');
              else if (a.r2 && Math.abs(distance - a.r2) < 13) hit(boss ? 'echo' : 'lateFee', 'ECHO');
            }
          }
        }
        if (t >= spec.active && e.action) {
          cancel(e);
          e.delay = Math.max(0.65, (e.cycle || 3.4) - spec.active - spec.warn);
        }
      }
      return e.type !== 'banshee';
    }

    // Ink keylines keep warnings readable even at zero cosmetic effects.
    function trace(ctx, color, width) {
      if (highContrast()) {
        ctx.lineWidth = width + 5; ctx.strokeStyle = '#080c13'; ctx.stroke();
        ctx.lineWidth = width + 2; ctx.strokeStyle = '#ffffff'; ctx.stroke();
        if (color === RED) color = '#d70046';
      } else {
        ctx.lineWidth = width + 2; ctx.strokeStyle = INK; ctx.stroke();
      }
      ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke();
    }
    function line(ctx, x, y, x2, y2, color, width) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2);
      trace(ctx, color, width);
    }
    function ring(ctx, x, y, r, color, width = 2, fill = '') {
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      trace(ctx, color, width);
    }
    function label(ctx, x, y, str, color = PAPER) {
      ctx.font = highContrast() ? 'bold 13px sans-serif' : 'bold 11px Georgia';
      ctx.textAlign = 'center'; ctx.lineWidth = highContrast() ? 5 : 3;
      ctx.strokeStyle = INK; ctx.strokeText(str, x, y);
      ctx.fillStyle = color; ctx.fillText(str, x, y);
    }
    function ground(ctx) {
      ctx.save();
      extra?.draw(ctx);
      const cx = center.x, cy = center.y;
      const ambient = reduceMotion() ? 0 : time;
      if (floor === 'LANTERN LANE' || floor === 'JET STREAM') {
        const light = floor === 'LANTERN LANE';
        const x = light ? lane : W/2;
        const color = light ? '#ffd975' : '#1b807d';
        ctx.save();
        ctx.fillStyle = color;
        ctx.globalAlpha = light ? .15 : jet > 2.25 ? .25 : .09;
        ctx.fillRect(x-39,16,78,H-32);
        ctx.globalAlpha = light && ambient % 3.4 > 2.8 ? .5 + .4 * Math.sin(ambient*25) : .8;
        ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.setLineDash([4,6]);
        ctx.strokeRect(x-39,16,78,H-32); ctx.setLineDash([]);
        for(let y = H-52-((ambient * (light ? 12 : jet > 2.25 ? 128 : 30)) % 88); y>50; y-=88) {
          if (light) {
            for(const side of [-1,1]) {
              ring(ctx,x+side*37,y,4,GOLD,1.25,PAPER);
            }
          } else for(const side of [-1,1]) {
            line(ctx,x+side*13,y+9,x,y,jet>2.25?GOLD:PAPER,jet>1.6?4:2);
          }
        }
        ctx.restore();
      } else if (floor === 'AIR BUBBLE') {
        for(const b of bubbles) if (time >= b.ready) {
          ring(ctx,b.x,b.y,15,'#a1f1f5',2,'#77d7eb55');
          ctx.fillStyle = '#c6f6f2'; ctx.beginPath(); ctx.arc(b.x-6,b.y-6,3,0,TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(b.x,b.y,10,.1,1.8);ctx.strokeStyle='#bcebec';ctx.stroke();
        }
      } else if (floor === 'SATELLITE' && time > bonus.ready) {
        ctx.save(); ctx.translate(bonus.x,bonus.y);
        ring(ctx,0,0,21+Math.sin(ambient*4)*3,GOLD,1.5,'#d6ba6533');
        ctx.rotate(ambient*.7);
        for (const x of [-20,8]) {
          ctx.fillStyle = '#77b7dc'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
          ctx.fillRect(x,-7,12,14); ctx.strokeRect(x,-7,12,14);
          ctx.fillStyle = '#d7efff'; ctx.fillRect(x+5,-7,1,14);
          ctx.fillRect(x,0,12,1);
        }
        ring(ctx,0,0,8,GOLD,3,PAPER);
        ctx.restore();
      } else if (floor === 'PAPER TEAR' && tearTime > 1) {
        ctx.fillStyle = tearTime > 3 ? '#c73c2544' : INK;
        ctx.fillRect(tearX - 50, cy - 22, 100, 44);
        ctx.setLineDash([6, 5]);
        for (const y of [cy - 21, cy + 21]) line(ctx, tearX - 50, y, tearX + 50, y, RED, 3);
        ctx.setLineDash([]);
        label(ctx, tearX, cy + 4, 'TEAR!');
      } else if (floor === 'TICKER BELT') {
        for (const sign of [-1, 1]) {
          const y = cy + sign * 80;
          ctx.fillStyle = sign > 0 ? '#49654966' : '#984b4166';
          ctx.fillRect(16, y - 28, W - 32, 56);
          for (let x = 40 + ((ambient * 90) % 36); x < W - 36; x += 36) {
            const px = sign === 1 ? x : W - x;
            for (const dy of [-8, 8]) line(ctx, px, y + dy, px + sign * 8, y, PAPER, 1.5);
          }
        }
      } else if (floor === 'TRUST VAULT') {
        ring(ctx, cx, cy, 46, GOLD, 2, '#dfad2b55');
        ctx.beginPath(); ctx.arc(cx, cy, 43, -1.57, -1.57 + TAU * vault);
        ctx.strokeStyle = '#47784b'; ctx.lineWidth = 7; ctx.stroke();
        label(ctx, cx, cy - 50, vault >= 1 ? 'FLEX UP' : 'HOLD • TRUST', GOLD);
      } else if (floor === 'BEAR FOG') {
        const grad = ctx.createLinearGradient(cx - 138, 0, cx + 138, 0);
        for (const k of [0, 0.125, 0.2, 0.8, 0.875, 1]) grad.addColorStop(k,
          k === 0 || k === 1 ? '#241d28aa' : k === 0.2 || k === 0.8 ? '#40334000' : '#40334055');
        ctx.fillStyle = grad; ctx.fillRect(16, 0, W - 32, H);
        ctx.setLineDash([6, 12]);
        for (const side of [-1, 1]) line(ctx, cx + side * 103, 0, cx + side * 103, H, GOLD, 1.4);
        ctx.setLineDash([]);
        if (fogTime) label(ctx, p.x, p.y - 43, 'MOVE IN!', GOLD);
      }
      for (const c of cabinets) if (c.hp) {
        ctx.fillStyle = '#7f8778'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
        ctx.fillRect(c.x - 17, c.y - 22, 34, 44); ctx.strokeRect(c.x - 17, c.y - 22, 34, 44);
        for (let j = 0; j < c.hp; j++) {
          ctx.strokeRect(c.x - 14, c.y - 19 + j * 19, 28, 18);
          ctx.fillStyle = PAPER; ctx.fillRect(c.x - 6, c.y - 13 + j * 19, 12, 4);
        }
        label(ctx, c.x, c.y - 26, 'LLC');
      }
      for (const e of enemies) {
        if (e.dead) continue;
        const a = e.action;
        if (e.banker) line(ctx, e.x, e.y, e.banker.x, e.banker.y, GOLD, 2.6);
        if (e.arrival > 0) ring(ctx, e.x, e.y, 20 + 34 * e.arrival, RED);
        if (!a) continue;
        if (a.signature) {
          window.HH_SIGNATURES.draw(ctx, a.signature);
          continue;
        }
        if (a.age < 0) ctx.setLineDash([7, 5]);
        if (e.type === 'troll') {
          // A broken line tracks. The solid line and fixed sight mark the last
          // half-second, when a sidestep will clear the shot.
          if (e.tollHot) ctx.setLineDash([]);
          line(ctx, e.x, e.y, e.x + 420 * Math.cos(a.aim), e.y + 420 * Math.sin(a.aim), RED, e.tollHot ? 3 : 1);
          if (e.tollHot && a.targetDx != null) {
            // A moving belt can carry the shooter after lock. Project the
            // sight from the current muzzle so it stays on the firing line.
            const x = e.x + a.targetDx, y = e.y + a.targetDy;
            ring(ctx, x, y, 24, RED, 2);
            for (const side of [-1,1]) {
              line(ctx,x+side*19,y,x+side*31,y,PAPER,2);
              line(ctx,x,y+side*19,x,y+side*31,PAPER,2);
            }
          }
        } else if (e.type === 'landlord') ring(ctx, a.x, a.y, 44, RED, 2, a.age < 0 ? '#c33d2922' : '#bc3d3466');
        else if (e.type === 'dragon' && a.age < 0) ring(ctx, e.x, e.y, 54 + Math.abs(a.age) * 60, RED, 3);
        else if (e.type === 'rugpull') ring(ctx, e.x, e.y, 42, RED);
        else if (e.type === 'influencer') {
          ring(ctx, e.x, e.y, 96, a.age < -0.52 ? GOLD : RED, 2, a.age < 0 ? '' : '#db342444');
          label(ctx, e.x, e.y - 36, a.age < -0.52 ? 'HYPE…' : '✦ SLASH!', GOLD);
        }
        ctx.setLineDash([]);
        const at = e.type === 'dragon' ? a : e;
        if (a.r) ring(ctx, at.x, at.y, a.r, RED, 4);
        if (a.r2) {
          ring(ctx, at.x, at.y, a.r2, GOLD, 4);
          // A second thin rim distinguishes the echo without relying on hue.
          ring(ctx, at.x, at.y, a.r2 + 7, PAPER, 1);
        }
      }
      if (beam && beam.action) {
        const warn = beam.action.age < 0;
        if (warn) ctx.setLineDash([8, 7]);
        line(ctx, beam.x, beam.y, beam.x + 190 * Math.cos(beam.angle), beam.y + 190 * Math.sin(beam.angle), RED, warn ? 2 : 6);
        ctx.setLineDash([]);
        ctx.save();
        ctx.translate(beam.x, beam.y); ctx.rotate(beam.angle);
        for (const direction of [-1,1]) line(ctx, 142 + direction * 8, tilt * 11, 142, tilt * 20, PAPER, 2);
        ctx.restore();
        ring(ctx, beam.x, beam.y, 9, RED, 2, INK);
      }
      ctx.restore();
    }

    const badges = { syndicate: ['VC', '#a27220'], fragment: ['SUB', '#705089'], drop: ['', '#473956'],
      leech: ['TAX', '#796333'], influencer: ['₿', '#b95938'] };
    function unit(ctx, e) {
      if (e.dead) return;
      const style = badges[e.type];
      if (!style) window.HH_ART.drawEnemy(ctx, e, time);
      ctx.save();
      ctx.translate(e.x, e.y);
      const r = e.r || 22;
      if (style) {
        if (e.arrival > 0) ctx.globalAlpha = 0.5;
        if (!reduceMotion()) ctx.translate(0, 2 * Math.sin(Math.floor(time * 10) * 0.52 + e.id));
        ctx.fillStyle = e.stun > 0 ? '#988f7d' : style[1]; ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
        ctx.beginPath();
        if (e.type === 'syndicate') {
          ctx.moveTo(-21, 14); ctx.lineTo(-17, -14); ctx.lineTo(-7, -7); ctx.lineTo(0, -24);
          ctx.lineTo(8, -7); ctx.lineTo(18, -14); ctx.lineTo(21, 14);
        } else if (e.type === 'fragment' || e.type === 'drop') {
          ctx.moveTo(-r, -3); ctx.lineTo(2, -r); ctx.lineTo(r, 2); ctx.lineTo(-1, r);
        } else if (e.type === 'leech') {
          ctx.moveTo(-19, 11); ctx.bezierCurveTo(-31, -42, 23, -16, 21, -1);
          ctx.quadraticCurveTo(34, 25, -19, 11);
        } else {
          ctx.arc(0, 0, 20, 0, TAU);
          line(ctx, -28, -17, 28, -17, GOLD, 4);
          ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 2.3;
        }
        ctx.closePath(); ctx.fill();
        if (highContrast()) {
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke();
          ctx.strokeStyle = '#080c13'; ctx.lineWidth = 2.7;
        }
        ctx.stroke();
        if (style[0]) label(ctx, 0, 10, style[0], GOLD);
        for (const x of [-1, 1]) {
          ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(x * r * 0.3, -r * 0.3, r / 5, 0, TAU); ctx.fill();
          ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x * r * 0.3, -r * 0.3, r / 10, 0, TAU); ctx.fill();
        }
      }
      if (e.elite) label(ctx, 0, r + 16, 'VOLATILE', GOLD);
      for (let i = 0; i < e.armor; i++) {
        ctx.beginPath(); ctx.arc(0, 0, r + 4 + i * 6, 0.25, Math.PI - 0.25);
        ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
        ctx.strokeStyle = '#b8d4db'; ctx.lineWidth = 3; ctx.stroke();
      }
      ctx.restore();
    }
    function overlay(ctx) {
      ctx.save();
      if (p.bubbleTime > 0) {
        ctx.globalAlpha = Math.min(1,p.bubbleTime * 3);
        ring(ctx,p.x,p.y-5,33,'#b1efef',2,'#85e7ed24');
        ctx.globalAlpha = 1;
      }
      for (const s of shots) {
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.angle);
        line(ctx, -22, 0, 0, 0, s.target ? GOLD : RED, 3);
        ring(ctx, 0, 0, 8, s.target ? GOLD : RED, 3, PAPER);
        ctx.restore();
      }
      for (const e of enemies) {
        if (e.dead || !e.action || e.stun > 0) continue;
        if (e.action.signature && e.action.age < 0) {
          // On short screens the caster can still be behind the top HUD.
          // Pin the countdown beside the threatened lane, clear of the hero.
          const move=e.action.signature;
          const text=move.name.toUpperCase();
          const y=clamp(move.ty-40,e.y+85,e.y+218);
          let x=move.tx<=W/2 ? W-88 : 88;
          if(Math.abs(x-p.x)<98 && Math.abs(y-p.y)<55) x=W-x;
          const width=highContrast()?136:124;
          ctx.save();ctx.translate(x,y);
          ctx.beginPath();ctx.moveTo(-width/2,-10);ctx.lineTo(-width/2+5,-17);
          ctx.lineTo(width/2,-17);ctx.lineTo(width/2,1);ctx.lineTo(width/2-5,7);
          ctx.lineTo(-width/2,7);ctx.closePath();
          ctx.fillStyle='#15182c';ctx.fill();ctx.strokeStyle=GOLD;ctx.lineWidth=1.3;ctx.stroke();
          ctx.fillStyle=RED;ctx.fillRect(-width/2+4,3,(width-8)*(1+e.action.age/.75),3);
          ctx.font=highContrast()?'bold 15px sans-serif':'bold 13px sans-serif';
          ctx.fillStyle=PAPER;ctx.textAlign='center';ctx.fillText(text,0,-1,width-12);
          ctx.restore();
        } else if (e.type === 'dragon' && e.action.age < 0) {
          label(ctx, e.x, e.y - 77, e.enraged ? 'DOUBLE RING' : 'SHOCKWAVE', GOLD);
        } else if (e.type === 'troll' && e.tollHot) {
          label(ctx, e.x, e.y - 35, 'LOCKED', PAPER);
        }
      }
      if (p.inflation) label(ctx, p.x, p.y - 50, 'TAX ×' + p.inflation);
      if ((p.surge || p.debt) && !p.perfectHold) {
        for (let i = 0; i < 3; i++) ring(ctx, p.x + (i - 1) * 11, p.y - 38, 3, INK, 1, i < p.surge ? GOLD : PAPER);
        if (p.debt) label(ctx, p.x, p.y - 60, 'DEBT', '#c7d3de');
      }
      ctx.restore();
    }
    return { floor, gimmick, tick, act, special, strike, blast, cancel, enrage, ground, unit, overlay };
  }
  return { create, trap, lesson };
})();
