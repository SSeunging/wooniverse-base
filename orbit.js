/* Tangential initial velocity in an inverse-square field.
   r is in Earth radii; speeds are km/s; times are seconds. */
(() => {
  'use strict';
  const R = 6371, K = 398600 / R, tau = Math.PI * 2;
  const goals = [
    '위성의 출발 거리와 속력을 바꿔 보세요. 지구에 가까워질수록 속력이 어떻게 변하나요?',
    '지구 중심에서 1.90~2.10 R 사이를 유지하며 한 바퀴 돌아 보세요.',
    '지구 중심에서 가장 먼 지점(원지점)의 거리가 3.85~4.15 R인 궤도를 만드세요.',
    '가장 가까운 지점(근지점)의 거리를 2.40~2.60 R, 공전 주기를 11.75~12.25시간으로 맞추세요.'
  ];
  const tips = [
    '보라색 점선은 예상 경로입니다. 속력을 더 높여 탈출 궤도도 찾아보세요.',
    '중력이 원운동에 필요한 구심력이 되려면 속력은 얼마여야 할까요?',
    '출발점이 근지점일 때, 출발 속력을 높이면 원지점이 더 멀어져요.',
    '먼저 근지점에서 출발하도록 거리를 정하세요. 타원의 긴반지름이 클수록 주기가 길어져요.'
  ];
  const within = (x, lo, hi) => x >= lo - 1e-10 && x <= hi + 1e-10;
  function solve(s,v) {
    const q = s*v*v/K, h = s*v, b = q-1, p = s*q;
    const radius = t => p/(1+b*Math.cos(t));
    const near = p/(1+Math.abs(b)), far = b >= 1 ? Infinity : p/(1-Math.abs(b));
    const crash = near <= 1, outside = far > 9;
    const end = (crash || outside) ? Math.acos((p/(crash ? 1 : 9)-1)/b) : tau;
    const period = tau*R*Math.sqrt(((near+far)/2)**3/K)/3600;
    const achieved = !crash && !outside && [
      false, within(near,1.9,2.1) && within(far,1.9,2.1),
      within(far,3.85,4.15), within(near,2.4,2.6) && within(period,11.75,12.25)
    ];
    function point(t) {
      const r = radius(t), c = Math.cos(t), n = Math.sin(t);
      return {t, r, x:r*c, y:r*n, vx:-K*n/h, vy:K*(c+b)/h};
    }
    // Sample equal angles and integrate dt/dθ = Rr²/(sv) for areal motion.
    let dt = end/800, path = [point(0)], times = [0];
    for (let i=1; i<=800; i++) {
      path.push(point(i*dt));
      times.push(times[i-1]+R*dt/(6*h)*(path[i-1].r**2 + 4*radius((i-.5)*dt)**2 + path[i].r**2));
    }
    function current(f) {
      let low=0, high=800, time=times[800]*f;
      while (high-low>1) {
        const mid=(high+low)>>1;
        if(times[mid]<=time) low=mid;
        else high=mid;
      }
      return {...point(dt*(low+(time-times[low])/(times[high]-times[low]))), low, time};
    }
    return {s,v,near,far,period,crash,outside,achieved,path,current,b};
  }

  // Original procedural globe. The lit hemisphere has cloud and terrain noise.
  let globe;
  function makeGlobe() {
    const n=256, c=document.createElement('canvas');
    c.width=c.height=n;
    const g=c.getContext('2d'), image=g.createImageData(n,n), data=image.data;
    let seed=16;
    const map=Array.from({length:65536},()=> (seed=seed*16807%2147483647)/2147483647);
    const mix=(a,b,t)=>a+(b-a)*t;
    function noise(x,y) {
      const i=Math.floor(x), j=Math.floor(y), f=x-i, v=y-j;
      const a=(i+256*j)&65535;
      return mix(mix(map[a],map[(a+1)&65535],f),mix(map[(a+256)&65535],map[(a+257)&65535],f),v);
    }
    function terrain(u,v) {
      let x=0,w=.5;
      for(let k=0;k<7;k++,w*=.53,u*=2.03,v*=2.03) x+=noise(u,v)*w;
      return x;
    }
    for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
      const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1,r=Math.hypot(x,y);
      if(r>1) continue;
      const z=Math.sqrt(1-r*r), u=Math.atan2(x,z), v=Math.asin(y);
      const h=terrain(u*4+40, v*4+3);
      const col=h>.55 ? [69,172,136] : h>.536 ? [46,165,189] : [24,107,191];
      const cloud=Math.max(0,Math.min(.95,(terrain(u*5+v*3,v*11+Math.sin(3*u))+Math.abs(y)**9*.45-.56)*5));
      const light=Math.max(0,-x*.74-y*.4+z*.48);
      const rim=(1-z)**2*(.20+1.8*light);
      const idx=4*(i+j*n);
      for(let k=0;k<3;k++) data[idx+k]=[7,13,37][k]+mix(col[k],248,cloud)*(.035+light**.65)+[65,220,255][k]*rim;
      data[idx+3]=Math.min(1,(1-r)*n/2)*255;
    }
    g.putImageData(image,0,0);
    return c;
  }
  const style=`
    .orbit-sim{color:#f4f3ff;font-size:15px;line-height:1.5;word-break:keep-all}
    .orbit-sim *{box-sizing:border-box}
    .orbit-sim .orb-goal{margin:0 0 12px;font-weight:700;font-size:16px}
    .orbit-sim .orb-goal b{color:#c3b2ff;margin-right:10px}
    .orbit-sim .orb-grid{display:grid;grid-template-columns:1.7fr minmax(305px,1fr);gap:14px}
    .orbit-sim .orb-view,.orbit-sim .orb-panel{min-width:0;border:1px solid #394264;border-radius:18px;overflow:hidden}
    .orbit-sim .orb-view{background:radial-gradient(ellipse at 8% 22%,#252752,transparent 49%),radial-gradient(ellipse at 82% 79%,#151a40,transparent 55%),#060c1e;display:flex;flex-direction:column}
    .orbit-sim .orb-panel{padding:18px;background:#111930;display:flex;flex-direction:column;gap:14px}
    .orbit-sim .orb-map{flex:1;position:relative;min-height:295px}
    .orbit-sim canvas{display:block;position:absolute;width:100%;height:100%;inset:0}
    .orbit-sim .orb-key,.orbit-sim .orb-data{display:flex;align-items:center;color:#bdc9e6;font-size:13px}
    .orbit-sim .orb-key{gap:10px;flex-wrap:wrap;padding:10px 14px 0}
    .orbit-sim .orb-key span:last-child{margin-left:auto}
    .orbit-sim .orb-data{background:#101930;padding:9px 2px;border-top:1px solid #394264;text-align:center}
    .orbit-sim .orb-data span{flex:1}
    .orbit-sim .orb-data span+span{border-left:1px solid #374262}
    .orbit-sim .orb-data b{display:block;font-variant-numeric:tabular-nums;color:white;font-size:17px}
    .orbit-sim .orb-head,.orbit-sim .orb-row{display:flex;align-items:center;gap:8px;justify-content:space-between}
    .orbit-sim .orb-head label{font-weight:600}
    .orbit-sim output{color:#c6b9ff;font-weight:700;font-variant-numeric:tabular-nums}
    .orbit-sim input[type=range]{min-width:0;flex:1;width:100%;accent-color:#ac98ff;height:31px;margin:0;cursor:pointer}
    .orbit-sim input:disabled{cursor:default}
    .orbit-sim button{border:1px solid #485378;border-radius:10px;background:#232d50;font:inherit;color:white;font-weight:600;cursor:pointer;padding:0 12px;height:42px}
    .orbit-sim .orb-step{height:34px;width:36px;padding:0;font-size:19px}
    .orbit-sim .orb-main{flex:1;background:#b5a2ff;color:#1a1638;border:none;font-weight:800}
    .orbit-sim button:hover{filter:brightness(1.15)}
    .orbit-sim :focus-visible{outline:3px solid #80f5d9;outline-offset:2px}
    .orbit-sim .orb-note{padding:12px;background:#1c2344;border-radius:12px;font-size:14px;flex:1;color:#d6dfff}
    .orbit-sim .orb-note b{color:#d4c6ff;display:block;margin-bottom:4px}
    .orbit-sim details{color:#c4cfee;padding:12px 0 4px;font-size:14px}
    .orbit-sim summary{cursor:pointer;font-weight:600;color:#dbd4ff}
    .orbit-sim details p{margin:8px 0}
    @media(max-width:740px){
      .orbit-sim .orb-grid{grid-template-columns:1fr;gap:9px}
      .orbit-sim .orb-map{min-height:220px}
      .orbit-sim .orb-panel{padding:12px;gap:8px}
      .orbit-sim .orb-key{font-size:12px;padding:8px 8px 0;gap:6px}
      .orbit-sim .orb-data{font-size:12px;padding:6px 0}
      .orbit-sim .orb-data b,.orbit-sim .orb-goal{font-size:14px}
    }`;
  window.labs.orbit=function(host,stage,win){
    const fixed=stage===1||stage===2;
    const initS=stage===2?1.5:2, initV=[6.2,5,7,5.6][stage];
    host.innerHTML=`<style>${style}</style><div class="orbit-sim">
      <p class="orb-goal"><b>${stage?'목표':'탐구'}</b>${goals[stage]}</p>
      <div class="orb-grid"><div class="orb-view">
        <div class="orb-key"><span style="color:#71efe2">→ 속도</span><span style="color:#ffbc75">→ 중력</span>
          ${stage?'<span style="color:#c8b6ff">◌ 목표 거리</span>':''}<span>R = 지구 반지름</span></div>
        <div class="orb-map"><canvas aria-label="지구 중심을 향하는 중력과 궤도의 접선 방향 속도를 나타낸 위성 운동"></canvas></div>
        <div class="orb-data"><span>중심 거리<b></b></span><span>속력<b></b></span><span>경과 시간<b></b></span></div>
      </div><div class="orb-panel">
        <div><div class="orb-head"><label for="orb-radius">출발 거리${fixed?' (고정)':''}</label><output for="orb-radius"></output></div>
        <input type="range" id="orb-radius" min="1.4" max="4" step="0.1" value="${initS}" ${fixed?'disabled':''}></div>
        <div><div class="orb-head"><label for="orb-speed">출발 속력</label><output for="orb-speed"></output></div>
        <div class="orb-row"><button type="button" class="orb-step" aria-label="속력 0.01 줄이기">−</button>
        <input type="range" id="orb-speed" min="2" max="10" step="0.01" value="${initV}">
        <button type="button" class="orb-step" aria-label="속력 0.01 높이기">+</button></div></div>
        <div class="orb-row"><button type="button" class="orb-main"></button><button type="button" class="orb-second"></button></div>
        <div class="orb-note" role="status"></div>
      </div></div>
      <details><summary>궤도 계산과 관측 방법</summary>
        <p>모든 거리는 지구 중심에서 잽니다. 위성은 출발할 때 반지름에 수직으로 움직입니다. 지구의 중력만 작용하며 대기 저항과 지구의 운동은 무시합니다. 화살표는 방향만 표시합니다.</p>
        <p>중심 거리 r에서 원 궤도 속력은 √(GM/r), 탈출 속력은 √(2GM/r)입니다. 타원 궤도에서 긴반지름 a는 근지점 거리와 원지점 거리의 평균입니다. 속력 v와 주기 T는 v² = GM(2/r − 1/a), T = 2π√(a³/GM)을 따릅니다.</p>
        <p>R = 6,371 km, GM = 398,600 km³/s²입니다. 식에 km를 쓰면 주기는 초 단위입니다. 관측은 한 바퀴 돌거나 지표면 또는 9 R에 도달하면 끝납니다. 재생 배속은 관측마다 달라집니다. 조건을 바꾸면 출발점으로 돌아갑니다.</p>
      </details>
    </div>`;
    const $=sel=>host.querySelector(sel), all=sel=>host.querySelectorAll(sel);
    const canvas=$('canvas'), g=canvas.getContext('2d'), start=$('.orb-main'), other=$('.orb-second');
    const [s,v]=all('input'), [os,ov]=all('output'), read=all('.orb-data b'), note=$('.orb-note');
    let model, state, frac=0, frame=0, awarded=false, width=1,height=1,scale,cx,cy;
    const zone=[null,[1.9,2.1],[3.85,4.15],[2.4,2.6]][stage];
    let seed=24;
    const random=()=> (seed=seed*16807%2147483647)/2147483647;
    const stars=Array.from({length:180},()=>[random(),random(),.3+random()**5*1.1]);
    globe=globe||makeGlobe();
    function fit(){
      const box=canvas.getBoundingClientRect();
      if(!box.width||!box.height)return;
      width=box.width;height=box.height;
      const dpi=Math.min(window.devicePixelRatio||1,2);
      canvas.width=Math.round(width*dpi);canvas.height=Math.round(height*dpi);
      g.setTransform(dpi,0,0,dpi,0,0);
      const extent=zone ? zone[1] : 1.15;
      let l=-extent,t=extent,b=-t,r=Math.max(model.s,extent);
      if (!stage || state!=='ready') for(const pt of model.path){
        l=Math.min(l,pt.x); r=Math.max(r,pt.x); t=Math.max(t,pt.y); b=Math.min(b,pt.y);
      }
      scale=Math.max(1,Math.min((width-82)/(r-l),(height-78)/(t-b)));
      cx=width*.5-(l+r)*scale*.5;cy=height*.5+(t+b)*scale*.5;
      draw();
    }
    function arrow(dx,dy,d,color){
      g.save();g.rotate(Math.atan2(-dy,dx));g.fillStyle=color;
      g.beginPath();g.moveTo(4,-1.3);g.lineTo(d-6,-1.3);g.lineTo(d-6,-4.3);
      g.lineTo(d,0);g.lineTo(d-6,4.3);g.lineTo(d-6,1.3);g.lineTo(4,1.3);g.fill();g.restore();
    }
    function draw(){
      const pt=model.current(frac);
      read[0].textContent=pt.r.toFixed(2)+' R';
      read[1].textContent=Math.hypot(pt.vx,pt.vy).toFixed(2)+' km/s';
      read[2].textContent=(pt.time/3600).toFixed(2)+' 시간';
      if(!scale)return;
      g.clearRect(0,0,width,height);
      g.fillStyle='#dae6ffaf';
      for(const [u,v,a] of stars) {g.beginPath();g.arc(u*width,v*height,a,0,tau);g.fill();}
      g.save();g.translate(cx,cy);
      function ring(r,color,w,dash=[]){
        g.setLineDash(dash);g.beginPath();g.arc(0,0,scale*r,0,tau);
        g.lineWidth=w;g.strokeStyle=color;g.stroke();
      }
      for(let i=2;i<=9;i++)ring(i,'#b5caff16',1);
      if(zone){
        ring((zone[0]+zone[1])*.5,'#a987ff47',Math.max(2,(zone[1]-zone[0])*scale));
        for(const r of zone)ring(r,'#c3a5ffb0',1,[4,4]);
      }
      function trail(i,projected){
        g.setLineDash(projected?[4,5]:[]);g.beginPath();g.moveTo(scale*model.s,0);
        for(let j=1;j<=i;j++)g.lineTo(scale*model.path[j].x,-scale*model.path[j].y);
        if(!projected)g.lineTo(scale*pt.x,-scale*pt.y);
        g.lineWidth=projected?1.5:2;g.strokeStyle=projected?'#c9bbffba':'#91e9ff';
        g.shadowBlur=projected?0:9;g.shadowColor='#56b5ff';g.stroke();g.shadowBlur=0;
      }
      if(!stage)trail(800,true);
      if(frac>0)trail(pt.low,false);
      g.setLineDash([]);g.shadowBlur=scale*.44;g.shadowColor='#438dff';
      g.drawImage(globe,-scale,-scale,2*scale,2*scale);g.shadowBlur=0;
      g.fillStyle='#ecaaff';g.beginPath();g.arc(scale*model.s,0,3,0,tau);g.fill();
      g.translate(scale*pt.x,-scale*pt.y);
      arrow(pt.vx,pt.vy,36,'#71efe2');
      arrow(-pt.x,-pt.y,Math.min(30,pt.r*scale),'#ffbc75');
      g.rotate(-pt.t-.62);
      g.fillStyle='#fada88';g.fillRect(-10,-1,20,2);g.fillRect(-4,-5,8,10);
      g.fillStyle='#fff';g.fillRect(-4,-5,8,3);
      for(const x of [-15,6]){
        g.fillStyle='#b3d6ff';g.fillRect(x,-3.5,9,7);
        g.fillStyle='#346acc';
        for(let i=0;i<3;i++)g.fillRect(x+.5+2.8*i,-2.8,2.2,5.6);
      }
      g.restore();
    }
    function setState(value){
      state=value;
      start.textContent={ready:'관측 시작',play:'일시 정지',pause:'계속 관측',end:'다시 관측'}[state];
      other.textContent=['play','pause'].includes(state)?'결과 보기':'초기화';
    }
    function update(){
      cancelAnimationFrame(frame);frac=0;setState('ready');
      model=solve(+s.value,+v.value);
      os.textContent=model.s.toFixed(1)+' R';ov.textContent=model.v.toFixed(2)+' km/s';
      const circ=Math.sqrt(K/model.s);
      note.innerHTML='<b>'+(stage?'설계 힌트':'원 궤도 '+circ.toFixed(2)+' km/s · 탈출 '+(circ*Math.SQRT2).toFixed(2)+' km/s')+'</b>'+tips[stage];
      fit();
    }
    function finish(){
      cancelAnimationFrame(frame);frac=1;setState('end');draw();
      const {near,far,period,crash,outside,b,achieved}=model;
      let head,msg;
      if(crash){head='지표면 도달';msg='지표면에 닿기 전에 한 바퀴 돌려면 출발 속력을 높여 보세요.';}
      else if(outside){
        head=b>=1?'탈출 궤도':'관측 범위 밖의 타원 궤도';
        msg='9 R에서 관측을 멈췄습니다. '+(b>=1?'위성은 지구로 돌아오지 않습니다.':'위성은 더 멀리 간 뒤 돌아옵니다.');
        if(stage)msg+=' 속력을 낮춰 보세요.';
      } else {
        head=stage?(achieved[stage]?'목표 달성':'목표 범위 확인'):(Math.abs(b)<.01?'원에 가까운 궤도':'타원 궤도');
        msg='근지점 '+near.toFixed(3)+' R · 원지점 '+far.toFixed(3)+' R<br>공전 주기 '+period.toFixed(3)+'시간';
        if(stage&&!achieved[stage]){
          if(stage===3&&!within(near,2.4,2.6))msg+='<br>출발 거리를 목표 범위로 정한 뒤 원 궤도 속력보다 빠르게 출발해 보세요.';
          else msg+='<br>출발 속력을 '+([false,near<1.9,far<3.85,period<11.75][stage]?'높여':'낮춰')+' 보세요.';
        }
      }
      note.innerHTML='<b>'+head+'</b>'+msg;
      if(achieved[stage]&&!awarded){awarded=true;win();}
    }
    start.onclick=()=>{
      if(state==='play'){cancelAnimationFrame(frame);setState('pause');return;}
      if(state==='end')frac=0;
      setState('play');fit();
      note.innerHTML='<b>위성 추적</b>시간이 지나면서 지구 중심까지의 거리와 속력이 어떻게 달라지는지 살펴보세요.';
      let last=performance.now();
      function tick(now){
        frac+=Math.max(0,Math.min(80,now-last))/5500;last=now;
        if(frac>=1)return finish();
        draw();frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    };
    other.onclick=()=>{
      if(state==='play'||state==='pause') return finish();
      s.value=initS;v.value=initV;update();
    };
    s.oninput=v.oninput=update;
    all('.orb-step').forEach((btn,i)=>{btn.onclick=()=>{v.stepUp(i?1:-1);update();};});
    update();
    const observer=new ResizeObserver(fit);observer.observe(canvas);
    return ()=>{observer.disconnect();cancelAnimationFrame(frame);};
  };
})();
