'use strict';
globalThis.VP = {
  regions: [
    {name:'Peripheral Gate', sector:'Outer network', boss:'Trojan Carrier', type:'carrier', need:0, hint:'Destroy the escorts when its shutters open.', color:'#66ffdd'},
    {name:'Copper Spine', sector:'Transit network', boss:'Burrow Thread', type:'burrower', need:42, hint:'It tunnels between fronts, leaving fast worms behind.',color:'#ffc578'},
    {name:'Cold Storage', sector:'Archive network', boss:'Sweep Sentinel',type:'sentinel',need:255,hint:'Its sweep winds up before disabling nearby emitters.',color:'#a6ccff'},
    {name:'Relay Choir', sector:'Distributed network',boss:'Relay Warden',type:'warden',need:810,hint:'Escort shields protect the Warden. Break the escort first.',color:'#ce9aff'},
    {name:'Mirror Vault',sector:'Kernel network',boss:'Mirror Kernel',type:'mirror',need:1920,hint:'Its echo retraces your opening patrol and disrupts nearby Cores.',color:'#ff93a7'},
    {name:'Null Frontier',sector:'Post-game',boss:'Echo Array',type:'echo',need:2070,hint:'Protect the moving relay and the CPU through a mirrored siege.',color:'#e6ff8d'}
  ],
  tech:[
    {id:'boot',name:'Loaded emitter',cost:2,need:0,desc:'Begin every run firing marking rounds.'},
    {id:'reserve',name:'Reserve intercept',cost:2,need:0,desc:'Your wing breaks patrol to chase leaks near the CPU.'},
    {id:'analysis',name:'Background analysis',cost:5,need:24,desc:'Bank one System Core per offline hour, up to four per absence.'},
    {id:'relay',name:'Early handoff',cost:8,need:60,desc:'Deploy the wing with your first emitter.'},
    {id:'fence',name:'Firewall traces',cost:12,need:245,desc:'Closed patrols energize a fence that slows crossings.'},
    {id:'capacitor',name:'Shield lattice',cost:16,need:450,desc:'Firewall contacts can recharge CPU shielding.',parent:'fence'},
    {id:'echo',name:'Resonant fragments',cost:22,need:780,desc:'Marked kills broadcast fragments to nearby targets.'},
    {id:'command',name:'Conditional orders',cost:26,need:1100,desc:'Choose between a dedicated leak hunter and synchronized volleys.'},
    {id:'split',name:'Relay command',cost:32,need:1920,clear:4,desc:'Unlock Null Frontier and authorize moving-relay escort operations.'}
  ],
  costs:{emitter:9,repair:14,tune:10},
  waveSeconds:45,
  waveNames:['Breach signal','Packet stream','Convoy escort','Cross traffic','Flank signal','Armored convoy','Kernel breach','Final assault'],
  defaultRoute:[{x:109,y:143},{x:150,y:178},{x:155,y:242},{x:108,y:292},{x:81,y:242},{x:80,y:182},{x:109,y:143}]
};
