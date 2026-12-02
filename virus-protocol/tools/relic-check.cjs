'use strict';
const assert=require('node:assert/strict');
require('../dist/content.js');
require('../dist/relics.js');
require('../dist/pressure.js');
require('../dist/sim.js');
const V=globalThis.VP;
const triggers=V.relics.cards.filter(card=>card.kind==='trigger');
const payloads=V.relics.cards.filter(card=>card.kind==='payload');
for(const trigger of triggers){
  for(const payload of payloads){
    const s=V.start(V.newMeta(),0,1);
    const target={x:170,y:220,hp:3,max:10};
    s.enemies=[target,{x:160,y:220,hp:9,max:10},{x:165,y:210,hp:9,max:10}];
    s.hp=80;s.shield=10;
    for(const id of [trigger.id,payload.id])assert.ok(V.relics.install(s,id));
    function effectState(){
      return JSON.stringify([s.enemies,s.cores,s.hp,s.shield,s.data,s.focusUntil,s.overloadUntil]);
    }
    const before=effectState();
    V.relics.proc(s,trigger.event,target,()=>{});
    assert.notEqual(effectState(),before,trigger.id+' / '+payload.id);
    assert.equal(s.stats.procs,1);
    V.relics.proc(s,trigger.event,target,()=>{});
    assert.equal(s.stats.procs,1,trigger.id+' cooldown');
  }
}
function sector(point){
  const distances=[point.x,400-point.x,point.y,440-point.y];
  return distances.indexOf(Math.min(...distances));
}
const starts=new Set(),drafts=new Set(),protocols=new Set();
for(let seed=0;seed<48;seed++){
  const s=V.start(V.newMeta(),0,seed);
  s.status='combat';
  V.step(s,1/30);
  starts.add(sector(s.enemies[0]));
  const hand=V.offer(s);drafts.add(hand.slice().sort().join());hand.forEach(id=>protocols.add(id));
  assert.equal(new Set(hand).size,3);
  assert.deepEqual(V.offer(JSON.parse(JSON.stringify(s))),hand);
}
assert.equal(starts.size,4);
assert.ok(drafts.size>=12);
assert.equal(protocols.size,6);
const m=V.newMeta();m.tech=['boot','relay'];
const s=V.start(m,0,0);
const first=structuredClone(s.route),lead=structuredClone(s.cores[0]);
assert.ok(V.setRoute(s,[{x:270,y:110},{x:290,y:235}],true));
assert.deepEqual(s.route,first);
assert.deepEqual(s.cores[0],lead);
assert.notDeepEqual(s.wingRoute,s.route);
const wing=structuredClone(s.wingRoute);
V.rotate(s,Math.PI/2,0);
assert.deepEqual(s.wingRoute,wing);
const old=JSON.parse(JSON.stringify(s));delete old.relics;delete old.fronts;delete old.draftCount;old.wingRoute=null;old.drafted=true;old.branch='rupture';
assert.deepEqual(V.prepare(old).relics,['rupture']);
assert.deepEqual(old.wingRoute,old.route);
assert.notEqual(old.wingRoute,old.route);
console.log('PASS '+triggers.length*payloads.length+' trigger–payload pairs, cooldowns, all four opening sides, '+drafts.size+' seeded opening hands, draft persistence, independent patrols and legacy save preparation.');
