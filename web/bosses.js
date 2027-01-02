/* The last four vault guardians. Positions, hitboxes and ring clocks all come
   from the director. Menu portraits use the same poses as the live arena. */
'use strict';
window.HH_BOSSES = (() => {
  const INK = '#15182c', CREAM = '#fff7ce', GOLD = '#ffc352', RED = '#f24435';
  const TAU = Math.PI * 2;
  const has = (table,key) => Object.prototype.hasOwnProperty.call(table,key);
  const styles = { 36: 'lantern', 40: 'gale', 44: 'abyss', 48: 'eclipse' };
  const painters = { lantern: tokenKing, gale: skyBaron, abyss: deepDebt, eclipse: goldenGoose };
  const paths = new Map();
  const pens = new WeakMap();
  // Only fixed outlines enter the cache. Moving parts pivot at their joints.
  function vector(d) {
    if (!paths.has(d)) {
      if (typeof Path2D !== 'undefined') paths.set(d, new Path2D(d));
      else {
        const op = { M:'moveTo', L:'lineTo', Q:'quadraticCurveTo', C:'bezierCurveTo', Z:'closePath' };
        paths.set(d, d.match(/[MLQCZ][^MLQCZ]*/g).map(s => [
          op[s[0]], (s.match(/-?[\d.]+/g) || []).map(Number)
        ]));
      }
    }
    return paths.get(d);
  }
  function pen(c) {
    if (pens.has(c)) return pens.get(c);
    const p = { c, contrast:false };
    function paint(fill, w, edge, shape) {
      if (fill) {
        c.fillStyle = fill;
        if (shape) c.fill(shape); else c.fill();
      }
      if (w) {
        if (p.contrast && w >= 3 && edge === INK) {
          c.lineWidth = w + 3.2; c.strokeStyle = '#fffce4';
          if (shape) c.stroke(shape); else c.stroke();
        }
        c.lineWidth = w; c.strokeStyle = edge;
        if (shape) c.stroke(shape); else c.stroke();
      }
    }
    p.path = (d, fill, w = 2.4, edge = INK) => {
      const shape = vector(d);
      if (Array.isArray(shape)) {
        c.beginPath();
        for (const [op, args] of shape) c[op](...args);
        paint(fill, w, edge);
      } else paint(fill, w, edge, shape);
    };
    p.line = (d, color, width = 2) => p.path(d, null, width, color);
    p.oval = (x,y,rx,ry,color,w=0,angle=0,edge=INK) => {
      c.beginPath(); c.ellipse(x,y,rx,ry,angle,0,TAU); paint(color,w,edge);
    };
    p.disk = (x,y,r,color,w=0,edge=INK) => p.oval(x,y,r,r,color,w,0,edge);
    p.box = (x,y,w,h,r,color,border=2) => {
      c.beginPath(); c.moveTo(x+r,y);
      c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r);
      c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath();
      paint(color,border,INK);
    };
    p.tint = (y0,y1,...colors) => {
      const g = c.createLinearGradient(0,y0,0,y1);
      colors.forEach((col,i) => g.addColorStop(i/(colors.length-1),col));
      return g;
    };
    p.light = (x,y,r,color) => {
      if (p.contrast) return;
      const g = c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color+'cb'); g.addColorStop(1,color+'00');
      p.disk(x,y,r,g);
    };
    p.at = (x,y,a,sx,sy,draw) => {
      c.save(); c.translate(x,y);
      if (a) c.rotate(a);
      if (sx !== 1 || sy !== 1) c.scale(sx,sy);
      draw(); c.restore();
    };
    p.pair = draw => {
      draw(1);
      c.save(); c.scale(-1,1); draw(-1); c.restore();
    };
    p.spark = (x,y,size,color=CREAM) => p.at(x,y,0,size,size,() =>
      p.path('M0 -1.25 Q.15 -.2 1 0 Q.15 .2 0 1.25 Q-.15 .2 -1 0 Q-.15 -.2 0 -1.25Z',color,0));
    p.cross = (x,y,r,color=CREAM) => p.at(x,y,0,r,r,() =>
      p.line('M-1 -1 L1 1 M-1 1 L1 -1',color,.54));
    pens.set(c,p);
    return p;
  }

  // An antique coin-op champion. Each reel stops separately as the gloves
  // wind up, then all three show sevens on the punching beat.
  function tokenKing(p,s) {
    const { c, path, line, box, oval, disk, pair, at, tint, spark } = p;
    const { t, wind, blast, rage, stun } = s;
    const brass = tint(-48,37,'#fff5a6','#ffc245','#c85c1b','#ffbc37');
    const ruby = tint(-40,40,rage?'#ff6734':'#e23c43','#9e1a3c','#4a1c39');
    const lift = stun ? -1 : wind + .15*Math.sin(t*4);
    pair(sign => {
      const flex = .52*lift - .25*blast + .08*Math.sin(t*5+sign);
      at(29,8,-flex,1,1,() => {
        // Two brass linkages, elbow bearing and ribbed leather cuff.
        path('M-5 -9 L17 -5 L19 6 L-4 9Z',brass,3);
        line('M2 -1 L12 -1','#722643',3);
        disk(15,0,7,'#91654b',2.5); disk(15,0,3,CREAM);
        at(15,0,stun?1.03:-.85+blast*1.18-.22*wind,1,1,() => {
          box(-1,-6,17,12,3,brass);
          line('M5 -5 L5 5 M9 -5 L9 5',INK,1.4);
          box(10,-10,9,20,3,'#ffbf49',2.6);
          at(22+blast,0,.92,1,1,() => {
            if (rage) path('M-9 0 Q-22 -14 -6 -25 L-5 -17 L5 -30 L8 -16 L16 -20 Q20 -3 10 3Z','#ff8325',2.8);
            path('M-10 10 C-15 1 -17 -13 -5 -15 C9 -19 17 -11 14 -1 L11 9 Q0 15 -10 10Z',
              tint(-15,11,stun?'#ad8491':'#ff6049','#d62945','#6f1637'),3);
            path('M-10 9 Q-20 6 -15 -2 Q-10 -7 -5 -1 L-4 4','#d1273e',2.1);
            line('M-5 -10 Q0 -13 5 -10','#ffd8ab',2.5);
            line('M0 6 Q7 6 9 1','#771332',2);
          });
        });
      });
      box(12,28,18,13,4,INK,2); box(12,34,21,8,3,brass,2.4);
    });
    path('M-31 -33 L32 -33 L36 -16 L30 30 Q0 43 -30 30 L-36 -16Z',ruby,3.4);
    pair(() => {
      path('M27 -23 L35 -20 L30 29 L24 32Z',brass,1.6);
      disk(29,-10,1.6,CREAM); disk(27,23,1.5,CREAM);
    });
    at(0,-33,stun?-.25:0,1,1+.19*wind,() => {
      path('M-25 2 L-31 -16 L-14 -9 L-9 -22 L0 -13 L10 -22 L15 -9 L31 -16 L25 3Z',brass,3);
      disk(0,-11,10,'#ffbd34',2.3); disk(0,-11,6.6,'#c85c20',1.3);
      path('M0 -17 L4 -11 L0 -5 L-4 -11Z',CREAM,0);
    });
    box(-36,-34,72,12,4,brass,2.7);
    for(let i=-3;i<=3;i++) disk(i*9,-28,2.4,stun?'#5a3040':
      (Math.floor(t*9)+i)%3===0 || wind>.7 ? CREAM:RED,1);
    box(-29,-22,58,19,5,'#2a172b',2);
    pair(() => {
      if (stun) p.cross(14,-13,4);
      else {
        path('M4 -11 L24 -18 Q23 -3 7 -8Z',rage||wind?'#ff632e':'#fff4b3',1.6);
        disk(13,-11.5,2.8,INK);
        line('M3 -14 L24 -21',GOLD,2);
      }
    });
    box(-25,-2,50,25,5,brass,2.6);
    const symbols = ['M-4 -5 L4 -5 L-1 6','M0 -5 L4 0 L0 5 L-4 0Z','M-4 -3 Q0 -6 4 -3 L4 2 Q0 6 -4 2Z'];
    for(let i=-1;i<=1;i++) {
      const x=i*14, phase = t*(wind?9:1.1)+i*.24;
      const spin = !stun && !blast && (wind ? wind < .6+i*.19 : phase%4>3);
      box(x-7,1,14,18,2,tint(1,19,'#efb588','#fffbe1','#ffd580'),1.6);
      c.save(); c.clip();
      for(let j=0;j<(spin?2:1);j++) at(x,10+(spin?(phase%1-j)*16:0),0,1,1,()=>{
        const symbol = spin ? Math.abs(Math.floor(phase)+j)%3 : stun ? 1 : 0;
        line(symbols[symbol],symbol?'#347076':'#b31136',3);
      });
      c.restore();
    }
    box(-10,26,20,5,2,INK,0); line('M-6 27 L5 27','#ffd46b',1.3);
    if (!stun) spark(-30,-33,3+2*wind);
  }

  // The baron's quilted envelope lifts on engine thrust. His gondola pitches
  // down to fire, while mirrored cranks keep the two propellers out of phase.
  function skyBaron(p,s) {
    const { path, line, pair, at, box, oval, disk, tint, spark } = p;
    const { t, wind, blast, rage, stun } = s;
    const silk = tint(-48,18,'#fff5c6','#fedb80','#c26936','#8b3a2c');
    const stripe = tint(-45,20,rage?'#ff5936':'#c74143','#922939','#521c39');
    const metal = tint(-15,15,'#c4eddd','#429099','#1c445a');
    const prop = t*(rage ? 19:12)+wind*3;
    pair(sign => {
      path('M32 -18 L60 -33 L57 -11 L65 5 L34 2Z',stripe,3);
      line('M44 -9 L58 -13 M44 -6 L57 -6',GOLD,1.8);
      at(61,0,0,1,1,()=>{
        box(-12,-6,19,12,4,metal,2.7);
        const a = stun ? .6 : prop+sign*.44;
        // Foreshortening changes blade length through the rotation.
        at(4,0,Math.atan2(.42*Math.sin(a),Math.cos(a)),1,
          Math.hypot(Math.cos(a),.42*Math.sin(a)),()=>{
          for (const dir of [-1,1]) at(0,0,0,dir,dir,()=>{
            path('M-2 0 Q-9 -26 -2 -28 Q7 -29 2 -2Z','#9cddda',2.6);
            line('M-3 -22 L1 -23',CREAM,2.8);
          });
        });
        disk(4,0,6,GOLD,2.4); disk(3,-1,2,CREAM);
      });
      line('M34 3 L21 31 M42 3 L27 30',INK,2.8);
    });
    path('M-56 -11 C-57 -64 57 -64 56 -11 Q52 21 0 22 Q-52 21 -56 -11Z',silk,3.4);
    pair(() => {
      path('M9 -50 Q35 -43 32 12 L22 18 Q29 -38 9 -50Z',stripe,1.2);
      path('M30 -43 Q47 -26 42 10 L50 1 Q57 -23 30 -43Z',stripe,1.2);
      line('M3 -45 Q11 -38 10 -17 M31 -37 Q39 -32 50 -31','#b8793d',1.5);
      line('M13 -41 Q23 -36 23 -25 M35 -38 Q45 -32 48 -26','#fff1ad',2);
    });
    line('M-43 -25 Q0 -13 43 -25',INK,3);
    // The tricorn carries a winged brass skull.
    at(0,-42,stun?-.22:-.07,1,1,()=>{
      path('M-23 5 L-34 -10 Q-25 -6 -16 -10 Q-2 -30 13 -11 Q23 -8 33 -13 L24 6 Q-1 2 -23 5Z','#1f3049',3.1);
      line('M-29 -6 L-21 1 Q0 -2 21 1 L29 -8',GOLD,2);
      path('M-13 -11 L-4 -8 L5 -8 L13 -11 L8 -5 L-8 -5Z',GOLD,0);
      disk(0,-9,6,CREAM,1.6); box(-3,-7,6,5,1,CREAM,0);
      disk(-2,-9,1.5,INK);disk(2,-9,1.5,INK);
      if(rage) path('M16 -10 Q17 -28 38 -25 L32 -19 L37 -17 Q28 -18 16 -10Z',RED,2);
    });
    at(0,27+wind*3-blast*4,stun ? .13 : 0,1,1,()=>{
      path('M-32 -8 L31 -8 L23 11 Q0 19 -23 11Z',metal,3);
      box(-31,-9,62,7,3,'#cd7038',2);
      pair(()=>{disk(19,5,4,GOLD,1.7);disk(19,5,1.4,INK);});
      const r = 10+3*wind;
      disk(0,6,r+3,metal,2.4);
      disk(0,7,r,'#966333',2); disk(0,7,r-2.5,INK);
      if (wind || blast) {
        disk(0,7,4+wind*3,RED); spark(0,7,3+wind*3+blast*6);
      }
    });
    box(-49,-17,98,10,4,'#693438',2.5);
    pair(sign=>{
      at(18,-11,stun ? .15 : -.13,1,1,()=>{
        disk(0,0,16,'#f1aa4b',2.8); disk(0,0,12.4,INK,1.5);
        disk(0,0,11.4,stun?'#546873':rage?'#b72429':metal);
        if(stun) p.cross(0,0,4);
        else {
          path('M-9 -1 L8 -5 Q6 9 -6 5Z',CREAM,1.2);
          disk(-1,1,3.8,INK);disk(-2,0,1.3,'#fff');
          line('M-9 -4 L8 -8',INK,3.2);
        }
        line('M-9 -10 Q-5 -14 2 -13',CREAM,1.8);
      });
      at(0,6,(stun ? .48 : -.09-wind*.16)+.04*Math.sin(t*4+sign),1,1,()=>{
        path('M0 0 Q8 -8 21 0 C37 8 45 2 40 -5 C52 0 46 19 24 16 Q8 17 0 9Z','#4d2531',3.1);
        path('M2 5 Q15 -1 22 5 Q35 10 43 4 Q35 16 21 11Z','#9b5038',0);
        line('M9 4 Q14 3 20 6','#e5a76d',1.7);
      });
    });
    oval(0,0,8,7,'#ec8350',2.2); oval(-2,-2,3,1.6,'#ffdfa0');
  }

  // A single side-facing eye, hinged jaw and lantern give the angler a very
  // different profile from the front-facing machines.
  function deepDebt(p,s) {
    const { c, path, line, at, oval, disk, tint, spark, light } = p;
    const { t, wind, blast, rage, stun } = s;
    const glow = stun ? '#95acb0' : rage ? '#ff8986' : '#6affef';
    const scales = tint(-39,37,stun?'#87939d':'#25c6c4','#145482','#302758','#76366f');
    const web = tint(-31,29,glow,rage?'#d5325e':'#1096ac','#604184');
    const jaw = stun ? .13 : .08 + .035*Math.sin(t*3.6) + .14*Number(rage) + .27*wind - .16*blast;
    at(37,3,stun ? .43 : .2*Math.sin(t*4.3),1,.92+.16*wind,()=>{
      path('M-9 0 C9 -14 21 -27 39 -25 Q30 -11 36 -6 L30 0 L38 9 Q33 16 39 28 C16 24 14 12 -9 0Z',web,3.2);
      line('M2 0 L31 -19 M3 0 L28 -5 M2 1 L31 11 M1 1 L28 19','#322c54',2);
      line('M23 -21 L35 -23 M23 19 L34 24',glow,2.5);
    });
    at(10,-24,-.1-.09*wind,1,stun ? .52 : 1+.25*wind,()=>{
      path('M-25 4 Q-15 -16 -4 -21 L1 -13 L13 -22 L14 -11 L27 -16 L25 -6 L38 -8 L32 11Z',web,3);
      line('M-3 -15 L-9 1 M11 -15 L5 -1 M23 -10 L18 3',INK,1.9);
    });
    // The mouth chamber remains behind both plates as they separate.
    const lipX=19-61*Math.cos(jaw),lipY=17+61*Math.sin(jaw);
    c.beginPath();c.moveTo(-42,-9);c.lineTo(15,-6);c.lineTo(24,22);
    c.quadraticCurveTo(8,39,lipX,lipY+3);
    c.quadraticCurveTo(-28,12,-42,-9);
    c.fillStyle='#481536';c.fill();c.strokeStyle=INK;c.lineWidth=2.5;c.stroke();
    path('M-30 2 Q-2 14 12 1 L19 18 Q5 34 -29 26 Q-21 15 -30 2Z','#1a1129',0);
    oval(-6,20,15,6,'#a82957',0,-.2);
    if(wind||blast) {
      light(-14,12,19,glow); disk(-14,12,3+6*wind+blast*6,glow); spark(-14,12,4+wind*3);
    }
    at(19,16,-jaw,1,1,()=>{
      for (const [x, y, n] of [[-57,2,18],[-48,7,11],[-39,9,12],[-29,8,9],[-20,6,10],[-12,3,8]]) {
        at(x,y,.16,.88,n/12,()=>path('M-5 4 L-1 -12 Q1 -3 5 4Z',CREAM,1.4));
      }
      path('M-63 -1 Q-30 15 3 -3 L16 5 Q0 33 -34 24 Q-54 20 -63 -1Z',scales,3.2);
      line('M-59 3 Q-31 19 6 1',glow,3.4);
      line('M-47 14 Q-35 22 -20 21','#bf7daa',2);
    });
    for(const [x,y,n] of [[-38,-8,18],[-28,-7,12],[-18,-8,14],[-8,-7,10],[1,-8,13],[10,-5,10]]) {
      at(x,y,-.16,1,n/15,()=>path('M-5 -2 L-1 15 Q3 11 5 -2Z',CREAM,1.6));
    }
    path('M-49 -7 C-43 -22 -26 -35 -8 -37 C22 -42 42 -17 49 0 Q40 31 15 34 Q27 11 7 -4 Q-18 -2 -49 -7Z',
      scales,3.4);
    line('M-43 -10 Q-21 -6 8 -7 Q21 -2 22 12',glow,3);
    line('M-10 -34 Q11 -36 24 -23','#88fcf1',2.6);
    for(let i=0;i<3;i++) at(13+i*6,-20+i*4,-.09,1,1,()=>{
      line('M0 0 Q8 7 3 15',INK,2.6);
      line('M2 1 Q9 8 5 14','#5598c8',1.3);
    });
    at(28,3,stun ? .8 : .09+.17*Math.sin(t*5)-.44*wind,1,1,()=>{
      path('M-5 -5 Q9 -7 27 2 L18 8 L24 18 L12 16 L14 24 Q-3 22 -5 -5Z',web,2.7);
      line('M0 0 L17 3 M1 2 L16 12 M0 3 L10 17','#31416d',1.7);
    });
    for(const [x,y,r] of [[35,-5,2.8],[26,-17,2.2],[18,-25,2.2],[8,-29,2.4],[4,-13,1.9],
      [-1,-30,1.5],[24,26,2.1],[16,23,1.6]]) disk(x,y,r,glow,1.2);
    at(-15,-21,0,1,1,()=>{
      disk(0,0,14,INK,1.5); disk(0,0,11.5,stun?'#94adb2':rage?'#ec343e':'#ffb645',1);
      if(stun) p.cross(0,0,5,INK);
      else {
        disk(-3,1,8-wind*2,INK); disk(-5,-2,2.8,CREAM); disk(0,3,1.2,CREAM);
        at(0,-11,wind*.28+Number(rage)*.13,1,1,()=>{
          path('M-14 8 Q-9 -4 12 -8 L9 -2 Q-3 0 -14 8Z',glow,2.5);
        });
      }
    });
    // Flexing the stalk moves both the luminous bulb and its halo.
    at(-6,-34,stun?-.61:.07*Math.sin(t*3)-wind*.15,1,1,()=>{
      const hook='M0 0 C-17 -34 -51 -27 -49 -1';
      line(hook,INK,6.4); line(hook,glow,2.9);
      const r = stun ? 6 : 9 + .8*Math.sin(t*5) + wind*3;
      if(!stun) light(-49,1,23+8*wind,glow);
      disk(-49,1,r,glow,2.3); disk(-49,1,r*.56,CREAM);
      if(!stun) spark(-52,-2,5,'#fff');
    });
  }

  // Solar feathers pivot independently around a gear at the wing root.
  // The neck stays clear of the silhouette of the left wing at full spread.
  function goldenGoose(p,s) {
    const { path, line, pair, at, oval, disk, tint, spark, light } = p;
    const { t, wind, blast, rage, stun } = s;
    const gold = tint(-40,37,stun?'#a0a1a1':'#ffeb8b','#ffcd49','#c77718','#ffeb91');
    const wing = tint(-31,27,'#fff4b8','#e49a26','#ae4c20');
    const steel = tint(-9,12,'#658bb1','#22395a','#132139');
    const panel = stun?'#556675':rage?'#ba3041':'#286fb2';
    const flap = stun ? .58 : .12*Math.sin(t*3.5)-.21*wind+.23*blast;
    function orbit(front) {
      for(let i=0;i<3;i++) {
        const a = t*1.8+i*TAU/3+.48;
        if((Math.sin(a)>0)!==front) continue;
        at(Math.cos(a)*59,20+22*Math.sin(a),a*.9,.54+.46*Math.abs(Math.cos(2*a)),1,()=>{
          disk(0,0,8,'#f49b28',2.4); disk(0,0,5.2,CREAM,1.4,'#9b4c23');
          path('M0 -5 L3 0 L0 5 L-3 0Z','#b85917',0);
        });
      }
    }
    orbit(false);
    pair(side=>{
      at(16,8,flap+(side<0 ? .31 : -.05),side<0 ? .86 : 1,1,()=>{
        path('M-1 4 Q22 0 38 -22 L53 -52 L57 -30 L38 9 L11 16Z',wing,3.3);
        for(let j=0;j<3;j++) {
          at(4+j*1,4+j*4,-.9+j*.38+j*.07*wind,1-j*.07,1,()=>{
            path('M0 -5 L44 -13 L58 -6 L46 4 L2 8Z',wing,2.4);
            path('M8 -4 L44 -9 L48 -5 L42 1 L8 4Z',panel,1.6);
            line('M16 -5 L16 3 M25 -6 L25 2 M34 -7 L34 1 M9 0 L44 -5',
              rage?'#ffad79':'#95d9ff',1);
            line('M46 -10 L54 -6',CREAM,1.8);
          });
        }
        disk(3,4,12,steel,2.6);disk(3,4,7,GOLD,1.4);disk(3,4,3,INK);
      });
    });
    // Articulated tail and brass chest plates surround the power core.
    path('M20 13 L49 -2 L44 10 L52 9 Q36 31 13 34Z',gold,2.7);
    path('M-32 3 Q-9 -10 13 0 Q30 8 38 15 Q29 44 -6 40 Q-39 37 -32 3Z',gold,3.5);
    path('M-28 22 Q5 46 32 19 Q25 39 -4 40 Q-25 37 -28 22Z','#be7024',1.6);
    at(-19,8,stun?-.33:-.1+blast*.27-.11*wind,1,1,()=>{
      // Curved mechanical neck with overlapping collar plates.
      path('M-10 15 C-32 -12 9 -14 1 -33 L19 -36 C29 -6 -7 -7 9 10 Q5 23 -10 15Z',gold,3);
      line('M-8 9 C-19 -10 11 -11 7 -29',CREAM,3.3);
      line('M-11 3 Q-3 5 6 1 M-9 -6 Q-1 -2 6 -5 M-2 -13 Q3 -10 10 -12 M5 -19 Q12 -16 16 -18','#75492b',1.9);
      at(4,-40,stun?-.29:wind*.2,1,1,()=>{
        if(rage) {
          path('M4 -11 Q17 -27 38 -14 L28 -10 L38 -6 Q24 -1 11 -5Z','#e63b30',2.7);
          line('M13 -11 L27 -13','#ffc24c',2);
        }
        // Crescent crest and the two halves of a metal bill.
        path('M-7 -10 L-8 -22 L0 -17 L9 -27 L11 -15 L22 -19 L14 -5Z',gold,2.8);
        path('M-14 -4 Q-27 6 -39 4 Q-35 13 -12 10Z','#d56024',2.6);
        at(-13,8,-.05-wind*.32-.32*Number(stun),1,1,()=>{
          path('M1 -1 L-23 1 Q-13 8 4 6Z','#ff9526',2.2);
        });
        path('M-15 9 C-19 -10 -9 -18 7 -14 Q27 -9 18 9 L11 16 L-4 14Z',gold,3.2);
        path('M6 -8 L28 -6 L16 3 L8 5Z',steel,2);
        disk(-2,-1,10,INK,1.6); disk(-2,-1,7,stun?'#516277':'#e00b31',1.1);
        if(stun) p.cross(-2,-1,4);
        else {
          light(-2,-1,15,RED); disk(-3,-1,3.5,CREAM);
          line('M-12 -3 L-5 -1 M1 -1 L7 -1 M-2 -10 L-2 -5 M-2 3 L-2 8','#ffdd99',1);
        }
        line('M-14 -6 L10 -13','#3e2230',3.1);
        line('M-30 6 L-23 4','#ffd37a',1.7);
        disk(-20,5,1.3,INK);
      });
    });
    path('M-14 9 L-21 0 L-2 5 L12 -3 L30 -1 L20 11 L22 21 L5 34 L-13 23Z',gold,2.5);
    at(3,17,t*.5,1,1,()=>{
      disk(0,0,14,steel,2.6);
      for(let i=0;i<6;i++) at(0,0,i*TAU/6,1,1,()=>line('M0 -10 L0 -13',GOLD,2));
      disk(0,0,7.5,stun?'#456':rage?RED:'#72e3eb',2);
      spark(0,0,5+wind*3+blast*4);
    });
    orbit(true);
  }

  // Tiny emblems ride the real wave's outer edge. The collision ring, its
  // dashed warning and the double rim remain visible under every emblem.
  const marks = {
    lantern:['M-6 0 L0 -7 L6 0 L0 3Z','#ffcc51'],
    gale:['M-8 1 L0 -6 L8 1 L0 -1Z','#fff2dc'],
    abyss:['M-6 1 Q-3 -6 5 -8 L6 1Z','#67fafa'],
    eclipse:['M-7 2 L-7 -4 L-2 -4 L0 -8 L2 -4 L7 -4 L7 2 L0 -1Z','#ffed85']
  };
  function wave(p,e,r,echo) {
    if (!(r > 65)) return;
    const a=e.action, [mark,color]=marks[e.style];
    for (let i=0;i<6;i++) {
      const angle=(i+(echo ? .5 : 0))*TAU/6;
      const radius=r+(echo?9:4);
      const x=a.x+Math.sin(angle)*radius, y=a.y-Math.cos(angle)*radius;
      if(x<18 || x>(window.HH_DATA?.WORLD_W || 420)-18 || y<36) continue;
      p.at(x,y,angle,1,1,()=>p.path(mark,color,2));
    }
  }

  function draw(c,e,time=0) {
    if (!e || e.type!=='dragon' || !has(painters,e.style)) return false;
    if (e.dead) return true;
    const p=pen(c);
    p.contrast=!!window.HH_ACCESS?.highContrast;
    const still=!!window.HH_ACCESS?.reduceMotion;
    const stun=e.stun>0, rage=!!e.enraged && !stun;
    const t=still?0:time*(rage?1.45:1);
    const a=!stun && e.action;
    const wind=a && a.age<0 ? (still ? .85 : Math.max(.06,1+a.age/.75)) : 0;
    const age=a && a.age>=0 ? a.age-(rage && a.age>=.5 ? .5 : 0) : 2;
    const blast=age<.24 ? (still?1:1-age/.24) : 0;
    c.save();
    c.lineJoin='round'; c.lineCap='round';
    if(a && !e.preview) { wave(p,e,a.r,false); wave(p,e,a.r2,true); }
    c.translate(e.x,e.y);
    if(e.preview) {
      const scale=e.style==='eclipse' ? .73 : e.style==='lantern' ? .77 : .8;
      c.scale(scale,scale);
    }
    else {
      p.oval(0,42,48,10,'#0f132742');
      p.oval(0,43,36,7,'#0c101935');
    }
    if (wind || rage) p.light(0,0,68,wind?'#ffca37':'#ff4b32');
    const lean=stun ? .085+.05*Math.sin(t*14) : .025*Math.sin(t*3.1);
    p.at(0,stun?4:2*Math.sin(3*t)-wind*3+blast*3,lean,1,1,()=>{
      painters[e.style](p,{t,wind,blast,rage,stun});
    });
    if(stun) {
      for(let i=0;i<3;i++) {
        const angle=t*3.4+i*TAU/3;
        const x=29*Math.cos(angle), y=-51+7*Math.sin(angle);
        p.spark(x,y,8,INK);p.spark(x,y,5,GOLD);
      }
    }
    c.restore();
    return true;
  }
  function showcase(c,levelId,x,y,size,time=0,pose='idle') {
    if(!has(styles,levelId)) return false;
    c.save(); c.translate(x,y); c.scale(size/136,size/136);
    draw(c,{
      type:'dragon',style:styles[levelId],x:0,y:0,preview:true,
      enraged:pose==='rage',stun:pose==='stun'?1:0,
      action:pose==='windup'?{age:-.13}:pose==='fire'?{age:.02}:null
    },time);
    c.restore();
    return true;
  }
  return { draw, showcase };
})();
