'use strict';
(()=>{
const $=id=>document.getElementById(id), V=VP, A=Score, modal=$('modal'), body=$('modalBody'), canvas=$('arena');
const icons={audio:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',settings:'M3 6h8m4 0h6M3 12h2m4 0h12M3 18h12m4 0h2 M11 3v6M6 9v6m10 0v6',atlas:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',orders:'M4 5h16M4 12h12M4 19h8',route:'M4 17c0-13 16-10 16-3s-9 8-9 1',rotate:'M4 10a8 8 0 1 1 2 8M4 4v6h6',radar:'M4 20a16 16 0 0 1 16-16 M4 20A10 10 0 0 1 14 10M4 20l12-12',chip:'M6 6h12v12H6z M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4',chart:'M4 18V9m6 9V4m6 14v-6m-14 8h20',play:'M7 4l13 8-13 8z',pause:'M7 4v16m9-16v16'};
function icon(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[n]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
let broken=false,b;try{b=Save.read()}catch{b=Save.fresh();broken=true}
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
let s=b.run?V.prepare(b.run):V.start(b.meta,0,seed()),paused=s.status==='combat',editing=false,selected=0,drawing=[],pointer=null,undo=null,practice=false,dev=false,held=null,devPreset='early',marketKey='',coreKey='';
let aiming=false,aimPoint=null,pulseFlash=null;
let page='',acc=0,last=performance.now(),hudAt=0,autosave=0,msgTimer,selectionCycle=0,previousWave=s.wave,previousSignal=s.signal,seenEmitter=s.emitter||s.data>=V.costs.emitter;
const offline=Save.offline(b);
function save(){if(practice||broken)return;try{b.run=s;Save.write(b)}catch{broken=true;toast('Storage unavailable · this session cannot be saved')}}
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(msgTimer);msgTimer=setTimeout(()=>$('toast').classList.remove('show'),2800)}
function audio(){A.volumes(b.prefs.mute?0:b.prefs.music,b.prefs.mute?0:b.prefs.sfx)}
audio();document.addEventListener('pointerdown',()=>{audio();A.activate()},{passive:true});document.addEventListener('keydown',()=>{audio();A.activate()},{once:true});
function esc(t){return String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')}
function choice(action,title,sub,disabled=false){return '<button class="choice" data-act="'+esc(action)+'" '+(disabled?'disabled':'')+'><strong>'+esc(title)+'</strong><span>'+esc(sub)+'</span></button>'}
function show(id,title,html,lock=false){aiming=false;page=id;acc=0;body.innerHTML='<div class="dialoghead"><h2>'+esc(title)+'</h2>'+(lock?'':'<button class="close" aria-label="Close" data-act="close">×</button>')+'</div>'+html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function close(){modal.close();page='';acc=0;last=performance.now();hud()}
function settled(){return ['won','lost'].includes(s.status)}
function must(){if(s.status==='draft'){
  A.cue('reward');
  const fragment=!s.branch;
  const cards=V.offer(s).filter(id=>V.relics.byId[id]).map(id=>{
    const card=V.relics.byId[id];
    return choice('choose:'+id,card.name,kindName(card)+' · '+card.desc);
  });
  const hint=fragment?'Choose how follow-up hits interact with shards.':'Combine triggers and payloads, or take an immediate fleet upgrade.';
  show('draft',fragment?'Choose a fragment protocol':'Choose a fleet upgrade','<p>'+hint+'</p>'+cards.join('')+
    (dev?choice('devDraft','Reroll choices','Generate a fresh draft in this sandbox.'):'') ,true)
}
else if(s.status==='bossIntro'){const r=V.regions[s.region];show('boss',r.boss,'<div class="signature">⬡</div><p>'+r.hint+'</p>'+choice('engage','Engage signature','Wave 08 · two-phase encounter'),true)}
else if(settled())result()}
function result(){if(!practice)V.finish(b.meta,s);save();let p=V.payout(s),victory=s.status==='won';
show('result',dev?'Sandbox complete':practice?'Practice complete':victory?'Sector secured':'CPU offline','<p>'+V.regions[s.region].name+' · wave '+s.wave+' · '+s.kills+' interceptions · '+s.leaks+' leaks</p>'+(s.contract?'<p>'+V.progress(s)+' · '+(V.achieved(s)?'Contract complete · module installed':'Contract incomplete')+'</p>':'')+(practice?(dev?choice('dev','Developer sandbox','Load another stage or restart this one.'):'')+choice('leavePractice','Return to campaign','Your campaign checkpoint is ready.'):'<div class="amount">+'+p.cores+'</div><div class="section-name">SYSTEM CORES BANKED</div><p>+'+p.intel+' intel · '+b.meta.intel+' total · '+b.meta.bank+' System Cores available for research.</p>'+choice('research','Permanent research','Install a new fleet capability before your next run.')+choice('restart','Deploy again','Repeat this sector with your permanent technology.')+choice('atlas','Sector map','Choose a campaign sector or mastery operation.')),true)}
function research(){let m=b.meta;let next=V.tech.find(t=>t.need>m.intel);show('research','Permanent research','<p>'+m.bank+' System Cores · '+m.intel+' field intel</p>'+V.tech.filter(t=>t.need<=m.intel||t===next).map(t=>{
let owned=m.tech.includes(t.id),ready=!owned&&t.need<=m.intel&&m.bank>=t.cost&&(!t.parent||m.tech.includes(t.parent))&&(t.clear===undefined||m.clears.includes(t.clear));let info=t.desc+' '+(owned?'Installed.':t.cost+' cores'+(t.need>m.intel?' · '+t.need+' intel required':'')+(t.parent&&!m.tech.includes(t.parent)?' · requires Firewall traces':'')+(t.clear!==undefined&&!m.clears.includes(t.clear)?' · clear Mirror Vault':'')+'.');return choice('unlock:'+t.id,t.name,info,!ready)}).join('')+choice('result','Return to debrief','Continue deployment planning.'),true)}
function atlas(){const can=settled()||s.status==='plan';show('atlas','Sector map','<p>'+b.meta.intel+' field intel · '+b.meta.clears.length+' / 6 sectors cleared. Earn intel for combat minutes and boss clears.</p>'+V.regions.map((r,i)=>choice('region:'+i,r.name,(V.available(b.meta,i)?r.boss+' · '+r.sector:(r.need+' intel · clear '+V.regions[i-1]?.name+(i===5?' · Relay command':''))),!can||!V.available(b.meta,i)||practice)).join('')+(can&&!practice?choice('contracts','Field contracts','Undertake a sector objective to recover a fleet module.'):'')+(can&&b.meta.clears.length&&!practice?choice('mastery','Mastery operation','Replay a cleared sector with reinforced malware and tighter spawn intervals. Bonus payout.'):'')+choice('back','Return',settled()?'Open debrief.':'Return to fleet.'),true)}
const names={fragment:'Protocol',passive:'Hardware',trigger:'Trigger',payload:'Payload'};
function kindName(card){return names[card.kind]}
function lab(){
 const installed=(s.relics||[]).map(id=>V.relics.byId[id]).filter(Boolean);
 const inputs=installed.filter(card=>card.kind==='trigger');
 const outputs=installed.filter(card=>card.kind==='payload');
 show('lab','Build log','<p>'+installed.length+' installed · '+inputs.length*outputs.length+' trigger–payload links.</p>'+
 (inputs.length&&outputs.length?'<p>'+esc(inputs.map(c=>c.name).join(', '))+' can fire '+esc(outputs.map(c=>c.name).join(', '))+'.</p>':'<p>Install a trigger and a payload to connect them. Each trigger can activate every installed payload.</p>')+
 installed.map(card=>'<div class="build-entry"><strong>'+esc(card.name)+'</strong><p>'+esc(card.desc)+'</p></div>').join(''));
}
function market(){
 const offers=V.shop(s), running=['plan','combat'].includes(s.status);
 const cards=offers.map(id=>V.relics.byId[id]).filter(Boolean);
 const amount=id=>V.price(s,id);
 const unavailable=card=>!running||V.relics.owned(s,card.id)||(card.kind==='fragment'&&s.branch)||s.data<amount(card.id);
 const services=[
 ['emitter',s.emitter?'Emitter installed':'Fit emitter · '+amount('emitter'),s.emitter],
 ['tune',s.tune>=4?'Tuning complete':'Tune · '+amount('tune'),s.tune>=4],
 ['repair',s.time<s.repairUntil?'Repair in '+Math.ceil(s.repairUntil-s.time)+'s':'Repair · '+amount('repair'),!V.canRepair(s)]
 ];
 const enabled=services.map(([id,,locked])=>running&&!locked&&s.data>=amount(id));
 const key=JSON.stringify([s.id,offers,cards.map(unavailable),services,enabled,dev,s.command]);
 if(key===marketKey)return;
 marketKey=key;
 $('market').innerHTML=cards.map(card=>'<button class="'+card.kind+'" data-buy="'+card.id+'" '+(unavailable(card)?'disabled':'')+'><b>'+kindName(card).toUpperCase()+' · '+(V.relics.owned(s,card.id)?'INSTALLED':amount(card.id)+' DATA')+'</b><strong>'+esc(card.name)+'</strong><span>'+esc(card.desc)+'</span></button>').join('');
 $('services').innerHTML=services.map(([id,label],i)=>'<button data-buy="'+id+'" '+(enabled[i]?'':'disabled')+'>'+label+'</button>').join('')+
 (s.tech.includes('command')?'<button data-command>Order · '+s.command+'</button>':'')+(dev?'<button data-market>Reroll market</button>':'');
}
function devMenu(){
 show('dev','Developer sandbox','<p>Each preset has unlimited DATA. You can try upgrade combinations or jump straight to a boss. Campaign progress is isolated.</p>'+
 choice('preset:early','Early game','Peripheral Gate · opening patrol and the first draft.')+
 choice('preset:mid','Mid game','Cold Storage · wave 4, dual patrols, firewall and a seeded trigger–payload pair.')+
 choice('preset:late','Late game','Null Frontier · wave 7, moving relay, permanent research and a larger build.')+
 (dev?choice('devBoss','Jump to boss','Keep the current build and enter the sector’s boss wave.')+choice('leavePractice','Return to campaign','Restore your saved checkpoint.'):''));
}
function sandbox(stage){
 aiming=false;
 if(!practice){save();held={run:s,paused}}
 practice=true;dev=true;devPreset=stage;
 const m=V.newMeta();
 const region=stage==='late'?5:stage==='mid'?2:0;
 if(region)m.tech=(region===5?V.tech.map(t=>t.id):['boot','reserve','relay','fence','capacitor']);
 m.runs=b.meta.runs;
 s=V.start(m,region,seed(),false);
 s.data=9999;
 s.tech.includes('command')&&(s.command='intercept');
 if(region){
   for(const id of region===2?['cascade','s-wing','p-jam']:['splitter','s-detonate','s-wing','s-guard','p-needle','p-mark','p-shield','firewall'])V.relics.install(s,id);
   s.wave=region===2?4:7;
   s.time=(s.wave-1)*V.waveSeconds;
   const previousFront=s.front;s.front=s.fronts[s.wave-1];V.rotate(s,s.front-previousFront);
   s.draftCount=region===2?1:2;
 }
 selected=0;editing=false;drawing=[];undo=null;paused=false;previousWave=s.wave;previousSignal=s.signal;seenEmitter=s.emitter;
 close();toast(stage.charAt(0).toUpperCase()+stage.slice(1)+' sandbox ready');
}
function settings(){show('settings','Settings','<label class="row">Music <input id="music" type="range" min="0" max="1" step=".05" value="'+b.prefs.music+'"></label><label class="row">Effects <input id="sfx" type="range" min="0" max="1" step=".05" value="'+b.prefs.sfx+'"></label>'+choice('mute','Audio · '+(b.prefs.mute?'muted':'on'),'Toggle music and effects.')+choice('palette','Palette · '+b.prefs.palette,'Arcade cycles the radar and fleet colors.')+choice('motion','Reduced motion · '+(b.prefs.reduced?'on':'off'),'Limit ambient movement and impact effects.') +choice('dev','Developer sandbox','Load a progression preset with unlimited DATA.')+(practice?choice('leavePractice','Return to campaign','Resume your saved patrol.'):!settled()?choice('practice','Practice this sector','Try a fresh deployment with isolated rewards and saves.'):'')+(s.status==='combat'&&!practice?choice('withdraw','Shut down run','Bank the earned payout and open permanent research.'):''));
for(const id of ['music','sfx'])$(id).oninput=()=>{b.prefs[id]=Number($(id).value);audio();save()}}
function telemetry(){show('telemetry','Run telemetry','<p>'+V.regions[s.region].name+' · seed '+s.id.split('-')[0]+'</p>'+[['Combat clock',Math.floor(s.time/60)+'m '+Math.floor(s.time%60)+'s'],['Interceptions',s.kills],['Leaks',s.leaks],['Shots fired',s.stats.shots],['Marks embedded',s.stats.marked],['Fragment cascades',s.stats.chains],['Best kill chain',s.bestCombo],['Pulses fired',s.pulses],['Boss attacks interrupted',s.interrupts],['Shots after last order',s.orderHits],['DATA collected',s.earned],['Wing order',s.command],...(s.escort!==null?[['Relay integrity',s.escort+'%']]:[])].map(([k,v])=>'<div class="row"><span>'+k+'</span><strong>'+v+'</strong></div>').join(''))}
function fresh(region,challenge=false){s=V.start(b.meta,region,seed(),challenge);aiming=false;paused=false;editing=false;drawing=[];selected=0;undo=null;previousWave=1;previousSignal=s.signal;seenEmitter=s.emitter;close();save();hud()}
function edit(i){if(settled()||!s.cores[i])return;aiming=false;selected=i;editing=true;drawing=[];acc=0;hud()}
function hud(){
 let plan=s.status==='plan',active=s.status==='combat',r=V.regions[s.region];
 const pulse=$('pulse'), boss=s.enemies.find(e=>e.boss);
 pulse.setAttribute('aria-pressed',String(aiming));
 pulse.disabled=!active||editing||!V.pressure.canPulse(s);
 pulse.textContent=aiming?'Cancel pulse':'Pulse · '+Math.floor(s.charge)+'%';
 $('combatAlert').hidden=!(aiming||s.warning||boss?.wind>0||s.combo>=3);
 $('combatAlert').textContent=aiming?'Tap a target to fire':boss?.wind>0?'Boss charging · pulse to interrupt':
   s.warning?s.warning.name+' incoming · '+Math.max(1,Math.ceil(s.warning.at-s.time))+'s':s.combo+'× kill chain';
 $('region').textContent=r.name;$('state').textContent=dev?'SANDBOX':practice?'PRACTICE':editing?'ROUTE EDIT':plan?'PLANNING':paused?'PAUSED':s.boss?'BOSS CONTACT':'LIVE DEFENSE';
 $('wave').textContent='WAVE '+String(s.wave).padStart(2,'0')+' / 08';
 $('hull').innerHTML=Math.ceil(s.hp)+'<span>%</span>';$('hpbar').style.width=s.hp+'%';$('shield').textContent=Math.ceil(s.shield);$('data').textContent=s.data;
 $('orderTitle').textContent=editing?(selected?'Draw wing patrol':'Draw lead patrol'):plan?'Interception patrol':s.contract?V.contracts.find(c=>c.id===s.contract).name:s.boss?r.boss:V.waveNames[s.wave-1];
 $('orderHint').textContent=editing?'Draw anywhere in the arena. Bring the ends together for a loop.':s.contract?V.contracts.find(c=>c.id===s.contract).goal+' '+V.progress(s)+'.':plan?'Tap a Core, then draw its route. Or launch with the standing patrol.':!s.emitter&&s.data>=9?'Fragment emitter ready. Fit it below the arena.':s.wave===4?'Wing online. Select Lead or Wing to assign each patrol.':s.wave===5||s.wave===6?'Gold couriers carry bonus DATA. Intercept before the gold perimeter.':s.boss?r.hint:s.branch?'Fleet running '+(V.relics.byId[s.branch]?.name||s.branch)+'. Your patrol carries into the next wave.':'Your fleet is holding the breach. Earn 9 DATA for a fragment emitter.';
  const nextCore=s.cores.length+'-'+selected;
 if(nextCore!==coreKey){
   coreKey=nextCore;
   $('coreSelect').innerHTML=s.cores.map((c,i)=>'<button data-core="'+i+'" aria-pressed="'+(selected===i)+'">'+(i?'Wing Core':'Lead Core')+'</button>').join('');
 }
 market();
 let label=editing?'Finish editing':plan?'Launch patrol':settled()?'Debrief':paused?'Resume':'Pause';
 $('launch').innerHTML=icon(active&&!paused&&!editing?'pause':'play')+label;
 $('route').lastElementChild.textContent=editing?'Cancel':'Edit route';$('rotate').innerHTML=icon(editing?'route':'rotate')+(editing?'Undo':'Rotate');$('rotate').disabled=editing&&!undo;
 $('bossName').textContent=r.boss;$('threat').textContent=r.hint;$('labNum').textContent=!s.emitter&&s.data>=9?'•':'';
 $('speed').textContent=b.prefs.speed+'× speed';$('audio').innerHTML=icon(b.prefs.mute?'mute':'audio');$('audio').setAttribute('aria-label',b.prefs.mute?'Unmute audio':'Mute audio');$('settings').innerHTML=icon('settings');
}
function act(a){let [id,v]=a.split(':');
 switch(id){
 case 'close':close();break;
 case 'back':settled()?result():close();break;
 case 'choose':if(V.choose(s,v)){close();toast(V.relics.byId[v].name+' installed');save()}break;
 case 'engage':s.status='combat';close();save();break;
 case 'buy':if(V.buy(s,v)){if(dev)s.data=9999;save();toast(V.relics.byId[v]?.name+' installed')}break;
 case 'command':s.command=s.command==='intercept'?'volley':'intercept';save();lab();break;
 case 'result':result();break;case 'research':research();break;
 case 'unlock':if(settled()&&!practice&&V.unlock(b.meta,v)){A.cue('research');save();research();toast('Technology installed')}break;
 case 'restart':if(dev)sandbox(devPreset);else if(s.contract){const run=V.operation(b.meta,s.contract,seed());if(run){fresh(run.region);s=run;save()}}else fresh(s.region,s.challenge);break;
 case 'region':if(V.available(b.meta,+v))fresh(+v);break;
 case 'contracts':{const next=V.contracts.find(c=>c.need>b.meta.intel);show('contracts','Field contracts','<p>Recovered modules can be equipped before deployment. One slot is available.</p>'+V.contracts.filter(c=>c.need<=b.meta.intel||c===next).map(c=>choice('op:'+c.id,c.name,c.goal+' Reward · '+c.reward+'. '+(c.need>b.meta.intel?c.need+' intel required.':''),c.need>b.meta.intel||!V.available(b.meta,c.region))).join('')+(b.meta.modules||[]).map(id=>{const c=V.contracts.find(k=>k.id===id);return choice('equip:'+id,(b.meta.module===id?'Equipped · ':'Equip · ')+c.reward,c.effect)}).join('')+choice('atlas','Sector map','Return to sectors.'),true);break}
 case 'op':{const op=V.operation(b.meta,v,seed());if(op){fresh(op.region);s=op;save();hud()}break}
 case 'equip':if(b.meta.modules?.includes(v)){b.meta.module=v;if(s.status==='plan')s.module=v;save();act('contracts')}break;
 case 'mastery':show('mastery','Mastery operation',b.meta.clears.map(i=>choice('challenge:'+i,V.regions[i].name,'Reinforced hostiles · faster incursions · bonus cores and intel.')).join('')+choice('atlas','Sector map','Return to campaign sectors.'),true);break;
 case 'challenge':fresh(+v,true);break;
 case 'atlas':atlas();break;
 case 'mute':b.prefs.mute=!b.prefs.mute;audio();save();settings();break;
 case 'palette':b.prefs.palette=b.prefs.palette==='static'?'arcade':'static';save();close();toast('Palette · '+b.prefs.palette);break;
 case 'motion':b.prefs.reduced=!b.prefs.reduced;save();settings();break;
 case 'dev':devMenu();break;
 case 'preset':sandbox(v);break;
 case 'devBoss':if(dev&&!s.boss){s.time=7*V.waveSeconds-1/60;s.wave=7;s.draftCount=3;s.status='combat';paused=false;close()}else if(dev){sandbox(devPreset);act('devBoss')}break;
 case 'devDraft':if(dev&&s.status==='draft'){s.rng=seed();s.offers=null;must()}break;
 case 'practice':save();held={run:s,paused};practice=true;fresh(s.region);toast('Practice · separate from campaign');break;
 case 'leavePractice':if(held){s=held.run;paused=held.paused;held=null;practice=false;dev=false;editing=false;drawing=[];undo=null;selected=0;previousWave=s.wave;previousSignal=s.signal;seenEmitter=s.emitter;close();save();must()}break;
 case 'withdraw':show('withdraw','Shut down the fleet?',choice('confirmWithdraw','Bank this run','End combat and collect '+V.payout(s).cores+' System Cores.')+choice('close','Keep defending','Return to the patrol.'),true);break;
 case 'confirmWithdraw':s.status='lost';result();break;
 }hud()
}
body.onclick=e=>{const btn=e.target.closest('[data-act]');if(btn&&!btn.disabled)act(btn.dataset.act)};
modal.addEventListener('cancel',e=>{e.preventDefault();if(['draft','boss','result','research'].includes(page)||settled())must();else close()});
$('launch').onclick=()=>{if(editing){editing=false;drawing=[]}else if(s.status==='plan'){s.status='combat';A.cue('buy')}else if(settled()){result();return}else paused=!paused;save();hud()};
$('route').onclick=()=>{if(editing){editing=false;drawing=[];hud()}else edit(selected)};
$('rotate').onclick=()=>{
 if(editing&&undo){V.setRoute(s,undo.p,undo.w);undo=null}
 else if(!editing){
   const wing=selected===1, route=wing?s.wingRoute:s.route;
   undo={p:structuredClone(route),w:wing};
   const x=route.reduce((n,p)=>n+p.x-200,0), y=route.reduce((n,p)=>n+p.y-220,0);
   const delta=s.front-Math.atan2(y,x);
   const bearing=Math.atan2(Math.sin(delta),Math.cos(delta));
   V.rotate(s,Math.abs(bearing)>.35?bearing:Math.PI/3,selected);
   toast((wing?'Wing':'Lead')+' patrol rotated');
 }
 save();hud();
};
$('coreSelect').onclick=e=>{
 const btn=e.target.closest('[data-core]');if(!btn)return;
 selected=Number(btn.dataset.core);drawing=[];pointer=null;if(undo?.w!==Boolean(selected))undo=null;hud();
};
$('market').onclick=$('services').onclick=e=>{
 const buy=e.target.closest('[data-buy]');
 if(buy&&!buy.disabled&&V.buy(s,buy.dataset.buy)){
   if(dev)s.data=9999;
   toast(V.relics.byId[buy.dataset.buy]?.name||({emitter:'Fragment emitter',tune:'Pulse tuning',repair:'CPU restored'})[buy.dataset.buy]);
   save();hud();
 }else if(e.target.closest('[data-command]')){
   s.command=s.command==='intercept'?'volley':'intercept';save();hud();
 }else if(dev&&e.target.closest('[data-market]')){
   s.marketRerolls=(s.marketRerolls||0)+1;hud();
 }
};
$('audio').onclick=()=>{b.prefs.mute=!b.prefs.mute;audio();save();hud()};
$('settings').onclick=settings;$('atlas').onclick=atlas;$('lab').onclick=lab;$('log').onclick=telemetry;
$('speed').onclick=()=>{b.prefs.speed=({1:2,2:4,4:8,8:1})[b.prefs.speed]||1;save();hud()};
function pos(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*400/r.width,y:(e.clientY-r.top)*440/r.height}}
$('pulse').onclick=()=>{
 if(!aiming&&!V.pressure.canPulse(s))return;
 aiming=!aiming;acc=0;
 aimPoint=null;
 if(aiming)canvas.focus({preventScroll:true});
 hud();
};
function firePulse(point){
 const hit=V.pulse(s,point.x,point.y);
 if(!hit){toast('No enemy in range · charge saved');return}
 aiming=false;aimPoint=null;acc=0;
 pulseFlash={...point,until:performance.now()+400};
 toast(hit.interrupts?'Boss attack interrupted':hit.hits+' '+(hit.hits===1?'target hit':'targets hit'));
 save();hud();
}
canvas.tabIndex=0;
canvas.addEventListener('keydown',e=>{
 if(!aiming)return;
 if(e.key==='Escape'){aiming=false;hud();return}
 if(e.key==='Enter'||e.key===' '){
   e.preventDefault();
   const target=aimPoint||s.enemies.find(o=>o.boss&&o.wind>0)||s.enemies.find(o=>o.hp>0);
   if(target)firePulse(target);
   return;
 }
 const offset={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[e.key];
 if(offset){
   e.preventDefault();const p=aimPoint||{x:200,y:220};
   aimPoint={x:Math.min(400,Math.max(0,p.x+offset[0])),y:Math.min(440,Math.max(0,p.y+offset[1]))};
 }
});
canvas.onpointerdown=e=>{
 if(pointer!==null||modal.open)return;let p=pos(e);
 if(aiming){aimPoint=p;pointer=e.pointerId;canvas.setPointerCapture(pointer);return}
 if(!editing){const nearby=s.cores.map((c,i)=>({i,d:Math.hypot(p.x-c.x,p.y-c.y)})).filter(c=>c.d<35).sort((a,b)=>a.d-b.d);
 if(nearby.length)edit(nearby[(selectionCycle++)%nearby.length].i);return}
 pointer=e.pointerId;drawing=[p];canvas.setPointerCapture(pointer)
};
canvas.onpointermove=e=>{if(aiming){if(pointer===null||pointer===e.pointerId)aimPoint=pos(e);return}if(pointer!==e.pointerId||!drawing.length)return;let p=pos(e),q=drawing.at(-1);if(Math.hypot(p.x-q.x,p.y-q.y)>5){drawing.push(p);if(drawing.length>90)drawing=drawing.filter((_,i)=>i%2===0)}};
canvas.onpointerup=e=>{if(pointer!==e.pointerId)return;pointer=null;if(aiming){firePulse(pos(e));return}if(!editing)return;drawing.push(pos(e));const wing=selected===1;const old=structuredClone(wing&&s.wingRoute?s.wingRoute:s.route);
if(V.setRoute(s,drawing,wing)){undo={p:old,w:wing};editing=false;toast(V.closed(wing?s.wingRoute:s.route)?'Loop patrol assigned':'Return patrol assigned');save()}else toast('Draw a longer route');drawing=[];hud()};
canvas.onpointercancel=()=>{pointer=null;drawing=[]};
function suspend(){aiming=false;if(s.status==='combat')paused=true;pointer=null;drawing=[];acc=0;save();hud()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else{last=performance.now();if(!practice&&!broken){const n=Save.offline(b);if(n)toast('Background analysis · +'+n+' System Cores');save()}}});
window.addEventListener('pagehide',suspend);
window.addEventListener('storage',e=>{if(e.key===Save.key&&!practice){paused=true;broken=true;show('conflict','Campaign open in another tab','<p>This copy has paused saving. Close it and continue in the most recently used tab.</p>',true)}});
function frame(now){
 const elapsed=Math.min(.2,(now-last)/1000);last=now;
 const running=!paused&&!editing&&!aiming&&!modal.open&&!document.hidden&&s.status==='combat';
 if(running){acc+=elapsed*b.prefs.speed;while(acc>=1/30&&s.status==='combat'){V.step(s,1/30);acc-=1/30}
 if(s.status!=='combat'){save();must()}if(s.wave!==previousWave){previousWave=s.wave;if(!modal.open)toast((s.wave===5||s.wave===7)?'Front shifted · rotate or split patrols':'Wave '+s.wave+' · '+V.waveNames[s.wave-1])}
 if(!s.emitter&&!seenEmitter&&s.data>=V.costs.emitter){seenEmitter=true;toast('Fragment emitter available · upgrades below arena')}
 if(s.signal!==previousSignal){previousSignal=s.signal;if(s.signal.startsWith('Courier'))toast(s.signal)}
 if(now-autosave>2000){save();autosave=now}}
 else acc=0;
 const boss=s.enemies.find(e=>e.boss);A.update(s.status==='won'?'victory':s.status==='lost'?'defeat':s.status==='bossIntro'?'boss':s.status==='draft'?'victory':s.status==='plan'||editing?'plan':paused||aiming||modal.open?'pause':boss?(boss.phase===2?'escalation':'boss'):'combat',Math.min(1,(s.enemies.length+(s.warning?4:0))/15));
 const cues=[...new Set(s.events.splice(0))];for(const name of cues)A.cue(name);
 if(now-hudAt>170){hud();hudAt=now}
 drawArena(canvas,s,{drawing,palette:b.prefs.palette,reduced:b.prefs.reduced,selected,aimPoint:aiming?aimPoint:null,pulseFlash:pulseFlash&&pulseFlash.until>now?pulseFlash:null,planning:editing||s.status==='plan',nextFront:((s.wave===4||s.wave===6)&&s.time>V.waveSeconds*s.wave-12)?s.fronts[s.wave]:null});
 requestAnimationFrame(frame)
}
save();hud();must();if(broken)toast('Save unavailable · session play only');else if(offline)toast('Background analysis · +'+offline+' System Cores');requestAnimationFrame(frame)
})();
