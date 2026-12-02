'use strict';
(function (V) {
  const pulseCost=50, radius=58;
  const formations=[
    {name:'Worm rush', side:0, units:['worm','worm','worm']},
    {name:'Split cell', side:.44, units:['splitter','worm','swarm','swarm']},
    {name:'Jammer convoy',side:-.24,units:['armor','jammer','worm','worm']},
    {name:'Pincer attack',side:.78,units:['worm','splitter','worm','swarm','armor']},
    {name:'Armored spearhead',side:0,units:['armor','armor','jammer','splitter','worm']},
    {name:'Crossfire',side:-.7,units:['jammer','splitter','worm','worm','armor']},
    {name:'Breach squad',side:.55,units:['armor','jammer','splitter','worm','worm','armor']}
  ];
  const stats={
    worm:{hp:4,speed:13,leak:7}, swarm:{hp:2,speed:11,leak:4},
    armor:{hp:14,speed:6,leak:15}, splitter:{hp:9,speed:8,leak:11},
    jammer:{hp:11,speed:7,leak:13}, glitch:{hp:6,speed:9,leak:8}
  };
  function prepare(s) {
    s.charge??=50;
    s.combo??=0;
    s.bestCombo??=0;
    s.comboUntil??=0;
    s.formationWave??=0;
    s.repairUntil??=0;
    s.pulses??=0;
    s.interrupts??=0;
  }
  function update(s,spawn,event) {
    if(s.time>=s.comboUntil)s.combo=0;
    if(s.boss)return;
    const wave=s.wave;
    const offset=s.time-(wave-1)*V.waveSeconds, at=wave===1?18:11;
    const f=formations[wave-1];
    if(!f)return;
    if(s.formationWave!==wave&&offset>=at-4){
      s.formationWave=wave;
      s.warning={name:f.name,angle:s.front+f.side*Math.PI,at:s.time+4};
      event(s,'precision');
    }
    if(!s.warning||s.time<s.warning.at)return;
    const {angle}=s.warning;
    s.warning=null;
    const units=s.challenge?[...f.units,'jammer','worm']:f.units;
    units.forEach((type,i)=>{
      const direction=angle+(i-(units.length-1)/2)*.105;
      const e=spawn(s,type,direction);
      e.raid=true;
    });
  }
  function kill(s,e) {
    s.combo=(s.time<=s.comboUntil?s.combo:0)+1;
    s.comboUntil=s.time+4.5;
    s.bestCombo=Math.max(s.combo,s.bestCombo);
    s.charge=Math.min(100,s.charge+(e.raid?6:3));
    return s.combo===3?3:s.combo===6?5:s.combo===10?8:0;
  }
  function canPulse(s) {return s.status==='combat'&&s.charge>=pulseCost;}
  function pulse(s,x,y,effect,event) {
    if(!canPulse(s)||!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>400||y<0||y>440)return null;
    const hits=s.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<=radius);
    if(!hits.length)return null;
    s.charge-=pulseCost;
    s.pulses++;
    let interrupts=0;
    for(const e of hits){
      e.hp-=e.boss?24:12;
      e.slow=Math.max(e.slow,4);
      if(e.boss&&e.wind>0){
        e.next=e.age+10;
        e.wind=0;
        interrupts++;
      }
      if(e.type==='jammer')e.jamUntil=s.time+5;
      effect(s,'precision',x,y,e.x,e.y,.44);
    }
    s.interrupts+=interrupts;
    effect(s,'pulse',x,y,x,y,.75);
    event(s,interrupts?'reward':'break');
    return {hits:hits.length,interrupts};
  }
  V.pressure={prepare,stats,update,kill,canPulse,pulse,pulseCost,radius};
})(globalThis.VP);
