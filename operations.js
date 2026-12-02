'use strict';
(function(V){
 V.contracts=[
 {id:'lattice',name:'Lattice rescue',need:340,region:1,goal:'Keep the moving relay above half integrity and destroy Burrow Thread.',reward:'Relay shield',effect:'CPU pulse fire also shields the escort and repairs the CPU shield.'},
 {id:'prism',name:'Silent archive',need:970,region:2,goal:'Destroy Sweep Sentinel with zero CPU hull damage. Shield repairs are allowed.',reward:'Prism return',effect:'A wing hit on a marked target rebounds into a second target.'},
 {id:'trap',name:'Quarantine corridor',need:1350,region:0,goal:'Hold at least six intruders in a closed firewall and defeat the Carrier.',reward:'Containment gate',effect:'A slow field deals extra damage while holding a target.'},
 {id:'ghost',name:'Ghost convoy',need:1630,region:3,goal:'Destroy three gold couriers outside the perimeter and defeat Relay Warden.',reward:'Ghost wing',effect:'The wing briefly targets nearby enemies in every direction after a kill.'}
 ];
 V.operation=(m,id,seed)=>{
 const c=V.contracts.find(t=>t.id===id);if(!c||m.intel<c.need||!V.available(m,c.region))return null;
 const s=V.start(m,c.region,seed);s.contract=id;s.escort=id==='lattice'?100:null;s.touched=[];s.couriers=0;s.hullHit=false;
 if(id==='trap'&&!s.tech.includes('fence'))s.tech.push('fence');return s
 };
 V.achieved=s=>s.status==='won'&&({lattice:s.escort>=50,prism:!s.hullHit,trap:s.touched?.length>=6,ghost:s.couriers>=3})[s.contract];
 V.progress=s=>({lattice:Math.ceil(s.escort||0)+'% relay integrity',prism:s.hullHit?'Hull breached':'Hull untouched',trap:(s.touched?.length||0)+' / 6 quarantined',ghost:(s.couriers||0)+' / 3 couriers secured'})[s.contract];
})(globalThis.VP);
