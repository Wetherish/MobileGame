// Run from any directory with Node 20+. No rendering or substitute combat rules.
'use strict';
const assert = require('node:assert/strict');
require('../dist/content.js');
require('../dist/relics.js');
require('../dist/pressure.js');
require('../dist/sim.js');
require('../dist/operations.js');
const V = globalThis.VP;
const DT = 1 / 30;
const SEEDS = [19, 503, 2029];
const degrees = rad => rad * 180 / Math.PI;
const wrap = rad => Math.atan2(Math.sin(rad), Math.cos(rad));
const round = num => Math.round(num * 100) / 100;
const endStates = ['won', 'lost'];

function run(meta, options = {}) {
  const { seed = SEEDS[0], region = 0, style = 'occasional', build = 'cascade', loadout = 'balanced',
    speed = 1, budget = 1800, challenge = false, route, shop = true, tactical = false, doctrine = 'intercept' } = options;
  const s = V.start(meta, region, seed, challenge);
  const events = [];
  const record = (type, detail) => events.push({ t: round(s.time), wave: s.wave, type, detail });
  let orders = 0;
  let purchases = 0;
  let angle = s.front;
  let oldFront = s.front;
  let tick = 0;
  let lastWing = false;
  let lastWave = 0;
  let nextDecision = 0;
  if (route) assert.ok(V.setRoute(s, route), 'Invalid benchmark route');
  if (meta.tech.includes('command')) s.command = doctrine;
  s.status = 'combat';
  function purchase(item) {
    const balance = s.data;
    V.buy(s, item);
    if (balance === s.data) return false;
    purchases++;
    record('purchase', item + ' @ ' + (balance - s.data) + ' DATA');
    return true;
  }
  while (!endStates.includes(s.status) && tick < budget / DT) {
    // Rendering can consume one or eight fixed simulation ticks per frame.
    for (let i = 0; i < speed && !endStates.includes(s.status); i++) {
      if (s.status === 'draft') {
        const offers = V.offer(s);
        const pick = offers.includes(build) ? build : offers[0];
        V.choose(s, pick);
        record('branch', pick);
      }
      if (s.status === 'bossIntro') {
        record('encounter', V.regions[region].name);
        s.status = 'combat';
      }
      assert.equal(s.status, 'combat', 'Unhandled simulation state');
      if (shop && s.time >= nextDecision) {
        nextDecision += style === 'idle' ? 45 : 2;
        purchase('emitter');
        if (s.hp < 65 && loadout !== 'offense') purchase('repair');
        if (s.data >= 24 || loadout !== 'defense') purchase('tune');
      }
      if (s.wave !== lastWave) {
        lastWave = s.wave;
        record('wave', s.wave);
      }
      if (s.wing && !lastWing) {
        lastWing = true;
        record('wing', 'formation joined');
      }
      const frontChanged = Math.abs(wrap(s.front - oldFront)) > 0.05;
      let target = s.front;
      const frequent = style === 'constant' && tick % (5 / DT) === 0;
      if (frequent && s.enemies.length) {
        const nearest = s.enemies.reduce((a, b) =>
          Math.hypot(a.x - 200, a.y - 220) <= Math.hypot(b.x - 200, b.y - 220) ? a : b);
        target = Math.atan2(nearest.y - 220, nearest.x - 200);
      }
      if ((style !== 'idle' && style !== 'standing' && frontChanged) || frequent) {
        const delta = wrap(target - angle);
        if (Math.abs(degrees(delta)) >= 15) {
          V.rotate(s, delta);
          angle = target;
          orders++;
        }
      }
      oldFront = s.front;
      if(tactical&&V.pressure.canPulse(s)){
        const boss=s.enemies.find(enemy=>enemy.boss&&enemy.wind>.15);
        const raid=s.enemies.find(enemy=>enemy.raid&&enemy.hp>0&&
          s.enemies.filter(other=>other.hp>0&&Math.hypot(enemy.x-other.x,enemy.y-other.y)<=V.pressure.radius).length>=4);
        const target=boss||(!s.boss&&raid);
        if(target&&V.pulse(s,target.x,target.y))record('pulse',boss?'interrupt':'formation');
      }
      V.step(s, DT);
      s.events.length = 0;
      tick++;
    }
  }
  assert.ok(endStates.includes(s.status), 'Encounter exceeded simulation budget');
  return { s, seed, style, build, orders, purchases, events };
}

function summarize(result) {
  const { s, seed, style, build, orders, purchases } = result;
  return { seed, style, build, end: s.status, wave: s.wave, seconds: round(s.time),
    hp: round(s.hp), kills: s.kills, data: s.earned, dataPerMinute: round(s.earned * 60 / s.time),
    routeOrders: orders, purchases, planningSecondsModel: round(4 + (style === 'constant' ? 2 : 0.8) * orders) };
}

function early() {
  const rows = [];
  for (const seed of SEEDS) {
    for (const style of ['standing', 'occasional', 'constant', 'idle']) {
      rows.push(summarize(run(V.newMeta(), { seed, style })));
    }
  }
  console.table(rows);
  const opening = run(V.newMeta());
  console.log('Seed 19 decision history', opening.events.filter(e => e.type !== 'wave'));
  const fast = run(V.newMeta(), { speed: 8 });
  assert.deepEqual(summarize(opening), summarize(fast), '8x tick grouping changed combat results');
  const m = V.newMeta();
  V.finish(m, opening.s);
  const once = JSON.stringify(m);
  V.finish(m, opening.s);
  assert.equal(JSON.stringify(m), once, 'Repeated shutdown granted another payout');
}

function matchups() {
  const comparisons = [];
  for (const seed of SEEDS) {
    for (const order of ['rotation', 'reserve']) {
      const meta = V.newMeta();
      if (order === 'reserve') meta.tech.push('reserve');
      const result = run(meta, { seed, style: order === 'reserve' ? 'standing' : 'occasional' });
      const row = summarize(result);
      comparisons.push({ seed, order, hp: row.hp, kills: row.kills,
        dataPerMinute: row.dataPerMinute, result: row.end, routeOrders: row.routeOrders });
    }
  }
  console.table(comparisons);
  const bosses = [];
  for (let region = 0; region < V.regions.length; region++) {
    const meta = V.newMeta();
    meta.tech = V.tech.filter(item => item.need <= V.regions[region].need && item.clear !== region)
      .map(item => item.id);
    for (const build of ['rupture', 'cascade']) {
      for (const loadout of ['balanced', 'offense', 'defense']) {
        const outcomes = SEEDS.map(seed => run(meta, { region, seed, build, loadout }).s);
        bosses.push({ boss: V.regions[region].boss, build, loadout,
          wins: outcomes.filter(s => s.status === 'won').length,
          meanSeconds: round(outcomes.reduce((sum, s) => sum + s.time, 0) / SEEDS.length),
          meanHp: round(outcomes.reduce((sum, s) => sum + s.hp, 0) / SEEDS.length),
          meanDATA: round(outcomes.reduce((sum, s) => sum + s.earned, 0) / SEEDS.length) });
      }
    }
  }
  console.table(bosses);
  const mastered = V.newMeta();
  mastered.tech = V.tech.map(t => t.id);
  const contrasts = [];
  for (let region = 0; region < V.regions.length; region++) {
    for (const doctrine of ['intercept', 'volley']) {
      const outcomes = SEEDS.map(seed => run(mastered, { seed, region, doctrine, challenge: true }).s);
      contrasts.push({ boss: V.regions[region].boss, doctrine,
        wins: outcomes.filter(s => s.status === 'won').length,
        meanHp: round(outcomes.reduce((v, s) => v + s.hp, 0) / SEEDS.length),
        meanSeconds: round(outcomes.reduce((v, s) => v + s.time, 0) / SEEDS.length) });
    }
  }
  console.table(contrasts);
}

function recovery() {
  const meta = V.newMeta();
  const route = [{ x: 360, y: 60 }, { x: 375, y: 105 }];
  for (const seed of SEEDS) {
    const failure = run(meta, { seed, style: 'standing', route, shop: false });
    const s = failure.s;
    assert.equal(s.status, 'lost');
    assert.ok(V.finish(meta, s));
    assert.ok(!V.finish(meta, s));
    console.log('Missed front', { seed, seconds: round(s.time), wave: s.wave, payout: V.payout(s), bank: meta.bank });
  }
  assert.ok(V.unlock(meta, 'boot'));
  const recovery = run(meta);
  assert.ok(recovery.s.emitter && recovery.s.status === 'won');
  console.log('Recovered with opening emitter', summarize(recovery));
  const replay = structuredClone(recovery.s);
  assert.ok(V.finish(meta, replay));
  const restored = structuredClone(meta);
  assert.ok(!V.finish(restored, structuredClone(replay)));
  assert.equal(restored.bank, meta.bank);
  const reserve = V.newMeta();
  reserve.tech.push('reserve');
  console.table(SEEDS.map(seed => summarize(run(reserve, { seed, style: 'standing', route, shop: false }))));
  // Inspect mandatory progression predicates without fabricating an earned unlock in campaign().
  const rich = V.newMeta();
  rich.bank = 99999;
  assert.equal(V.unlock(rich, 'split'), false);
  rich.intel = 99999;
  assert.equal(V.unlock(rich, 'split'), false);
  assert.equal(V.unlock(rich, 'capacitor'), false);
  assert.equal(V.available(rich, 5), false);
}

function offlineCheck() {
  // Substitute only browser storage and wall clock; execute the shipped save and claim functions.
  const fs = require('node:fs');
  const path = require('node:path');
  const vm = require('node:vm');
  const entries = new Map();
  let now = 0;
  const shell = { window: {}, VP: V, matchMedia: () => ({ matches: false }), Date: { now: () => now },
    localStorage: { getItem: key => entries.get(key), setItem: (key, value) => entries.set(key, value) } };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../dist/storage.js'), 'utf8'), shell);
  const store = shell.window.Save;
  const profile = store.fresh();
  now = 12 * 3600000;
  assert.equal(store.offline(profile, now), 0);
  profile.meta.tech.push('analysis');
  assert.equal(store.offline(profile, now), 4);
  store.write(profile);
  assert.equal(store.offline(store.read(), now), 0);
  assert.equal(store.offline(store.read(), now - 3600000), 0);
  now += 1.9 * 3600000;
  const reloaded = store.read();
  assert.equal(store.offline(reloaded, now), 1);
  assert.equal(reloaded.meta.bank, 5);
  assert.equal(reloaded.meta.intel, 0);
  console.log('Offline analysis passed: locked, 12h cap, immediate reload, clock rollback, fractional hour');
}

function campaign(style, speed) {
  const meta = V.newMeta();
  const milestones = [];
  const byId = new Set();
  let seconds = 0;
  let wins = 0;
  let runs = 0;
  const canEnter = (_, i) => V.available(meta, i);
  while (runs < 1200 && !meta.clears.includes(V.regions.length - 1)) {
    // A campaign player can return to an easier region after a failed experiment.
    const best = V.regions.findLastIndex(canEnter);
    const region = best > 0 && runs % 5 === 4 ? best - 1 : best;
    const specialized = style === 'skilled' || style === 'mastery';
    const r = run(meta, { seed: 19 + runs * 31, region, style, speed,
      challenge: style === 'mastery' && meta.clears.includes(region),
      doctrine: specialized ? 'volley' : 'intercept',
      build: specialized || runs % 2 === 1 ? 'rupture' : 'cascade' });
    seconds += r.s.time;
    runs++;
    if (r.s.status === 'won') wins++;
    V.finish(meta, r.s);
    function milestone(key, name) {
      if (byId.has(key)) return;
      byId.add(key);
      milestones.push({ name, run: runs, intel: meta.intel, cores: meta.bank,
        simulatedHours: round(seconds / 3600), foregroundHours: round(seconds / (3600 * speed)) });
    }
    if (r.s.status === 'won') milestone('region-' + region, V.regions[region].name + ' cleared');
    for (const item of V.tech) {
      if (!meta.tech.includes(item.id)) V.unlock(meta, item.id);
      if (meta.tech.includes(item.id)) milestone(item.id, item.name);
    }
  }
  return { runs, wins, milestones, end: meta };
}

if (require.main === module) {
  if (process.argv[2] === 'campaign') {
    const profile = process.argv[3] || 'occasional';
    const speed = Number(process.argv[4] || 1);
    assert.ok([1, 2, 4, 8].includes(speed), 'Choose 1, 2, 4, or 8 speed');
    const result = campaign(profile, speed);
    console.table(result.milestones);
    console.log(result.runs + ' runs, ' + result.wins + ' wins');
  } else if (process.argv[2] === 'matchups') matchups();
  else if(process.argv[2]==='pressure'){
    const seeds=[0,1,2,3,19,503,2029,7074,8187,9264,10375,11848];
    function compare(challenge){
      for(const [style,tactical] of [['idle',false],['occasional',false],['occasional',true]]){
        const outcomes=seeds.map(seed=>run(V.newMeta(),{seed,style,tactical,challenge}).s);
        console.log({challenge,style,tactical,wins:outcomes.filter(s=>s.status==='won').length,
          meanHull:round(outcomes.reduce((n,s)=>n+s.hp,0)/outcomes.length),
          meanPulses:round(outcomes.reduce((n,s)=>n+s.pulses,0)/outcomes.length),
          meanInterrupts:round(outcomes.reduce((n,s)=>n+s.interrupts,0)/outcomes.length)});
      }
    }
    compare(false);compare(true);
  }
  else {
    early();
    recovery();
    offlineCheck();
  }
}
module.exports = { run, summarize };
