/* An original, procedural motion study for the cover, independent of the
   benchmark data. Coordinates are in metres, with y up and z towards us. */
(() => {
  'use strict';
  const canvas = document.querySelector('#motion-study');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const demo = document.querySelector('.demo');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {cos, sin, PI, sqrt, hypot} = Math;
  const tau = PI * 2;
  const W = 900, H = 430;
  let density, yaw, origin, base, scale, s, c, tilt, seed, mode;
  let phase = 0.18, elapsed = 0, last = 0, target = 0, aim = 0, raf;
  let visible = false;
  // Keep each point attached to its own surface throughout the pedal cycle.
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const palette = ['#003366','#004882','#0065a8','#007bc6','#0a96e3','#49b7f1','#95d9ff','#ebfbff'];
  function project(x,y,z) {
    return [origin + scale * (x*c - z*s), base - scale * (y - (x*s + z*c)*tilt)];
  }

  // Illuminated surfaces, with a light wash of stray points behind the rider.
  function dot(x,y,z,tone,r=1) {
    const d = (x*s+z*c);
    const dispersal = random();
    const trail = dispersal < .047 ? random() ** 3 : 0;
    const a = origin + scale * (x*c - z*s) - trail * scale * 1.38;
    const b = base - scale * (y - d*tilt) + trail*scale*(random()-.69)*.39;
    const k = Math.max(0, Math.min(7, Math.floor(tone + random()*1.5)));
    ctx.fillStyle = mode ? (k < 3 ? '#158cd5' : '#70c9ff') : palette[k];
    const size = r*(.68 + random()*.88) * (trail ? .68 : 1) * (scale / 220);
    ctx.fillRect(a, b, size, size);
  }

  // Sample a tapered tube around an arbitrary axis. A rounded profile makes
  // soft transitions at the ends of limbs and the shoulders.
  function tube(a,b,r,R,n,tone=1,round=0,width=1) {
    const [x,y,z] = a;
    const dx = b[0]-x, dy = b[1]-y, dz = b[2]-z;
    const h = hypot(dx,dy) || 1e-6;
    const l = hypot(h,dz);
    const u = -dy/h, v = dx/h;
    const f = -v*dz/l, g = u*dz/l, w = h/l;
    for (let i=0; i<n; i++) {
      const p = random(), angle = random()*tau;
      const radius = (r+(R-r)*p) * (1-round + round*sqrt(4*p*(1-p)));
      const ca = cos(angle), sa = sin(angle);
      const nx = u*ca + f*sa, ny = v*ca + g*sa, nz = w*sa;
      const light = (ny*.82 + nz*.41 - nx*.35) * 2.5;
      dot(x+dx*p+radius*nx, y+dy*p+radius*ny, z+dz*p+radius*nz*width,
          tone + light + (z < -.05 ? -.6 : 0));
    }
  }
  function oval(x,y,z,rx,ry,rz,n,tone=1,angle=0) {
    const dx=cos(angle)*rx, dy=sin(angle)*rx;
    tube([x-dx,y-dy,z],[x+dx,y+dy,z],ry,ry,n,tone,1,rz/ry);
  }
  function line(a,b,color,width) {
    const v=project(...a), u=project(...b);
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.moveTo(...v); ctx.lineTo(...u); ctx.stroke();
  }
  function rim(x,y,z,r,t,n,k) {
    for (let j=0;j<n;j++) {
      const a=random()*tau, b=random()*tau, rad=r+t*cos(b);
      dot(x+rad*cos(a),y+rad*sin(a),z+t*sin(b),k-2*cos(b));
    }
  }
  function wheel(x,p) {
    for (let i=0;i<24;i++) {
      const a=i*tau/24-p*2.48;
      line([x,.34,i%2 ? -.028:.028],[x+.313*cos(a),.34+.313*sin(a),0], '#2476ae80', .57);
    }
    rim(x,.34,0,.33,.012,2350,.46);
    rim(x,.34,0,.308,.009,1320,1.5);
    rim(x,.34,0,.292,.002,550,3.7);
    oval(x,.34,0,.033,.03,.052,190,.1);
  }
  function frame(p) {
    wheel(0,p); wheel(1.025,p);
    const crank=[.409,.27,0], saddle=[.28,.737,0], headset=[.88,.786,0];
    tube(crank,[.21,.967,0],.023,.014,640);
    tube(saddle,headset,.017,.014,500,1.8);
    tube(crank,[.911,.694,0],.032,.023,660,1.6);
    tube([.91,.685,0],[.85,.876,0],.024,.016,210);
    for (const side of [-1,1]) {
      const rear=[0,.34,.04*side];
      tube(rear,saddle,.008,.01,240,1);
      tube(rear,crank,.009,.014,215);
      tube([1.025,.34,.041*side],[.91,.696,0],.01,.019,260);
    }
    tube([.855,.867,0],[.976,.884,0],.016,.014,110);
    tube([.977,.884,-.19],[.977,.884,.19],.014,.014,288);
    oval(.232,.956,0,.132,.018,.068,240,0,-.06);
    rim(.409,.27,.046,.103,.009,490,.5);
    rim(.409,.27,.046,.073,.004,198,1.3);
    rim(0,.34,.046,.052,.015,210,.7);
    line([0,.39,.046],[.409,.373,.046],'#105179',1);
    line([0,.29,.046],[.409,.167,.046],'#105179',1);
    for (const side of [-1,1]) {
      const z=.188*side;
      tube([.975,.885,z],[1.046,.865,z],.014,.015,120);
      tube([1.046,.865,z],[1.042,.789,z],.016,.011,96);
      tube([1.042,.789,z],[.938,.77,z],.014,.012,98);
      tube([1.054,.908,z],[1.046,.857,z],.012,.015,100);
    }
  }
  function leg(side,p) {
    const x = .409 + .17*cos(p), y = .27 - .17*sin(p);
    const z = .115*side;
    const hip=[.236,1.025,.085*side];
    const ankle=[x-.105,y+.097+.032*cos(p+.45),z];
    // Two-link inverse kinematics with the ankle constrained by the pedal.
    const dx = ankle[0]-hip[0], dy = ankle[1]-hip[1], d=hypot(dx,dy);
    const q = sqrt(Math.max(0,.431*.431 - d*d/4))/d;
    const knee = [hip[0]+dx*.5-dy*q,hip[1]+dy*.5+dx*q,z];
    const mid = (a,b,f) => a.map((u,j)=>u+f*(b[j]-u));
    tube([.409,.27,z*.53],[x,y,z*.75],.013,.013,150);
    tube(hip,knee,.099,.054,2450,.65,.34);
    tube(hip,mid(hip,knee,.68),.098,.08,1410,.3);
    oval(...knee,.059,.058,.053,360,1.45);
    tube(knee,ankle,.055,.029,1240,1.62,.19);
    tube(knee,mid(knee,ankle,.69),.073,.043,720,1.94,1);
    tube(mid(knee,ankle,.72),ankle,.04,.032,420,3);
    oval(...ankle,.038,.042,.032,170,.7);
    oval(x-.04,y+.043,z,.133,.038,.05,610,.5,-.21-.26*cos(p+.45));
  }
  function rider(p) {
    const bob=.012*sin(2*p);
    leg(-1,p+PI);
    for (const side of [-1,1]) {
      const shoulder=[.69,1.297+bob,.165*side], elbow=[.778,1.033+bob,.206*side], hand=[1.029,.89,.188*side];
      tube(shoulder,elbow,.067,.045,990,1.36,.18);
      tube(shoulder,[.742,1.139+bob,.202*side],.079,.067,750,2.9);
      oval(...elbow,.047,.05,.046,242,1.24);
      tube(elbow,hand,.046,.024,850,1.4,.16);
      oval(...hand,.056,.035,.037,305,.55,-.62);
    }
    oval(.244,1.039,0,.161,.117,.168,3260,.1,.26);
    tube([.251,1.044,0],[.651,1.31+bob,0],.12,.135,4480,2.5,0,1.24);
    oval(.581,1.26+bob,0,.22,.131,.177,4120,2.74,.41);
    oval(.658,1.304+bob,0,.128,.101,.211,2240,2.28,.41);
    tube([.661,1.314+bob,0],[.822,1.408+bob,0],.081,.061,817,1.22);
    // Jaw, helmet, vents, glasses, nose and chin strap.
    const h=1.433+bob;
    oval(.852,h,0,.105,.127,.087,1770,1.29,-.32);
    oval(.875,h-.048,0,.069,.081,.073,866,1.41,-.48);
    oval(.945,h-.041,0,.026,.018,.021,117,1.4,-.81);
    oval(.879,h-.025,0,.084,.022,.092,518,.04,-.36);
    oval(.827,h+.067,0,.153,.082,.107,1820,2.95,-.25);
    for(let i=-2;i<=2;i++) {
      const z=i*.038;
      oval(.818,h+.135-.008*i*i,z,.087,.006,.011,119,.03,-.22);
    }
    line([.816,h,.087],[.84,h-.107,.054],'#0e3864',1.6);
    leg(1,p);
  }

  function render() {
    ctx.clearRect(0,0,W,H);
    yaw=.49+aim*.18;
    s=sin(yaw); c=cos(yaw); tilt=.122;
    // The fainter positions are earlier poses, viewed from the same angle.
    for (let i=2;i>=0;i--) {
      seed=713;
      mode=i;
      ctx.globalAlpha=[.94,.2,.095][i];
      scale = [211,187,164][i];
      origin = [452,285,135][i];
      base = [353,333,315][i];
      const p=phase-i*2.16;
      frame(p);
      rider(p);
    }
    ctx.globalAlpha=1;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    density = Math.min(3,Math.max(1,rect.width*devicePixelRatio/W*1.18));
    canvas.width=Math.round(W*density);
    canvas.height=Math.round(H*density);
    ctx.setTransform(density,0,0,density,0,0);
    render();
  }
  function run(now) {
    if (now-last >= 1000/25) {
      elapsed = Math.min(.06,(now-last)/1000);
      last = now;
      phase += elapsed * 2.12;
      aim += (target-aim)*.09;
      render();
    }
    raf=requestAnimationFrame(run);
  }
  function sync() {
    cancelAnimationFrame(raf);
    if (visible && !reduced.matches && !document.hidden && demo.querySelector('#motion use').getAttribute('href')==='#pause') {
      last=performance.now();
      raf=requestAnimationFrame(run);
    }
  }
  canvas.addEventListener('pointermove', e=>{
    const rect=canvas.getBoundingClientRect();
    target=2*(e.clientX-rect.left)/rect.width-1;
  });
  canvas.addEventListener('pointerleave',()=>{target=0});
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(sync).observe(demo.querySelector('#motion use'),{attributes:true, attributeFilter:['href']});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
})();
