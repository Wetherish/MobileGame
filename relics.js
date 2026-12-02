'use strict';
(function (V) {
  const sources = [
    ['impact','Pulse pickup','Land a shot',3], ['mark','Shard reader','Embed a fragment',3],
    ['detonate','Fuse reader','Hit an already marked target',2.5], ['kill','Harvest loop','Destroy an enemy',3],
    ['armor','Plating sensor','Hit an armored enemy',3], ['wing','Wing comms','Land a wing shot',3],
    ['lead','Vanguard comms','Land a lead shot',3], ['rush','Worm alarm','Hit a worm or swarm',3],
    ['guard','CPU watchdog','Fire the CPU defense pulse',2], ['shield','Shield monitor','Absorb damage with the shield',2],
    ['leak','Last resort','An enemy breaks through to the CPU',2], ['wave','Wave clock','Begin a wave',1],
    ['boss','Threat scanner','Hit a boss',3], ['flare','Carrier alarm','A boss uses its special attack',2],
    ['firewall','Gate relay','An enemy contacts a firewall',3], ['courier','Gold scanner','Hit a gold courier',2]
  ];
  const payloads = [
    ['fork','Forked pulse','Hit two nearby neighbors for 2 damage.'],
    ['bomb','Scatter charge','Deal 1.8 damage to enemies near the contact.'],
    ['needle','Null spike','Deal 4 damage to the priority target.'],
    ['jam','Cryo packet','Slow up to three nearby enemies for 4 seconds.'],
    ['mark','Echo shard','Mark up to four contacts for the next shot.'],
    ['shield','Shield packet','Restore 2 CPU shield.'],
    ['heal','Repair packet','Restore 1.5 CPU integrity.'],
    ['data','Data sifter','Recover 2 DATA.'],
    ['push','Repulsor','Push up to three non-boss enemies away from the CPU.'],
    ['execution','Checksum','Delete a weakened non-boss target, or deal 1.5 damage.'],
    ['haste','Boost packet','Advance both Cores’ firing timers by 0.4 seconds.'],
    ['focus','Lens packet','Both Cores gain 32 range for 3 seconds.'],
    ['magnet','Convergence','Pull two non-boss contacts toward the target.'],
    ['overload','Overclock','Add 1 damage to all shots for 4 seconds.'],
    ['flare','Ring burst','Deal 2.5 damage to up to four intruders near the CPU.'],
    ['sentry','Countershot','Zap the non-boss enemy closest to the CPU for 4 damage.']
  ];
  const relics = [
    ['cascade','Cascade','Marked hits arc through a group of nearby enemies.','fragment'],
    ['rupture','Rupture','Marked hits punch through armor and boss plating.','fragment'],
    ['frost','Deep freeze','Marked hits freeze movement briefly and slow nearby escorts.','fragment'],
    ['drain','Siphon','Marked hits return shield energy and strike harder when shield is full.','fragment'],
    ['splitter','Shatter','Marked hits plant shards in nearby enemies and deal damage to the original target.','fragment'],
    ['tracker','Dead reckoning','Marked targets can be hit from the side. Marked hits get a damage bonus.','fragment'],
    ['firewall','Portable firewall','Closed patrols become slowing fences for this run.','passive'],
    ['vector','Vector thrusters','Both Cores patrol 25% faster.','passive'],
    ['broad','Broad lens','Widen both firing arcs.','passive'],
    ['hunt','Breach hunter','Wing breaks off to chase intruders near the CPU.','passive'],
    ['glass','Glass emitter','Shots deal 1.2 extra damage. CPU takes 25% more damage.','passive'],
    ['ground','Ground braid','Reduce incoming CPU damage by 20%.','passive'],
    ['safeguard','Surge battery','Gain 8 shield at the start of each wave.','passive'],
    ['bonus','Bounty filter','Destroy armored enemies and couriers for 2 extra DATA.','passive'],
    ['follow','Crossfire ratchet','The wing gains 1.5 damage on marked targets.','passive'],
    ['bearing','Long bearing','Cores gain 20 firing range.','passive']
  ].map(([id,name,desc,kind])=>({id,name,desc,kind}));
  for (const [id,name,condition,cool] of sources) {
    relics.push({id:'s-'+id,name,desc:condition+' to fire all installed payloads.',kind:'trigger',event:id,cool});
  }
  for (const [id,name,desc] of payloads) relics.push({id:'p-'+id,name,desc,kind:'payload',payload:id});
  const byId = Object.fromEntries(relics.map(card => [card.id,card]));
  function owned(s,id) { return s.relics?.includes(id) || false; }
  function eligible(s,card) { return !owned(s,card.id) && (card.kind!=='fragment'||!s.branch); }
  function hand(s, count, slot, kind) {
    let n=(s.rng ^ Math.imul(slot+3,0x9e3779b9))>>>0;
    const pool=relics.filter(card=>eligible(s,card)&&(!kind||card.kind===kind));
    for(let i=pool.length-1;i>0;i--){
      n=(Math.imul(n,1664525)+1013904223)>>>0;
      const j=n%(i+1);
      [pool[i],pool[j]]=[pool[j],pool[i]];
    }
    return pool.slice(0,count).map(card=>card.id);
  }
  function install(s,id) {
    const card=byId[id];
    if(!card||!eligible(s,card))return false;
    s.relics=(s.relics||[]).concat(id);
    if(card.kind==='fragment'){s.branch=id;s.emitter=true;}
    return true;
  }
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const cpu={x:200,y:220};
  function nearby(s,point,r,exclude,limit) {
    return s.enemies.filter(e=>e!==exclude&&e.hp>0&&distance(e,point)<=r)
      .sort((a,b)=>distance(a,point)-distance(b,point)).slice(0,limit);
  }
  function move(e,origin,delta) {
    const a=Math.atan2(e.y-origin.y,e.x-origin.x);
    e.x=Math.max(9,Math.min(391,e.x+Math.cos(a)*delta));
    e.y=Math.max(9,Math.min(431,e.y+Math.sin(a)*delta));
  }
  function activate(s,id,origin,e,fx) {
    const nearbyTarget=()=>nearby(s,origin,105,null,1)[0]||nearby(s,cpu,330,null,1)[0];
    const priority=e?.hp>0?e:nearbyTarget();
    const area=priority||origin;
    const hit=(target,power,kind='cascade')=>{
      target.hp-=power;
      fx(s,kind,origin.x,origin.y,target.x,target.y,.4);
    };
    switch(id){
      case 'fork': for(const o of nearby(s,area,92,priority,2))hit(o,2); break;
      case 'bomb': for(const o of nearby(s,area,58,null,5))hit(o,1.8); break;
      case 'needle': if(priority)hit(priority,4,'precision'); break;
      case 'jam': for(const o of nearby(s,area,75,null,3)){o.slow=Math.max(o.slow,4);fx(s,'shield',o.x,o.y);} break;
      case 'mark': for(const o of nearby(s,area,95,null,4))o.mark=8; break;
      case 'shield': s.shield=Math.min(30,s.shield+2);break;
      case 'heal': s.hp=Math.min(100,s.hp+1.5);break;
      case 'data': s.data+=2;s.earned+=2;break;
      case 'push': for(const o of nearby(s,area,85,null,5).filter(o=>!o.boss).slice(0,3))move(o,cpu,22);break;
      case 'execution': if(priority)hit(priority,!priority.boss&&priority.hp<priority.max*.45?priority.hp:1.5,'precision');break;
      case 'haste': for(const core of s.cores)core.cool-=.4;break;
      case 'focus': s.focusUntil=s.time+3;break;
      case 'magnet': for(const o of nearby(s,area,108,priority,4).filter(o=>!o.boss).slice(0,2))move(o,area,-Math.min(28,distance(o,area)));break;
      case 'overload': s.overloadUntil=s.time+4;break;
      case 'flare': for(const o of nearby(s,cpu,92,null,4))hit(o,2.5);break;
      case 'sentry': {const leak=nearby(s,cpu,255,null,15).find(o=>!o.boss);if(leak)hit(leak,4,'precision');break;}
    }
  }
  function proc(s,event,target,fx) {
    if(!s.relics?.length)return;
    const enabled=s.relics.filter(id=>byId[id]?.kind==='payload');
    if(!enabled.length)return;
    s.relicTimers||={};s.payloadTimers||={};
    for(const id of s.relics){
      const card=byId[id];
      if(card?.event!==event||(s.relicTimers[id]||0)>s.time)continue;
      s.relicTimers[id]=s.time+card.cool;
      for(const payload of enabled){
        if((s.payloadTimers[payload]||0)>s.time)continue;
        s.payloadTimers[payload]=s.time+1.8;
        activate(s,byId[payload].payload,target||cpu,target,fx);
        s.stats.procs=(s.stats.procs||0)+1;
      }
    }
  }
  V.relics={cards:relics,byId,hand,install,owned,proc};
})(globalThis.VP);
