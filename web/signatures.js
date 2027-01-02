/* Boss attack plans. Every mark is placed at cast time, before the first
   warning frame. Drawing and damage both use the same live shapes. */
'use strict';
window.HH_SIGNATURES = (() => {
  const W = window.HH_DATA.WORLD_W;
  const TAU = 2*Math.PI, HALF = Math.PI/2;
  const INK = '#11182a', PAPER = '#fff6d5', GOLD = '#ffd465', RED = '#f64c39';
  const guides = {
    crimson: {
      name:'Fire Breath',
      counter:'Step sideways out of the fire cone or parry the advancing flames.',
      phase2:'A second cone ignites beside the first.'
    },
    obsidian: {
      name:'Fault Line',
      counter:'Move diagonally off the cracks before the stone spikes rise.',
      phase2:'A vertical fault follows the horizontal slam.'
    },
    cosmic: {
      name:'Gravity Well',
      counter:'Escape through the open arc or dash through the closing ring.',
      phase2:'Two rings collapse in succession.'
    },
    lantern: {
      name:'Jackpot',
      counter:'Step between the marked columns. The falling spiked tokens hurt.',
      phase2:'A second drop targets the gaps between columns.'
    },
    gale: {
      name:'Broadside',
      counter:'Move above or below the cannon lane. Parry when the shell reaches you.',
      phase2:'Two extra shells cross from the opposite wall.'
    },
    abyss: {
      name:'Undertow',
      counter:'Dash out of the jaws. HOLD resists the pull and can parry the bite.',
      phase2:'The current strengthens and a wider bite follows.'
    },
    eclipse: {
      name:'Solar Array',
      counter:'Run ahead of the sweep or dash across the ray as it passes.',
      phase2:'The ray reverses and sweeps back.'
    }
  };
  function guide(style) {
    return Object.prototype.hasOwnProperty.call(guides,style) ? guides[style] : null;
  }
  const clamp = (v,lo,hi) => Math.max(lo,Math.min(v,hi));
  // Find a straight exit at least one player radius clear of the walls.
  // If the player cast from a tight corner, favor the longest clear path.
  function escapeAngle(x,y,height,obstacles) {
    const inward=Math.atan2(height/2-y,W/2-x);
    let best=inward, max=0;
    for(let i=0;i<16;i++) {
      const angle=inward+Math.ceil(i/2)*(i%2?1:-1)*TAU/16;
      const dx=Math.cos(angle),dy=Math.sin(angle);
      let d=8;
      for(;d<=120;d+=8) {
        const px=x+dx*d, py=y+dy*d;
        if(px<31 || px>W-31 || py<35 || py>height-30 ||
          obstacles.some(o => px>o.x-16 && px<o.x+o.w+16 && py>o.y-16 && py<o.y+o.h+16)) break;
      }
      if(d>120) return angle;
      if(d>max) { max=d; best=angle; }
    }
    return best;
  }
  function create(e,p,height,obstacles=[]) {
    const style=e.style, rage=!!e.enraged, x=p.x, y=p.y;
    const aim=Math.atan2(y-e.y,x-e.x);
    const parts=[];
    const add=(delay,duration,settings) => parts.push({x,y,delay,duration,...settings});
    const source={x:e.x,y:e.y};
    switch(style) {
      case 'crimson': {
        const side = Math.cos(aim)*(height/2-y)-Math.sin(aim)*(W/2-x) >= 0 ? 1 : -1;
        add(0,.62,{...source,aim,span:.276});
        if (rage) add(.5,.62,{...source,aim:aim+side*.55,span:.276});
        break;
      }
      case 'obsidian':
        add(0,.36,{vertical:false});
        if (rage) add(.5,.36,{vertical:true});
        break;
      case 'cosmic': {
        const gap=escapeAngle(x,y,height,obstacles);
        add(0,.64,{gap});
        if (rage) add(.5,.64,{gap});
        break;
      }
      case 'lantern':
        // Keep the first column on target even along the walls. A starting
        // lane is never filled by an unmarked token from outside the arena.
        for(const i of [0,-2,2,-1,1]) {
          const column=x+i*48;
          if(column<29 || column>W-29 || (!rage && Math.abs(i)===1)) continue;
          add(i%2 ? .5 : 0,.69,{x:column,start:y-224});
        }
        break;
      case 'gale': {
        const dir=x<W/2 ? -1 : 1;
        add(0,.8,{dir});
        if (rage) {
          for(const sign of [-1,1]) if(y+sign*74>31 && y+sign*74<height-31) {
            add(.48,.7,{y:y+sign*74,dir:-dir});
          }
        }
        break;
      }
      case 'abyss':
        add(.08,.31,{r:42});
        if (rage) add(.64,.34,{r:68});
        break;
      case 'eclipse':
        add(0,.54,{start:aim-.52,turn:1.04,...source});
        if (rage) add(.54,.54,{start:aim+.52,turn:-1.04,...source});
        break;
    }
    return {style,name:guide(style).name,rage,source,parts,height,tx:x,ty:y,resolved:false};
  }

  // A cooldown, stun or a paused menu never advances any internal timers.
  // The director's single simulation clock drives all attack stages.
  function step(move,age,p,dt) {
    let contact=null;
    move.age=age;
    for(const a of move.parts) {
      const elapsed=age-a.delay;
      a.f=clamp(elapsed/a.duration,0,1);
      a.live=elapsed>=0 && elapsed<a.duration;
      const lead=a===move.parts[0] ? .75+a.delay : .75;
      a.warning=elapsed<0 && elapsed>=-lead-.000001;
      a.progress=clamp(1+elapsed/lead,0,1);
      const dx=p.x-a.x,dy=p.y-a.y,d=Math.hypot(dx,dy);
      let inside=false;
      switch(move.style) {
        case 'crimson':
          a.r=a.live ? 42+235*Math.min(1,a.f*2.15) : 277;
          inside=d<a.r && dx*Math.cos(a.aim)+dy*Math.sin(a.aim)>Math.cos(a.span)*d;
          break;
        case 'obsidian':
          inside=Math.abs(a.vertical?dx:dy)<20;
          break;
        case 'cosmic':
          a.r=104*(1-a.f);
          inside=(a.r<14 && d<14) || (Math.abs(d-a.r)<13 &&
            dx*Math.cos(a.gap)+dy*Math.sin(a.gap)<Math.cos(.53)*d);
          break;
        case 'lantern':
          a.y=a.start+352*a.f;
          inside=Math.abs(dx)<23 && Math.hypot(dx,p.y-a.y)<23;
          break;
        case 'gale':
          a.x=a.dir>0 ? 21+(W-42)*a.f : W-21-(W-42)*a.f;
          inside=Math.abs(dy)<24 && Math.hypot(p.x-a.x,dy)<24;
          break;
        case 'abyss':
          // Apply an impulse, never a position change. The engine still
          // resolves walls and dash movement on the next movement pass.
          if (a===move.parts[0] && age<(move.rage ? .64 : .08) && !move.resolved &&
              !p.holding && !(p.dashTimer>0) && d<130 && d>1) {
            const k=(move.rage?470:320)*dt/Math.max(24,d);
            p.vx=(p.vx||0)-dx*k; p.vy=(p.vy||0)-dy*k;
          }
          inside=d<a.r;
          break;
        case 'eclipse': {
          a.angle=a.start+a.turn*a.f;
          const ux=Math.cos(a.angle),uy=Math.sin(a.angle);
          const along=dx*ux+dy*uy;
          inside=along>0 && along<340 && Math.abs(dx*uy-dy*ux)<16;
          break;
        }
      }
      if(a.live && inside && !contact) contact=a;
    }
    return contact;
  }

  function brush(c) {
    const contrast=!!window.HH_ACCESS?.highContrast;
    function fill(color) { c.fillStyle=color; c.fill(); }
    function stroke(color,width) { c.strokeStyle=color; c.lineWidth=width; c.stroke(); }
    function edge(color,width=2) {
      stroke(INK,width+(contrast?5:2));
      if (contrast) stroke('#fff',width+2);
      stroke(color,width);
    }
    function circle(x,y,r,color,border=0) {
      c.beginPath();c.arc(x,y,r,0,TAU);
      if(color) fill(color);
      if(border) stroke(INK,border);
    }
    function line(x,y,x2,y2,color,width=2) {
      c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);stroke(color,width);
    }
    function chevron(x,y,s,color) {
      c.beginPath();c.moveTo(x-s,y-s);c.lineTo(x,y);c.lineTo(x-s,y+s);edge(color,2.4);
    }
    return {c,fill,stroke,edge,circle,line,chevron,still:!!window.HH_ACCESS?.reduceMotion};
  }
  // Local +X points down the lane. The dashed boundary measures the actual
  // center-to-lane distance used by the collision test.
  function lane(b,left,right,width,hot) {
    const {c,edge}=b;
    c.fillStyle=hot?'#fa382e66':'#ff51252e';
    c.fillRect(left,-width,right-left,width*2);
    if(!hot) c.setLineDash([8,6]);
    c.beginPath();
    for(const sign of [-1,1]) { c.moveTo(left,width*sign);c.lineTo(right,width*sign); }
    edge(hot?RED:GOLD,hot?3:2);c.setLineDash([]);
  }
  function wedge(b,start,end,r,hot,color) {
    const {c,edge,fill}=b;
    c.beginPath();c.moveTo(0,0);c.arc(0,0,r,start,end);c.closePath();
    fill(hot?'#ff432bb5':'#ff4f323a');
    if(!hot) c.setLineDash([8,6]);
    edge(color,hot?3:2);c.setLineDash([]);
  }
  function breath(b,a) {
    const {c,fill,stroke,chevron,still}=b;
    c.rotate(a.aim);
    wedge(b,-a.span,a.span,a.r,a.live,a.live?RED:GOLD);
    if(a.live) {
      // A jagged, tapering sheet of fire advancing in the caster's direction.
      c.beginPath();c.moveTo(33,0);
      for(let i=-5;i<=5;i++) {
        const angle=a.span*i/6;
        const r=a.r*(i%2 ? .91 : .68)+ (still?0:6*Math.sin(27*a.f+i));
        c.lineTo(r*Math.cos(angle),r*Math.sin(angle));
      }
      c.closePath();fill('#ffab28');stroke('#ffe589',2.4);
      c.beginPath();c.moveTo(34,-7);c.lineTo(.8*a.r,0);c.lineTo(34,7);fill(PAPER);
      for(let i=0;i<8;i++) {
        const q=still ? .18+i*.09 : (a.f*1.8+i*.37)%1;
        const x=36+(a.r-36)*q,y=x*(i%2?1:-1)*(.17+.06*Math.sin(i*4));
        b.line(x-5,y*.95,x,y,PAPER,2.3);
      }
    } else {
      for(let i=0;i<3;i++) chevron(94+58*i+(still?0:26*a.progress),0,9,GOLD);
    }
  }
  function fault(b,a,m) {
    const {c,fill,stroke,edge,still}=b;
    if(a.vertical) c.rotate(HALF);
    const origin=a.vertical?a.y:a.x;
    const left=16-origin,right=(a.vertical?m.height:W)-16-origin;
    lane(b,left,right,20,a.live);
    c.beginPath(); c.moveTo(left,0);
    for(let i=left,j=0;i<=right;i+=13,j++) c.lineTo(i,j%2?6:-6);
    edge(a.live?PAPER:'#ff9d52',a.live?4:2);
    const h=a.live?(still?20:9+11*Math.sin(a.f*Math.PI)):4+a.progress*3;
    for(let x=left+12,i=0;x<right;x+=32,i++) {
      const y=(i%2?1:-1)*h;
      c.beginPath();c.moveTo(x-11,0);c.lineTo(x+4,y);c.lineTo(x+13,0);c.lineTo(x+1,-y*.33);c.closePath();
      fill(a.live?'#7294a3':INK);stroke(INK,2);
      b.line(x-8,0,x+4,y*.86,a.live?'#83fff1':GOLD,2.3);
    }
  }
  function gravity(b,a) {
    const {c,edge,still,chevron,circle}=b;
    c.rotate(a.gap);
    if (!a.live) c.setLineDash([8,6]);
    // Keep the opening unpainted so the escape route remains legible.
    c.beginPath(); c.arc(0,0,Math.max(2,a.r),.53,TAU-.53);
    if(a.live) {
      b.stroke('#ad65e777',23);
      edge('#8d4ee2',7); b.stroke(PAPER,1.8);
    } else edge('#ffb872',2.8);
    c.setLineDash([]);
    if(a.r<14) circle(0,0,14,'#ffe8ae',2.2);
    else {
      chevron(a.r,0,9,'#88ffdf');
      for(let j=-2;j<=2;j++) {
        c.save();c.rotate(Math.PI+j*.94);
        const d=a.r+(a.live?0:still?12:20*(1-a.progress));
        circle(d,0,a.live?5:3,j%2?'#93f2fc':'#fa9fe3',1.5);
        if(!a.live) { chevron(d-12,0,-6,PAPER); chevron(d-23,0,-5,GOLD); }
        c.restore();
      }
    }
  }
  function jackpot(b,a) {
    const {c,fill,stroke,line,circle,chevron,still}=b;
    if(!a.live) {
      c.save(); c.rotate(HALF);lane(b,0,352,23,false);
      for(let j=0;j<4;j++) chevron(39+j*76+(still?0:26*a.progress),0,7,GOLD);
      c.restore();
    }
    c.save();
    if(!still && a.live) c.rotate(TAU*a.f);
    c.beginPath();
    for(let i=0;i<16;i++) {
      const angle=i*TAU/16,r=i%2?14:21;
      c.lineTo(r*Math.sin(angle),r*Math.cos(angle));
    }
    c.closePath();fill(RED);stroke(INK,2.3);
    circle(0,0,13,GOLD,2);circle(0,0,10,'#a7302f',1.3);
    line(-5,-5,5,-5,PAPER,3.6);line(5,-5,-1,6,PAPER,3.6);
    c.restore();
  }
  function broadside(b,a) {
    const {c,fill,stroke,line,circle,chevron,still}=b;
    c.scale(a.dir,1);
    if(!a.live) {
      lane(b,0,W-42,24,false);
      for(let i=0;i<5;i++) chevron(56+65*i+(still?0:34*a.progress),0,7,GOLD);
      c.fillStyle='#334863';c.fillRect(-18,-15,42,30);c.strokeStyle=INK;c.lineWidth=3;c.strokeRect(-18,-15,42,30);
      line(16,-16,16,16,GOLD,5);circle(1,0,6,GOLD,2);
    } else {
      c.beginPath();c.moveTo(-8,-10);c.lineTo(-42,-12);c.lineTo(-33,-4);c.lineTo(-64,0);
      c.lineTo(-33,4);c.lineTo(-42,12);c.lineTo(-8,10);c.closePath();fill('#ff8c32');stroke(INK,2);
      line(-42,0,-14,0,PAPER,4);
      circle(0,0,15,'#223958',2.7);
      circle(2,-4,8,'#50657b');circle(5,-7,3,PAPER);
      line(-4,4,7,4,RED,4);
    }
  }
  function undertow(b,a,m) {
    const {c,circle,edge,line,fill,stroke,still}=b;
    const r=a.r, pulse=still?0:Math.sin(a.f*Math.PI);
    c.beginPath();c.moveTo(m.source.x-a.x,m.source.y-a.y);c.quadraticCurveTo(62,-61,0,0);
    b.stroke(INK,4);b.stroke('#85e8f6',1.7);
    circle(0,0,r,a.live?'#391940c9':'#5bd9be38');
    if(!a.live) c.setLineDash([7,5]);
    edge(a.live?RED:'#76ffd8',3);c.setLineDash([]);
    if(!a.live) {
      circle(0,0,9,'#e1ffee',2.3);
      for(let i=0;i<8;i++) {
        c.rotate(TAU/8);const x=r+11+(still?0:(1-a.progress)*33);
        b.chevron(x,0,-7,'#89ffed');
      }
    }
    for(const sign of [-1,1]) {
      const size=a.live ? .6+.29*pulse : .18+.16*a.progress;
      for(let i=-2;i<=2;i++) {
        const x=i*r*.32,y=sign*Math.sqrt(r*r-x*x);
        c.beginPath(); c.moveTo(x-r*.14,y); c.lineTo(x,y*(1-size)); c.lineTo(x+r*.14,y);
        c.closePath();fill(PAPER);stroke(INK,1.8);
      }
      if(a.live) line(-r*.5,sign*3,r*.5,sign*3,'#fe8a79',1.8);
    }
  }
  function solar(b,a) {
    const {c,edge,line,circle,chevron,still}=b;
    c.rotate(a.angle);
    const sign=Math.sign(a.turn);
    if(!a.live) {
      c.beginPath();c.moveTo(0,0);c.arc(0,0,340,0,a.turn,sign<0);c.closePath();b.fill('#fb6e3633');
      c.beginPath();c.moveTo(45,0);c.lineTo(340,0);c.setLineDash([9,6]);edge(RED,3);c.setLineDash([]);
      for(const r of [142,228]) {
        c.beginPath();c.arc(0,0,r,0,a.turn,sign<0);edge(GOLD,2);
        c.save();
        c.rotate(sign*(still ? .45 : a.progress*.85));c.translate(r,0);c.rotate(sign*HALF);chevron(8,0,8,PAPER);
        c.restore();
      }
    } else {
      c.beginPath();c.moveTo(44,0);c.lineTo(340,0);
      b.stroke('#ff4d4270',32);edge(RED,8);b.stroke(PAPER,3);
      for(let x=78+(still?0:32*a.f);x<340;x+=62) {
        circle(x,0,6,GOLD,1.5);line(x,-9,x,9,PAPER,2);
      }
    }
  }
  const renderers={
    crimson:breath,obsidian:fault,cosmic:gravity,lantern:jackpot,gale:broadside,abyss:undertow,eclipse:solar
  };
  function draw(c,move) {
    const b=brush(c);
    c.save();c.lineCap=c.lineJoin='round';
    c.beginPath();c.rect(16,16,W-32,move.height-32);c.clip();
    // Later warnings sit behind the current attack, never on top of it.
    for(let i=move.parts.length-1;i>=0;i--) {
      const a=move.parts[i];
      if(!a.live && !a.warning) continue;
      c.save();c.translate(a.x,a.y);
      renderers[move.style](b,a,move);
      c.restore();
    }
    c.restore();
  }
  return { guide, create, step, draw };
})();
