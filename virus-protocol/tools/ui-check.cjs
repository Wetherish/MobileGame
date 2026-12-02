'use strict';
// Chrome DevTools Protocol via anonymous pipes. Uses a disposable test profile.
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const base=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'vp-check-'));
const chrome=process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const proc=spawn(chrome,['--headless=new','--no-first-run','--disable-extensions','--disable-background-networking','--disable-breakpad','--disable-gpu','--remote-debugging-pipe','--user-data-dir='+tmp],{stdio:['ignore','ignore','pipe','pipe','pipe'],windowsHide:true});
proc.stderr.resume();let seq=0,session,buf='',pending=new Map(),errors=[],output=process.env.VP_SCREENSHOTS;
proc.stdio[4].on('data',d=>{buf+=d.toString();let i;while((i=buf.indexOf('\0'))>=0){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);
 if(m.id&&pending.has(m.id)){const [ok,no]=pending.get(m.id);pending.delete(m.id);m.error?no(Error(m.error.message)):ok(m.result)}
 if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text)}});
function cmd(method,params={},sid=session){return new Promise((ok,no)=>{let id=++seq;pending.set(id,[ok,no]);proc.stdio[3].write(JSON.stringify({id,method,params,sessionId:sid})+'\0')})}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function js(expression){const r=await cmd('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||'evaluation failed');return r.result.value}
async function click(q){assert.ok(await js('(()=>{const b=document.querySelector('+JSON.stringify(q)+');if(!b||b.disabled)return false;b.click();return true})()'),'click '+q)}
async function act(a){await click('[data-act="'+a+'"]')}
async function size(w,h){await cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});await wait(100);assert.ok(await js('document.documentElement.scrollWidth<=innerWidth'),'horizontal overflow '+w)}
async function shot(name){if(!output)return;fs.mkdirSync(output,{recursive:true});const r=await cmd('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(r.data,'base64'))}
async function touch(type,x,y){await cmd('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})}
async function draw(points){await click('#route');let r=await js('(()=>{let r=arena.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()');
 for(let i=0;i<points.length;i++){let [x,y]=points[i];await touch(i?'touchMove':'touchStart',r[0]+x*r[2]/400,r[1]+y*r[3]/440)}await touch('touchEnd');}
const snap=()=>js("JSON.parse(localStorage.getItem('virus-protocol.fleet.v1'))");
// Advance the real UI requestAnimationFrame loop in repeatable foreground slices.
async function until(exp,max=5000){for(let i=0;i<max;i+=30){await js('window.testFrames(30)');if(await js(exp))return}throw Error('Timed out: '+exp+' · '+JSON.stringify(await js('({status:state.textContent,wave:wave.textContent,title:document.querySelector("dialog h2")?.textContent,dialog:modal.open,run:JSON.parse(localStorage.getItem("virus-protocol.fleet.v1"))?.run?.status})'))+' · exceptions '+errors.join('; '))}
const dlg=t=>'document.querySelector("dialog").open && document.querySelector("dialog h2").textContent.includes('+JSON.stringify(t)+')';
async function main(){
 const {targetId}=await cmd('Target.createTarget',{url:'about:blank'});session=(await cmd('Target.attachToTarget',{targetId,flatten:true})).sessionId;
 await cmd('Runtime.enable');await cmd('Page.enable');await cmd('Emulation.setTouchEmulationEnabled',{enabled:true});
 await cmd('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{let f,now=performance.now();window.requestAnimationFrame=cb=>{f=cb;return 1};Object.defineProperty(crypto,'getRandomValues',{value:a=>{a[0]=0;return a}});window.testFrames=n=>{for(let i=0;i<n;i++){now=Math.max(now,performance.now())+100;f?.(now)}};})()`});
 const url=pathToFileURL(path.join(base,'dist/index.html')).href;await cmd('Page.navigate',{url});await wait(400);await js('testFrames(2)');await size(402,874);await shot('planning-402');
 assert.ok(await js('market.getBoundingClientRect().top > arena.getBoundingClientRect().bottom && launch.getBoundingClientRect().bottom < innerHeight'));
 await size(390,844);await shot('planning-390');
 await size(320,640);await js("document.documentElement.style.fontSize='20px';testFrames(3)");await size(320,640);await shot('large-text-320');await js("document.documentElement.style.fontSize=''");await size(390,844);
 await click('#audio');await click('#settings');await act('palette');await js('testFrames(2)');await shot('arcade-390');
 await draw([[110,143],[150,178],[155,242],[108,292],[81,242],[80,182],[110,143]]);
 assert.ok((await snap()).run.route.length>=4);await click('#launch');
  await until("!document.querySelector('#combatAlert').hidden");
 await shot('breach-390');await js('testFrames(48)');
 await click('#pulse');
 assert.equal(await js("pulse.getAttribute('aria-pressed')"),'true');
 await js("arena.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))");
 assert.equal((await snap()).run.pulses,1);await click('#speed');await click('#speed');await click('#speed');
 await until("Number(document.querySelector('#data').textContent)>=9");await click('[data-buy=emitter]');assert.ok((await snap()).run.emitter);
 await until(dlg('Choose a fragment'));await cmd('Page.reload');await wait(180);assert.ok(await js(dlg('Choose a fragment')));await click('[data-act^="choose:"]');
 for(let i=0;i<2;i++){await until(dlg('Choose a fleet upgrade'));await click('[data-act^="choose:"]')}
 for(let i=0;i<120&&!await js(dlg('Trojan Carrier'));i++){
   await js("for(const b of document.querySelectorAll('[data-buy=tune],[data-buy=repair]'))if(!b.disabled)b.click();testFrames(4)");
   if(await js("wave.textContent.includes('05')||wave.textContent.includes('07')")){
     const run=(await snap()).run;
     if(run.orderTime<(run.wave-1)*45){
       await click('[data-core="0"]');await click('#rotate');
       if(await js("!!document.querySelector('[data-core=\"1\"]')")){await click('[data-core="1"]');await click('#rotate')}
     }
   }
 }
 assert.ok(await js(dlg('Trojan Carrier')));
 await act('engage');await js('testFrames(8)');await shot('boss-390');
 for(let i=0;i<160&&!await js(dlg('Sector secured')+' || ('+dlg('CPU offline')+')');i++){
   await js("for(const b of document.querySelectorAll('[data-buy=tune],[data-buy=repair]'))if(!b.disabled)b.click();testFrames(4)");
   if(await js("combatAlert.textContent.includes('Boss charging')&&!pulse.disabled")){
     await click('#pulse');await js("arena.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))");
   }
 }
 assert.ok(await js(dlg('Sector secured')+' || ('+dlg('CPU offline')+')'));let end=await snap();assert.equal(end.meta.runs,1);
 await cmd('Page.reload');await wait(180);assert.equal((await snap()).meta.bank,end.meta.bank);await act('research');await act('unlock:boot');await act('result');await act('restart');assert.ok((await snap()).run.emitter);
 await click('#settings');await act('practice');await click('#launch');await js('testFrames(10)');await click('#settings');await act('leavePractice');assert.equal((await snap()).run.time,0);
 await draw([[360,60],[365,78],[375,105]]);await click('#launch');await until(dlg('CPU offline')+' || ('+dlg('Choose a fragment')+')');if(await js(dlg('Choose a fragment')))await click('[data-act^="choose:"]');await until(dlg('CPU offline')+' || ('+dlg('Choose a fleet upgrade')+')');
 if(await js(dlg('Choose a fleet upgrade'))){await click('[data-act^="choose:"]');await until(dlg('CPU offline'))}
 assert.equal((await snap()).meta.runs,2);
 await act('restart');const checkpoint=await snap();
 await click('#settings');await act('dev');await act('preset:early');
 assert.equal(await js("document.querySelector('#data').textContent"),'9999');
 await click('#settings');await act('dev');await act('preset:mid');
 assert.equal(await js("document.querySelector('#wave').textContent"),'WAVE 04 / 08');
 const canvasPixels=()=>js("arena.getContext('2d').getImageData(0,0,arena.width,arena.height).data.reduce((a,b)=>a+b,0)");
 await js('testFrames(2)');const before=await canvasPixels();
 await click('[data-core="1"]');await draw([[270,100],[290,170],[305,238]]);
 await js('testFrames(2)');assert.notEqual(await canvasPixels(),before);
 await click('[data-buy^="p-"]');assert.equal(await js("document.querySelector('#data').textContent"),'9999');
 await click('#settings');await act('dev');await act('preset:late');
 assert.equal(await js("document.querySelector('#region').textContent"),'Null Frontier');
 await click('#settings');await act('dev');await act('devBoss');await until(dlg('Echo Array'));await act('engage');
 await click('#settings');await act('leavePractice');assert.deepEqual((await snap()).run,checkpoint.run);
 assert.deepEqual(errors,[]);console.log('PASS layout at 320/390/402, enlarged text, touch patrols, upgrades, three drafts, reload, boss, payout, research, practice, dev stages, sandbox isolation and muted play.');
}
const timeout=setTimeout(()=>{console.error('Chrome timed out');proc.kill();process.exit(1)},100000);
main().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{clearTimeout(timeout);await cmd('Browser.close').catch(()=>{});});
