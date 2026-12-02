/* Original VIRUS PROTOCOL arena artwork. All coordinates are simulation units. */
(() => {
  "use strict";
  const W = 400, H = 440, CX = 200, CY = 220, TAU = Math.PI * 2;
  const aqua = "#66ffe0", lilac = "#b7a0ff", danger = "#ff6677", gold = "#ffb86e";
  const contexts = new WeakMap();
  const bosses = new Set(["carrier", "burrower", "sentinel", "warden", "mirror", "echo"]);
  const boards = new Map();

  function path(g, points, closed = false) {
    if (!points.length) return;
    g.beginPath();
    g.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
    if (closed) g.closePath();
  }
  function plate(g, points, fill, stroke, width = 1) {
    path(g, points, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
  }
  function wire(g, points, color, width = 1) {
    path(g, points); g.strokeStyle = color; g.lineWidth = width; g.stroke();
  }
  function ring(g, x, y, r, color, width = 1, start = 0, end = TAU) {
    g.beginPath(); g.arc(x, y, r, start, end);
    g.strokeStyle = color; g.lineWidth = width; g.stroke();
  }
  function halo(g, x, y, radius, inner, outer) {
    const f = g.createRadialGradient(x, y, 0, x, y, radius);
    f.addColorStop(0, inner); f.addColorStop(1, outer);
    g.fillStyle = f; g.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  }
  function rng(seed) {
    return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  }

  // Static backplane includes individual solder pads, clock traces and a socket.
  function backplane(scale, region) {
    const key = scale + "/" + region;
    if (boards.has(key)) return boards.get(key);
    const c = document.createElement("canvas");
    c.width = Math.ceil(W * scale); c.height = Math.ceil(H * scale);
    const g = c.getContext("2d"); g.scale(scale, scale);
    const hue = [202, 219, 187, 239, 197, 261][Math.abs(region) % 6];
    const random = rng(71822 + region * 99);
    g.fillStyle = "#07101b"; g.fillRect(0, 0, W, H);
    halo(g, CX, CY, 310, "hsla(" + hue + ",52%,23%,0.60)", "rgba(4,8,17,0)");
    // Small clipped conductive islands along the perimeter.
    for (let i = 0; i < 94; i++) {
      const x = Math.floor(random() * 26) * 16 - 8;
      const y = Math.floor(random() * 30) * 16 - 8;
      const len = 5 + random() * 27, dir = random() < .5 ? -1 : 1;
      wire(g, [[x,y],[x+len,y],[x+len+8,y+8*dir],[x+len+16,y+8*dir]], "rgba(116,175,202,.085)", .8);
      g.fillStyle = "rgba(128,194,212,.12)"; g.fillRect(x-1,y-1,2,2);
    }
    g.fillStyle = "rgba(150,204,218,.19)";
    for (let y = 12; y < H; y += 16) for (let x = 8; x < W; x += 16) g.fillRect(x-.45,y-.45,.9,.9);
    for (const r of [50, 96, 146, 192]) {
      ring(g,CX,CY,r,"rgba(109,187,206,.15)",.7);
      ring(g,CX,CY,r+2,"rgba(109,187,206,.05)",.6);
    }
    g.save(); g.translate(CX,CY);
    for(let i=0;i<72;i++) {
      g.save(); g.rotate(i*TAU/72);
      const major=i%6===0;
      wire(g,[[major?184:189,0],[192,0]],major?"#3b5363":"#253d4c",major?1.3:1);
      if(major) wire(g,[[53,0],[62,0]],"#294750",1);
      g.restore();
    }
    for (let i=0;i<8;i++) {
      g.save(); g.rotate(i*Math.PI/4);
      wire(g,[[0,43],[0,66],[-10,76],[-10,86]],"#234251",.9);
      ring(g,-10,87,1.7,"#375361",.85); g.restore();
    }
    g.restore();
    if(boards.size>=3) boards.delete(boards.keys().next().value);
    boards.set(key,c); return c;
  }

  function processor(g,s,ink,t) {
    g.save(); g.translate(CX,CY);
    halo(g,0,1,44,"rgba(53,255,211,.13)","rgba(37,186,180,0)");
    const socket=[[-28,-8],[-12,-23],[12,-23],[28,-8],[28,9],[12,24],[-12,24],[-28,9]];
    plate(g,socket,"#0c1a28","#355464",1.3);
    const pins = [[-20,-13],[-24,-9],[-27,-4],[20,-13],[24,-9],[27,-4]];
    for(const [x,y] of pins) {
      const d=Math.sign(x); wire(g,[[x,y],[x+d*4,y+2]],"#668491",1.6);
      wire(g,[[x,-y+1],[x+d*4,-y+3]],"#3c6274",1.6);
    }
    plate(g,[[-21,-7],[0,-19],[21,-7],[21,7],[0,20],[-21,7]],"#152d3a","#548390",1.2);
    plate(g,[[-20,-6],[0,5],[0,18],[-20,7]],"#1a4252");
    plate(g,[[0,5],[20,-6],[20,7],[0,18]],"#0c2332");
    for(let k=0;k<3;k++) {
      const yy=6+3*k;
      wire(g,[[-18,yy-9],[-2,yy]], k===0?ink:"#507584",1);
      wire(g,[[2,yy],[18,yy-9]],k===0?ink:"#34586b",1);
    }
    plate(g,[[-20,-7],[0,-19],[20,-7],[0,5]],"#285769",ink,1);
    plate(g,[[-12,-8],[0,-15],[12,-8],[0,-1]],"#a1fff0",ink,1);
    plate(g,[[-7,-8],[0,-12],[7,-8],[0,-4]],"#effff9");
    if(s.shield>0) {
      for(let i=0;i<3;i++) ring(g,0,0,33,ink,1.65,t*.17+i*TAU/3,t*.17+i*TAU/3+.8);
    }
    if(s.hp<=25) ring(g,0,0,31,danger,2,0,TAU);
    g.restore();
  }

  function patrol(g, points, color, draft, wall, t) {
    if (!points || points.length<2) return;
    const p = points.map(v=>[v.x,v.y]);
    g.save(); g.lineCap="round"; g.lineJoin="round";
    if(wall) {
      g.globalAlpha=.23; wire(g,p,lilac,6);
      g.globalAlpha=.8; wire(g,p,lilac,1.2);
    }
    g.globalAlpha=draft?.96:.55;
    g.setLineDash(draft?[]:[4,5]); g.lineDashOffset=-t*4; wire(g,p,color,draft?2.1:1.3);
    g.setLineDash([]);
    let walked=0, next=32;
    for(let i=1;i<points.length;i++) {
      const a=points[i-1], b=points[i], dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy);
      while(next<walked+len) {
        const f=(next-walked)/len;
        g.save(); g.translate(a.x+dx*f,a.y+dy*f); g.rotate(Math.atan2(dy,dx));
        wire(g,[[-3,-2.4],[.6,0],[-3,2.4]],color,1.2); g.restore(); next+=76;
      }
      walked+=len;
    }
    if(Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])>12) {
      for(const [x,y] of [p[0],p.at(-1)]) ring(g,x,y,2.8,color,1.1);
    }
    g.restore();
  }

  function ship(g,c,ink,t,planning,selected,branch) {
    g.save(); g.translate(c.x,c.y); g.rotate(c.a||0);
    const color=c.role==="wing"||c.role==="reserve"?lilac:ink;
    const dark=c.role==="wing"?"#514078":"#1b625f";
    const range=planning?122:45, spread=Math.acos(.26);
    const beam=g.createLinearGradient(0,0,range,0);
    beam.addColorStop(0,color+"28"); beam.addColorStop(1,color+"05");
    g.beginPath(); g.moveTo(3,0); g.arc(0,0,range,-spread,spread); g.closePath();
    g.fillStyle=beam; g.fill(); ring(g,0,0,range,color+"45",.9,-spread,spread);
    if(planning||selected) ring(g,0,0,15,color+"88",.8);
    const thrust=3+2*Math.sin(t*7+Math.floor(c.y));
    plate(g,[[-7,-3],[-12-thrust,0],[-7,3]],color+"70");
    plate(g,[[12,0],[-8,-8],[-6,-2],[-8,0],[-6,2],[-8,8]],dark,color,1.3);
    plate(g,[[6,0],[-4,-2.5],[-2,0],[-4,2.5]],"#ecfff9");
    if(branch) { g.fillStyle=branch==="rupture"?gold:lilac; g.fillRect(-2,-5,4,1.4); g.fillRect(-2,3.6,4,1.4); }
    g.restore();
  }

  function foe(g,e,t) {
    const boss=bosses.has(e.type), color=["armor","warden","courier"].includes(e.type)?gold:danger;
    g.save(); g.translate(e.x,e.y);
    if (boss && e.wind>0) {
      ring(g,0,0,22+3*Math.sin(t*5),gold,1.8);
      if (["sentinel","mirror","echo"].includes(e.type)) {
        ring(g,0,0,100,gold+"77",1.1);
        ring(g,0,0,100*e.wind,gold+"77",1.2);
      }
    }
    g.save(); g.rotate(e.a ?? Math.atan2(CY-e.y,CX-e.x));
    const edge="#522333", flame="#ffb7ae";
    switch(e.type) {
      case "worm": case "burrower": {
        const size=boss?1.7:1; g.scale(size,size);
        for(let i=3;i>=0;i--) {
          const x=-i*3.8, y=Math.sin(t*6+i)*i*.8, sz=4.6-i*.6;
          plate(g,[[x+sz,y],[x,y-sz],[x-sz,y],[x,y+sz]],i===0?danger:edge,danger,1);
        } break;
      }
      case "armor": case "warden": {
        if(boss) g.scale(2,2);
        plate(g,[[8,-3],[6,-7],[-4,-7],[-8,-3],[-8,3],[-4,7],[6,7],[8,3]],"#503024",gold,1.3);
        wire(g,[[0,-5],[4,-3],[4,3],[0,5]],gold,1.7);
        wire(g,[[-4,-3],[-2,-1],[-2,1],[-4,3]],flame,1); break;
      }
      case "carrier": {
        plate(g,[[19,0],[11,-12],[-5,-16],[-17,-11],[-10,-5],[-13,0],[-10,5],[-17,11],[-5,16],[11,12]],"#52283f",danger,1.55);
        plate(g,[[15,0],[1,-6],[-6,0],[1,6]],"#391c30",gold,1.2);
        plate(g,[[8,0],[1,-2],[-2,0],[1,2]],flame);
        for(const side of [-1,1]) {
          const gap=e.age%15>=6?3:0;
          wire(g,[[-12,(10+gap)*side],[-4,(12+gap)*side],[6,(9+gap)*side]],gold,2.4);
        } break;
      }
      case "sentinel": case "mirror": {
        const mirror=e.type==="mirror";
        g.rotate(t*(mirror?.23:.36));
        for(let i=0;i<(mirror?4:3);i++) {
          g.rotate(TAU/(mirror?4:3));
          plate(g,[[5,-4],[20,-5],[15,3],[7,5]],mirror?"#523666":edge,mirror?lilac:danger,1.4);
        }
        ring(g,0,0,6,flame,2); break;
      }
      case "echo":
        for (const side of [-1,1]) {
          plate(g,[[19,0],[4,side*6],[-9,side*17],[-15,side*12],[-5,side*2]],"#342d58",lilac,1.5);
          wire(g,[[-10,side*11],[2,side*4],[12,side*2]],"#ddddff",1.1);
        }
        break;
      case "splitter":
        plate(g,[[11,0],[-1,-10],[-10,-4],[-7,0],[-10,4],[-1,10]],"#512540","#ffa5cc",1.3);
        for(const y of [-4,0,4])ring(g,-2,y,1.8,"#ffdded",1);
        break;
      case "jammer":
        if(!e.jamUntil||e.jamUntil<=e.age+(e.born||0))ring(g,0,0,45,"#e580ff40",1);
        plate(g,[[0,-10],[9,-4],[9,4],[0,10],[-9,4],[-9,-4]],"#412458","#dc9cff",1.5);
        wire(g,[[-5,2],[-2,-3],[2,3],[5,-2]],"#f9d3ff",1.4);
        break;
      case "glitch":
        plate(g,[[7,-4],[1,0],[6,3],[-1,6],[-5,2],[-3,0],[-7,-2],[-1,-6]],"#4a2c5e",lilac,1.4); break;
      case "swarm":
        plate(g,[[5,0],[-1,-3.7],[-4,.3],[-1,3.7]],edge,danger,1.25); break;
      case "courier":
        // Bullion-gold payload in a forked transport chassis.
        plate(g,[[8,0],[1,-6],[-7,-6],[-4,-2],[-4,2],[-7,6],[1,6]],"#534025","#ffca66",1.45);
        plate(g,[[4,0],[0,-3],[-3,0],[0,3]],"#fff3aa");
        wire(g,[[-8,-2],[-13,-2]],"#ffca6688",1.3);
        wire(g,[[-8,2],[-13,2]],"#ffca6688",1.3);break;
      default:
        plate(g,[[7,0],[-1,-5.4],[-6,-3],[-4,0],[-6,3],[-1,5.4]],edge,danger,1.4);
        g.fillStyle=flame;g.fillRect(-1,-1,2.6,2);
    }
    g.restore();
    const rad=boss?23:10;
    if(e.mark>0) {
      plate(g,[[0,-rad-4],[2.6,-rad],[0,-rad+2],[-2.6,-rad]],lilac,"#f2dbff",.6);
      ring(g,0,0,rad,lilac+"aa",1,.3,1.2);
    }
    if((boss||e.hp<e.max) && e.hp>0) {
      const w=boss?30:11;
      g.fillStyle="#273343";g.fillRect(-w/2,rad+2,w,2);
      g.fillStyle=color;g.fillRect(-w/2,rad+2,w*Math.min(1,e.hp/e.max),2);
    }
    g.restore();
  }

  function front(g,a,active,t) {
    if(!Number.isFinite(a)) return;
    g.save(); g.translate(CX,CY); g.rotate(a);
    const dist=Math.min((CX-10)/Math.max(.001,Math.abs(Math.cos(a))),(CY-12)/Math.max(.001,Math.abs(Math.sin(a))));
    g.translate(dist,0);
    g.globalAlpha=active?.85:.63;
    for(const y of [-18,0,18]) {
      wire(g,[[2,y-4],[-3,y],[2,y+4]],danger,1.6);
      if(active) wire(g,[[-4,y-4],[-9,y],[-4,y+4]],danger+"8a",1.1);
    }
    if(active) {
      g.setLineDash([2,5]); g.lineDashOffset=t*5;
      wire(g,[[-13,0],[-55,0]],danger+"69",1); g.setLineDash([]);
    }
    g.restore();
  }

  function effects(g,list,reduced) {
    const visible=(list||[]).slice(reduced?-32:-95);
    for(const f of visible) {
      const v=Math.max(0,Math.min(1,f.life/(f.max||1)));
      if(!v) continue;
      const x=f.x, y=f.y, toX=f.tx, toY=f.ty, k=f.kind;
      const cold=["cascade","mark","wall","link"].includes(k);
      const color=cold?lilac:["hit","leak","boss","kill"].includes(k)?danger:["rupture","break"].includes(k)?gold:aqua;
      g.globalAlpha=.25+.75*v;
      if(k==="pulse"){
        ring(g,x,y,58*(1-v)+4,"#ffe5a0",2.4);
        ring(g,x,y,38*(1-v)+2,"#ff9b67",1.15);
        continue;
      }
      if(Number.isFinite(toX)&&Number.isFinite(toY)&&(Math.abs(toX-x)+Math.abs(toY-y)>1)) {
        if(k==="cascade"||k==="link") {
          const dx=toX-x,dy=toY-y,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len;
          wire(g,[[x,y],[x+dx*.32+nx*4,y+dy*.32+ny*4],[x+dx*.64-nx*3,y+dy*.64-ny*3],[toX,toY]],color,1.7);
        } else {
          wire(g,[[x,y],[toX,toY]],color+"50",3);wire(g,[[x,y],[toX,toY]],color,1.1);
        }
      } else {
        const r=(k==="boss"?38:13)*(1-v)+2;
        ring(g,x,y,r,color,1+v);
        if(!reduced) for(let i=0;i<4;i++) {
          const a=i*TAU/4+x*.02;
          wire(g,[[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a)*(r+3),y+Math.sin(a)*(r+3)]],color,1);
        }
      }
    }
    g.globalAlpha=1;
  }

  window.drawArena = function drawArena(canvas,s,view={}) {
    if(!canvas||!s) return;
    const box=canvas.getBoundingClientRect();
    if(!box.width||!box.height) return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const w=Math.round(box.width*dpr),h=Math.round(box.height*dpr);
    if(canvas.width!==w||canvas.height!==h) {canvas.width=w;canvas.height=h;}
    let g=contexts.get(canvas);
    if(!g){g=canvas.getContext("2d",{alpha:false});contexts.set(canvas,g);}
    g.setTransform(w/W,0,0,h/H,0,0);g.lineJoin="round";g.lineCap="round";
    const real=performance.now()/1000, t=view.reduced?0:real;
    const inks=[aqua,"#69cbff","#c3a6ff","#ffd895","#95ffe2"];
    const n=view.palette==="arcade"?(view.reduced?2:Math.floor(real/2.6)%inks.length):0;
    const ink=inks[n];
    g.drawImage(backplane(Math.max(1,Math.min(2,Math.ceil(w/W))),Number(s.region)||0),0,0,W,H);
    if(view.palette==="arcade") {
      g.save();g.globalAlpha=.3;ring(g,CX,CY,146,ink,2);ring(g,CX,CY,192,ink,1.5);g.restore();
    }
    front(g,s.front,view.planning,t);if(s.warning){front(g,s.warning.angle,true,t);front(g,s.warning.angle+.085,true,t);}if(Number.isFinite(view.nextFront))front(g,view.nextFront,false,t);
    patrol(g,s.route,ink,false,Boolean(s.wall),t);
    if(s.enemies?.some(e=>e.type==="courier")) {
      g.save();g.setLineDash([2,8]);ring(g,CX,CY,160,"#ffca666b",1);g.restore();
    }
    if(Array.isArray(s.wingRoute)) patrol(g,s.wingRoute,lilac,false,Boolean(s.wingWall),t);
    processor(g,s,ink,t);
    if(Number.isFinite(s.escort)) {
      const a=s.time*.05, x=CX+Math.cos(a)*60, y=CY+Math.sin(a)*60;
      g.save();g.translate(x,y);
      plate(g,[[0,-7],[7,0],[0,7],[-7,0]],"#464320","#e6ff8d",1.5);
      plate(g,[[0,-3],[3,0],[0,3],[-3,0]],"#fbffd5");
      ring(g,0,0,10.5,"#e6ff8d",1.3,-Math.PI/2,-Math.PI/2+TAU*s.escort/100);
      g.restore();
    }
    for(const e of s.enemies||[]) foe(g,e,t);
    for(const [i,c] of (s.cores||[]).entries()) ship(g,c,ink,t,view.planning,view.selected===i,s.branch);
    effects(g,s.fx,view.reduced);
    if(view.aimPoint){
      g.save();g.setLineDash([5,4]);ring(g,view.aimPoint.x,view.aimPoint.y,58,"#ffe2a5",1.6);g.restore();
    }
    if(view.pulseFlash){
      const f=view.pulseFlash;
      g.save();g.globalAlpha=Math.max(0,Math.min(1,(f.until-performance.now())/400));
      ring(g,f.x,f.y,58,"#fff2bd",2);g.restore();
    }
    if(view.drawing?.length>1) patrol(g,view.drawing,"#fff2be",true,false,t);
  };
})();
