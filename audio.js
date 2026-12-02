/* Original score and synthesis for Virus Protocol. No audio files or network dependencies. */
(() => {
  "use strict";

  // Each phrase spans two bars. Events are [eighth-note offset, scale degree, length].
  const phrases = [
    [[0,4,3],[5,7,1],[7,6,3],[11,2,4]],
    [[2,0,2],[5,2,2],[9,4,1],[12,3,3]],
    [[0,7,5],[7,4,2],[10,2,4]],
    [[3,2,2],[6,4,1],[8,6,2],[12,7,3]],
    [[0,4,2],[3,3,1],[5,0,3],[11,-1,4]],
    [[1,2,1],[3,4,2],[7,7,3],[13,6,2]],
    [[0,0,6],[10,4,3]],
    [[0,6,1],[2,7,1],[4,9,3],[9,7,1],[12,4,3]],
    [[2,4,4],[8,2,3],[13,-1,2]],
    [[0,0,2],[4,3,1],[6,2,1],[8,-1,3],[13,0,2]],
    [[1,7,1],[4,6,2],[7,4,4],[14,2,1]],
    [[0,2,5],[8,0,6]],
  ];
  // Sixteen bars per section. Shorter bass and chord forms move independently of the melody.
  const sections = [
    [0,1,2,6,3,0,4,11], [6,8,1,5,2,8,3,9],
    [2,10,5,7,4,3,9,11], [6,-1,8,-1,11,2,-1,9],
    [4,3,6,10,1,8,5,11], [0,7,2,5,9,-1,8,11],
  ];
  const harmony = [
    [0,0,5,3,2,4,3,4], [5,3,0,4,2,5,1,4],
    [0,2,3,1,5,4,2,0], [3,5,1,4,0,2,4,0],
  ];
  const scale = [0,2,3,5,7,9,10]; // D Dorian
  const hostile = [0,1,3,5,7,8,10];
  const eighth = 60 / 88 / 2;
  const modes = new Set(["plan","combat","boss","escalation","victory","defeat","pause"]);
  let ctx, music, effects, master, noise, timer;
  let mode = "plan", requested = "plan", pressure = 0, musicLevel = .55, effectsLevel = .7;
  let nextTime = 0, tick = 0, serial = 0, modeTick = 0, returnPending = false;
  const playing = new Set();
  const lastCue = new Map();
  const frequency = midi => 440 * 2 ** ((midi - 69) / 12);
  const clamp = n => Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
  function note(degree, octave, dark) {
    const position = ((degree % 7) + 7) % 7;
    return frequency(38 + octave * 12 + 12 * Math.floor(degree / 7) + (dark ? hostile : scale)[position]);
  }

  function gainTo(node, value) {
    if (node && ctx) node.gain.setTargetAtTime(value, ctx.currentTime, .035);
  }
  function volumes(m, s) {
    musicLevel = clamp(m);
    effectsLevel = clamp(s);
    gainTo(music, musicLevel ** 1.55);
    gainTo(effects, effectsLevel ** 1.55);
  }
  function retire(voice) {
    playing.delete(voice);
    for (const node of voice.nodes) node.disconnect();
  }
  function silence() {
    for (const voice of [...playing]) {
      try { voice.source.stop(); } catch {}
      retire(voice);
    }
  }
  // Reserve four voices for warnings, rewards and cadences, including at 8x.
  function sound(bus, when, hz, duration, volume, type = "sine", endHz = hz, attack = .008, priority = false, cutoff = 1650) {
    if (!ctx || ctx.state !== "running" || document.hidden || (bus === music ? !musicLevel : !effectsLevel)) return;
    if (playing.size >= (priority ? 32 : 28)) {
      if (!priority) return;
      const old = [...playing].find(v => !v.priority);
      if (!old) return;
      try { old.source.stop(); } catch {}
      retire(old);
    }
    const source = type === "noise" ? ctx.createBufferSource() : ctx.createOscillator();
    const amp = ctx.createGain(), filter = ctx.createBiquadFilter();
    if (type === "noise") { source.buffer = noise; source.loop = true; }
    else {
      source.type = type;
      source.frequency.setValueAtTime(hz, when);
      source.frequency.exponentialRampToValueAtTime(endHz, when + duration);
    }
    filter.type = "lowpass";
    filter.frequency.value = cutoff;
    filter.Q.value = .4;
    amp.gain.setValueAtTime(.0001, when);
    amp.gain.exponentialRampToValueAtTime(volume, when + Math.min(duration * .4, attack));
    amp.gain.exponentialRampToValueAtTime(.0001, when + duration);
    source.connect(filter).connect(amp).connect(bus);
    const voice = {source, nodes:[source,amp,filter], priority};
    playing.add(voice);
    source.onended = () => { if (playing.has(voice)) retire(voice); };
    source.start(when);
    source.stop(when + duration + .01);
  }

  function scoreStep(when) {
    const step = tick % 8, bar = Math.floor(tick / 8);
    if (mode !== requested && (step % 2 === 0 || returnPending)) {
      mode = requested;
      modeTick = tick;
      returnPending = false;
    }
    const age = tick - modeTick;
    const dark = mode === "boss" || mode === "escalation";
    const rest = mode === "plan" || mode === "pause";
    if (mode === "victory" || mode === "defeat") {
      const final = mode === "victory" ? [0,2,4,7] : [3,2,-1,0];
      if ([0,2,4,8].includes(age)) {
        const d = final[[0,2,4,8].indexOf(age)];
        sound(music, when, note(d,2,false), 1.5, .17, "sine");
        sound(music, when, note(d,0,false), 1.7, .13, "triangle");
      }
      return;
    }
    if (mode === "pause") return;
    const section = Math.floor(bar / 16) % sections.length;
    const root = harmony[Math.floor(bar / 8) % harmony.length][bar % 8];
    const breath = section === 3 || bar % 16 === 15;
    if (step === 0 && (!rest || bar % 2 === 0)) {
      sound(music, when, note(root,0,dark), rest ? 2.25 : 1.1, .21, "triangle", note(root,0,dark), .09);
      for (const d of [root + 2, root + 4]) {
        const f = note(d,1,dark);
        sound(music, when, f, rest ? 2.6 : 1.75, .065, "sine", f, .24);
      }
    }
    const phrase = sections[section][Math.floor(bar / 2) % 8];
    if (phrase >= 0 && (!rest || bar % 4 < 2)) {
      const event = phrases[phrase].find(e => e[0] === tick % 16);
      if (event) {
        const d = event[1] + (dark ? -2 : 0);
        const f = note(d,2,dark);
        sound(music, when, f, eighth * (event[2] + .7), rest ? .095 : .145, "triangle", f, .03);
        if (!breath && section % 2 === 1) sound(music,when + eighth * .75,f,eighth * 1.8,.028,"sine");
      }
    }
    if (!rest && !breath) {
      if (step === 0 || (dark && step === 5)) sound(music,when,98,.14,.21,"sine",46);
      if (step === 4) sound(music,when,100,.095,.075,"noise",100,.008,false,1050);
      if ((step === 3 || step === 7) && (pressure > .5 || dark)) sound(music,when,100,.065,.055,"noise",100,.003,false,2650);
      if ((step === 2 || step === 6) && mode === "escalation") sound(music,when,note(root+4,0,true),.18,.12,"triangle");
    }
  }
  function pump() {
    if (!ctx || ctx.state !== "running" || document.hidden) return;
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + .018;
    while (nextTime < ctx.currentTime + .14) {
      scoreStep(nextTime);
      tick++;
      nextTime += eighth;
    }
  }
  function resume() {
    if (document.hidden || !ctx) return;
    if (ctx.state !== "running") ctx.resume().then(pump).catch(() => {});
    else pump();
  }
  function activate() {
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      try { ctx = new Audio(); } catch { return; }
      music = ctx.createGain(); effects = ctx.createGain(); master = ctx.createDynamicsCompressor();
      master.threshold.value = -13;
      master.ratio.value = 4;
      music.connect(master); effects.connect(master); master.connect(ctx.destination);
      noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate / 2), ctx.sampleRate);
      const samples = noise.getChannelData(0);
      let random = 51467;
      for (let i=0; i<samples.length; i++) {
        random = (Math.imul(random,1664525) + 1013904223) >>> 0;
        samples[i] = random / 2147483648 - 1;
      }
      volumes(musicLevel,effectsLevel);
      timer = window.setInterval(pump,75);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          silence(); lastCue.clear(); ctx.suspend().catch(() => {});
        } else resume();
      });
      window.addEventListener("pagehide", () => {
        silence(); clearInterval(timer); timer = null; ctx.suspend().catch(() => {});
      });
      window.addEventListener("pageshow", () => {
        if (!timer) timer = window.setInterval(pump,75);
        resume();
      });
    }
    resume();
  }

  function update(next, amount = 0) {
    if (modes.has(next) && requested !== next) {
      requested = next;
      returnPending = next === "pause" || mode === "pause" || next === "defeat" || next === "victory";
      if (next === "pause" && ctx) silence();
    }
    pressure = clamp(amount);
  }
  function cue(name) {
    if (!ctx || ctx.state !== "running" || !effectsLevel || document.hidden) return;
    const t = ctx.currentTime + .006;
    const priority = ["boss","research","reward","buy","shield","cascade","break"].includes(name);
    const cooldown = {shot:.16,precision:.18,mark:.25,kill:.25,hit:.24,cascade:.32,shield:.24,break:.22}[name] ?? .35;
    if (t - (lastCue.get(name) ?? -10) < cooldown) return;
    lastCue.set(name,t);
    const detune = [1,1.03,.98,1.015,.97][serial++ % 5];
    const tone = (offset,hz,span,amp,type,end = hz) => sound(effects,t+offset,hz*detune,span,amp,type,end*detune,.007,priority);
    switch (name) {
      case "shot": tone(0,470,.075,.105,"triangle",235); break;
      case "precision": tone(0,710,.13,.13,"sine",305); tone(.04,365,.06,.075,"triangle"); break;
      case "mark": tone(0,520,.12,.085,"sine",555); break;
      case "kill": tone(0,160,.09,.095,"triangle",72); break;
      case "hit": tone(0,92,.25,.22,"triangle",48); break;
      case "shield": tone(0,295,.22,.16,"sine",168); tone(.017,445,.20,.075,"sine",250); break;
      case "break": tone(0,230,.18,.20,"triangle",57); tone(0,100,.12,.21,"noise"); break;
      case "cascade": [0,4,7,12].forEach((n,i) => tone(i*.065,frequency(65+n),.18,.12,"triangle")); break;
      case "buy": tone(0,330,.16,.14,"sine"); tone(.09,495,.27,.14,"triangle"); break;
      case "reward": [62,69,74].forEach((n,i) => tone(i*.12,frequency(n),.48,.15,"sine")); break;
      case "research": [50,57,62,66,69].forEach((n,i) => tone(i*.14,frequency(n),.85,.14,"triangle")); break;
      case "boss": tone(0,110,.85,.24,"triangle",58); tone(.56,82,.65,.25,"triangle",50); break;
    }
  }
  window.Score = Object.freeze({ activate, update, cue, volumes });
})();
