/* WOONIVERSE · 파동 통신소 */
window.labs.wave = function(host, stage, win) {
  "use strict";
  stage = Number(stage);
  const dual = stage === 3;
  const tasks = [
    "수신점 P를 끌어 보세요. 파장이나 위상을 바꾸면 신호가 강한 곳은 어떻게 이동할까요?",
    "두 파원이 같은 위상으로 진동합니다. 파장을 바꿔 P의 상대 진폭을 99% 이상으로 만드세요.",
    "파장은 3.0 m입니다. B의 위상을 바꿔 P의 상대 진폭을 5% 이하로 낮추세요.",
    "파장과 B의 위상을 바꿔 P에서는 99% 이상, Q에서는 5% 이하의 상대 진폭을 동시에 만드세요."
  ];
  const hints = [
    "같은 위상의 파원에서 거리가 같은 점을 찾아보세요.",
    "경로차가 파장의 정수 배이면 같은 위상으로 도착해요.",
    "P에 도착하는 B의 파동은 더 긴 경로 탓에 240° 늦어요. 도착 위상차를 180°로 맞춰 보세요.",
    "P와 Q의 경로차는 4 m만큼 달라요. 4 m가 반파장의 홀수 배가 되게 한 뒤 P에서 두 파동의 위상을 맞춰 보세요."
  ];
  function slider(id,label,min,max,step,value,locked) {
    return `<label class="wv-slider"><span>${label}${locked ? ' · 고정' : ''}</span><b data-v="${id}"></b><input type="range" aria-label="${label}" data-k="${id}" min="${min}" max="${max}" step="${step}" value="${value}" ${locked?'hidden disabled':''}></label>`;
  }
  function meter(name) {
    return `<div class="wv-meter wv-${name}"><div><strong>${name}</strong><span class="wv-dist"></span></div><div class="wv-row"><span class="wv-phase"></span><span>상대 진폭 <b></b></span></div><div class="wv-track"><i></i></div></div>`;
  }
  host.innerHTML = `<style>
  .wv{font-size:14px;line-height:1.48;color:#eef5ff;--t:#58e4db;font-variant-numeric:tabular-nums;word-break:keep-all}
  .wv *{box-sizing:border-box}
  .wv .wv-body{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:15px;align-items:start}
  .wv .wv-view,.wv .wv-panel{background:#0d1831;border:1px solid #32415e;border-radius:16px;overflow:hidden}
  .wv .wv-panel{display:grid;gap:14px;padding:18px}
  .wv .wv-row,.wv .wv-toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px}
  .wv .wv-toolbar{padding:8px 12px}
  .wv button{font:inherit;font-weight:600;color:#cfdbef;background:#202e48;border:1px solid transparent;border-radius:9px;padding:6px 10px;cursor:pointer}
  .wv button:hover{border-color:var(--t)}
  .wv button[aria-pressed=true]{background:#194349;color:var(--t)}
  .wv button.wv-go{background:var(--t);color:#082736;font-size:16px;padding:10px}
  .wv button:focus-visible,.wv input:focus-visible,.wv summary:focus-visible{outline:2px solid #ffdc75;outline-offset:2px}
  .wv button:disabled{opacity:.55;cursor:default}
  .wv canvas{display:block;width:100%;height:auto;aspect-ratio:1.9;background:#071126}
  .wv canvas.wv-free{touch-action:none;cursor:crosshair}
  .wv .wv-legend{display:flex;justify-content:center;gap:10px;align-items:center;padding:10px;color:#c4cfee;font-size:13px}
  .wv .wv-legend i{width:90px;height:8px;border-radius:8px;background:linear-gradient(90deg,#db97ff,#071126,var(--t))}
  .wv .wv-legend.amp i{background:linear-gradient(90deg,#071126,var(--t))}
  .wv .wv-row strong,.wv .wv-slider b,.wv .wv-meter strong,.wv .wv-meter b{color:var(--t)}
  .wv .wv-task{font-size:15px}
  .wv .wv-slider{display:grid;grid-template-columns:1fr auto;gap:4px;font-size:14px;align-items:center}
  .wv input[type=range]{grid-column:1/-1;width:100%;padding:0;margin:0;accent-color:var(--t);cursor:pointer;height:20px}
  .wv input[hidden]{display:none}
  .wv .wv-pos{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .wv .wv-meter{font-size:13px;color:#d3dfef}
  .wv .wv-meter strong{margin-right:9px;font-size:15px}
  .wv .wv-meter b{font-size:17px}
  .wv .wv-Q{--t:#ffb2cb}
  .wv .wv-track{background:#283653;height:5px;border-radius:4px;overflow:hidden;margin-top:3px}
  .wv .wv-track i{display:block;background:var(--t);height:100%}
  .wv .wv-result{color:#ffd584}
  .wv .wv-result:empty{display:none}
  .wv details{color:#d3dfef;font-size:14px;margin-top:12px}
  .wv summary{cursor:pointer;color:var(--t);font-weight:bold}
  .wv details p{margin:9px 0}
  @media(max-width:780px){
    .wv .wv-body{grid-template-columns:minmax(0,1fr);gap:10px}
    .wv .wv-panel{padding:14px;gap:10px}
    .wv .wv-toolbar{padding:6px;font-size:13px}
    .wv button{padding:7px 8px}
  }
  </style>
  <div class="wv">
    <div class="wv-body">
      <div class="wv-view">
        <div class="wv-toolbar">
          <div><button class="wv-dis" aria-pressed="true">순간 변위</button> <button class="wv-amp" aria-pressed="false">상대 진폭</button></div>
          <button class="wv-play"></button>
        </div>
        <canvas class="${stage?'':'wv-free'}" aria-label="파원 A, B에서 퍼지는 두 원형파와 수신점까지의 경로"></canvas>
        <div class="wv-legend"></div>
      </div>
      <div class="wv-panel">
        <div class="wv-row"><strong>${["간섭 탐색","신호 증폭","신호 상쇄","선택 송신"][stage]}</strong><button class="wv-reset">초기화</button></div>
        <div class="wv-task">${tasks[stage]}</div>
        ${slider("l","파장 λ",1,6,0.1,stage?3:2,stage===2)}
        ${slider("p","B의 초기 위상 φ",0,360,5,0,stage===1)}
        ${stage ? "" : '<div class="wv-pos">'+slider("x","P의 x",-2,7,0.1,3)+slider("y","P의 y",-4,4,0.1,3)+'</div>'}
        ${meter('P')}${dual?meter('Q'):''}
        ${stage?'<button class="wv-go">신호 확인</button><div class="wv-result" role="status"></div>':''}
      </div>
    </div>
    <details><summary>간섭 원리${stage?'와 미션 힌트':''}</summary>
      <p>${hints[stage]}</p>
      <p>파원 A(−5, 3), B(−5, −3)의 좌표 단위는 m입니다. 두 파원은 같은 진폭 a와 진동수로 진동합니다. 파동의 속력은 1.2 m/s로 일정하며 거리에 따른 진폭 감소와 반사는 무시합니다. 설정을 바꿀 때마다 파동이 충분히 퍼진 상태를 보여 줍니다.</p>
      <p>B의 초기 위상 φ는 A에 비해 B의 진동이 얼마나 앞서는지 나타냅니다. 수신점까지의 거리 차 Δr = r<sub>B</sub> − r<sub>A</sub>를 고려하면 도착 위상차는 δ = φ − 360° × Δr/λ입니다. 360°의 정수 배를 더하거나 빼도 같은 위상이므로 화면에서는 −180°에서 180° 사이로 표시합니다.</p>
      <p>상대 진폭은 합성파의 진폭을 최대 진폭 2a로 나눈 백분율로, |cos(δ/2)| × 100%입니다. 위상차가 0°이면 완전히 보강되고 ±180°이면 완전히 상쇄됩니다. 순간 변위는 시간에 따라 바뀌지만 각 지점의 진폭은 일정합니다.</p>
    </details>
  </div>`;
  const root = host.querySelector('.wv'), $ = s => root.querySelector(s);
  const knobs = Object.fromEntries(Array.from(root.querySelectorAll('[data-k]'), el=>[el.dataset.k,el]));
  const canvas=$('canvas'), g=canvas.getContext('2d');
  const buffer=document.createElement("canvas"), ctx=buffer.getContext('2d');
  const w=380,h=200,S=20, n=w*h, TAU=2*Math.PI;
  buffer.width=w;buffer.height=h;
  const image=ctx.createImageData(w,h);
  const pixels=new Uint32Array(image.data.buffer);
  const a=new Float32Array(n), b=new Float32Array(n);
  const u=new Float32Array(n), v=new Float32Array(n), peak=new Float32Array(n);
  const palette=new Uint32Array(513), rgb=new Uint8Array(palette.buffer);
  for(let k=-256;k<=256;k++) {
    const s=Math.abs(k/256), base=[7,17,38], mid=k<0?[73,61,154]:[17,104,156], top=k<0?[219,151,255]:[88,228,219];
    for(let j=0;j<3;j++) rgb[4*(k+256)+j]=s<.68 ? base[j]+(mid[j]-base[j])*s/.68 : mid[j]+(top[j]-mid[j])*(s-.68)/.32;
    rgb[4*(k+256)+3]=255;
  }
  for(let i=0;i<n;i++){
    const x=(i%w+.5-w/2)/S,y=(h/2-Math.floor(i/w)-.5)/S;
    a[i]=Math.hypot(x+5,y-3); b[i]=Math.hypot(x+5,y+3);
  }
  const P={x:3,y:3}, Q={x:3,y:-3};
  let field=true, amplitude=false, playing=!matchMedia('(prefers-reduced-motion:reduce)').matches;
  let frame=0, last=0, t=0, awarded=false, dead=false;
  const lambda=()=>+knobs.l.value, phi=()=>+knobs.p.value;
  function measure(R) {
    const ra=Math.hypot(R.x+5,R.y-3), rb=Math.hypot(R.x+5,R.y+3);
    const phase=phi()-360*(rb-ra)/lambda();
    const delta=phase-360*Math.round(phase/360);
    return {ra,rb,delta,level:100*Math.abs(Math.cos(delta*TAU/720))};
  }
  function readings(R,name){
    const {ra,rb,delta,level}=measure(R), box=$('.wv-'+name);
    box.querySelector('.wv-dist').textContent=`A${name} ${ra.toFixed(2)} m · B${name} ${rb.toFixed(2)} m`;
    box.querySelector('.wv-phase').textContent=`위상차 ${delta.toFixed(1)}°`;
    box.querySelector('b').textContent=level.toFixed(2)+'%';
    box.querySelector('i').style.width=level+'%';
  }
  function update(recompute) {
    for(const [k,el] of Object.entries(knobs)){
      const value=k==='p'?el.value+'°':Number(el.value).toFixed(1)+' m';
      $('[data-v='+k+']').textContent=value;
      el.setAttribute('aria-valuetext',value);
    }
    if(!stage){P.x=+knobs.x.value;P.y=+knobs.y.value;}
    readings(P,"P");
    if(dual)readings(Q,"Q");
    if(stage)$('.wv-result').textContent='';
    if(recompute) field=true;
    schedule();
  }
  function mode(){
    $('.wv-dis').setAttribute('aria-pressed',!amplitude);
    $('.wv-amp').setAttribute('aria-pressed',amplitude);
    $('.wv-play').disabled=amplitude;
    $('.wv-play').textContent=amplitude?'고정 화면':playing?'일시 정지':'재생';
    $('.wv-legend').classList.toggle('amp',amplitude);
    $('.wv-legend').innerHTML=amplitude?'상대 진폭　0% <i></i> 100%':'합성 변위　−2a <i></i> +2a';
    last=0;schedule();
  }
  function schedule(){if(!dead&&!frame)frame=requestAnimationFrame(draw);}
  function draw(now) {
    frame=0;
    const run=playing&&!amplitude;
    if(run) schedule();
    if(run&&last&&now-last<30)return;
    if(run&&last)t=(t+Math.min(.1,(now-last)/1000)*TAU*1.2/lambda())%TAU;
    last=now;
    if(field){
      const K=Math.PI/lambda(), F=phi()*TAU/720;
      for(let i=0;i<n;i++){
        const m=256*Math.cos(F-K*(b[i]-a[i])), p=K*(a[i]+b[i])-F;
        u[i]=m*Math.cos(p);v[i]=m*Math.sin(p);peak[i]=Math.abs(m);
      }
      field=false;
    }
    const ct=Math.cos(t), st=Math.sin(t);
    for(let i=0;i<n;i++)pixels[i]=palette[256+Math.round(amplitude?peak[i]:ct*u[i]+st*v[i])];
    ctx.putImageData(image,0,0);
    const W=canvas.clientWidth||600,H=W*h/w,D=Math.min(2,window.devicePixelRatio||1);
    if(canvas.width!==Math.round(W*D)||canvas.height!==Math.round(H*D)){
      canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);
    }
    g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    g.drawImage(buffer,0,0,W,H);
    const z=W/19,X=x=>W/2+x*z,Y=y=>H/2-y*z,R=Math.max(10,Math.min(16,z*.52));
    function line(x,y,xx,yy,col,l) {
      g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.lineWidth=l;g.strokeStyle=col;g.stroke();
    }
    for(let j=-9;j<=9;j++)line(X(j),0,X(j),H,j?'#ffffff13':'#ffffff40',1);
    for(let j=-4;j<=4;j++)line(0,Y(j),W,Y(j),j?'#ffffff13':'#ffffff40',1);
    function links(point,color){
      for(const y of [-3,3]){
        line(X(-5),Y(y),X(point.x),Y(point.y),'#07112680',3);
        g.setLineDash([6,4]);
        line(X(-5),Y(y),X(point.x),Y(point.y),color,1.5);
        g.setLineDash([]);
      }
    }
    links(P,'#a9fff7');if(dual)links(Q,'#ffd3e3');
    function badge(x,y,label,color,probe) {
      g.save();g.translate(X(x),Y(y));
      const circle=r=>{g.beginPath();g.arc(0,0,r,0,TAU);};
      g.strokeStyle=color;g.lineWidth=1;g.fillStyle='#081328de';
      circle(R+4);g.fill();g.stroke();
      g.shadowColor=color;g.shadowBlur=12;
      circle(R);g.lineWidth=1.8;g.stroke();
      g.shadowBlur=0;g.fillStyle=probe?color:'#0a1530';g.fill();
      if(probe)for(let j=0;j<4;j++){
        g.rotate(Math.PI/2);line(R,0,R+6,0,color,2);
      }
      g.fillStyle=probe?'#081328':'white';g.textAlign='center';g.textBaseline='middle';
      g.font='bold '+Math.max(13,R)+'px sans-serif';g.fillText(label,0,.5);
      g.restore();
    }
    badge(-5,3,'A','#fff',false);badge(-5,-3,'B','#fff',false);
    badge(P.x,P.y,'P','#58e4db',true);if(dual)badge(Q.x,Q.y,'Q','#ffb2cb',true);
    g.fillStyle='#071126ad';g.fillRect(4,H-33,z+18,29);
    line(13,H-10,13+z,H-10,'#fff',2);
    g.font='11px sans-serif';g.fillStyle='white';g.textAlign='center';g.fillText('1 m',13+z/2,H-16);
  }
  if(stage) $('.wv-go').onclick=()=>{
    const high=measure(P).level>=99, low=measure(dual?Q:P).level<=5;
    const ok=stage===1?high:stage===2?low:high&&low;
    $('.wv-result').textContent=ok?'목표 신호를 확인했어요!':dual?(high?'P는 통과했어요. Q의 위상차를 ±180°에 가깝게 맞추세요.':low?'Q는 통과했어요. P의 위상차를 0°에 가깝게 맞추세요.':hints[3]):hints[stage];
    if(ok&&!awarded){awarded=true;win();}
  };
  else {
    const move=e=>{
      if(!canvas.hasPointerCapture(e.pointerId))return;
      const rect=canvas.getBoundingClientRect();
      knobs.x.value=((e.clientX-rect.left)/rect.width-.5)*19;
      knobs.y.value=(.5-(e.clientY-rect.top)/rect.height)*10;
      update(false);
    };
    canvas.onpointerdown=e=>{if(e.isPrimary&&e.button===0){canvas.setPointerCapture(e.pointerId);move(e);}};
    canvas.onpointermove=move;
  }
  $('.wv-dis').onclick=()=>{amplitude=false;mode();};
  $('.wv-amp').onclick=()=>{amplitude=true;mode();};
  $('.wv-play').onclick=()=>{playing=!playing;mode();};
  $('.wv-reset').onclick=()=>{
    Object.values(knobs).forEach(el=>el.value=el.defaultValue);
    t=0;amplitude=false;mode();update(true);
  };
  root.oninput=e=>update(e.target===knobs.l||e.target===knobs.p);
  const observer=new ResizeObserver(schedule);
  observer.observe(canvas);mode();update(true);
  return ()=>{dead=true;cancelAnimationFrame(frame);observer.disconnect();root.remove();};
};
