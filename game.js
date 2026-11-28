"use strict";

const canvas = document.querySelector("canvas");
const context = canvas.getContext("2d");
const healthDisplay = document.querySelector("#health");
const killsDisplay = document.querySelector("#kills");
const dataDisplay = document.querySelector("#data");
const processingPowerButton = document.querySelector("#processing-power");
const processingPowerDetail = document.querySelector("#processing-power-detail");
const extendedRangeButton = document.querySelector("#extended-range");
const extendedRangeDetail = document.querySelector("#extended-range-detail");
const buyCoreButton = document.querySelector("#buy-core");
const buyCoreDetail = document.querySelector("#buy-core-detail");
const gameOver = document.querySelector("#game-over");
const runResult = document.querySelector("#run-result");
const runPayout = document.querySelector("#run-payout");
const systemBalance = document.querySelector("#system-balance");
const resultsTitle = document.querySelector("#results-title");
const changeProtocol = document.querySelector("#change-protocol");
let startingProtocol;
const protocolNames = { damage: "Assault", range: "Scanner", shield: "Guard" };
const runProtocol = document.querySelector("#run-protocol");
const affordablePermanent = document.querySelector("#affordable-permanent");
const permanentConfirmation = document.querySelector("#permanent-confirmation");
const bonusSchedule = document.querySelector("#bonus-schedule");
const activeBonuses = document.querySelector("#active-bonuses");
const routeTime = document.querySelector("#route-time");
const coreTypeDetail = document.querySelector("#core-type-detail");
const routeRequirement = document.querySelector("#route-requirement");
const leakCount = document.querySelector("#leak-count");
const coverageStat = document.querySelector("#coverage-stat");
const coreResults = document.querySelector("#core-results");
const specialSummary = document.querySelector("#special-summary");
const legacyLoadout = document.querySelector("#legacy-loadout");
const maxedControl = document.querySelector("#maxed-control");
const controlShop = document.querySelector("#fleet-shop");
const routePreviewButton = document.querySelector("#toggle-route-preview");
let showRoutePreview = true;
const pickedBonuses = new Map();
const additionalRamButton = document.querySelector("#additional-ram");
const additionalRamDetail = document.querySelector("#additional-ram-detail");
const saveStatus = document.querySelector("#save-status");
const restartButton = document.querySelector("#restart");
const waveDisplay = document.querySelector("#wave");
const remainingDisplay = document.querySelector("#remaining");
const nextWaveButton = document.querySelector("#next-wave");
const waveRewardDisplay = document.querySelector("#wave-reward");
const pauseButton = document.querySelector("#pause");
const runRecord = document.querySelector("#run-record");
const bossStatus = document.querySelector("#boss-status");
const bossHealth = document.querySelector("#boss-health");
const bossCue = document.querySelector("#boss-cue");
const bossIntroPanel = document.querySelector("#boss-intro");
const bossIntroName = document.querySelector("#boss-intro-name");
const bossSilhouette = document.querySelector("#boss-silhouette");
const skipBossIntro = document.querySelector("#skip-boss-intro");
const bossBountyNotice = document.querySelector("#boss-bounty");
const criticalHealth = document.querySelector("#critical-health");
const choicePanel = document.querySelector("#run-choices");
const choiceButtons = document.querySelector("#choice-buttons");
const overclockButton = document.querySelector("#overclock");
const overclockDetail = document.querySelector("#overclock-detail");
const empButton = document.querySelector("#emp");
const empDetail = document.querySelector("#emp-detail");
const processorButton = document.querySelector("#improved-processor");
const processorDetail = document.querySelector("#improved-processor-detail");
const targetMode = document.querySelector("#target-mode");
const bossLabel = document.querySelector("#boss-label");
const wavePreview = document.querySelector("#wave-preview");
const laserButton = document.querySelector("#laser");
const laserDetail = document.querySelector("#laser-detail");
const shieldButton = document.querySelector("#shield");
const shieldDetail = document.querySelector("#shield-detail");
const shieldStatus = document.querySelector("#shield-status");
const cacheButton = document.querySelector("#data-cache");
const cacheDetail = document.querySelector("#data-cache-detail");
const runStats = document.querySelector("#run-stats");
const shopTabs = document.querySelectorAll("[data-shop]");
const musicVolume = document.querySelector("#music-volume");
const effectsVolume = document.querySelector("#effects-volume");
const visualEffects = document.querySelector("#visual-effects");
const paletteMode = document.querySelector("#palette-mode");
const arena = canvas.closest(".arena");
const palettePreview = document.querySelector("#palette-preview");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const menu = document.querySelector("#main-menu");
const runScreen = document.querySelector("#run-screen");
const menuRecord = document.querySelector("#menu-record");
const continueRun = document.querySelector("#continue-run");
const newRun = document.querySelector("#new-run");
const startingProtocols = document.querySelector("#starting-protocols");
const replaceCheckpoint = document.querySelector("#replace-checkpoint");
const saveMenu = document.querySelector("#save-menu");
const nextWaveTitle = document.querySelector("#next-wave-title");
const pausePanel = document.querySelector("#pause-panel");
const pausePayout = document.querySelector("#pause-payout");
const resumeRun = document.querySelector("#resume-run");
const runShop = document.querySelector("#run-shop");
const shopSummary = document.querySelector("#shop-summary");
const combatText = document.querySelector("#combat-text");
const speedButton = document.querySelector("#speed");
const spareButton = document.querySelector("#spare-core");
const spareDetail = document.querySelector("#spare-core-detail");
const chainButton = document.querySelector("#chain");
const chainDetail = document.querySelector("#chain-detail");
const bombButton = document.querySelector("#bomb");
const bombDetail = document.querySelector("#bomb-detail");
const routeControls = document.querySelector("#route-controls");
const selectedCoreLabel = document.querySelector("#selected-core");
const cancelRouteButton = document.querySelector("#cancel-route");
const undoRouteButton = document.querySelector("#undo-route");

const byId=id=>document.getElementById(id);
const laneNames=["Right","Bottom","Left","Top"];
let lastDefense=null, currentDefense=null, replayPlan=null, practicing=false;
let cleanStreak=0,bestCleanStreak=0,cpuLosses={},selectedLane=null,movingStart=false,rejectedStroke=null,lastTap=null;
let shoppingFeedback=null;
let reversalHintGiven=false;
function laneId(angle){return ((Math.round(angle/(Math.PI/2))%4)+4)%4}
function newDefense(){return {lanes:Array.from({length:4},()=>({uncovered:0,unhit:0,hit:0})),cores:cores.map(c=>({time:0,hits:0,route:c.route.map(p=>({...p}))})),duration:0,boss:"",hint:""}}
function leakTotal(row){return row.uncovered+row.unhit+row.hit}
function marker(angle){
 const dx=Math.cos(angle),dy=Math.sin(angle);
 const d=Math.min((centerX-20)/Math.abs(dx),(centerY-20)/Math.abs(dy));
 return {x:centerX+dx*d,y:centerY+dy*d};
}
function openingCoverage(core,route,lane,opening=false){
 if(needsRoute({route}))return 0;
 const length=patrolGeometry(route).length;
 const angle=lane*Math.PI/2;
 let score=0;
 for(let i=0;i<20;i++){
 const pos=pointOnPatrol(route,opening?i*patrolSpeed(core)/12:length*i/19);
 const distance=opening?Math.max(35,Math.hypot(marker(angle).x-centerX,marker(angle).y-centerY)-i*4):105;
 if(inFiringSector({...core,...pos},centerX+Math.cos(angle)*distance,centerY+Math.sin(angle)*distance))score++;
 }
 return score;
}
function summarizeDefense(){
 lastDefense=currentDefense;
 const totals=lastDefense.lanes.map(leakTotal);
 const missed=totals.reduce((a,b)=>a+b,0);
 cleanStreak=missed?0:cleanStreak+1;
 bestCleanStreak=Math.max(bestCleanStreak,cleanStreak);
 if(!missed&&bonuses.splitReward&&waveLanes(wave).length>1)earnData(4);
 const lane=lastDefense.lanes.findIndex(row=>row.uncovered>0);
 if(lane>=0 && !reversalHintGiven){
 const index=cores.findIndex(c=>openingCoverage(c,[...c.route].reverse(),lane,true)>openingCoverage(c,c.route,lane,true));
 if(index>=0){
   lastDefense.hint="Reverse Core "+(index+1)+" to cover the "+laneNames[lane].toLowerCase()+" entry sooner.";
   reversalHintGiven=true;
  }
 }
}
function updateReview(){
 const report=lastDefense;
 const total=report?.lanes.reduce((n,r)=>n+leakTotal(r),0)??0;
 byId("wave-review").hidden=!betweenWaves||!report||(!total&&!report.boss);
 if(!report)return;
 setText(byId("review-title"),total?total+" leak"+(total===1?"":"s")+" last wave":"Boss result");
 setText(byId("lane-breakdown"),report.lanes.flatMap((r,i)=>leakTotal(r)?[laneNames[i]+" · "+r.uncovered+" uncovered, "+r.unhit+" covered without a hit, "+r.hit+" survived hits"]:[]).concat(report.boss||[]).join(" / "));
 setText(byId("lane-advice"),report.hint||"");
}
function practiceFinish(won){
 activeRun=false;frameRequest=undefined;
 gameOver.hidden=false;
 byId("permanent-shop").hidden=true;
 restartButton.hidden=true;changeProtocol.hidden=true;
 byId("results-title").textContent=won?"Practice wave cleared":"Practice CPU destroyed";
 runResult.textContent="Wave "+wave;runPayout.textContent="Practice · No System Cores earned";
 for(const el of [runStats,runRecord,runProtocol,coreResults,byId("defense-result"),affordablePermanent])el.textContent="";
 byId("practice").hidden=false;
}

const routeHistory = new WeakMap();
const resetRouteButton = document.querySelector("#reset-route");
const routeStatus = document.querySelector("#route-status");
const maxRoutePoints = 256;
const fleetStats = {
  damage: { button: processingPowerButton, detail: processingPowerDetail, cost: 6, step: 9 },
  range: { button: extendedRangeButton, detail: extendedRangeDetail, cost: 8, step: 10 },
  rate: { button: overclockButton, detail: overclockDetail, cost: 10, step: 12 },
};
for (const [key, id, cost, step, cap] of [
  ["projectile", "projectile-speed", 8, 7],
  ["arc", "arc-width", 8, 9, 9],
  ["tracking", "tracking", 7, 7, 6],
  ["patrol", "patrol-speed", 8, 8],
  ["hull", "hull-plating", 9, 8],
  ["shield", "shield-capacity", 7, 8],
]) {
  fleetStats[key] = { button: document.querySelector("#" + id), detail: document.querySelector("#" + id + "-detail"), cost, step, cap };
}
const fleetTiers = Object.fromEntries(Object.keys(fleetStats).map(key => [key, 0]));
const fleetQuantity = document.querySelector("#fleet-quantity");
const weaponUpgrades = {
  emp: {  cost: 18, effect: "+35 EMP range" },
  laser: {  cost: 24, effect: "Laser cooldown drops from 3.2 to 2.2 sec" },
  chain: {  cost: 32, effect: "+2 lightning jumps" },
};
const centerX = canvas.width / 2;
const centerY = canvas.height / 2;
const combat = {
  cpuRadius: 15,
  coreRadius: 8,
  patrolSpeed: 45,
  minRouteLength: 64,
  loopSnapDistance: 18,
  baseRange: 112,
  upgradedRange: 140,
  extendedRangeCost: 7,
  contactDamage: 10,
  spawnInterval: 0.65,
  shotInterval: 0.55,
  overclockInterval: 0.4,
  overclockCost: 9,
  projectileSpeed: 290,
  baseDamage: 1,
  upgradedDamage: 2,
  dataPerKill: 1,
  processingPowerCost: 5,
  firstAdditionalCoreCost: 12,
  additionalCorePriceStep: 8,
  maxCores: 8,
};
const coreTypes = {
  pulse: { label: "Pulse", arc: 30, speed: 1, damage: 0, interval: 1 },
  interceptor: { label: "Interceptor", arc: 24, speed: 1.35, damage: -1, interval: 0.82 },
  sentry: { label: "Sentry", arc: 40, speed: 0.68, damage: 1, interval: 1.25 },
};
const routeGeometry = new WeakMap();
const enemyTypes = {
  basic: { size: 6, speed: 55, health: 2 },
  trojan: { size: 8, speed: 40, health: 3 },
  worm: { size: 5, speed: 93, health: 1 },
  boss: { name: "Trojan Horse", silhouette: "trojan", size: 17, speed: 19, health: 32, contactDamage: 35 },
  wormBoss: { name: "The Worm", silhouette: "worm", size: 19, speed: 38, health: 46, contactDamage: 40 },
  glitch: { size: 7, speed: 66, health: 2 },
  kernel: { name: "Corrupted Kernel", silhouette: "kernel", size: 21, speed: 17, health: 39, contactDamage: 50 },
  rootkit: { size: 10, speed: 43, health: 4, armor: 2 },
  sweeper: { name: "Sweep Sentinel", silhouette: "sentinel", size: 22, speed: 16, health: 32, armor: 1, contactDamage: 60 },
};
const emp = { unlockWave: 6, cost: 15, range: 105, damage: 1, cooldown: 6, slowSeconds: 1.5 };
const laser = { unlockWave: 8, cost: 24, range: 240, halfWidth: 10, damage: 3, cooldown: 3.2 };
const shield = { cost: 11, capacity: 20 };
const chain = { unlockWave: 12, cost: 30, range: 130, jumpRange: 65, jumps: 3, damage: 4, cooldown: 2.8 };
const bomb = { unlockWave: 16, cost: 36, range: 195, blast: 52, damage: 7, cooldown: 3.8, flight: 0.48 };
const bossBounty = { data: 8, systemCores: 2 };
const waves = {
  firstEnemyCount: 5,
  extraEnemiesPerWave: 2,
  firstTrojanWave: 3,
  firstWormWave: 5,
  bossWave: 10,
  wormBossWave: 20,
  glitchWave: 14,
  kernelWave: 30,
  rootkitWave: 17,
  sweeperWave: 40,
  scalingStartWave: 12,
  healthGrowth: 1.14,
  lateHealthGrowth: 1.068,
  lateScalingWave: 29,
  speedGrowth: 0.025,
  maxSize: 80,
};
const progression = {
  saveKey: "virus-protocol-progression",
  baseHealth: 100,
  ramHealthBonus: 20,
  ramCost: 3,
  processorCost: 5,
  cacheCost: 7,
  startingDataBonus: 4,
  spareCost: 12,
};

const enemies = [];
const projectiles = [];
const damageNumbers = [];
const damageDealt = { pulse: 0, emp: 0, laser: 0, chain: 0, bomb: 0 };
let bossesDefeated = 0;
let maxHealth;
let health;
let kills = 0;
let data = 0;
const cores = [];
let selectedCoreIndex = 0;
let wave = 1;
let pendingEnemies = waves.firstEnemyCount;
let betweenWaves = false;
let wavesSurvived = 0;
let spawnCooldown = 0;
let previousTime;
let leaks = 0;
let combatTime = 0;
let coveredTime = 0;
let loadedMissingRoutes = false;
let totalData = 0;
let paused = false;
let choicePending = false;
let empOwned = false;
let empCooldown = 0;
let empFlash = 0;
let boss = null;
let shieldOwned = false;
let shieldCharge = 0;
let laserOwned = false;
let laserCooldown = 0;
let laserFlash = 0;
let laserAngle = 0;
let chainOwned = false;
let chainCooldown = 0;
let chainFlash = 0;
const chainPath = [];
const installedUpgrades = { emp: false, laser: false, chain: false };
let activeRun = false;
let speed = 1;
let highWaveSeen = 0;
let frameRequest;
let patrolPreviewDistance = 0;
let bossIntroTime = 0;
let bossDefeat;
let bossDefeatedThisWave = false;
let wormSplit;
let criticalWarningPlayed = false;
const bossEntrancesSeen = new Set();
let corePulse = 0;
let bonusOffers = [];
let bombOwned = false;
let bombCooldown = 0;
let bombShot = null;
let bombBlast = null;
let drawingRoute = false;
let routePointer;
let dragStart;
let pressedCoreIndex = -1;
let routeCoreSelected = false;
let draftRoute = [];
const bonuses = {
  damage: 0,
  range: 0,
  shotIntervalMultiplier: 1,
  empFreeze: false,
  laserDamage: 0,
  chainFork: false,
  patrolDamage: false,
  patrolRange: false,
  firingArc: 0,
  quickTurn: false,
};
const profile = loadProfile();

const runBonuses = [
  { label: "Patrol Strike · +1 shot damage on straight route segments", apply() { bonuses.damage++; } },
  { label: "Extend all Cores · +16 range", apply() { bonuses.range += 16; } },
  { label: "Tune all Cores · 15% shorter shot intervals", apply() { bonuses.shotIntervalMultiplier *= 0.85; } },
  { label: "Restore up to 12 CPU health", available: () => health < maxHealth, apply() { health = Math.min(maxHealth, health + 12); } },
  { label: "Collect 8 DATA", apply() { earnData(8); } },
  { rare: true, weapon: "EMP installed", label: "Cryo Pulse · EMP freezes targets for 1 second", available: () => empOwned && !bonuses.empFreeze,
    apply() { bonuses.empFreeze = true; } },
  { rare: true, weapon: "Firewall Laser installed", label: "Focused Beam · Firewall Laser burns wider and deals +2 damage", available: () => laserOwned && !bonuses.laserDamage,
    apply() { bonuses.laserDamage = 2; } },
  { rare: true, weapon: "Chain Lightning installed", label: "Forked Circuit · Lightning jumps farther", available: () => chainOwned && !bonuses.chainFork,
    apply() { bonuses.chainFork = true; } },
  { rare: true, label: "Patrol Ambush · Only Cores following drawn routes deal +1 damage", available: () => !bonuses.patrolDamage,
    apply() { bonuses.patrolDamage = true; } },
  { rare: true, label: "Wide Sweep · Only Cores following drawn routes gain +24 range", available: () => !bonuses.patrolRange,
    apply() { bonuses.patrolRange = true; } },
  { label: "Wide Lens · +6° sector width for all Cores", apply() { bonuses.firingArc += 6; } },
  { rare: true, label: "Quick Turn · Reacquire targets faster after reversing", available: () => !bonuses.quickTurn,
    apply() { bonuses.quickTurn = true; } },
  {label:"Lap Burst · 25% shorter shot intervals for 1 second after a lap",available:()=>!bonuses.lapBurst,apply(){bonuses.lapBurst=true}},
  {label:"Split Dividend · +4 DATA on clean split waves",available:()=>!bonuses.splitReward,apply(){bonuses.splitReward=true}},
];

function showSaveError(message) {
  saveStatus.textContent = message;
  saveStatus.hidden = false;
}

function loadProfile() {
  try {
    const saved = localStorage.getItem(progression.saveKey);
    if (saved !== null) {
      const profile = JSON.parse(saved);
      if (!profile || !Number.isSafeInteger(profile.systemCores) || profile.systemCores < 0 ||
          typeof profile.additionalRam !== "boolean") {
        throw new Error("Invalid progression save");
      }
      return {
        systemCores: profile.systemCores,
        additionalRam: profile.additionalRam,
        improvedProcessor: profile.improvedProcessor === true,
        dataCache: profile.dataCache === true,
        spareCore: profile.spareCore === true,
        bestWave: Number.isSafeInteger(profile.bestWave) && profile.bestWave > 0 ? profile.bestWave : 0,
      };
    }
  } catch (error) {
    console.warn("Could not load progression", error);
    showSaveError("Saved progress could not be loaded.");
  }
  return { systemCores: 0, additionalRam: false, improvedProcessor: false, dataCache: false, spareCore: false, bestWave: 0 };
}

function saveProfile() {
  try {
    localStorage.setItem(progression.saveKey, JSON.stringify(profile));
    saveStatus.hidden = true;
  } catch (error) {
    console.warn("Could not save progression", error);
    showSaveError("Progress is available for this session. Saving failed.");
  }
}

function enemyX(enemy) {
  return centerX + enemy.directionX * enemy.distance;
}

function enemyY(enemy) {
  return centerY + enemy.directionY * enemy.distance;
}

function spawnEnemy(type, angle = Math.random() * 2 * Math.PI, startingDistance) {
  const directionX = Math.cos(angle);
  const directionY = Math.sin(angle);
  const edgePadding = type === enemyTypes.worm ? type.size * 2 : type.size;
  const distance = startingDistance ?? Math.min(
    (centerX + edgePadding) / Math.abs(directionX),
    (centerY + edgePadding) / Math.abs(directionY),
  );
  const difficulty = Math.max(0, wave - waves.scalingStartWave);
  const initialGrowth = Math.min(difficulty, waves.lateScalingWave - waves.scalingStartWave);
  const lateGrowth = Math.min(80, difficulty - initialGrowth);
  const maxHealth = Math.max(1, Math.round(type.health * waves.healthGrowth ** initialGrowth * waves.lateHealthGrowth ** lateGrowth * (type.name ? 0.79 : 1)));
  const speed = type.speed * (wave === 1 ? 0.78 : wave === 2 ? 0.9 : 1.08 + Math.min(0.65, difficulty * waves.speedGrowth));
  const enemy = { type, angle, baseAngle: angle, age: 0, directionX, directionY, distance, maxHealth, health: maxHealth, speed, slow: 0, freeze: 0 };
  enemy.entryLane=laneId(angle);
  enemies.push(enemy);
  return enemy;
}

function waveEnemyCount(number) {
  const additionalPressure = Math.max(0, number - 8);
  return Math.min(waves.maxSize, waves.firstEnemyCount + (number - 1) * waves.extraEnemiesPerWave + additionalPressure);
}

function waveLanes(number) {
  if (number === 1) return [0];
  if (number === 2) return [Math.PI];
  const lead = ((number - 3) % 4) * Math.PI / 2;
  const lanes = [lead, lead + Math.PI];
  if (number >= 9 && number % 3 !== 1) lanes.push(lead + Math.PI / 2);
  if (number >= 18 && number % 3 !== 2) {
    if (lanes.length === 2) lanes.push(lead + Math.PI / 2);
    lanes.push(lead + Math.PI * 1.5);
  }
  return lanes;
}

function waveEnemyType(number, pending) {
  const bosses = { [waves.bossWave]: enemyTypes.boss, [waves.wormBossWave]: enemyTypes.wormBoss,
    [waves.kernelWave]: enemyTypes.kernel, [waves.sweeperWave]: enemyTypes.sweeper };
  if (pending === 1 && bosses[number]) return bosses[number];
  const index = waveEnemyCount(number) - pending;
  if(number>=waves.rootkitWave && [1,2].includes(index%8))return enemyTypes.basic;
  if (number >= waves.rootkitWave && index % 8 === 0) return enemyTypes.rootkit;
  if (number >= waves.glitchWave && index % 7 === 4) return enemyTypes.glitch;
  if (number >= waves.firstWormWave && index % (number >= 22 ? 4 : 6) === 3) return enemyTypes.worm;
  if (number >= waves.firstTrojanWave && index % 4 === 1) return enemyTypes.trojan;
  return enemyTypes.basic;
}

function waveSpawnAngle(number, pending, type) {
  const lanes = waveLanes(number);
  const index = waveEnemyCount(number) - pending;
  const lane = lanes[Math.floor(index / (number <= 4 ? 3 : number>=waves.rootkitWave?4:2)) % lanes.length];
  const spread = number <= 2 ? 0.045 : number <= 6 ? 0.13 : number <= 13 ? 0.3 : 0.53;
  const flank = type === enemyTypes.worm ? (index % 2 ? 0.43 : -0.43) : 0;
  return lane + flank + (Math.random() - 0.5) * spread;
}

function clearData(number) {
  return 5 + Math.ceil(waveEnemyCount(number) * 0.5) + Math.floor(number / 5);
}

function killData() {
  return wave > 6 ? combat.dataPerKill : 0;
}

function shieldCapacity() {
  return shield.capacity + fleetTiers.shield * 5;
}

function updateWavePreview() {
  const next = wave + 1;
  const bossType = waveEnemyType(next, 1);
  nextWaveTitle.textContent = bossType.name ? `Next Wave · ${bossType.name}` : wave === 0 ? "Launch Wave 1" : "Next Wave";
  const lanes = waveLanes(next);
  const compass = ["Right", "Bottom", "Left", "Top"];
  const entry = lanes.map(angle => compass[Math.round(angle / (Math.PI / 2)) % 4]).join(" / ");
  const rush = next >= 5 && next % 3 === 2 ? " · Rush" : "";
  wavePreview.textContent = entry + (lanes.length > 1 ? " · Split pressure" : "") + rush + " · " + describeWave(next);
  if(next===3)wavePreview.textContent+=" · "+entry.split(" / ")[0]+" opens; second lane after "+(3*combat.spawnInterval).toFixed(1)+" s";
  updateBonusStats();
  const reward = clearData(wave);
  const bounty = bossDefeatedThisWave ? ` · Boss bounty +${bossBounty.data} DATA` : "";
  const clean=lastDefense && lastDefense.lanes.every(r=>!leakTotal(r));
  waveRewardDisplay.textContent = wave > 0 ? `Wave clear +${reward} DATA${bounty}`+(clean?" · No leaks":"")+(clean&&bonuses.splitReward&&waveLanes(wave).length>1?" · Split +4 DATA":"") : "";updateReview();
}

function describeWave(number) {
  const threats = new Map();
  for (let pending = waveEnemyCount(number); pending > 0; pending--) {
    const type = waveEnemyType(number, pending);
    if (type !== enemyTypes.basic) threats.set(type, (threats.get(type) ?? 0) + 1);
  }
  return [enemyTypes.worm, enemyTypes.trojan, enemyTypes.glitch, enemyTypes.rootkit,
    enemyTypes.boss, enemyTypes.wormBoss, enemyTypes.kernel, enemyTypes.sweeper]
    .filter(type => threats.has(type))
    .map(type => type.name ?? `${threats.get(type)} × ${type === enemyTypes.worm ? "Worm" : type === enemyTypes.glitch ? "Glitch" : type === enemyTypes.rootkit ? "Rootkit" : "Trojan"}`)
    .join(" · ") || "Basic malware";
}

function earnData(amount) {
  data += amount;
  totalData += amount;
}

function addDamageNumber(x, y, amount, enemy, label) {
  const recent = enemy && speed >= 4 && damageNumbers.findLast(number => number.enemy === enemy && number.life > 0.45);
  if (recent) {
    recent.amount += amount;
    recent.x = x;
    recent.y = y;
    return;
  }
  if (damageNumbers.length >= 24) damageNumbers.shift();
  damageNumbers.push({ x, y, amount, enemy, label, life: 0.6 });
}

function hitEnemy(index, damage, weapon) {
  const enemy = enemies[index];
  damage = Math.max(1, damage - (enemy.type.armor ?? 0));
  const dealt = Math.min(enemy.health, damage);
  enemy.wasHit=true;
  damageDealt[weapon] += dealt;
  if (dealt >= 4 || enemy.type.name) corePulse = 0.4;
  if (combatText.value === "all" || (combatText.value === "key" && (dealt >= 4 || enemy.type.name || dealt === enemy.health))) {
    addDamageNumber(enemyX(enemy), enemyY(enemy), dealt, enemy);
  }
  playEffect("hit");
  enemy.health = Math.max(0, enemy.health - damage);
  if (enemy.type.name && enemy.health > 0 && enemy.health <= enemy.maxHealth / 2 && !enemy.phaseTwo) {
    enemy.phaseTwo = true;
    enemy.warning = 1.15;
    playEffect("bossAlert");
    if (enemy.type === enemyTypes.boss) {
      enemy.enraged = true;
      enemy.reinforcements += 3;
      enemy.reinforcementTimer = 1.15;
    }
  }
  if (enemy.health === 0) {
    enemies.splice(index, 1);
    kills++;
    if (enemy.type.name) {
      bossesDefeated++;
      bossDefeatedThisWave = true;
      if(currentDefense)currentDefense.boss=enemy.type.name+" destroyed";
      earnData(bossBounty.data);
      bossDefeat = { x: enemyX(enemy), y: enemyY(enemy), size: enemy.type.size, life: 0.65 };
      bossBountyNotice.textContent = `${enemy.type.name} defeated · +${bossBounty.data} DATA · +${bossBounty.systemCores} System Cores`;
      bossBountyNotice.hidden = false;
      playBossCue(true);
    }
    earnData(killData());
    if (enemy.type === enemyTypes.wormBoss) {
      wormSplit = {
        time: 0.8,
        distance: Math.max(80, enemy.distance),
        angles: [-0.24, 0, 0.24].map(offset => enemy.angle + offset),
      };
      playEffect("bossAlert");
    }
    playEffect("kill");
  }
}

function isBonusWave(number) {
  return number === 4 || (number >= 8 && (number - 8) % 5 === 0);
}

function updateBonusStats() {
  let next = wave + Number(betweenWaves);
  while (!isBonusWave(next)) next++;
  bonusSchedule.textContent = `Next bonus · Wave ${next}`;
  const labels = [...pickedBonuses].map(([id, count]) =>
    `${runBonuses[id].label.split(" · ")[0]}${count > 1 ? ` ×${count}` : ""}`);
  activeBonuses.textContent = labels.length ? `Run bonuses · ${labels.join(", ")}` : "Run bonuses · None recorded";
}

function offerRunBonus(savedOffers) {
  const available = runBonuses.filter(bonus => !bonus.available || bonus.available());
  bonusOffers = savedOffers ?? [];
  if(!savedOffers && wave===4){const first=available.find(b=>b===runBonuses[10]);if(first){bonusOffers.push(10);available.splice(available.indexOf(first),1)}}
  while (bonusOffers.length < 3) {
    const rare = Math.random() < 0.24;
    const pool = available.filter(bonus => Boolean(bonus.rare) === rare);
    const options = pool.length ? pool : available;
    const bonus = options[Math.floor(Math.random() * options.length)];
    available.splice(available.indexOf(bonus), 1);
    bonusOffers.push(runBonuses.indexOf(bonus));
  }
  choicePending = true;
  let chosen = false;
  choiceButtons.replaceChildren();
  const animate = visualEffects.checked && !reducedMotion.matches;
  for (const [index, id] of bonusOffers.entries()) {
    const bonus = runBonuses[id];
    const button = document.createElement("button");
    button.type = "button";
    button.className = bonus.rare ? "upgrade rare" : "upgrade";
    button.textContent = bonus.rare ? `Rare · ${bonus.label}` : bonus.label;
    const stacks=pickedBonuses.get(id)||0;
    const selected=cores[selectedCoreIndex];
    const interval=fleetInterval(fleetTiers.rate)*bonuses.shotIntervalMultiplier*coreTypes[selected.role].interval;
    const changes={0:"+1 straight-segment damage",1:coreRange(selected)+" → "+(coreRange(selected)+16)+" px",2:interval.toFixed(2)+" → "+(interval*.85).toFixed(2)+" s",3:"+"+Math.min(12,maxHealth-health)+" CPU HP",4:"+8 DATA",5:"EMP freeze · 1 s",6:"Laser +2 damage · +6 px half-width",7:"Lightning +35 px jump range",8:coreDamage(selected)+" base damage · +1 patrol damage",9:coreRange(selected)+" → "+(coreRange(selected)+24)+" px",10:sectorWidth(selected)+"° → "+Math.min(115,sectorWidth(selected)+6)+"°",11:"Reversal delay ÷ 2.3",12:"Lap interval "+(interval*.75).toFixed(2)+" s",13:"+4 DATA per clean split defense"};
    if(changes[id]||stacks){const info=document.createElement("small");info.textContent=[changes[id],stacks?stacks+" owned":""].filter(Boolean).join(" · ");button.append(info)}
    if (bonus.weapon) {
      const installed = document.createElement("small");
      installed.className = "installed-label";
      installed.textContent = bonus.weapon;
      button.append(installed);
    }
    button.style.setProperty("--card-index", index);
    button.disabled = animate;
    if (animate) setTimeout(() => { if (!chosen) button.disabled = false; }, 300 + index * 105);
    button.addEventListener("click", () => {
      if (!choicePending || paused || chosen || button.disabled) return;
      chosen = true;
      bonus.apply();
      pickedBonuses.set(id, (pickedBonuses.get(id) ?? 0) + 1);
      updateBonusStats();
      bonusOffers = [];
      saveCheckpoint();
      for (const card of choiceButtons.children) card.disabled = true;
      button.classList.add("selected");
      playRewardCue(true);
      updateUpgradeControls();
      const finish = () => {
        choicePending = false;
        choicePanel.close();
        choicePanel.classList.remove("reveal");
        nextWaveButton.hidden = false;
        saveMenu.hidden = false;
        nextWaveButton.focus();
      };
      if (!animate) finish();
      else setTimeout(finish, 300);
    });
    choiceButtons.append(button);
  }
  choicePanel.classList.toggle("reveal", animate);
  choicePanel.showModal();
  choicePanel.focus();
  playRewardCue(false);
}
choicePanel.addEventListener("cancel", event => event.preventDefault());

function updateLaser(elapsed) {
  laserFlash = Math.max(0, laserFlash - elapsed);
  if (!laserOwned) return;
  laserCooldown = Math.max(0, laserCooldown - elapsed);
  if (laserCooldown > 0) return;
  let target = null;
  for (const enemy of enemies) {
    if (enemy.distance <= laser.range && (!target || enemy.distance < target.distance)) target = enemy;
  }
  if (!target) return;
  laserAngle = target.angle;
  for (let index = enemies.length - 1; index >= 0; index--) {
    const enemy = enemies[index];
    const offset = enemy.angle - laserAngle;
    const forward = enemy.distance * Math.cos(offset);
    const sideways = Math.abs(enemy.distance * Math.sin(offset));
    if (forward >= 0 && forward <= laser.range && sideways <= laser.halfWidth + bonuses.laserDamage * 3 + enemy.type.size) {
      hitEnemy(index, laser.damage + bonuses.laserDamage, "laser");
    }
  }
  laserCooldown = installedUpgrades.laser ? 2.2 : laser.cooldown;
  laserFlash = 0.18;
  playEffect("laser");
}

function updateChain(elapsed) {
  chainFlash = Math.max(0, chainFlash - elapsed);
  if (!chainOwned) return;
  chainCooldown = Math.max(0, chainCooldown - elapsed);
  if (chainCooldown > 0) return;
  let x = centerX;
  let y = centerY;
  let range = chain.range;
  const used = new Set();
  const limit = chain.jumps + (installedUpgrades.chain ? 2 : 0);
  chainPath.length = 0;
  chainPath.push({ x, y });
  for (let jump = 0; jump < limit; jump++) {
    let targetIndex = -1;
    let closest = range;
    for (const [index, enemy] of enemies.entries()) {
      if (used.has(enemy)) continue;
      const distance = Math.hypot(enemyX(enemy) - x, enemyY(enemy) - y);
      if (distance <= closest) {
        closest = distance;
        targetIndex = index;
      }
    }
    if (targetIndex < 0) break;
    const enemy = enemies[targetIndex];
    used.add(enemy);
    x = enemyX(enemy);
    y = enemyY(enemy);
    chainPath.push({ x, y });
    hitEnemy(targetIndex, chain.damage, "chain");
    range = chain.jumpRange + (bonuses.chainFork ? 35 : 0);
  }
  if (chainPath.length > 1) {
    chainCooldown = chain.cooldown;
    chainFlash = 0.16;
    playEffect("laser");
  }
}

function updateKernel(elapsed) {
  if (boss?.type !== enemyTypes.kernel || boss.health <= 0) return;
  boss.zoneTimer -= elapsed;
  if (boss.zoneTimer > 0) return;
  if (boss.zone) {
    for (const core of cores) {
      if (Math.hypot(core.x - boss.zone.x, core.y - boss.zone.y) <= 33) core.disrupted = 2;
    }
    boss.zone = null;
    boss.zoneTimer = 2.6;
    corePulse = 0.4;
  } else {
    boss.targetIndex=boss.zoneTarget++ % cores.length;
    const target = cores[boss.targetIndex];
    const next = pointOnPatrol(target.route, target.travel + target.routeOffset + patrolSpeed(target) * 0.9);
    boss.zone = { x: next?.x ?? target.x, y: next?.y ?? target.y };
    boss.zoneTimer = 0.9;
    playEffect("bossAlert");
    playEffect("warning");
  }
}

function updateBomb(elapsed) {
  if (bombBlast) {
    bombBlast.life -= elapsed;
    if (bombBlast.life <= 0) bombBlast = null;
  }
  if (!bombOwned) return;
  bombCooldown = Math.max(0, bombCooldown - elapsed);
  if (bombShot) {
    bombShot.remaining -= elapsed;
    if (bombShot.remaining > 0) return;
    const { x, y } = bombShot;
    bombShot = null;
    bombBlast = { x, y, life: 0.28 };
    for (let index = enemies.length - 1; index >= 0; index--) {
      if (Math.hypot(enemyX(enemies[index]) - x, enemyY(enemies[index]) - y) <= bomb.blast) {
        hitEnemy(index, bomb.damage, "bomb");
      }
    }
    playEffect("explode");
    return;
  }
  if (bombCooldown > 0) return;
  let best = null;
  let bestCount = 0;
  for (const enemy of enemies) {
    if (enemy.distance > bomb.range) continue;
    const x = enemyX(enemy);
    const y = enemyY(enemy);
    let count = 0;
    for (const other of enemies) {
      if (Math.hypot(enemyX(other) - x, enemyY(other) - y) <= bomb.blast) count++;
    }
    if (count > bestCount) {
      best = enemy;
      bestCount = count;
    }
  }
  if (!best) return;
  const predicted = Math.max(combat.cpuRadius, best.distance - best.speed * bomb.flight);
  bombShot = { x: best.directionX * predicted + centerX, y: best.directionY * predicted + centerY, remaining: bomb.flight };
  bombCooldown = bomb.cooldown;
}

function updateSweeper(elapsed) {
  if (boss?.type !== enemyTypes.sweeper || boss.health <= 0) return;
  boss.zoneTimer -= elapsed;
  if (boss.zoneTimer > 0) return;
  if (!boss.zone) {
    boss.sweepAngle = boss.angle;
    boss.zoneAge = -0.9;
    playEffect("bossAlert");
  }
  boss.zoneAge += elapsed;
  const activeAge = Math.max(0, boss.zoneAge);
  const angle = boss.sweepAngle + 1.55 * activeAge;
  const radius = 112 + Math.sin(activeAge * 1.35) * 74;
  boss.zone = { x: centerX + Math.cos(angle) * radius, y: centerY + Math.sin(angle) * radius, angle };
  if (boss.zoneAge < 0) return;
  for (const core of cores) {
    if (Math.hypot(core.x - boss.zone.x, core.y - boss.zone.y) <= 33) core.disrupted = 1.15;
  }
}

function patrolGeometry(route) {
  let geometry = routeGeometry.get(route);
  if (geometry) return geometry;
  const segments = [];
  let length = 0;
  for (let index = 1; index < route.length; index++) {
    const start = route[index - 1];
    const end = route[index];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const distance = Math.hypot(dx, dy);
    if (distance === 0) continue;
    segments.push({ start, dx, dy, distance, offset: length, heading: Math.atan2(dy, dx) });
    length += distance;
  }
  const first = route[0];
  const last = route.at(-1);
  const loop = segments.length > 2 && first.x === last.x && first.y === last.y;
  const xs = route.map(point => point.x);
  const ys = route.map(point => point.y);
  const extent = route.length ? Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) : 0;
  geometry = { segments, length, loop, extent };
  routeGeometry.set(route, geometry);
  return geometry;
}

function needsRoute(core) {
  const { length, extent } = patrolGeometry(core.route);
  return length < combat.minRouteLength || extent < 36;
}

function pointOnPatrol(route, offset) {
  const { length, loop, segments } = patrolGeometry(route);
  if (!length) return route[0];
  const phase = offset % (loop ? length : 2 * length);
  const reverse = !loop && phase >= length;
  const distance = reverse ? 2 * length - phase : phase;
  let index = 0;
  while (index < segments.length - 1) {
    const current = segments[index];
    const end = current.offset + current.distance;
    if (distance < end || (reverse && distance === end)) break;
    index++;
  }
  const segment = segments[index];
  const portion = (distance - segment.offset) / segment.distance;
  return {
    x: segment.start.x + segment.dx * portion,
    y: segment.start.y + segment.dy * portion,
    heading: segment.heading + (reverse ? Math.PI : 0),
    reverse,
  };
}

function patrolSpeed(core) {
  return combat.patrolSpeed * coreTypes[core.role].speed * (1 + fleetTiers.patrol * 0.075);
}

function coreDamage(core) {
  return Math.max(1, core.damage + coreTypes[core.role].damage + fleetTiers.damage);
}

function sectorWidth(core) {
  return Math.min(115, coreTypes[core.role].arc + fleetTiers.arc * 5 + bonuses.firingArc);
}

function angularDistance(from, to) {
  return Math.abs(Math.atan2(Math.sin(to - from), Math.cos(to - from)));
}

function positionCores(elapsed = 0, reset = false) {
  for (const [index, core] of cores.entries()) {
    if (needsRoute(core)) {
      core.x = centerX + ((index % 4) - 1.5) * 38;
      core.y = centerY + 45 + Math.floor(index / 4) * 31;
      continue;
    }
    if (reset) {
      core.travel = 0;
      core.turnDelay = 0;
      core.straightTime = 0;
    }
    const movement = elapsed * patrolSpeed(core);
    const geometry=patrolGeometry(core.route);
    const priorLap=Math.floor(((core.travel??0)+core.routeOffset)/geometry.length);
    core.travel = (core.travel ?? 0) + movement;
    core.burstTime=Math.max(0,(core.burstTime??0)-elapsed);
    if(bonuses.lapBurst && geometry.loop && Math.floor((core.travel+core.routeOffset)/geometry.length)>priorLap)core.burstTime=1;
    const point = pointOnPatrol(core.route, core.travel + core.routeOffset);
    if (movement > 0) {
      const turn = angularDistance(core.heading ?? point.heading, point.heading);
      if (turn > 0.38) {
        const tracking = 1 + fleetTiers.tracking * 0.4;
        const quickTurn = bonuses.quickTurn && point.reverse !== core.reverse ? 2.3 : 1;
        core.turnDelay = Math.max(core.turnDelay ?? 0, turn / (12 * tracking * quickTurn));
        core.straightTime = 0;
      } else {
        core.straightTime = (core.straightTime ?? 0) + elapsed;
      }
      core.turnDelay = Math.max(0, (core.turnDelay ?? 0) - elapsed);
    }
    Object.assign(core, point);
  }
}

function addCore(damage = combat.baseDamage) {
  cores.push({
    x: centerX, y: centerY, damage, cooldown: 0, role: "pulse",
    route: [], routeOffset: 0, disrupted: 0, shots: 0, hits: 0,
  });
  positionCores();
}

function startBossEntrance(enemy) {
  const replay = bossEntrancesSeen.has(enemy.type) || wave <= Math.max(profile.bestWave, highWaveSeen);
  if (!practicing) bossEntrancesSeen.add(enemy.type);
  bossIntroTime = replay ? 1.05 : 1.65;
  bossIntroName.textContent = enemy.type.name;
  bossSilhouette.dataset.boss = enemy.type.silhouette;
  bossIntroPanel.hidden = false;
  skipBossIntro.hidden = !replay;
  playBossCue(false);
}

function finishBossEntrance() {
  bossIntroTime = 0;
  bossIntroPanel.hidden = true;
  if (document.activeElement === skipBossIntro) pauseButton.focus();
}

skipBossIntro.addEventListener("click", () => {
  if (!paused && !skipBossIntro.hidden) finishBossEntrance();
});

function reinforcementEntry(enemy) {
  return { angle: enemy.angle + (enemy.reinforcements % 2 ? 0.24 : -0.24), distance: enemy.distance + 24 };
}

function updateBossAftermath(elapsed) {
  if (bossDefeat) {
    bossDefeat.life -= elapsed;
    if (bossDefeat.life <= 0) bossDefeat = null;
  }
  if (wormSplit) {
    wormSplit.time -= elapsed;
    if (wormSplit.time <= 0) {
      for (const angle of wormSplit.angles) spawnEnemy(enemyTypes.worm, angle, wormSplit.distance);
      wormSplit = null;
    }
  }
}

function update(elapsed) {
  corePulse = Math.max(0, corePulse - elapsed);
  for (let index = damageNumbers.length - 1; index >= 0; index--) {
    damageNumbers[index].life -= elapsed;
    if (damageNumbers[index].life <= 0) damageNumbers.splice(index, 1);
  }
  if (boss?.warning > 0) boss.warning = Math.max(0, boss.warning - elapsed);
  positionCores(betweenWaves ? 0 : elapsed);

  if (pendingEnemies > 0) {
    spawnCooldown -= elapsed;
    if (spawnCooldown <= 0) {
      const type = waveEnemyType(wave, pendingEnemies);
      const enemy = spawnEnemy(type, waveSpawnAngle(wave, pendingEnemies, type));
      if (type.name) {
        boss = enemy;
        boss.reinforcements = type === enemyTypes.boss ? 4 : 0;
        boss.reinforcementTimer = 1.5;
        boss.zoneTimer = 1.5;
        boss.zoneTarget = 0;
      }
      pendingEnemies--;
      const interval = wave <= 2 ? 0.95 : Math.max(0.34, combat.spawnInterval - Math.max(0, wave - 8) * 0.018);
      const rush = wave >= 5 && wave % 3 === 2;
      const cluster = rush ? (pendingEnemies % 3 === 0 ? 2.3 : 0.5) : 1;
      spawnCooldown += interval * cluster;
      if (type.name) {
        startBossEntrance(enemy);
        return;
      }
    }
  }

  if (boss?.health > 0 && boss.reinforcements > 0) {
    const priorTimer = boss.reinforcementTimer;
    boss.reinforcementTimer -= elapsed;
    if (priorTimer > 0.65 && boss.reinforcementTimer <= 0.65) playEffect("bossAlert");
    if (boss.reinforcementTimer <= 0) {
      const entry = reinforcementEntry(boss);
      spawnEnemy(enemyTypes.basic, entry.angle, entry.distance);
      boss.reinforcements--;
      boss.reinforcementTimer += boss.enraged ? 0.85 : 2;
    }
  }

  empFlash = Math.max(0, empFlash - elapsed);
  if (empOwned) {
    const empRange = emp.range + (installedUpgrades.emp ? 35 : 0);
    empCooldown = Math.max(0, empCooldown - elapsed);
    if (empCooldown === 0 && enemies.some(enemy => enemy.distance <= empRange)) {
      for (let index = enemies.length - 1; index >= 0; index--) {
        if (enemies[index].distance > empRange) continue;
        enemies[index].slow = emp.slowSeconds;
        enemies[index].freeze = bonuses.empFreeze ? 1 : 0;
        hitEnemy(index, emp.damage, "emp");
      }
      empCooldown = emp.cooldown;
      empFlash = 0.35;
      playEffect("laser");
    }
  }

  updateLaser(elapsed);
  updateChain(elapsed);
  updateBomb(elapsed);
  updateKernel(elapsed);
  updateSweeper(elapsed);
  for (let index = enemies.length - 1; index >= 0; index--) {
    const enemy = enemies[index];
    const frozenTime = Math.min(elapsed, enemy.freeze);
    const slowedTime = Math.min(elapsed - frozenTime, Math.max(0, enemy.slow - frozenTime));
    enemy.freeze -= frozenTime;
    enemy.slow = Math.max(0, enemy.slow - elapsed);
    enemy.distance -= enemy.speed * (elapsed - frozenTime - slowedTime * 0.5);
    if (enemy.type === enemyTypes.glitch) {
      enemy.age += elapsed - frozenTime;
      enemy.angle = enemy.baseAngle + Math.sin(enemy.age * 7) * 0.25;
      enemy.directionX = Math.cos(enemy.angle);
      enemy.directionY = Math.sin(enemy.angle);
    }
    if (enemy.distance <= combat.cpuRadius + enemy.type.size) {
      const incoming = enemy.type.contactDamage ?? combat.contactDamage;
      const absorbed = Math.min(shieldCharge, incoming);
      shieldCharge -= absorbed;
      leaks++;
      if(currentDefense)currentDefense.lanes[enemy.entryLane][enemy.wasHit?"hit":enemy.wasCovered?"unhit":"uncovered"]++;
      const cpuDamage = Math.min(health, incoming - absorbed);
      health -= cpuDamage;
      const name=enemy.type.name??Object.keys(enemyTypes).find(key=>enemyTypes[key]===enemy.type);
      cpuLosses[name]=(cpuLosses[name]??0)+cpuDamage;
      if(enemy.type.name && currentDefense)currentDefense.boss=name+" reached CPU · "+cpuDamage+" HP lost";
      if (combatText.value !== "off") {
        if (absorbed) addDamageNumber(centerX - 34, centerY - 9, absorbed, null, "Shield");
        if (cpuDamage) addDamageNumber(centerX + 34, centerY + 3, cpuDamage, null, "CPU");
      }
      if (health <= maxHealth * 0.25 && !criticalWarningPlayed) {
        criticalWarningPlayed = true;
        playEffect("bossAlert");
      }
      playEffect("warning");
      enemies.splice(index, 1);
      enemy.health = 0;
      if (health === 0) return;
    }
  }

  for (let index = projectiles.length - 1; index >= 0; index--) {
    const projectile = projectiles[index];
    const target = projectile.target;
    if (target.health === 0) {
      projectiles.splice(index, 1);
      continue;
    }

    const offsetX = enemyX(target) - projectile.x;
    const offsetY = enemyY(target) - projectile.y;
    const distance = Math.hypot(offsetX, offsetY);
    const travel = projectile.speed * elapsed;
    if (distance <= travel + target.type.size) {
      projectiles.splice(index, 1);
      projectile.core.hits++;
      if(currentDefense)currentDefense.cores[cores.indexOf(projectile.core)].hits++;
      hitEnemy(enemies.indexOf(target), projectile.damage, "pulse");
    } else {
      projectile.x += offsetX / distance * travel;
      projectile.y += offsetY / distance * travel;
    }
  }

  if (!betweenWaves && pendingEnemies === 0 && enemies.length === 0 && !wormSplit && !bossDefeat) {
    betweenWaves = true;
    bombShot = null;
    wavesSurvived++;
    if (!practicing) highWaveSeen = Math.max(highWaveSeen, wave);
    shieldCharge = shieldOwned ? shieldCapacity() : 0;
    const reward = clearData(wave);
    earnData(reward);
    if(currentDefense)summarizeDefense();
    if(practicing){practiceFinish(true);return;}
    updateWavePreview();
    if (isBonusWave(wave)) {
      offerRunBonus();
    } else {
      nextWaveButton.hidden = false;
      saveMenu.hidden = false;
    }
    saveCheckpoint();
  }

  let hasTarget = false;
  for (const core of cores) {
    const wasDisrupted = core.disrupted > 0;
    if (!betweenWaves && fireFromCore(core, elapsed)){hasTarget=true;if(currentDefense)currentDefense.cores[cores.indexOf(core)].time+=elapsed;}
    if (wasDisrupted && core.disrupted <= 0) core.recovery = 0.32;
    else if (core.recovery > 0) core.recovery = Math.max(0, core.recovery - elapsed);
  }
  if (!betweenWaves) {
    combatTime += elapsed;
    if(currentDefense)currentDefense.duration+=elapsed;
    if (hasTarget) coveredTime += elapsed;
  }
}

function coreRange(core) {
  return combat.baseRange + fleetRange(fleetTiers.range) + bonuses.range +
    (bonuses.patrolRange && core.route.length > 1 ? 24 : 0);
}

function inFiringSector(core, x, y) {
  const dx = x - core.x;
  const dy = y - core.y;
  if (dx * dx + dy * dy > coreRange(core) ** 2 + 1e-8) return false;
  if (dx === 0 && dy === 0) return true;
  return angularDistance(core.heading, Math.atan2(dy, dx)) <= sectorWidth(core) * Math.PI / 360 + 1e-10;
}

function fireFromCore(core, elapsed) {
  core.disrupted = Math.max(0, core.disrupted - elapsed);
  if (needsRoute(core)) return false;
  if (core.disrupted > 0 || core.turnDelay > 0) {
    for (const enemy of enemies) {
      if (!enemy.wasCovered && inFiringSector(core, enemyX(enemy), enemyY(enemy))) enemy.wasCovered = true;
    }
    return false;
  }
  core.cooldown = Math.max(0, core.cooldown - elapsed);

  let target;
  let targetDistance = Infinity;
  for (const enemy of enemies) {
    const x = enemyX(enemy);
    const y = enemyY(enemy);
    if (!inFiringSector(core, x, y)) continue;
    enemy.wasCovered=true;
    const distance = Math.hypot(x - core.x, y - core.y);
    let preferred = distance < targetDistance;
    if (target && core.role === "interceptor" && enemy.speed !== target.speed) preferred = enemy.speed > target.speed;
    if (target && core.role === "sentry" && enemy.health !== target.health) preferred = enemy.health > target.health;
    if (!target || preferred) {
      target = enemy;
      targetDistance = distance;
    }
  }
  if (target && core.cooldown === 0) {
    const damage = coreDamage(core) + Number(bonuses.patrolDamage) + (core.straightTime >= 0.22 ? bonuses.damage : 0);
    projectiles.push({ target, core, x: core.x, y: core.y, damage, speed: combat.projectileSpeed + fleetTiers.projectile * 30 });
    core.shots = (core.shots ?? 0) + 1;
    core.cooldown = fleetInterval(fleetTiers.rate) * bonuses.shotIntervalMultiplier * coreTypes[core.role].interval * (core.burstTime>0?.75:1);
    playEffect("shot");
  }
  return Boolean(target);
}

function circle(x, y, radius, color) {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
}

function drawPatrol(route, color, selected) {
  if (route.length < 2) return;
  context.beginPath();
  context.setLineDash(selected ? [] : [3, 5]);
  context.moveTo(route[0].x, route[0].y);
  for (const point of route.slice(1)) context.lineTo(point.x, point.y);
  context.strokeStyle = color;
  context.lineWidth = selected ? 2 : 1;
  context.stroke();
  context.setLineDash([]);
  context.lineWidth = 1;
  const first = route[0];
  const next = route[1];
  const angle = Math.atan2(next.y - first.y, next.x - first.x);
  context.beginPath();
  context.moveTo(next.x - Math.cos(angle - 0.6) * 8, next.y - Math.sin(angle - 0.6) * 8);
  context.lineTo(next.x, next.y);
  context.lineTo(next.x - Math.cos(angle + 0.6) * 8, next.y - Math.sin(angle + 0.6) * 8);
  context.stroke();
}

function bossAttackCue() {
  if (wormSplit) return "Fragments in "+wormSplit.time.toFixed(1)+" s";
  if (!(boss?.health > 0)) return "";
  if (boss.warning > 0) return boss.enraged ? "Phase 2 · "+boss.reinforcements+" reinforcements" : "Phase 2 · Hull breached";
  if (boss.type === enemyTypes.boss && boss.reinforcements > 0 && boss.reinforcementTimer <= 0.65) return "Reinforcements · "+boss.reinforcements+" remaining";
  if (boss.type === enemyTypes.kernel && boss.zone) return "Disruption targeting Core "+(boss.targetIndex+1);
  if (boss.type === enemyTypes.sweeper && boss.zone) {
    return boss.zoneAge < 0 ? "Sweep charging · Watch the direction arrow" : "Clockwise sweep active";
  }
  return "";
}

function drawThreatRing(x, y, radius, active) {
  context.save();
  context.strokeStyle = "#fff0b3";
  context.fillStyle = active ? "#d4726750" : "#ffe3a92b";
  context.lineWidth = 2;
  if (!active) context.setLineDash([4, 3]);
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.restore();
}

function drawSpawnMarker(angle, distance) {
  const horizontal = Math.cos(angle);
  const vertical = Math.sin(angle);
  const visibleDistance = Math.min(distance, (centerX - 12) / Math.abs(horizontal), (centerY - 12) / Math.abs(vertical));
  const x = centerX + horizontal * visibleDistance;
  const y = centerY + vertical * visibleDistance;
  drawThreatRing(x, y, 10, false);
  context.strokeStyle = "#fff0b3";
  context.strokeRect(x - 3, y - 3, 6, 6);
}

function drawSector(core, point, color) {
  const half = sectorWidth(core) * Math.PI / 360;
  context.save();
  context.fillStyle = color;
  context.strokeStyle = color;
  context.beginPath();
  context.moveTo(point.x, point.y);
  context.arc(point.x, point.y, coreRange(core), point.heading - half, point.heading + half);
  context.closePath();
  context.globalAlpha = 0.12;
  context.fill();
  context.globalAlpha = 0.65;
  context.stroke();
  context.restore();
}

function drawDirection(point, heading, color) {
  const tip = { x: point.x + Math.cos(heading) * 13, y: point.y + Math.sin(heading) * 13 };
  context.strokeStyle = color;
  context.beginPath();
  context.moveTo(tip.x - Math.cos(heading - 0.47) * 7, tip.y - Math.sin(heading - 0.47) * 7);
  context.lineTo(tip.x, tip.y);
  context.lineTo(tip.x - Math.cos(heading + 0.47) * 7, tip.y - Math.sin(heading + 0.47) * 7);
  context.stroke();
}

function drawPatrolHints(route, color) {
  const { segments } = patrolGeometry(route);
  let nextArrow = 0;
  for (const segment of segments) {
    const { start, dx, dy, heading, offset, distance } = segment;
    const x = start.x + dx;
    const y = start.y + dy;
    const lookX = x + Math.cos(heading) * 32;
    const lookY = y + Math.sin(heading) * 32;
    if (lookX < 0 || lookX > canvas.width || lookY < 0 || lookY > canvas.height) {
      context.strokeStyle = "#ffb278";
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.lineTo(x, y);
      context.stroke();
    }
    while (nextArrow <= offset + distance) {
      const portion = Math.max(0, nextArrow - offset) / distance;
      drawDirection({ x: start.x + dx * portion, y: start.y + dy * portion }, heading, color);
      nextArrow += 68;
    }
  }
}

function drawLaneHints() {
  context.save();
  context.font="bold 11px monospace";context.textAlign="center";
  if(wave>0)for(const angle of waveLanes(wave)){const p=marker(angle);context.strokeStyle="#627b8c";context.strokeRect(p.x-13,p.y-13,26,26)}
  const totals=lastDefense?.lanes.map(leakTotal)??[];
  const worst=totals.indexOf(Math.max(...totals));
  if(totals[worst]>0){const p=marker(worst*Math.PI/2);context.fillStyle="#ffac97";context.fillText("Leaks "+totals[worst],Math.max(26,Math.min(canvas.width-26,p.x)),p.y>centerY?p.y-16:p.y+24)}
  for (const [order,angle] of waveLanes(wave + 1).entries()) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const edge = Math.min((centerX - 20) / Math.abs(cos), (centerY - 20) / Math.abs(sin));
    const x = centerX + cos * edge;
    const y = centerY + sin * edge;
    context.strokeStyle = "#fff0b3";
    context.strokeRect(x - 9, y - 9, 18, 18);
    context.fillStyle="#fff0b3";context.fillText(String(order+1),x,y+4);
    drawDirection({ x: x - cos * 9, y: y - sin * 9 }, angle + Math.PI, "#fff0b3");
  }
  context.restore();
}

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  const selectedCore = cores[selectedCoreIndex];
  const animated = paletteMode.value !== "off";
  const accent = animated ? getComputedStyle(arena).getPropertyValue("--active-accent").trim() || "#25d9ff" : "#25d9ff";
  if (!betweenWaves && !needsRoute(selectedCore)) drawSector(selectedCore, selectedCore, accent);
  if (canEditRoutes()) drawLaneHints();

  if (empFlash > 0) {
    context.beginPath();
    context.arc(centerX, centerY, (emp.range + (installedUpgrades.emp ? 35 : 0)) * (1 - empFlash / 0.35), 0, Math.PI * 2);
    context.strokeStyle = "#25d9ff";
    context.stroke();
  }

  if (laserFlash > 0) {
    context.beginPath();
    context.moveTo(centerX, centerY);
    context.lineTo(centerX + Math.cos(laserAngle) * laser.range, centerY + Math.sin(laserAngle) * laser.range);
    context.strokeStyle = "#80ffba";
    context.lineWidth = 4;
    context.stroke();
    context.lineWidth = 1;
  }

  if (chainFlash > 0 && chainPath.length > 1) {
    context.beginPath();
    context.moveTo(chainPath[0].x, chainPath[0].y);
    for (const point of chainPath.slice(1)) context.lineTo(point.x, point.y);
    context.strokeStyle = "#c994ff";
    context.lineWidth = 3;
    context.stroke();
    context.lineWidth = 1;
  }
  if (bombShot) {
    const fraction = 1 - bombShot.remaining / bomb.flight;
    circle(centerX + (bombShot.x - centerX) * fraction, centerY + (bombShot.y - centerY) * fraction, 5, "#ffb25e");
  }
  if (bombBlast) {
    context.beginPath();
    context.arc(bombBlast.x, bombBlast.y, bomb.blast * (1 - bombBlast.life / 0.28), 0, Math.PI * 2);
    context.strokeStyle = "#ffb25e";
    context.stroke();
  }
  if (boss?.health > 0 && boss.zone) {
    const { x, y, angle } = boss.zone;
    drawThreatRing(x, y, 33, boss.type === enemyTypes.sweeper && boss.zoneAge >= 0);
    if (boss.type === enemyTypes.sweeper) {
      context.save();context.setLineDash([3,4]);context.strokeStyle="#fff0b3";context.beginPath();context.moveTo(x,y);
      for(let step=1;step<=8;step++){const age=Math.max(0,boss.zoneAge)+step*.09;const r=112+Math.sin(age*1.35)*74;const a=boss.sweepAngle+1.55*age;context.lineTo(centerX+Math.cos(a)*r,centerY+Math.sin(a)*r)}context.stroke();context.restore();
      const nextAge = Math.max(0, boss.zoneAge) + 0.12;
      const nextRadius = 112 + Math.sin(nextAge * 1.35) * 74;
      const nextAngle = angle + 1.55 * 0.12;
      const dx = centerX + Math.cos(nextAngle) * nextRadius - x;
      const dy = centerY + Math.sin(nextAngle) * nextRadius - y;
      const length = Math.hypot(dx, dy) || 1;
      drawPatrol([{ x: x - 8 * dx / length, y: y - 8 * dy / length }, { x: x + 23 * dx / length, y: y + 23 * dy / length }], "#fff0b3", true);
    }
  }
  if (boss?.health > 0 && boss.reinforcements > 0 && boss.reinforcementTimer <= 0.65) {
    const entry = reinforcementEntry(boss);
    drawSpawnMarker(entry.angle, entry.distance);
  }
  if (wormSplit) {
    for (const angle of wormSplit.angles){drawSpawnMarker(angle,wormSplit.distance);context.fillStyle="#fff0b3";context.fillText(wormSplit.time.toFixed(1),Math.max(15,Math.min(canvas.width-18,centerX+Math.cos(angle)*wormSplit.distance)),Math.max(20,Math.min(canvas.height-15,centerY+Math.sin(angle)*wormSplit.distance))-10);}
  }
  if (bossDefeat && !reducedMotion.matches) {
    const collapse = bossDefeat.life / 0.65;
    drawThreatRing(bossDefeat.x, bossDefeat.y, bossDefeat.size * (0.2 + 1.65 * collapse), true);
    circle(bossDefeat.x, bossDefeat.y, bossDefeat.size * collapse * 0.7, "#fff0b3");
  }
  if (animated) {
    context.globalAlpha = paletteMode.value === "cycle" ? 0.38 + corePulse * 0.45 : 0.26;
    circle(centerX, centerY, 46, accent);
    context.globalAlpha = 1;
  }
  for (const [index, core] of cores.entries()) {
    if (showRoutePreview && (betweenWaves || index === selectedCoreIndex)) {
      drawPatrol(core.route, index === selectedCoreIndex ? accent : "#426277", index === selectedCoreIndex);
    }
  }
  drawPatrol(draftRoute, "#eaf5ff", true);
  if(rejectedStroke && performance.now()<rejectedStroke.until)drawPatrol(rejectedStroke.route,"#ff806b",true);
  if (showRoutePreview && canEditRoutes() && routeCoreSelected && !needsRoute(selectedCore)) {
    drawPatrolHints(selectedCore.route, accent);
    const first = selectedCore.route[0];
    const last = selectedCore.route.at(-1);
    circle(first.x, first.y, 5, "#d8fff3");
    const { loop, segments } = patrolGeometry(selectedCore.route);
    if (!loop) {
      context.strokeStyle = "#fff0b3";
      context.strokeRect(last.x - 5, last.y - 5, 10, 10);
      drawDirection(last, segments.at(-1).heading + Math.PI, "#fff0b3");
    }
    if (!drawingRoute) {
      const distance = reducedMotion.matches ? 0 : patrolPreviewDistance;
      const preview = pointOnPatrol(selectedCore.route, distance + selectedCore.routeOffset);
      drawSector(selectedCore, preview, accent);
      context.save();
      context.translate(preview.x, preview.y);
      context.rotate(preview.heading);
      context.beginPath();
      context.moveTo(10, 0);
      context.lineTo(-5, -5);
      context.lineTo(-5, 5);
      context.closePath();
      context.fillStyle = "#fff0b3";
      context.fill();
      context.restore();
    }
  }

  const chipSize = 20;
  context.fillStyle = accent;
  context.fillRect(centerX - chipSize / 2, centerY - chipSize / 2, chipSize, chipSize);
  for (const offset of [-6, 0, 6]) {
    context.fillRect(centerX + offset - 1, centerY - 13, 2, 26);
    context.fillRect(centerX - 13, centerY + offset - 1, 26, 2);
  }
  context.fillStyle = "#101b27";
  context.fillRect(centerX - 6, centerY - 6, 12, 12);
  if (shieldCharge > 0) {
    context.beginPath();
    context.arc(centerX, centerY, combat.cpuRadius + 5, 0, Math.PI * 2);
    context.strokeStyle = "#25d9ff";
    context.stroke();
  }

  context.font = "bold 10px monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  const editable = canEditRoutes();
  for (const [index, core] of cores.entries()) {
    const { x, y, disrupted, recovery } = core;
    if (editable && needsRoute(core)) {
      context.fillStyle = "#fff0b3";
      context.fillText(wave === 0 && index === 0 && !routeCoreSelected ? "Tap to select" : "DRAW", x, y - 17);
    } else if (!betweenWaves) drawDirection(core, core.heading, accent);
    if (editable) circle(x, y, combat.coreRadius + 7, routeCoreSelected && index === selectedCoreIndex ? accent : "#467082");
    circle(x, y, combat.coreRadius + 4, "#143e30");
    circle(x, y, combat.coreRadius, disrupted > 0 ? "#b66bff" : index === selectedCoreIndex ? "#25d9ff" : "#39ff88");
    context.fillStyle = "#101b27";
    context.fillText(String(index + 1), x, y);
    if(editable&&selectedLane?.indices.includes(index))drawThreatRing(x,y,15,false);
    if(boss?.health>0&&boss.zone&&boss.type===enemyTypes.kernel&&boss.targetIndex===index)drawThreatRing(x,y,17,false);
    if (disrupted > 0 || recovery > 0) {
      context.fillStyle = disrupted > 0 ? "#efc4ff" : "#a4ffbd";
      context.fillText(disrupted > 0 ? "× OFFLINE" : "✓ READY", x, y - 20);
    }
  }

  let healthLabels = 0;
  for (let index = enemies.length - 1; index >= 0; index--) {
    const enemy = enemies[index];
    const x = enemyX(enemy);
    const y = enemyY(enemy);
    const { size } = enemy.type;
    const color = enemy.health === enemy.maxHealth ? "#ff4057" : "#ffa4af";
    if (enemy.type === enemyTypes.trojan || enemy.type === enemyTypes.boss) {
      context.fillStyle = color;
      context.fillRect(x - size, y - size, size * 2, size * 2);
      if (enemy.type === enemyTypes.boss) {
        context.strokeStyle = enemy.enraged ? "#ffd75e" : "#101b27";
        context.strokeRect(x - size + 4, y - size + 4, (size - 4) * 2, (size - 4) * 2);
      }
    } else if(enemy.type===enemyTypes.worm){context.save();context.translate(x,y);context.rotate(enemy.angle+Math.PI);context.beginPath();context.moveTo(size*2,0);context.lineTo(-size,size);context.lineTo(-size*.4,0);context.lineTo(-size,-size);context.closePath();context.fillStyle=color;context.fill();context.restore();
    } else if (enemy.type === enemyTypes.wormBoss) {
      context.save();
      context.translate(x, y);
      context.rotate(enemy.angle);
      context.fillStyle = color;
      context.fillRect(-size * 2, -size / 2, size * 4, size);
      context.restore();
    } else if (enemy.type === enemyTypes.kernel || enemy.type === enemyTypes.glitch ||
        enemy.type === enemyTypes.rootkit || enemy.type === enemyTypes.sweeper) {
      context.save();
      context.translate(x, y);
      context.rotate(Math.PI / 4);
      context.fillStyle = enemy.type === enemyTypes.rootkit ? "#88a1bd" : enemy.type === enemyTypes.sweeper ? "#ffb25e" : "#b66bff";
      context.fillRect(-size, -size, size * 2, size * 2);
      if (enemy.type !== enemyTypes.glitch) {
        context.fillStyle = "#101b27";
        context.fillRect(-size / 2, -size / 2, size, size);
      }
      context.restore();
    } else {
      circle(x, y, size, color);
    }
    if (enemy.type.armor) {
      context.beginPath();
      context.strokeStyle = "#ffe3a9";
      context.lineWidth = 2;
      context.arc(x, y, size + 5, 0, Math.PI * 2);
      context.stroke();
      context.lineWidth = 1;
    }
    if (combatText.value === "all" && !enemy.type.name && enemy.health < enemy.maxHealth && healthLabels < (enemies.length > 16 ? 5 : 12)) {
      context.fillStyle = "#eaf5ff";
      context.fillText(String(enemy.health), x, y - size - 7);
      healthLabels++;
    }
  }
  for (const { x, y } of projectiles) {
    circle(x, y, 3, "#39ff88");
  }
  for (const { x, y, amount, life, label } of damageNumbers) {
    context.globalAlpha = Math.min(1, life * 3);
    context.fillStyle = label === "Shield" ? "#76e5ff" : label === "CPU" ? "#ffa4af" : "#ffd75e";
    context.fillText(`${label ? label + " " : ""}−${amount}`, x, y - 10 - (0.6 - life) * 26);
  }
  context.globalAlpha = 1;
}

function frame(time) {
  if (paused || choicePending) {
    previousTime = undefined;
    frameRequest = requestAnimationFrame(frame);
    return;
  }
  const elapsed = previousTime === undefined ? 0 : Math.min((time - previousTime) / 1000, 0.05);
  previousTime = time;
  updateBossAftermath(elapsed);
  if (canEditRoutes() && routeCoreSelected && !drawingRoute) patrolPreviewDistance += elapsed * patrolSpeed(cores[selectedCoreIndex]);
  if (bossIntroTime > 0) {
    bossIntroTime -= elapsed;
    if (bossIntroTime <= 0) finishBossEntrance();
  } else {
    update(elapsed);
    for (let step = 1; step < speed && health > 0 && !betweenWaves && !choicePending && bossIntroTime === 0; step++) {
      update(elapsed);
    }
  }
  if(practicing&&!activeRun)return;
  updateMusic();
  draw();
  const healthText = `${health} / ${maxHealth}`;
  if (healthDisplay.textContent !== healthText) healthDisplay.textContent = healthText;
  criticalHealth.hidden = health <= 0 || health > maxHealth * 0.25;
  shieldStatus.hidden = !shieldOwned && shieldCharge === 0;
  if (!shieldStatus.hidden) {
    const shieldText = `Shield ${shieldCharge} / ${shieldOwned ? shieldCapacity() : 15}`;
    if (shieldStatus.textContent !== shieldText) shieldStatus.textContent = shieldText;
  }
  if (killsDisplay.textContent !== String(kills)) killsDisplay.textContent = kills;
  const remaining = pendingEnemies + enemies.length + (wormSplit?.angles.length ?? 0);
  if (remainingDisplay.textContent !== String(remaining)) remainingDisplay.textContent = remaining;
  const bossAlive = boss?.health > 0 && health > 0;
  const threat = bossAttackCue();
  bossStatus.hidden = !bossAlive && !threat;
  bossStatus.classList.toggle("boss-cue-only", !bossAlive);
  if (bossAlive) {
    bossHealth.max = boss.maxHealth;
    bossHealth.value = boss.health;
    const phase = boss.phaseTwo ? " · Phase 2" : "";
    const label = `${boss.type.name} · ${boss.health} / ${boss.maxHealth} HP${phase}`;
    if (bossLabel.textContent !== label) bossLabel.textContent = label;
  }
  if (bossCue.textContent !== threat) bossCue.textContent = threat;
  bossCue.hidden = !threat;
  updateUpgradeControls();

  if (health > 0) {
    frameRequest = requestAnimationFrame(frame);
  } else {
    frameRequest = undefined;
    activeRun = false;
    if(practicing){practiceFinish(false);return;}
    byId("practice").hidden=!replayPlan;
    const worst=Object.entries(cpuLosses).sort((a,b)=>b[1]-a[1])[0];
    byId("defense-result").textContent="Longest clean streak · "+bestCleanStreak+(worst?" / Most CPU damage · "+worst[0]+" ("+worst[1]+" HP)":"")+(currentDefense?.boss?" / "+currentDefense.boss:"");
    clearCheckpoint();
    const payout = wavesSurvived + bossesDefeated * bossBounty.systemCores;
    runResult.textContent = `Wave ${wave} reached · ${wavesSurvived} cleared · ${kills} eliminated · ${leaks} leaks`;
    runProtocol.textContent = `Starting protocol · ${protocolNames[startingProtocol] ?? "Unrecorded"}`;
    runPayout.textContent = `${payout} System Cores earned · Waves cleared +${wavesSurvived} · Bosses defeated +${bossesDefeated * bossBounty.systemCores}`;
    if (payout > 0 || wave > profile.bestWave) {
      profile.systemCores = Math.min(Number.MAX_SAFE_INTEGER, profile.systemCores + payout);
      profile.bestWave = Math.max(profile.bestWave, wave);
      saveProfile();
    }
    runRecord.textContent = `Best wave ${profile.bestWave} · ${totalData} DATA earned`;
    const weaponNames = { pulse: "Pulse", emp: "EMP", laser: "Laser", chain: "Lightning", bomb: "Bomb" };
    const ranking = Object.entries(damageDealt).filter(([, amount]) => amount > 0)
      .sort((a, b) => b[1] - a[1]).map(([weapon, amount]) => `${weaponNames[weapon]} ${amount}`);
    setText(coreResults, cores.map((core, index) => "Core " + (index + 1) + " · " + (core.hits ?? 0) + "/" + (core.shots ?? 0) + " hit").join(" · "));
    runStats.textContent = `Bosses defeated ${bossesDefeated} · Peak fleet ${cores.length}${ranking.length ? " · Damage · " + ranking.join(", ") : ""}`;
    pauseButton.disabled = true;
    speedButton.disabled = true;
    gameOver.hidden = false;
    updateProgressionControls();
    resultsTitle.focus();
  }
}

function fleetRange(tier) {
  return Math.min(tier, 3) * 28 + Math.min(Math.max(0, tier - 3), 7) * 14 + Math.max(0, tier - 10) * 7;
}

function fleetInterval(tier) {
  if (tier <= 3) return combat.shotInterval - tier * 0.075;
  return 0.14 + 0.185 / (1 + (tier - 3) * 0.24);
}

function fleetCost(key, tier) {
  const stat = fleetStats[key];
  const late = Math.max(0, tier - 2);
  const budgetRelief = Math.max(0, tier - 5);
  return stat.cost + stat.step * tier + Math.ceil(late * late * 0.65 - budgetRelief * budgetRelief * 0.2);
}

function fleetPurchase(key) {
  const tier = fleetTiers[key];
  let count = 0;
  let cost = 0;
  while (count < Number(fleetQuantity.value)) {
    if (tier + count >= (fleetStats[key].cap ?? Infinity)) break;
    const price = fleetCost(key, tier + count);
    if (price > data - cost) break;
    cost += price;
    count++;
  }
  return { count, cost };
}

const specialWeapons = [
  { key: "emp", label: "EMP Pulse", button: empButton, detail: empDetail, weapon: emp, description: "Slows nearby threats",
    owned: () => empOwned, install() { empOwned = true; } },
  { key: "laser", label: "Firewall Laser", button: laserButton, detail: laserDetail, weapon: laser, description: "Pierces enemies along its beam",
    owned: () => laserOwned, install() { laserOwned = true; } },
  { key: "chain", label: "Chain Lightning", button: chainButton, detail: chainDetail, weapon: chain, legacy: true,
    owned: () => chainOwned },
  { key: "bomb", label: "Data Bomb", button: bombButton, detail: bombDetail, weapon: bomb, legacy: true,
    owned: () => bombOwned },
];

function weaponPurchase(entry) {
  if (entry.owned()) {
    const upgrade = weaponUpgrades[entry.key];
    return !entry.legacy && upgrade && !installedUpgrades[entry.key] ? upgrade.cost : null;
  }
  return !entry.legacy && wave >= entry.weapon.unlockWave ? entry.weapon.cost : null;
}

function canBuyShield() {
  return !paused && health > 0 && !shieldOwned && data >= shield.cost;
}

function nextCoreCost() {
  return combat.firstAdditionalCoreCost + (cores.length - 1) * combat.additionalCorePriceStep;
}

function canBuyCore() {
  return canEditRoutes() && !drawingRoute && cores.length < combat.maxCores && data >= nextCoreCost();
}

function canEditRoutes() {
  return activeRun && !paused && health > 0 && betweenWaves && !choicePending;
}

function updateUpgradeControls() {
  setText(dataDisplay, String(data));
  updateFleetDetails();
  updateWeaponDetails();
  shieldButton.disabled = !canBuyShield();
  setText(shieldDetail, shieldOwned ? "Installed · " + shieldCapacity() + " HP per wave"
    : Math.max(0, shieldCapacity() - shieldCharge) + " HP now · " + shield.cost + " DATA");
  const editable = canEditRoutes();
  const selected = cores[selectedCoreIndex];
  const routeVisible = editable && routeCoreSelected;
  const missing = cores.filter(needsRoute).length;
  canvas.classList.toggle("route-input", editable);
  routeControls.hidden = !routeVisible;
  if (!routeVisible) document.querySelector("#route-options").open = false;
  routeTime.hidden = !routeVisible || needsRoute(selected);
  if (!routeTime.hidden) {
    const { length, loop } = patrolGeometry(selected.route);
    const seconds = length / patrolSpeed(selected);
    setText(routeTime, (loop ? "Loop" : "Out and Back") + " · " + seconds.toFixed(1) + (loop ? " s each lap" : " s one way"));
  }
  if (routeVisible) {
    const model = coreTypes[selected.role];
    setText(coreTypeDetail, model.label + " · " + Math.round(patrolSpeed(selected)) + " px/s · " +
      coreDamage(selected) + " damage · " + sectorWidth(selected) + "° sector");
  }
  if(routeVisible){const prev=lastDefense?.cores[selectedCoreIndex];setText(byId("previous-core"),prev?"Last wave · "+Math.round(prev.time*100/Math.max(.001,lastDefense.duration))+"% coverage · "+prev.hits+" hits":"");const loop=patrolGeometry(selected.route).loop;setText(byId("reverse-route"),loop?"Reverse Direction":"Swap Ends");byId("reverse-route").disabled=needsRoute(selected);byId("move-start").hidden=!loop;setText(byId("move-start"),movingStart?"Cancel · tap a point on the loop":"Move Start")}
  routeStatus.hidden = !editable || drawingRoute || (!routeStatus.dataset.error && (routeCoreSelected ? !needsRoute(selected) : !missing));
  cancelRouteButton.hidden = !drawingRoute;
  if (!routeStatus.dataset.error) {
    const hint = routeCoreSelected ? "Draw toward the marked entry"
      : loadedMissingRoutes && missing ? "Your saved fleet has unassigned Cores. Draw their routes to continue."
      : wave === 0 ? "Tap Core 1 to select"
      : "Tap a Core, then draw its route anywhere in the arena.";
    setText(routeStatus, hint);
  }
  undoRouteButton.disabled = !routeVisible || drawingRoute || !routeHistory.has(selected);
  targetMode.disabled = !editable || drawingRoute;
  resetRouteButton.disabled = !editable || drawingRoute || selected.route.length === 0;
  buyCoreButton.disabled = !canBuyCore();
  nextWaveButton.disabled = paused || routePointer !== undefined || missing > 0;
  setText(routeRequirement, missing ? missing + (missing === 1 ? " Core still needs a route" : " Cores still need routes") : "");
  routeRequirement.hidden = !missing;
  saveMenu.disabled = paused || routePointer !== undefined;
  if(practicing)saveMenu.hidden=true;
  speedButton.disabled = health === 0 || bossIntroTime > 0;
  updateBuyCoreDetail();
  const affordable = !buyCoreButton.disabled || !shieldButton.disabled ||
    Object.entries(fleetStats).some(([key,stat]) => !stat.button.disabled && fleetPurchase(key).count>0) ||
    specialWeapons.some(entry => !entry.button.disabled);
  shopSummary.classList.toggle("affordable", affordable);
  shopSummary.setAttribute("aria-label", affordable ? "Shop, upgrades available" : "Shop");
  for(const tab of shopTabs){const panel=byId(tab.dataset.shop);tab.classList.toggle("can-afford",Boolean(panel.querySelector(".upgrade:not([hidden]):not([disabled]):not([aria-disabled=true])")))}
  setText(leakCount, "Leaks · " + leaks);
  setText(coverageStat, "Coverage · " + (combatTime ? Math.round(coveredTime * 100 / combatTime) : 0) + "%");
}

function setText(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

function fleetValue(key, tier) {
  switch (key) {
    case "damage": return "+" + tier + " dmg";
    case "range": return "+" + fleetRange(tier) + " px";
    case "rate": return (1 / (fleetInterval(tier) * bonuses.shotIntervalMultiplier)).toFixed(1) + "/s";
    case "projectile": return (combat.projectileSpeed + tier * 30) + " px/s";
    case "arc": return "+" + tier * 5 + "°";
    case "tracking": return (1 + tier * 0.4).toFixed(1) + "×";
    case "patrol": return "+" + Math.round(tier * 7.5) + "%";
    case "hull": return "+" + tier * 5 + " HP";
    case "shield": return "+" + tier * 5 + " HP";
    default: return "";
  }
}

function updateFleetDetails() {
  let maxedCount = 0;
  for (const [key, stat] of Object.entries(fleetStats)) {
    const tier = fleetTiers[key];
    const maxed = Number.isFinite(stat.cap) && tier >= stat.cap;
    const { count, cost } = fleetPurchase(key);
    const next = tier + Math.max(1, count);
    const progress = stat.cap ? " · " + tier + "/" + stat.cap : "";
    const price = count ? cost + " DATA" + (fleetQuantity.value === "5" ? " · " + count + " tier" + (count === 1 ? "" : "s") + " · " + (data - cost) + " left" : "")
      : fleetCost(key, tier) + " DATA";
    const text = maxed ? fleetValue(key, tier) + progress
      : fleetValue(key, tier) + " → " + fleetValue(key, next) + progress;
    const core=cores[selectedCoreIndex];let effect=text;
    if(!maxed && core){if(key==="arc")effect=sectorWidth(core)+"° → "+Math.min(115,sectorWidth(core)+5*(next-tier))+"°";if(key==="tracking")effect=[tier,next].map(t=>(Math.PI/(12*(1+t*.4)*(bonuses.quickTurn?2.3:1))).toFixed(2)+" s").join(" → ")+" reversal";if(key==="patrol"&&!needsRoute(core))effect=[tier,next].map(t=>(patrolGeometry(core.route).length/(combat.patrolSpeed*coreTypes[core.role].speed*(1+t*.075))).toFixed(1)+" s").join(" → ");if(key==="hull")effect="+"+(next-tier)*5+" max HP · heal "+(next-tier)*5;if(key==="shield")effect="+"+(shieldOwned?(next-tier)*5:0)+" now · "+(shieldCapacity()+(next-tier)*5)+" refill when installed"}
    const feedback=shoppingFeedback?.key===key&&performance.now()<shoppingFeedback.until?shoppingFeedback:null;
    stat.button.classList.toggle("purchased",Boolean(feedback?.purchased));setText(stat.detail,feedback?feedback.text:effect);
    setText(stat.button.querySelector(".stat-price"), maxed ? "Maxed" : price);
    stat.button.disabled = paused || health === 0 || maxed;
    stat.button.setAttribute("aria-disabled",String(stat.button.disabled||!count));
    if (Number.isFinite(stat.cap)) {
      if (maxed) maxedCount++;
      const parent = maxed ? maxedControl : controlShop;
      if (stat.button.parentElement !== parent) {
        if (maxed) maxedControl.append(stat.button);
        else controlShop.insertBefore(stat.button, maxedControl);
      }
    }
  }
  maxedControl.hidden = !maxedCount;
}

fleetQuantity.addEventListener("change", updateUpgradeControls);
routePreviewButton.addEventListener("click", () => {
  showRoutePreview = !showRoutePreview;
  routePreviewButton.setAttribute("aria-pressed", String(showRoutePreview));
});

targetMode.addEventListener("change", () => {
  if (targetMode.disabled) return;
  if (!Object.hasOwn(coreTypes, targetMode.value)) return;
  cores[selectedCoreIndex].role = targetMode.value;
  positionCores(0, true);
  updateUpgradeControls();
  saveCheckpoint();
});

for (const [key, stat] of Object.entries(fleetStats)) {
  stat.button.addEventListener("click", () => {
    if (stat.button.disabled) return;
    const { count, cost } = fleetPurchase(key);
    if(!count){shoppingFeedback={key,text:"Need "+(fleetCost(key,fleetTiers[key])-data)+" more DATA",until:performance.now()+1600};updateUpgradeControls();return}
    shoppingFeedback={key,text:"Purchased · "+fleetValue(key,fleetTiers[key]+count),purchased:true,until:performance.now()+1250};
    data -= cost;
    fleetTiers[key] += count;
    if (key === "hull") {
      maxHealth += count * 5;
      health += count * 5;
    }
    if (key === "shield" && shieldOwned) shieldCharge += count * 5;
    updateUpgradeControls();
  });
}

function endRouteInput() {
  const pointer = routePointer;
  routePointer = undefined;
  if (pointer !== undefined && canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
  drawingRoute = false;
  draftRoute = [];
}

function arenaPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(canvas.width, (event.clientX - bounds.left) * canvas.width / bounds.width)),
    y: Math.max(0, Math.min(canvas.height, (event.clientY - bounds.top) * canvas.height / bounds.height)),
  };
}

function captureRoutePoint(point) {
  const { x, y } = point;
  const last = draftRoute.at(-1);
  if (last && Math.hypot(x - last.x, y - last.y) < 4) return;
  if (draftRoute.length === maxRoutePoints) {
    draftRoute = draftRoute.filter((_, index) => index % 2 === 0);
  }
  draftRoute.push({ x, y });
}

canvas.addEventListener("pointerdown", event => {
  if (!canEditRoutes() || routePointer !== undefined || event.button !== 0) return;
  delete routeStatus.dataset.error;
  const point = arenaPoint(event);
  if(movingStart){
    const core=cores[selectedCoreIndex];
    let nearest=Infinity,offset=0;
    for(const seg of patrolGeometry(core.route).segments){
      const t=Math.max(0,Math.min(1,((point.x-seg.start.x)*seg.dx+(point.y-seg.start.y)*seg.dy)/seg.distance**2));
      const d=Math.hypot(point.x-seg.start.x-t*seg.dx,point.y-seg.start.y-t*seg.dy);
      if(d<nearest){nearest=d;offset=seg.offset+t*seg.distance}
    }
    if(nearest<=24){movingStart=false;setCoreRoute(core.route,offset)}
    return;
  }
  const hitRadius = Math.max(combat.coreRadius + 7, 22 * canvas.width / canvas.getBoundingClientRect().width);
  let nearest = hitRadius;
  let hitIndex = -1;
  const nearby=[];
  for (const [index, core] of cores.entries()) {
    const distance = Math.hypot(point.x - core.x, point.y - core.y);
    if(distance<=hitRadius)nearby.push(index);
    if (distance >= nearest) continue;
    nearest = distance;
    hitIndex = index;
  }
  if(nearby.length>1 && lastTap && Math.hypot(point.x-lastTap.x,point.y-lastTap.y)<7 && nearby.includes(selectedCoreIndex)){
    hitIndex=nearby[(nearby.indexOf(selectedCoreIndex)+1)%nearby.length];
  }
  if(hitIndex<0&&!routeCoreSelected){
    const angle=waveLanes(wave+1).find(a=>{const p=marker(a);return Math.hypot(point.x-p.x,point.y-p.y)<20});
    if(angle!==undefined){highlightLane(angle);return}
    return;
  }
  pressedCoreIndex = hitIndex;
  routePointer = event.pointerId;
  dragStart = { x: event.clientX, y: event.clientY };
  canvas.setPointerCapture(routePointer);
  if (routeCoreSelected) captureRoutePoint(point);
});

function traceRoute(event) {
  if (!routeCoreSelected) return;
  if (!drawingRoute && Math.hypot(event.clientX - dragStart.x, event.clientY - dragStart.y) >= 8) {
    drawingRoute = true;
    updateUpgradeControls();
  }
  if (drawingRoute) captureRoutePoint(arenaPoint(event));
}

canvas.addEventListener("pointermove", event => {
  if (routePointer === event.pointerId) traceRoute(event);
});
canvas.addEventListener("pointerup", event => {
  if (routePointer !== event.pointerId) return;
  traceRoute(event);
  if (drawingRoute && draftRoute.length >= 2) {
    const route = draftRoute.map(point => ({ ...point }));
    if (route.length > 3 && Math.hypot(route[0].x - route.at(-1).x, route[0].y - route.at(-1).y) <= combat.loopSnapDistance) {
      route[route.length - 1] = { ...route[0] };
    }
    if (needsRoute({ route })) {
      endRouteInput();
      rejectedStroke={route,until:performance.now()+900};
      routeStatus.dataset.error = "true";
      setText(routeStatus, "Route too small. Draw a longer path across more of the arena.");
      updateUpgradeControls();
    } else setCoreRoute(route, 0);
    return;
  }
  if(pressedCoreIndex<0&&!drawingRoute){const p=arenaPoint(event);const lane=waveLanes(wave+1).find(a=>{const m=marker(a);return Math.hypot(m.x-p.x,m.y-p.y)<20});if(lane!==undefined)highlightLane(lane)}
  if (pressedCoreIndex >= 0 && Math.hypot(event.clientX - dragStart.x, event.clientY - dragStart.y) < 8) {
    routeCoreSelected = !routeCoreSelected || selectedCoreIndex !== pressedCoreIndex;
    lastTap=arenaPoint(event);movingStart=false;
    selectedCoreIndex = pressedCoreIndex;
    selectedCoreLabel.textContent = `Core ${selectedCoreIndex + 1}`;
    targetMode.value = cores[selectedCoreIndex].role;
    patrolPreviewDistance = 0;
  }
  endRouteInput();
  updateUpgradeControls();
});

function cancelRouteInput() {
  endRouteInput();
  updateUpgradeControls();
}
canvas.addEventListener("pointercancel", event => {
  if (routePointer === event.pointerId) cancelRouteInput();
});
canvas.addEventListener("lostpointercapture", event => {
  if (routePointer === event.pointerId) cancelRouteInput();
});
cancelRouteButton.addEventListener("click", cancelRouteInput);
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && routePointer !== undefined) cancelRouteInput();
});

function highlightLane(angle){
 const lane=laneId(angle);
 selectedLane=selectedLane?.lane===lane?null:{lane,indices:cores.flatMap((core,i)=>openingCoverage(core,core.route,lane)>0?[i]:[])};
}
byId("reverse-route").addEventListener("click",()=>{
 const c=cores[selectedCoreIndex];if(!canEditRoutes()||needsRoute(c))return;
 const g=patrolGeometry(c.route);setCoreRoute([...c.route].reverse(),g.loop?(g.length-c.routeOffset%g.length)%g.length:0);
});
byId("move-start").addEventListener("click",()=>{movingStart=!movingStart;updateUpgradeControls()});
function setCoreRoute(route, offset, remember = true) {
  selectedLane=null;movingStart=false;
  const core = cores[selectedCoreIndex];
  if (remember) routeHistory.set(core, { route: core.route, offset: core.routeOffset });
  core.route = route.map(point => ({ ...point }));
  core.routeOffset = offset;
  core.travel = 0;
  delete routeStatus.dataset.error;
  patrolPreviewDistance = 0;
  endRouteInput();
  positionCores();
  updateUpgradeControls();
  saveCheckpoint();
}

undoRouteButton.addEventListener("click", () => {
  if (undoRouteButton.disabled) return;
  const core = cores[selectedCoreIndex];
  const { route, offset } = routeHistory.get(core);
  routeHistory.delete(core);
  setCoreRoute(route, offset, false);
});
resetRouteButton.addEventListener("click", () => {
  if (!resetRouteButton.disabled) setCoreRoute([], 0);
});
for (const entry of specialWeapons) {
  entry.button.addEventListener("click", () => {
    const price = weaponPurchase(entry);
    if (paused || health <= 0 || price === null || data < price) return;
    data -= price;
    if (entry.owned()) installedUpgrades[entry.key] = true;
    else entry.install();
    updateUpgradeControls();
  });
}

shieldButton.addEventListener("click", () => {
  if (!canBuyShield()) return;
  data -= shield.cost;
  shieldOwned = true;
  shieldCharge = shieldCapacity();
  shieldStatus.hidden = false;

  updateUpgradeControls();
});

function updateWeaponDetails() {
  for (const entry of specialWeapons) {
    const { key, label, weapon, button, detail, legacy } = entry;
    const installed = entry.owned();
    button.hidden = Boolean(legacy && !installed);
    const price = weaponPurchase(entry);
    button.disabled = paused || health <= 0 || price === null || data < price;
    const title = button.querySelector("strong");
    if (!installed) {
      setText(title, label);
      setText(detail, (wave < weapon.unlockWave ? "Wave " + weapon.unlockWave + " · " : "") +
        entry.description + " · " + weapon.cost + " DATA");
    } else if (price !== null) {
      setText(title, "Upgrade " + label);
      setText(detail, weaponUpgrades[key].effect + " · " + price + " DATA");
    } else {
      setText(title, label);
      setText(detail, installedUpgrades[key] ? "Upgraded" : "Installed");
    }
  }
  const next = specialWeapons.find(entry => !entry.legacy && entry.weapon.unlockWave > wave && !entry.owned());
  setText(specialSummary, next ? "Special Weapons · " + next.label + " at wave " + next.weapon.unlockWave : "Special Weapons");
  legacyLoadout.hidden = !(chainOwned || bombOwned);
}

for (const tab of shopTabs) {
  tab.dataset.label = tab.textContent.trim();
  tab.addEventListener("click", () => {
    for (const other of shopTabs) {
      const active = other === tab;
      other.setAttribute("aria-pressed", String(active));
      document.getElementById(other.dataset.shop).hidden = !active;
    }
  });
}

function setSpeed(multiplier) {
  speed = multiplier;
  speedButton.textContent = `${speed}×`;
  speedButton.setAttribute("aria-label", `Speed ${speed}×. Activate to change speed`);
}

function resetSpeed() {
  setSpeed(1);
}

speedButton.addEventListener("click", () => {
  if (!speedButton.disabled) setSpeed(speed === 8 ? 1 : speed * 2);
});

function updatePauseControl() {
  pauseButton.textContent = paused ? "Resume" : "Pause";
  pauseButton.setAttribute("aria-pressed", String(paused));
  pausePanel.hidden = !paused;
  if (paused) pausePayout.textContent = `System Cores earned · ${wavesSurvived + bossesDefeated * bossBounty.systemCores}`;
}

function setPaused(value) {
  if (!activeRun || choicePending || health === 0 || paused === value) return;
  if (routePointer !== undefined) endRouteInput();
  paused = value;
  previousTime = undefined;
  updatePauseControl();
  updateUpgradeControls();
  if (!document.hidden) (paused ? resumeRun : pauseButton).focus();
}

pauseButton.addEventListener("click", () => setPaused(!paused));
resumeRun.addEventListener("click", () => setPaused(false));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) setPaused(true);
});

function updateBuyCoreDetail() {
  const count = cores.length + "/" + combat.maxCores + " Cores";
  setText(buyCoreDetail, cores.length === combat.maxCores ? "Fleet full · " + count
    : count + " · " + nextCoreCost() + " DATA · Needs a drawn route");
}

buyCoreButton.addEventListener("click", () => {
  if (!canBuyCore()) return;
  data -= nextCoreCost();
  addCore();
  updateUpgradeControls();
});

nextWaveButton.addEventListener("click", () => {
  if (!canEditRoutes() || routePointer !== undefined || cores.some(needsRoute)) return;
  endRouteInput();
  if(!practicing)replayPlan=structuredClone(capturePlan());
  currentDefense=newDefense();selectedLane=null;movingStart=false;byId("wave-review").open=false;byId("wave-review").hidden=true;
  betweenWaves = false;
  wave++;
  updateBonusStats();
  bossDefeatedThisWave = false;
  bossBountyNotice.hidden = true;
  pendingEnemies = waveEnemyCount(wave);
  spawnCooldown = 0;
  positionCores(0, true);
  waveDisplay.textContent = (practicing?"Practice ":"")+wave;
  remainingDisplay.textContent = pendingEnemies;
  nextWaveButton.hidden = true;
  saveMenu.hidden = true;
  updateUpgradeControls();
});

function startRun(protocol, saved, practice=false) {
  practicing=practice; reversalHintGiven=false; if(!practice)replayPlan=null;
  lastDefense=null;currentDefense=null;cleanStreak=0;bestCleanStreak=0;cpuLosses={};selectedLane=null;movingStart=false;lastTap=null;rejectedStroke=null;shoppingFeedback=null;
  byId("results-title").textContent="CPU destroyed";byId("permanent-shop").hidden=practice;byId("wave-review").open=false;
  startingProtocol = protocol ?? saved?.startingProtocol;
  activeRun = true;
  menu.hidden = true;
  runScreen.hidden = false;
  resetSpeed();
  enemies.length = 0;
  projectiles.length = 0;
  damageNumbers.length = 0;
  damageDealt.pulse = 0;
  damageDealt.emp = 0;
  damageDealt.laser = 0;
  damageDealt.chain = 0;
  damageDealt.bomb = 0;
  bossesDefeated = 0;
  cores.length = 0;
  maxHealth = progression.baseHealth + (profile.additionalRam ? progression.ramHealthBonus : 0);
  health = maxHealth;
  kills = 0;
  data = 0;
  totalData = 0;
  if (profile.dataCache) data += progression.startingDataBonus;
  paused = false;
  choicePending = false;
  bonusOffers = [];
  empOwned = false;
  empCooldown = 0;
  empFlash = 0;
  boss = null;
  shieldOwned = false;
  shieldCharge = 0;
  laserOwned = false;
  laserCooldown = 0;
  laserFlash = 0;
  chainOwned = false;
  chainCooldown = 0;
  chainFlash = 0;
  chainPath.length = 0;
  bombOwned = false;
  bombCooldown = 0;
  bombShot = null;
  bombBlast = null;
  for (const key of Object.keys(fleetTiers)) fleetTiers[key] = 0;
  installedUpgrades.emp = false;
  installedUpgrades.laser = false;
  installedUpgrades.chain = false;
  bonuses.damage = 0;
  bonuses.range = 0;
  bonuses.shotIntervalMultiplier = 1;
  bonuses.empFreeze = false;
  bonuses.laserDamage = 0;
  bonuses.chainFork = false;
  bonuses.patrolDamage = false;
  bonuses.patrolRange = false;
  bonuses.firingArc = 0;
  bonuses.quickTurn = false;
  bonuses.lapBurst=false;bonuses.splitReward=false;
  selectedCoreIndex = 0;
  wave = 0;
  pendingEnemies = 0;
  betweenWaves = true;
  wavesSurvived = 0;
  spawnCooldown = 0;
  previousTime = undefined;
  leaks = 0;
  combatTime = 0;
  coveredTime = 0;
  loadedMissingRoutes = false;
  delete routeStatus.dataset.error;
  endRouteInput();
  patrolPreviewDistance = 0;
  applyPalette();
  corePulse = 0;
  const startingDamage = (profile.improvedProcessor ? combat.upgradedDamage : combat.baseDamage) + Number(protocol === "damage");
  addCore(startingDamage);
  if (profile.spareCore) addCore();
  if (protocol === "range") bonuses.range = 16;
  if (protocol === "shield") shieldCharge = 15;
  bossDefeatedThisWave = false;
  pickedBonuses.clear();
  if (saved) {
    restoreCheckpoint(saved);
    loadedMissingRoutes = cores.some(needsRoute);
  }
  updateBonusStats();

  routeCoreSelected = false;
  runShop.open = false;
  shopTabs[0].click();
  targetMode.value = cores[0].role;
  fleetQuantity.value = "1";
  waveDisplay.textContent = (practicing?"Practice ":"")+Math.max(1,wave);
  remainingDisplay.textContent = pendingEnemies;
  healthDisplay.textContent = `${health} / ${maxHealth}`;
  killsDisplay.textContent = kills;
  nextWaveButton.hidden = !betweenWaves || bonusOffers.length > 0;
  saveMenu.hidden = nextWaveButton.hidden;
  if (betweenWaves) {
    updateWavePreview();
  }
  bossStatus.hidden = true;
  bossCue.hidden = true;
  bossBountyNotice.hidden = true;
  bossDefeat = null;
  wormSplit = null;
  finishBossEntrance();
  criticalHealth.hidden = true;
  criticalWarningPlayed = false;
  permanentConfirmation.hidden = true;
  choiceButtons.replaceChildren();
  shieldStatus.hidden = !shieldOwned && shieldCharge === 0;
  
  updateWeaponDetails();
  pauseButton.disabled = false;
  updatePauseControl();
  gameOver.hidden = true;
  updateFleetDetails();
  updateBuyCoreDetail();
  updateUpgradeControls();
  if (bonusOffers.length > 0) offerRunBonus(bonusOffers);
  else pauseButton.focus();
  frameRequest = requestAnimationFrame(frame);
}

function canBuyPermanentUpgrade() {
  return !practicing && !activeRun && !runScreen.hidden && !gameOver.hidden;
}

function updateProgressionControls() {
  systemBalance.textContent = `${profile.systemCores} System Cores available`;
  restartButton.hidden = !startingProtocol;
  changeProtocol.textContent = startingProtocol ? "Choose a Different Protocol" : "Choose a Protocol";
  menuRecord.textContent = `Best wave ${profile.bestWave} · ${profile.systemCores} SYSTEM CORES`;
  additionalRamButton.disabled = !canBuyPermanentUpgrade() || profile.additionalRam || profile.systemCores < progression.ramCost;
  const upgradedHealth = progression.baseHealth + progression.ramHealthBonus;
  additionalRamDetail.textContent = profile.additionalRam
    ? `Purchased · ${upgradedHealth} starting CPU health`
    : `${progression.baseHealth} → ${upgradedHealth} starting CPU health · ${progression.ramCost} SYSTEM CORES`;
  processorButton.disabled = !canBuyPermanentUpgrade() || profile.improvedProcessor || profile.systemCores < progression.processorCost;
  processorDetail.textContent = profile.improvedProcessor
    ? "Purchased · Core 1 starts with 2 damage"
    : `Core 1 starts with 2 damage · ${progression.processorCost} SYSTEM CORES`;
  cacheButton.disabled = !canBuyPermanentUpgrade() || profile.dataCache || profile.systemCores < progression.cacheCost;
  cacheDetail.textContent = profile.dataCache
    ? `Purchased · Start with ${progression.startingDataBonus} DATA`
    : `Start with ${progression.startingDataBonus} DATA · ${progression.cacheCost} SYSTEM CORES`;
  spareButton.disabled = !canBuyPermanentUpgrade() || profile.spareCore || profile.systemCores < progression.spareCost;
  spareDetail.textContent = profile.spareCore ? "Purchased · Start with two Cores"
    : `Start with two Cores · ${progression.spareCost} SYSTEM CORES`;
  const available = [additionalRamButton, processorButton, cacheButton, spareButton]
    .filter(button => !button.disabled).map(button => button.querySelector("strong").textContent);
  affordablePermanent.hidden = available.length === 0;
  affordablePermanent.textContent = available.length ? `Affordable now · ${available.join(", ")}` : "";
}

function confirmPermanentPurchase(label) {
  permanentConfirmation.textContent = `${label} ready for the next run`;
  permanentConfirmation.hidden = false;
}

cacheButton.addEventListener("click", () => {
  if (!canBuyPermanentUpgrade() || profile.dataCache || profile.systemCores < progression.cacheCost) return;
  profile.systemCores -= progression.cacheCost;
  profile.dataCache = true;
  saveProfile();
  confirmPermanentPurchase("Data Cache");
  updateProgressionControls();
});

processorButton.addEventListener("click", () => {
  if (!canBuyPermanentUpgrade() || profile.improvedProcessor || profile.systemCores < progression.processorCost) return;
  profile.systemCores -= progression.processorCost;
  profile.improvedProcessor = true;
  saveProfile();
  confirmPermanentPurchase("Improved Processor");
  updateProgressionControls();
});

additionalRamButton.addEventListener("click", () => {
  if (!canBuyPermanentUpgrade() || profile.additionalRam || profile.systemCores < progression.ramCost) return;
  profile.systemCores -= progression.ramCost;
  profile.additionalRam = true;
  saveProfile();
  confirmPermanentPurchase("Additional RAM");
  updateProgressionControls();
});

spareButton.addEventListener("click", () => {
  if (!canBuyPermanentUpgrade() || profile.spareCore || profile.systemCores < progression.spareCost) return;
  profile.systemCores -= progression.spareCost;
  profile.spareCore = true;
  saveProfile();
  confirmPermanentPurchase("Spare Core");
  updateProgressionControls();
});

const checkpointKey = "virus-protocol-wave-break";
let checkpoint = loadCheckpoint();

function migrateCheckpoint(saved) {
  if (saved?.version !== 1) return saved;
  const invested = { damage: 0, range: 0, rate: 0 };
  for (const core of saved.cores) {
    if (core.damage >= combat.upgradedDamage) invested.damage++;
    if (core.range === combat.upgradedRange) invested.range++;
    if (core.shotInterval === combat.overclockInterval) invested.rate++;
  }
  const credit = Math.max(0, invested.damage - 1) * combat.processingPowerCost +
    Math.max(0, invested.range - 1) * combat.extendedRangeCost +
    Math.max(0, invested.rate - 1) * combat.overclockCost;
  return {
    ...saved,
    version: 2,
    data: Number.isSafeInteger(saved.data) ? Math.min(Number.MAX_SAFE_INTEGER, saved.data + credit) : saved.data,
    fleetTiers: { damage: Number(invested.damage > 0), range: Number(invested.range > 0), rate: invested.rate ? 2 : 0 },
    bombOwned: false,
    bombCooldown: 0,
    bonuses: { ...saved.bonuses, patrolDamage: false, patrolRange: false },
    damageDealt: { ...saved.damageDealt, bomb: 0 },
    cores: saved.cores.map(core => ({
      x: core.x, y: core.y, damage: core.damage > combat.upgradedDamage ? core.damage - 1 : combat.baseDamage,
      cooldown: core.cooldown, disrupted: core.disrupted, role: "pulse", route: [], routeOffset: 0,
    })),
  };
}

function validDefenseReport(report) {
  const count = value => Number.isSafeInteger(value) && value >= 0;
  return Number.isFinite(report.duration) && report.duration >= 0 &&
    Array.isArray(report.lanes) && report.lanes.length === 4 &&
    report.lanes.every(lane => lane && [lane.hit, lane.unhit, lane.uncovered].every(count)) &&
    Array.isArray(report.cores) && report.cores.length <= combat.maxCores &&
    report.cores.every(core => core && count(core.hits) && Number.isFinite(core.time) && core.time >= 0 &&
      Array.isArray(core.route) && core.route.length <= maxRoutePoints &&
      core.route.every(point => point && Number.isFinite(point.x) && Number.isFinite(point.y))) &&
    typeof report.hint === "string" && typeof report.boss === "string";
}

function loadCheckpoint() {
  try {
    const saved = migrateCheckpoint(JSON.parse(localStorage.getItem(checkpointKey)));
    if (saved === null) return null;
    const counters = ["wave", "health", "maxHealth", "data", "totalData", "kills", "wavesSurvived",
      "bossesDefeated", "shieldCharge", "highWaveSeen"];
    const valid = saved?.version === 2 &&
      counters.every(key => Number.isSafeInteger(saved[key]) && saved[key] >= 0) &&
      saved.health >= 1 && saved.health <= saved.maxHealth &&
      saved.wavesSurvived === saved.wave &&
      Array.isArray(saved.cores) && saved.cores.length >= 1 && saved.cores.length <= combat.maxCores &&
      saved.cores.every(core => core && ["x", "y", "damage", "cooldown", "disrupted", "routeOffset"]
        .every(key => Number.isFinite(core[key])) && core.routeOffset >= 0 && Object.hasOwn(coreTypes, core.role) &&
        [core.shots ?? 0, core.hits ?? 0].every(count => Number.isSafeInteger(count) && count >= 0) && (core.hits ?? 0) <= (core.shots ?? 0) &&
        Array.isArray(core.route) && core.route.length !== 1 && core.route.length <= maxRoutePoints &&
        core.route.every(point => point && Number.isFinite(point.x) && point.x >= 0 && point.x <= canvas.width &&
          Number.isFinite(point.y) && point.y >= 0 && point.y <= canvas.height)) &&
      Array.isArray(saved.bonusOffers) && [0, 3].includes(saved.bonusOffers.length) &&
      new Set(saved.bonusOffers).size === saved.bonusOffers.length &&
      saved.bonusOffers.every(id => Number.isInteger(id) && id >= 0 && id < runBonuses.length) &&
      (saved.startingProtocol === undefined || ["damage", "range", "shield"].includes(saved.startingProtocol)) &&
      (saved.pickedBonuses === undefined || (Array.isArray(saved.pickedBonuses) &&
        saved.pickedBonuses.every(entry => Array.isArray(entry) && entry.length === 2 &&
          Number.isInteger(entry[0]) && entry[0] >= 0 && entry[0] < runBonuses.length &&
          Number.isSafeInteger(entry[1]) && entry[1] > 0))) &&
      (saved.lastDefense == null || validDefenseReport(saved.lastDefense)) &&
      Number.isSafeInteger(saved.leaks ?? 0) && (saved.leaks ?? 0) >= 0 &&
      [saved.combatTime ?? 0, saved.coveredTime ?? 0].every(time => Number.isFinite(time) && time >= 0) &&
      (saved.coveredTime ?? 0) <= (saved.combatTime ?? 0) &&
      ["empCooldown", "laserCooldown", "chainCooldown", "bombCooldown"].every(key => Number.isFinite(saved[key]) && saved[key] >= 0) &&
      ["empOwned", "laserOwned", "chainOwned", "shieldOwned", "bombOwned"].every(key => typeof saved[key] === "boolean") &&
      ["damage", "range", "rate"].every(key => Number.isSafeInteger(saved.fleetTiers?.[key])) &&
      Object.keys(fleetTiers).every(key => {
        const tier = saved.fleetTiers[key] ?? 0;
        return Number.isSafeInteger(tier) && tier >= 0 && tier <= (fleetStats[key].cap ?? Infinity);
      }) &&
      Object.keys(bonuses).every(key => {
        if ((key === "firingArc" || key === "quickTurn" || key === "lapBurst" || key === "splitReward") && saved.bonuses?.[key] === undefined) return true;
        return typeof saved.bonuses?.[key] === typeof bonuses[key] &&
          (typeof bonuses[key] === "boolean" || Number.isFinite(saved.bonuses[key]));
      }) &&
      Object.keys(installedUpgrades).every(key => typeof saved.installedUpgrades?.[key] === "boolean") &&
      Object.keys(damageDealt).every(key => Number.isSafeInteger(saved.damageDealt?.[key]) && saved.damageDealt[key] >= 0);
    if (!valid) throw new Error("Invalid wave checkpoint");
    return saved;
  } catch (error) {
    console.warn("Could not load run checkpoint", error);
    showSaveError("The saved run could not be loaded.");
    return null;
  }
}

function capturePlan() {
  return {lastDefense,reversalHintGiven,cleanStreak,bestCleanStreak,cpuLosses:{...cpuLosses},
    version: 2, startingProtocol, wave, health, maxHealth, data, totalData, kills, wavesSurvived, bossesDefeated,
    shieldCharge, highWaveSeen, leaks, combatTime, coveredTime, empOwned, laserOwned, chainOwned, shieldOwned, bombOwned,
    empCooldown, laserCooldown, chainCooldown, bombCooldown, fleetTiers: { ...fleetTiers },
    bonuses: { ...bonuses }, damageDealt: { ...damageDealt }, installedUpgrades: { ...installedUpgrades },
    cores: cores.map(core => ({ ...core })), bonusOffers: [...bonusOffers],
    pickedBonuses: [...pickedBonuses], bossDefeatedThisWave,
  };
}
function saveCheckpoint(){
  if (!activeRun || !betweenWaves || practicing) return false;
  const saved=capturePlan();
  try {
    localStorage.setItem(checkpointKey, JSON.stringify(saved));
    checkpoint = saved;
    saveStatus.hidden = true;
    return true;
  } catch (error) {
    console.warn("Could not save run checkpoint", error);
    showSaveError("This wave break could not be saved.");
    return false;
  }
}

function restoreCheckpoint(saved) {
  reversalHintGiven=saved.reversalHintGiven===true;
  lastDefense=saved.lastDefense??null;cleanStreak=saved.cleanStreak??0;bestCleanStreak=saved.bestCleanStreak??0;cpuLosses={...saved.cpuLosses};
  wave = saved.wave;
  health = saved.health;
  maxHealth = saved.maxHealth;
  data = saved.data;
  totalData = saved.totalData;
  kills = saved.kills;
  wavesSurvived = saved.wavesSurvived;
  bossesDefeated = saved.bossesDefeated;
  shieldCharge = saved.shieldCharge;
  highWaveSeen = Math.max(highWaveSeen, saved.highWaveSeen);
  leaks = saved.leaks ?? 0;
  combatTime = saved.combatTime ?? 0;
  coveredTime = saved.coveredTime ?? 0;
  empOwned = saved.empOwned;
  laserOwned = saved.laserOwned;
  chainOwned = saved.chainOwned;
  bombOwned = saved.bombOwned;
  shieldOwned = saved.shieldOwned;
  empCooldown = saved.empCooldown;
  laserCooldown = saved.laserCooldown;
  chainCooldown = saved.chainCooldown;
  bombCooldown = saved.bombCooldown;
  Object.assign(fleetTiers, saved.fleetTiers);
  Object.assign(damageDealt, saved.damageDealt);
  Object.assign(bonuses, saved.bonuses);
  Object.assign(installedUpgrades, saved.installedUpgrades);
  cores.length = 0;
  for (const core of saved.cores) {
    const route = core.route.map(point => ({ ...point }));
    if (route.length > 3 && Math.hypot(route[0].x - route.at(-1).x, route[0].y - route.at(-1).y) <= combat.loopSnapDistance) {
      route[route.length - 1] = { ...route[0] };
    }
    cores.push({ ...core, route, shots: core.shots ?? 0, hits: core.hits ?? 0 });
  }
  positionCores(0, true);
  bonusOffers = [...saved.bonusOffers];
  for (const [id, count] of saved.pickedBonuses ?? []) pickedBonuses.set(id, count);
  bossDefeatedThisWave = saved.bossDefeatedThisWave === true;
  pendingEnemies = 0;
  betweenWaves = true;
}

function clearCheckpoint() {
  if (!checkpoint) return true;
  try {
    localStorage.removeItem(checkpointKey);
    checkpoint = null;
    return true;
  } catch (error) {
    console.warn("Could not remove old checkpoint", error);
    showSaveError("The previous run save could not be removed.");
    return false;
  }
}

function showMenu(chooseProtocol = false) {
  practicing=false;
  activeRun = false;
  if (frameRequest !== undefined) cancelAnimationFrame(frameRequest);
  frameRequest = undefined;
  runScreen.hidden = true;
  menu.hidden = false;
  continueRun.hidden = checkpoint === null;
  if (checkpoint) continueRun.textContent = `Continue Run · ${checkpoint.wave ? `Wave ${checkpoint.wave} cleared` : "Planning Wave 1"} · ${checkpoint.cores.length} Core${checkpoint.cores.length === 1 ? "" : "s"}`;
  replaceCheckpoint.hidden = checkpoint === null;
  startingProtocols.hidden = !chooseProtocol;
  updateProgressionControls();
}

newRun.addEventListener("click", () => {
  startingProtocols.hidden = false;
  startingProtocols.querySelector("button").focus();
});
for (const button of document.querySelectorAll("[data-protocol]")) {
  button.addEventListener("click", () => {
    if (!activeRun && clearCheckpoint()) startRun(button.dataset.protocol);
  });
}
continueRun.addEventListener("click", () => {
  if (!activeRun && checkpoint) startRun(undefined, checkpoint);
});
saveMenu.addEventListener("click", () => {
  if (!drawingRoute && !choicePending && saveCheckpoint()) {
    showMenu();
    continueRun.focus();
  }
});
document.querySelector("#return-menu").addEventListener("click", () => { showMenu(); newRun.focus(); });
byId("practice").addEventListener("click",()=>{if(!activeRun&&replayPlan)startRun(undefined,structuredClone(replayPlan),true)});
restartButton.addEventListener("click", () => {
  if (canBuyPermanentUpgrade() && startingProtocol && clearCheckpoint()) startRun(startingProtocol);
});
changeProtocol.addEventListener("click", () => {
  showMenu(true);
  startingProtocols.querySelector("button").focus();
});

function saveShopChange(event) {
  if (betweenWaves && !choicePending && event.target.closest("#core-shop, #fleet-shop, #weapons-shop")) saveCheckpoint();
}
runScreen.addEventListener("click", saveShopChange);
runScreen.addEventListener("change", saveShopChange);

const audioSaveKey = "virus-protocol-audio";
let audioContext;
let nextNoteAt = 0;
let noteIndex = 0;
let lastEffectAt = -1;
const melody = [110, 164.81, 220, 164.81, 130.81, 196, 261.63, 196];
const effects = {
  shot: [330, 0.065],
  hit: [155, 0.055],
  kill: [520, 0.10],
  warning: [87, 0.22],
  bossAlert: [246.94, 0.16],
  reward: [784, 0.28],
  laser: [262, 0.18],
  explode: [96, 0.22],
};

function applyPalette() {
  arena.dataset.palette = paletteMode.value;
  palettePreview.dataset.palette = paletteMode.value;
  arena.style.removeProperty("--beat-accent");
}

paletteMode.value = reducedMotion.matches ? "static" : "cycle";
try {
  const settings = JSON.parse(localStorage.getItem(audioSaveKey));
  if (settings) {
    musicVolume.value = settings.music;
    effectsVolume.value = settings.effects;
    visualEffects.checked = settings.visualEffects !== false;
    if (["off", "static", "cycle"].includes(settings.paletteMode)) paletteMode.value = settings.paletteMode;
    if (["all", "key", "off"].includes(settings.combatText)) combatText.value = settings.combatText;
  }
} catch (error) {
  console.warn("Could not load audio settings", error);
}

function enableAudio(force) {
  if (force !== true && Number(musicVolume.value) === 0 && Number(effectsVolume.value) === 0) return;
  if (!window.AudioContext) return;
  audioContext ??= new window.AudioContext();
  if (audioContext.state === "suspended") {
    audioContext.resume().catch(error => console.warn("Audio could not start", error));
  }
}

applyPalette();
paletteMode.addEventListener("change", applyPalette);
musicVolume.addEventListener("input", applyPalette);
document.addEventListener("click", enableAudio);
for (const input of [musicVolume, effectsVolume, visualEffects, combatText, paletteMode]) {
  input.addEventListener("input", enableAudio);
  input.addEventListener("change", () => {
    try {
      localStorage.setItem(audioSaveKey, JSON.stringify({
        music: musicVolume.value, effects: effectsVolume.value, visualEffects: visualEffects.checked, combatText: combatText.value, paletteMode: paletteMode.value,
      }));
    } catch (error) {
      console.warn("Could not save audio settings", error);
    }
  });
}

function playTone(frequency, duration, volume, type, delay = 0) {
  const now = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

function playBossCue(defeated, volume = Number(effectsVolume.value)) {
  if (!volume || audioContext?.state !== "running") return;
  const notes = defeated ? [220, 164.81, 110, 329.63] : [98, 98, 146.83, 196];
  notes.forEach((note, index) => playTone(note, 0.22, volume * 0.0014, "triangle", index * 0.14));
}

document.querySelector("#preview-sound").addEventListener("click", () => {
  const previewVolume = Number(effectsVolume.value) || 18;
  enableAudio(true);
  if (audioContext?.state === "running") playBossCue(false, previewVolume);
  else if (audioContext) audioContext.resume().then(() => playBossCue(false, previewVolume))
    .catch(error => console.warn("Audio preview could not start", error));
});

function playRewardCue(confirmed) {
  const volume = Number(effectsVolume.value);
  if (!volume || audioContext?.state !== "running") return;
  const notes = confirmed ? [523.25, 659.25, 783.99] : [220, 392, 523.25, 659.25];
  notes.forEach((note, index) => {
    const delay = confirmed ? index * 0.025 : index === 0 ? 0 : 0.18 + (index - 1) * 0.105;
    playTone(note, confirmed ? 0.26 : 0.18, volume * 0.0008, "sine", delay);
  });
}

function playEffect(name) {
  const volume = Number(effectsVolume.value);
  if (!volume || audioContext?.state !== "running") return;
  const now = audioContext.currentTime;
  if ((name === "shot" || name === "hit") && now - lastEffectAt < 0.075) return;
  lastEffectAt = now;
  const [frequency, duration] = effects[name];
  playTone(frequency, duration, volume * 0.0015, name === "warning" ? "triangle" : "sine");
}

function updateMusic() {
  const volume = Number(musicVolume.value);
  if (!volume || audioContext?.state !== "running" || audioContext.currentTime < nextNoteAt) return;
  nextNoteAt = audioContext.currentTime + 0.48;
  playTone(melody[noteIndex], 0.42, volume * 0.0008, "sine");
  if (paletteMode.value === "cycle") {
    const colors = ["#25d9ff", "#b4ff5e", "#f88afb", "#ffd166"];
    arena.style.setProperty("--beat-accent", colors[noteIndex % colors.length]);
  }
  noteIndex = (noteIndex + 1) % melody.length;
}

showMenu();
