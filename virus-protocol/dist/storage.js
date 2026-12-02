'use strict';
window.Save=(()=>{
 const key='virus-protocol.fleet.v1';
 function fresh(){return {v:1,meta:VP.newMeta(),run:null,stamp:Date.now(),prefs:{music:.45,sfx:.55,mute:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,palette:'static',speed:1}}}
 function read(){const raw=localStorage.getItem(key);if(!raw)return fresh();
 const b=JSON.parse(raw);if(b.v!==1||!b.meta||!Array.isArray(b.meta.tech)||!Number.isFinite(b.meta.intel))throw Error('Unrecognized save');
 return {...fresh(),...b,prefs:{...fresh().prefs,...b.prefs}}}
 function write(b){b.stamp=Date.now();localStorage.setItem(key,JSON.stringify(b))}
 function offline(b,now=Date.now()){if(!b.meta.tech.includes('analysis'))return 0;const n=Math.min(4,Math.max(0,Math.floor((now-b.stamp)/3600000)));b.meta.bank+=n;return n}
 return {read,write,fresh,offline,key}
})();
