'use strict';
(function(V){
 const TAU=Math.PI*2, W=V.waveSeconds;
 const owned=(s,id)=>V.relics.owned(s,id);
 const proc=(s,name,e=null)=>V.relics.proc(s,name,e,effect);
 const draftTimes=[92,178,265];
 const pressure=V.pressure;
 function fronts(seed){
   const code=(seed^(seed>>>16))>>>0;
   const start=[Math.PI,0,-Math.PI/2,Math.PI/2][code%4];
   const sign=(code&4)?-1:1;
   return [start,start,start,start,start+sign*Math.PI/3,start+sign*Math.PI/3,start-sign*Math.PI/2,start-sign*Math.PI/2];
 }
 function prepare(s){
   pressure.prepare(s);
   s.relics??=s.branch?[s.branch]:[];
   s.draftCount??=s.drafted?1:0;
   s.fronts??=Array.from({length:8},(_,i)=>i<s.wave?s.front:(i<4?s.front:i<6?s.front+Math.PI/3:s.front-Math.PI/2));
   if(s.wing&&!s.wingRoute)s.wingRoute=structuredClone(s.route);
   return s;
 }
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function random(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296}
 function newMeta(){return {bank:0,intel:0,tech:[],clears:[],runs:0,last:null,best:0}}
 function has(s,id){return s.tech.includes(id)}
 function start(m,region=0,seed=1,challenge=false){
   const s={version:1,id:String(seed)+'-'+m.runs,region,challenge,module:m.module||null,rng:seed>>>0,status:'plan',time:0,wave:1,
   route:structuredClone(V.defaultRoute),wingRoute:null,opening:null,cores:[{x:109,y:143,a:.6,role:'lead',d:0,cool:0}],
   enemies:[],fx:[],events:[],tech:[...m.tech],hp:100,shield:30,data:0,earned:0,kills:0,leaks:0,
   emitter:m.tech.includes('boot'),branch:null,wing:false,tune:0,front:Math.PI,spawn:0,serial:0,boss:false,bossKills:0,
   drafted:false,draftCount:0,relics:[],fronts:fronts(seed),guard:0,command:'intercept',orderTime:-10,orderHits:0,wall:false,
   escort:region===5?100:null,pulse:0,history:[],signal:'First contact',stats:{shots:0,marked:0,chains:0,repairs:0},loops:0};
   pressure.prepare(s);s.front=s.fronts[0];rotate(s,s.front-Math.PI,0);s.orderTime=-10;
   if(has(s,'relay')&&s.emitter) grantWing(s);
   return s
 }
 function event(s,name){if(s.events.length<32)s.events.push(name)}
 function effect(s,kind,x,y,tx=x,ty=y,life=.32){if(s.fx.length>=85)s.fx.shift();s.fx.push({kind,x,y,tx,ty,life,max:life})}
 function grantWing(s){if(s.wing)return;s.wing=true;s.wingRoute||=structuredClone(s.route);s.cores.push({...s.cores[0],role:'wing',d:pathLength(s.route)*.5,cool:0});event(s,'research');s.signal='Wing online · independent patrol'}
 function pathLength(p){let l=0;for(let i=1;i<p.length;i++)l+=dist(p[i-1],p[i]);return l}
 function closed(p){return dist(p[0],p[p.length-1])<3}
 function sample(p,d){const l=pathLength(p)||1,loop=closed(p);let u=d%(l*(loop?1:2)),rev=u>l;if(rev)u=2*l-u;
 for(let i=1;i<p.length;i++){let a=p[i-1],b=p[i],n=dist(a,b);if(u<=n||i===p.length-1){let t=clamp(u/(n||1),0,1);return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,a:Math.atan2(b.y-a.y,b.x-a.x)+(rev?Math.PI:0)}}u-=n}}
 function setRoute(s,p,wing=false){
 if(!Array.isArray(p)||p.length<2||pathLength(p)<38)return false;
 const q=p.slice(0,96).map(v=>({x:clamp(v.x,12,388),y:clamp(v.y,12,428)}));
 if(q.length>2&&dist(q[0],q[q.length-1])<27)q[q.length-1]={...q[0]};
 if(pathLength(q)<38)return false;
 if(wing)s.wingRoute=q;else s.route=q;
 const c=s.cores[wing?1:0];
 if(c){c.d=0;Object.assign(c,sample(q,0))}
 s.orderTime=s.time;s.orderHits=0;return true
 }
 function rotate(s,a,core=null){
   const turn=route=>route.map(p=>({x:200+(p.x-200)*Math.cos(a)-(p.y-220)*Math.sin(a),y:220+(p.x-200)*Math.sin(a)+(p.y-220)*Math.cos(a)}));
   if(core!==1)setRoute(s,turn(s.route));
   if(core!==0&&s.wingRoute)setRoute(s,turn(s.wingRoute),true);
   return true;
 }
 function shop(s){
   const slot=s.wave+((s.marketRerolls||0)*13);
      if(s.market?.slot!==slot){
     const sockets=[...V.relics.hand(s,1,slot+47,'trigger'),...V.relics.hand(s,1,slot+62,'payload')];
     const wild=V.relics.hand(s,6,slot).filter(id=>!sockets.includes(id));
     s.market={slot,ids:[...sockets,...wild.slice(0,4-sockets.length)]};
   }
   return s.market.ids;
 }
 function price(s,id){return V.relics.byId[id]?10+Math.floor(s.wave/2)*3:id==='tune'?V.costs.tune+8*s.tune:V.costs[id]}
 function canRepair(s){return s.time>=s.repairUntil&&(s.hp<100||s.shield<14)}
 function buy(s,id){const p=price(s,id);if(!['combat','plan'].includes(s.status)||!p||s.data<p||(id==='emitter'&&s.emitter)||(id==='tune'&&s.tune>=4)||(id==='repair'&&!canRepair(s)))return false;
 if(V.relics.byId[id]&&(!shop(s).includes(id)||!V.relics.install(s,id)))return false;
 s.data-=p;s.history.push([Math.round(s.time),id]);if(id==='emitter'){s.emitter=true;if(has(s,'relay'))grantWing(s)}if(id==='repair'){s.hp=Math.min(100,s.hp+20);s.shield=Math.max(14,s.shield);s.repairUntil=s.time+32;s.stats.repairs++}if(id==='tune')s.tune++;
 effect(s,'buy',s.cores[0].x,s.cores[0].y);event(s,'buy');return true}
 function offer(s){
   if(s.offers)return s.offers;
   const count=s.draftCount||0;
   const kind=s.branch?null:'fragment';
   s.offers=V.relics.hand(s,3,count+31,kind);
   if(count===1&&!kind){
     const sockets=[...V.relics.hand(s,1,count+56,'trigger'),...V.relics.hand(s,1,count+78,'payload')];
     if(sockets.length===2)s.offers=[...sockets,...s.offers.filter(id=>!sockets.includes(id)).slice(0,1)];
   }
   return s.offers;
 }
 function choose(s,id){
   if(s.status!=='draft'||!offer(s).includes(id)||!V.relics.install(s,id))return false;
   s.draftCount=(s.draftCount||0)+1;s.drafted=true;s.offers=null;s.status='combat';
   s.history.push([Math.round(s.time),id]);event(s,'reward');effect(s,'buy',200,220,200,220,1.3);return true;
 }
 function spawn(s,type,angle,near){
 const a=angle??s.front+(random(s)-.5)*(.72+.10*s.region);
 const r=near??Math.min(190/Math.max(.001,Math.abs(Math.cos(a))),208/Math.max(.001,Math.abs(Math.sin(a))));
 const boss=type===V.regions[s.region].type;
 const kind=pressure.stats[type];
 const hp=(boss?285:(kind?.hp??3))*(1+s.region*.18)*(s.challenge?1.22:1);
 const e={id:++s.serial,x:200+Math.cos(a)*r,y:220+Math.sin(a)*r,a:a+Math.PI,type,hp,max:hp,mark:0,
 speed:(kind?.speed??7)*(1+.05*s.region),phase:1,wind:0,age:0,born:s.time,boss,next:12,slow:0,fence:0,salt:random(s)*TAU};s.enemies.push(e);return e
 }
 function harmCPU(s,n){n*=owned(s,'glass')?1.25:1;n*=owned(s,'ground')?.8:1;if(n>s.shield)s.hullHit=true;let shield=Math.min(s.shield,n);s.shield-=shield;s.hp=Math.max(0,s.hp-(n-shield));effect(s,shield===n?'shield':'hit',200,220,200,220,.6);event(s,shield===n?'shield':'hit');if(shield>0)proc(s,'shield')}
 function bossMove(s,e,dt){
 const reg=s.region;e.phase=e.hp<e.max*.52?2:1;e.wind=Math.max(0,3.8-(e.next-e.age))/3.8;
 let a=s.front+Math.sin(e.age*.06)*.45,rad=105;
 if(reg===1)a+=Math.floor(e.age/18)*1.55;
 if(reg===4||reg===5){if(e.phase===2){const p=sample(s.opening||s.route,e.age*33);e.x=p.x;e.y=p.y;e.a=p.a}}
 if(reg<4||e.phase===1){e.x=200+Math.cos(a)*rad;e.y=220+Math.sin(a)*rad;e.a=a+Math.PI}
 if(e.age<e.next)return;
 e.next=e.age+(e.phase===2?8:13);e.wind=0;
 if(reg===2||reg>=4){s.cores.forEach(c=>{if(dist(c,e)<100)c.cool=2.6});effect(s,'shield',e.x,e.y,e.x,e.y,1)}
 for(let i=0;i<(reg===3?3:2);i++)spawn(s,reg===1?'worm':'swarm',a+(i-.5)*.27,100);
 proc(s,'flare',e);harmCPU(s,(e.phase===2?13:8)+Math.floor(e.age/36)*5+s.region*2+(s.challenge?7:0));event(s,'boss')
 }
 function scoreHit(s,c,e){
 const marked=e.mark>0, partner=c.role==='wing',power=2+s.tune*.42+(partner?.5:0)+(owned(s,'glass')?1.2:0)+(s.overloadUntil>s.time?1:0)+(marked&&partner&&owned(s,'follow')?1.5:0);
 let damage=power*(e.type==='armor'?.65:1);
 if(e.boss&&s.region===3&&s.enemies.some(o=>o!==e&&o.hp>0))damage*=.42;
 if(e.boss&&s.region===0&&e.age%15<6)damage*=.55;
 if(marked&&partner&&s.module==='prism'){const other=s.enemies.find(o=>o!==e&&o.hp>0&&dist(o,e)<90);if(other){other.hp-=power;effect(s,'cascade',e.x,e.y,other.x,other.y)}}if(marked&&s.branch==='rupture'){damage+=e.type==='armor'||e.boss?5:2.4;effect(s,'precision',c.x,c.y,e.x,e.y);event(s,'precision')}
 if(marked&&s.branch==='cascade'){const others=s.enemies.filter(o=>o!==e&&o.hp>0&&dist(o,e)<71).slice(0,3);for(const o of others){o.hp-=power*1.3;o.mark=2;effect(s,'cascade',e.x,e.y,o.x,o.y,.52)}damage+=1;if(others.length){s.stats.chains++;event(s,'cascade')}}
 if(marked){
   if(s.branch==='frost'){e.slow=5;for(const o of s.enemies)if(o!==e&&dist(o,e)<52)o.slow=3;effect(s,'shield',e.x,e.y);damage++;}
   if(s.branch==='drain'){damage+=s.shield>=29?4:1;s.shield=Math.min(30,s.shield+2);effect(s,'shield',200,220);}
   if(s.branch==='splitter'){damage+=2;for(const o of s.enemies.filter(o=>o!==e&&o.hp>0&&dist(o,e)<90).slice(0,4)){o.mark=8;effect(s,'cascade',e.x,e.y,o.x,o.y);}}
   if(s.branch==='tracker')damage+=3;
   proc(s,'detonate',e);
 }
 if(s.emitter){e.mark=marked?0:8;if(!marked){s.stats.marked++;event(s,'mark');proc(s,'mark',e)}}
 proc(s,'impact',e);proc(s,partner?'wing':'lead',e);
 if(e.boss)proc(s,'boss',e);
 if(e.type==='armor')proc(s,'armor',e);
 if(e.type==='courier')proc(s,'courier',e);
 if(e.type==='worm'||e.type==='swarm')proc(s,'rush',e);
 e.hp-=damage;s.stats.shots++;if(s.time-s.orderTime<12)s.orderHits++;effect(s,'shot',c.x,c.y,e.x,e.y,.18);event(s,'shot')
 }
 function step(s,dt){
 if(s.status!=='combat')return;
 s.time+=dt;if(!s.opening)s.opening=structuredClone(s.route);
 const wave=Math.min(8,1+Math.floor(s.time/W));
 if(wave!==s.wave){s.wave=wave;s.signal=V.waveNames[wave-1];s.data+=3;s.earned+=3;event(s,'wave');
 if(wave===4)grantWing(s);
 s.front=s.fronts[wave-1];if(owned(s,'safeguard'))s.shield=Math.min(30,s.shield+8);proc(s,'wave');
 if(wave===8){s.boss=true;spawn(s,V.regions[s.region].type,s.front,104);s.status='bossIntro';event(s,'boss');return}}
 if(s.time>=draftTimes[s.draftCount||0]){s.status='draft';if(offer(s).length)return;s.status='combat';s.draftCount++;s.offers=null}
 pressure.update(s,spawn,event);
 s.spawn-=dt;if(s.spawn<=0){s.spawn=(s.boss?5.3:Math.max(2.0,4.0-s.wave*.19))*(.9+random(s)*.2)/(s.challenge?1.22:1);
 let r=random(s);let t=s.wave>=3&&r<.21?'armor':r>.76?'worm':'packet';
 if(s.region>=2&&r>.52&&r<.67)t='glitch';
 const courier=s.wave>=5&&s.wave<=7&&s.serial%4===0;
 const remote=!courier&&s.wave>=3&&s.serial%8===7;
 const e=spawn(s,t,remote?s.front+(s.serial%16===7?1:-1)*Math.PI*.52:undefined);
 if(courier){e.bounty=true;e.type='courier';e.hp=e.max=5;e.speed=9}if(s.wave>=4&&r<.16)spawn(s,'swarm',s.front+.22)}
 const fence=has(s,'fence')||owned(s,'firewall');
 s.wall=fence&&closed(s.route);s.wingWall=fence&&s.wingRoute&&closed(s.wingRoute);
 for(const e of s.enemies){
 e.age+=dt;e.mark=Math.max(0,e.mark-dt);e.slow=Math.max(0,e.slow-dt);e.fence-=dt;
 if(e.hp<=0)continue;
 if(e.boss){bossMove(s,e,dt);continue}
 let a=Math.atan2(220-e.y,200-e.x);if(e.type==='glitch')a+=Math.sin(e.age*.8+e.salt)*.7;
 e.a=a;let d=e.speed*(e.slow?.45:1)*dt;e.x+=Math.cos(a)*d;e.y+=Math.sin(a)*d;
 if(e.fence<=0&&((s.wall&&s.route.some(p=>dist(p,e)<27))||(s.wingWall&&s.wingRoute.some(p=>dist(p,e)<27)))){e.slow=3;e.fence=3;e.hp-=s.module==='trap'?3:1;proc(s,'firewall',e);if(s.touched&&!s.touched.includes(e.id))s.touched.push(e.id);effect(s,'shield',e.x,e.y);if(has(s,'capacitor'))s.shield=Math.min(30,s.shield+1)}
 if(s.escort!==null&&dist(e,{x:200+Math.cos(s.time*.05)*60,y:220+Math.sin(s.time*.05)*60})<12&&e.hp>0){s.escort=Math.max(0,s.escort-5);e.hp=0;e.leaked=true}
 if(dist(e,{x:200,y:220})<17&&e.hp>0){harmCPU(s,pressure.stats[e.type]?.leak??6);s.leaks++;e.hp=0;e.leaked=true;proc(s,'leak')}
 }
 for(const c of s.cores){
 c.d+=dt*(c.role==='wing'?39:37)*(owned(s,'vector')?1.25:1);const p=sample(c.role==='wing'&&s.wingRoute?s.wingRoute:s.route,c.d);
 if(c.role==='wing'&&(has(s,'reserve')||owned(s,'hunt'))&&s.command!=='volley'){
 const leak=s.enemies.find(e=>e.hp>0&&!e.boss&&dist(e,{x:200,y:220})<57);
 if(leak){p.x=leak.x*.55+90;p.y=leak.y*.55+99;p.a=Math.atan2(leak.y-p.y,leak.x-p.x)}}
 c.x+=clamp(p.x-c.x,-dt*105,dt*105);c.y+=clamp(p.y-c.y,-dt*105,dt*105);c.a=p.a;c.cool-=dt;
 if(c.cool>0)continue;c.cool=0;
 let target=null,best=-Infinity;
 const jammed=s.enemies.some(e=>e.type==='jammer'&&e.hp>0&&!(e.jamUntil>s.time)&&dist(e,c)<45);
 for(const e of s.enemies){const dx=e.x-c.x,dy=e.y-c.y,d=Math.hypot(dx,dy);
  const range=122+(owned(s,'bearing')?20:0)+(s.focusUntil>s.time?32:0)-(jammed?44:0);
 const assisted=(s.branch==='tracker'&&e.mark)||(c.role==='wing'&&s.module==='ghost'&&s.time<(s.ghostUntil||0));
 const arc=owned(s,'broad')?-.12:.26;
 if(e.hp<=0||d>range||(!assisted&&(dx*Math.cos(c.a)+dy*Math.sin(c.a))/(d||1)<arc&&d>23))continue;
 const weight=(e.mark&&c.role==='wing'?80:0)+(e.boss?26:e.type==='jammer'?18:0)-d;
 if(weight>best){target=e;best=weight}}
 if(target){scoreHit(s,c,target);c.cool+=(s.command==='volley'&&s.wing?.53:.68)*(jammed?1.65:1)/(1+s.tune*.06);c.cool=Math.max(.16,c.cool)}
 }
 s.guard-=dt;if(s.guard<=0){const leak=s.enemies.find(e=>e.hp>0&&!e.boss&&dist(e,{x:200,y:220})<53);if(leak){if(s.module==='lattice'){s.shield=Math.min(30,s.shield+.7);if(s.escort!==null)s.escort=Math.min(100,s.escort+.7)}leak.hp-=1.9;proc(s,'guard',leak);s.guard=2.7;effect(s,'shot',200,220,leak.x,leak.y,.15)}}
 for(const e of s.enemies.slice()){if(e.hp>0||e.leaked||e.credited)continue;e.credited=true;s.kills++;proc(s,'kill',e);s.ghostUntil=s.time+.8;if(e.type==='splitter'){
   for(let i=0;i<3;i++){const child=spawn(s,'swarm',e.a+Math.PI,0);child.x=e.x+(i-1)*9;child.y=e.y+(i%2?7:-7);child.raid=e.raid;}
   effect(s,'pulse',e.x,e.y,e.x,e.y,.45);
 }
 let reward=(e.boss?18:['armor','jammer','splitter'].includes(e.type)?3:1)+pressure.kill(s,e);if(e.bounty&&dist(e,{x:200,y:220})>160){reward+=10;s.couriers=(s.couriers||0)+1;s.signal='Courier intercepted · +10 DATA'}if(owned(s,'bonus')&&(e.type==='armor'||e.type==='courier'))reward+=2;s.data+=reward;s.earned+=reward;
 if(has(s,'echo')&&e.mark)for(const o of s.enemies){if(o!==e&&o.hp>0&&dist(o,e)<50){o.mark=5;effect(s,'cascade',e.x,e.y,o.x,o.y)}}
 effect(s,'kill',e.x,e.y,e.x,e.y,.55);event(s,e.type==='armor'?'break':'kill');if(e.boss){s.bossKills++;s.status='won';event(s,'victory')}}
 s.enemies=s.enemies.filter(e=>!e.credited&&!e.leaked);
 for(const f of s.fx)f.life-=dt;s.fx=s.fx.filter(f=>f.life>0);
 if(s.hp<=0||s.escort===0){s.status='lost';event(s,'defeat')}
 }
 function payout(s){return {cores:(s.kills>=3?1:0)+(s.bossKills||s.wave>=4?1:0)+(s.challenge&&s.bossKills?1:0),intel:Math.min(7,Math.floor(s.time/60))+s.bossKills+(s.challenge&&s.bossKills?4:0)}}
 function finish(m,s){if(!['won','lost'].includes(s.status)||m.last===s.id)return false;let p=payout(s);m.bank+=p.cores;m.intel+=p.intel;if(s.contract&&V.achieved(s)){m.modules||=[];if(!m.modules.includes(s.contract)){m.modules.push(s.contract);m.module=s.contract}}m.runs++;m.last=s.id;m.best=Math.max(m.best,s.wave);if(s.bossKills&&!m.clears.includes(s.region))m.clears.push(s.region);return true}
 function unlock(m,id){const t=V.tech.find(t=>t.id===id);if(!t||m.tech.includes(id)||m.bank<t.cost||m.intel<t.need||(t.parent&&!m.tech.includes(t.parent))||(t.clear!==undefined&&!m.clears.includes(t.clear)))return false;m.bank-=t.cost;m.tech.push(id);return true}
 function available(m,i){return i===0||(m.intel>=V.regions[i].need&&m.clears.includes(i-1)&&(i!==5||m.tech.includes('split')))}
 Object.assign(V,{newMeta,start,prepare,step,pulse:(s,x,y)=>pressure.pulse(s,x,y,effect,event),canRepair,price,shop,offer,buy,choose,rotate,setRoute,finish,unlock,payout,available,pathLength,closed})
})(globalThis.VP);
