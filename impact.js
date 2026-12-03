/* Horizontal rail, constant force during contact. Units in the model are SI. */
window.labs.impact = function (host, stage, win) {
  'use strict';
  const mission = [
    {title: '달 기지 완충기 실험', m: 2, v: 4, ms: 200, prompt: '충돌 시간만 늘려 다시 시험해 보세요. 힘 그래프의 넓이는 어떻게 바뀔까요?'},
    {title: '시료 보호', m: 2, v: 3, ms: 120, force: 20, prompt: '충돌 시간을 조절해 수레가 받는 힘을 20 N 이하로 낮추세요.'},
    {title: '좁은 도크', m: 3, v: 4, ms: 350, force: 50, distance: .56, prompt: '힘을 50 N 이하로 낮추면서 완충기가 0.56 m 이내로 압축되게 하세요.'},
    {title: '완충기 성능 인증', m: 4, v: 4, ms: 200, force: 60, distance: .48, impulse: 18, prompt: '충격량을 정확히 18 N·s로 맞추세요. 힘은 60 N 이하, 압축 거리는 0.48 m 이하여야 해요.'}
  ][stage];
  function model(m, v, ms) {
    const t = ms / 1000, impulse = m * v, force = impulse / t, distance = v * t / 2;
    return {m, v, ms, t, impulse, force, distance};
  }
  function misses(test) {
    return {
      impulse: !!mission.impulse && Math.abs(test.impulse - mission.impulse) > 1e-8,
      force: test.force > mission.force + 1e-8,
      distance: test.distance > mission.distance + 1e-8
    };
  }
  const fixed = stage === 1 || stage === 2;
  const series = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  let seed = 98;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const contact = 455, scale = 145, travel = 2, stop = contact + scale * (mission.distance || 0);
  host.innerHTML = `
  <style>
  .impact-lab{color:#f6f8ff;line-height:1.45;font-size:14px;font-variant-numeric:tabular-nums;word-break:keep-all}
  .impact-lab *{box-sizing:border-box}
  .impact-lab .im-goal{display:flex;align-items:center;gap:6px 14px;margin-bottom:11px;flex-wrap:wrap}
  .impact-lab .im-goal strong{font-size:17px;color:#ffac83}
  .impact-lab .im-grid{display:grid;grid-template-columns:minmax(0,2fr) minmax(270px,1fr);grid-template-areas:'scene knobs' 'data knobs' 'chart knobs';gap:9px 14px}
  .impact-lab .im-box{background:#0b1529;border:1px solid #344361;border-radius:15px;overflow:hidden}
  .impact-lab .im-scene{grid-area:scene;position:relative;background:#0b142f}
  .impact-lab .im-scene svg{width:100%;height:auto;display:block}
  .impact-lab .im-hud{position:absolute;top:6px;left:8px;background:#080c20ae;color:#d3eaff;padding:3px 8px;border-radius:7px;font-size:12px}
  .impact-lab .im-data{grid-area:data;display:grid;grid-template-columns:repeat(3,1fr);text-align:center;padding:6px 0}
  .impact-lab .im-data>div+div{border-left:1px solid #344361}
  .impact-lab small,.impact-lab .im-graph{color:#b9c7df;font-size:12px}
  .impact-lab .im-data b{display:block;font-size:18px;font-weight:700}
  .impact-lab .bad{color:#ff9c95}
  .impact-lab .good{color:#7bedd3}
  .impact-lab .im-knobs{grid-area:knobs;padding:16px;display:flex;flex-direction:column;justify-content:center;gap:12px}
  .impact-lab label{display:block;font:inherit;color:inherit}
  .impact-lab .im-row{display:flex;align-items:center;justify-content:space-between;gap:6px}
  .impact-lab output{color:#ffb891;font-weight:bold;font-size:16px}
  .impact-lab input[type=range]{display:block;width:100%;height:24px;accent-color:#ff9768;margin:3px 0 0;cursor:pointer}
  .impact-lab input[hidden]{display:none}
  .impact-lab button{font:inherit;font-weight:700;cursor:pointer;border:0;border-radius:10px;min-height:44px;padding:0 13px;color:#eff4ff;background:#263753}
  .impact-lab button:hover{filter:brightness(1.12)}
  .impact-lab .im-run{background:#ffa579;color:#241629;flex:1}
  .impact-lab :focus-visible{outline:2px solid #84eaff;outline-offset:2px}
  .impact-lab .im-msg{font-size:13px;line-height:1.55;min-height:4.65em;border-top:1px solid #344361;padding-top:10px;color:#dde9ff}
  .impact-lab .im-graph{grid-area:chart;padding:7px 15px 5px}
  .impact-lab .im-graph svg{display:block;width:100%;height:57px;overflow:visible}
  .impact-lab .im-plot{display:grid;grid-template-columns:28px minmax(0,1fr);gap:1px 6px;margin-top:5px}
  .impact-lab .im-y{display:flex;flex-direction:column;justify-content:space-between;text-align:right;line-height:1}
  .impact-lab .im-x{grid-column:2;display:flex;justify-content:space-between}
  .impact-lab details{margin-top:9px;font-size:14px;color:#c9d8f1}
  .impact-lab summary{cursor:pointer;width:fit-content;color:#ffb891;font-weight:700;padding:4px 0}
  .impact-lab details p{margin:5px 0;line-height:1.6}
  @media(max-width:740px){
    .impact-lab .im-grid{grid-template-columns:1fr;grid-template-areas:'scene' 'data' 'knobs' 'chart'}
    .impact-lab .im-data b{font-size:15px}
    .impact-lab .im-hud{font-size:11px;top:2px;left:2px}
    .impact-lab .im-knobs{padding:12px;gap:7px}
    .impact-lab .im-msg{min-height:0}
  }
  </style>
  <section class="impact-lab">
    <div class="im-goal"><strong>${mission.title}</strong><span>${mission.prompt}</span></div>
    <div class="im-grid">
      <div class="im-scene im-box">
        <svg viewBox="0 0 800 255" role="img" aria-label="수평 레일을 따라 오른쪽으로 움직이는 시료 수레와 주황색 완충기">
          <defs>
            <linearGradient id="im-sky" x2="0" y2="1" gradientUnits="objectBoundingBox">
              <stop stop-color="#0b112e"/><stop offset=".6" stop-color="#453c71"/><stop offset=".9" stop-color="#d48782"/>
            </linearGradient>
            <radialGradient id="im-earth" cx=".68" cy=".73" r=".74">
              <stop offset=".62" stop-color="#2d3060"/><stop offset=".84" stop-color="#437bbc"/><stop offset="1" stop-color="#adf6ff"/>
            </radialGradient>
            <linearGradient id="im-metal" x2="0" y2="1"><stop stop-color="#fffced"/><stop offset=".5" stop-color="#d1d7ee"/><stop offset="1" stop-color="#677baa"/></linearGradient>
            <pattern id="im-warning" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="16" height="16" fill="#263355"/><rect width="7" height="16" fill="#ffa66e"/></pattern>
          </defs>
          <rect width="800" height="180" fill="url(#im-sky)"/>
          ${series(106,()=>`<circle cx="${800*rnd()}" cy="${130*rnd()}" r="${.35+1.4*rnd()}" fill="#eaffff" opacity="${.3+.7*rnd()}"/>`)}
          <circle cx="358" cy="65" r="45" fill="#75bdff" opacity=".12"/>
          <circle cx="358" cy="65" r="41" fill="url(#im-earth)"/>
          <path fill="#cefdff" opacity=".36" d="M320 54q13 -26 36 -27l-8 7 -9 2 4 4 -9 1 -2 8 -5 1 -6 11z M319 69l9 -4 7 3 -4 4 1 5 -6 6z"/>
          ${['#786492','#484773','#272e54'].map((col,j)=>`<path fill="${col}" d="M0 208 ${series(26,i=>'L'+(32*i)+' '+Math.round(100+j*21+rnd()*37))} V208Z"/>`).join('')}
          <g fill="#293354" stroke="#7181a5" stroke-width="2">
            <path d="M218 156l5 -58 7 58 M182 151q24 -47 47 0 M235 152v-19h31v19 M239 130h24"/>
            <path d="M204 91q8 27 33 17z M221 99l7 -14"/>
          </g>
          <circle cx="228" cy="85" r="2" fill="#ff9d8d"/>
          <path fill="#152241" d="M0 165l193 -18 148 17 165 -9 201 12 93 -9v49H0"/>
          <rect y="202" width="800" height="53" fill="#101931"/>
          <path stroke="#91b6ce" stroke-width="5" d="M0 205H800 M0 221H800"/>
          ${series(18,i=>`<path stroke="#438498" stroke-width="4" d="M${48*i} 213h23"/><path stroke="#39486b" stroke-width="7" d="M${48*i} 227l23 28 23 -28"/>`)}
          <path fill="#334164" stroke="#7889aa" stroke-width="3" d="M721 205v-93h25l13 17v44l29 32z"/>
          <rect x="725" y="116" width="15" height="85" fill="url(#im-warning)"/>
          <rect x="731" y="104" width="10" height="6" rx="3" fill="#ffe391"/>
          <g data-im="buffer">
            <rect x="0" y="145" width="253" height="42" fill="#43294a"/>
            ${series(11,i=>`<path transform="translate(${23*i})" d="M0 145l12 -7 11 7v42l-11 7 -12 -7z" fill="#ac5140"/><path transform="translate(${23*i})" fill="#ff9561" d="M0 145l12 -7v56l-12 -7z"/><path transform="translate(${23*i})" stroke="#ffd595" stroke-width="3" d="M12 139v52"/>`)}
          </g>
          <rect data-im="face" y="132" width="13" height="68" rx="4" fill="url(#im-metal)"/>
          <path stroke="#ccd5ff" opacity=".7" stroke-width="2" stroke-dasharray="5 6" d="M455 112v94"/>
          <g data-im="cart">
            <rect x="-121" y="173" width="121" height="17" rx="4" fill="#10142a"/>
            <path fill="url(#im-metal)" stroke="#1b2341" stroke-width="2" d="M-117 177v-24l13 -15h45l11 7h17l24 17v21h-106z"/>
            <path fill="#ff865a" d="M-112 152h55l11 14h37v6h-44l-11 -14h-48z"/>
            <path stroke="#142344" stroke-width="4" d="M-100 166h30m-30 6h30"/>
            <path d="M-84 117v21" stroke="#daeeff" stroke-width="3"/>
            <circle cx="-84" cy="116" r="4" fill="#86fff0"/>
            <path d="M-43 148h11l15 11h-19z" fill="#16334e"/>
            <rect x="-11" y="156" width="11" height="25" rx="2" fill="#273454"/>
            <rect x="-13" y="159" width="6" height="10" rx="2" fill="#fffabd"/>
            ${[-96,-62,-28].map(x=>`<g transform="translate(${x} 189)"><circle r="14" fill="#11142a"/><circle r="8.5" stroke="#99bad5" fill="#465879" stroke-width="2"/><circle r="3" fill="#ffc18c"/></g>`).join('')}
          </g>
          ${mission.distance ? `<g transform="translate(${stop})"><path stroke="#fff59c" stroke-width="3" stroke-dasharray="7 5" d="M0 91v112"/><path fill="#fff59c" d="M-8 86h16l-8 10z"/><text y="77" fill="#fff59c" text-anchor="middle" font-size="23" font-weight="700">허용선</text></g>` : ''}
          <path data-im="compression" stroke="#a3ffe8" stroke-width="5"/>
        </svg>
        <span class="im-hud" data-im="hud"></span>
      </div>
      <div class="im-box im-data">
        ${['충격량 크기','평균 힘 크기','압축 거리'].map((name,i)=>`<div><small>${name}</small><b data-im="${['impulse','force','distance'][i]}"></b></div>`).join('')}
      </div>
      <div class="im-box im-knobs">
        ${[['m','수레 질량',1,6,1],['v','진입 속력',1,6,.5],['ms','충돌 시간',100,500,10]].map(([key,title,min,max,step]) => {
          const locked = fixed && key!=='ms';
          return `<label for="im-${key}"><span class="im-row"><span>${title} ${locked?'<small>고정</small>':''}</span><output data-im="${key}Out"></output></span>
            <input type="range" ${locked?'disabled hidden':''} id="im-${key}" data-im="${key}" aria-label="${title}" min="${min}" max="${max}" step="${step}" value="${mission[key]}"></label>`;
        }).join('')}
        <div class="im-row">
          <button type="button" class="im-run" data-im="run">시험 시작</button>
          <button type="button" data-im="reset">초기화</button>
        </div>
        <div role="status" class="im-msg" data-im="msg"></div>
      </div>
      <div class="im-box im-graph">
        <div class="im-row"><b>힘 크기 (N)</b><span data-im="legend"></span></div>
        <div class="im-plot">
          <div class="im-y"><span data-im="upper"></span><span>0</span></div>
          <svg viewBox="0 0 500 57" preserveAspectRatio="none" role="img" aria-label="접촉 후 시간에 따른 힘 크기">
            <path fill="none" stroke="#34415f" d="M0 0H500V57M0 28H500 M100 0V57 M200 0V57 M300 0V57 M400 0V57"/>
            <path fill="none" stroke="#a8b8d4" d="M0 0V57H500"/>
            <path data-im="pulse" fill="#ff97684a" stroke="#ff9768" stroke-width="2" vector-effect="non-scaling-stroke"/>
            <path data-im="old" fill="none" stroke="#8ddffb" stroke-dasharray="5 4" stroke-width="2" vector-effect="non-scaling-stroke"/>
          </svg>
          <div class="im-x"><span>0</span><span>접촉 후 시간 (s)</span><span>0.50</span></div>
        </div>
      </div>
    </div>
    <details><summary>수레를 멈추는 힘과 충격량</summary>
      <p>수평 레일에서 마찰과 공기 저항을 무시해요. 완충기는 접촉하는 동안 수레에 일정한 힘을 가하고 수레는 튕기지 않고 멈춰요. 충돌 시간 Δt는 접촉부터 정지까지 걸린 시간이에요.</p>
      <p>오른쪽을 양(+)으로 잡으면 수레가 받은 충격량은 J = Δp = 0 − mv예요. 힘과 충격량은 왼쪽을 향해요. 그래프의 넓이는 충격량의 크기 |J| = mv이고, 평균 힘의 크기는 mv/Δt예요.</p>
      <p>속력이 일정한 비율로 감소하므로 평균 속력은 v/2, 압축 거리는 vΔt/2예요. 같은 수레가 같은 속력으로 들어올 때 충돌 시간을 늘리면 힘은 작아지지만 더 긴 공간이 필요해요.</p>
    </details>
  </section>`;
  const ui = Object.fromEntries([...host.querySelectorAll('[data-im]')].map(el => [el.dataset.im, el]));
  const keys = ['m','v','ms'], stats = ['impulse','force','distance'];
  const fmt = x => Number(x.toFixed(4));
  let raf, stamp, elapsed, state, test, previous, latest, upper, won = false;
  function pulse(el, sample, fraction) {
    if (!sample || fraction <= 0) { el.setAttribute('d',''); return; }
    const y = 57*(1-sample.force/upper);
    el.setAttribute('d',`M0 57V${y}H${sample.ms*fraction}V57`);
  }
  function chart() {
    upper = Math.ceil(Math.max(previous?.force||0,test.force) * 1.1 / 10) * 10;
    ui.upper.textContent = upper;
    ui.legend.innerHTML = '<span style="color:#ffae85">━ 이번 시험</span>' +
      (previous ? '　<span style="color:#8ddffb">┄ 직전 시험</span>' : '');
    pulse(ui.old, previous, 1);
  }
  function paint() {
    const approach = travel / test.v;
    const u = Math.min(1,Math.max(0,(elapsed-approach)/(4*test.t)));
    const dx = scale * test.distance * u * (2-u);
    const face = contact + dx;
    const tip = elapsed < approach ? contact + scale*(test.v*elapsed-travel) : face;
    ui.cart.setAttribute('transform',`translate(${tip} 0)`);
    ui.face.setAttribute('x',face);
    ui.buffer.setAttribute('transform',`translate(${face+13} 0) scale(${(253-dx)/253} 1)`);
    ui.compression.setAttribute('d',dx ? `M455 116H${face}` : '');
    ui.hud.textContent = state==='idle' ? '수평 레일 · 대기' : u>=1 ? '정지 · 0 m/s' :
      (state==='paused'?'일시 정지':u>0?'접촉 · ¼배속':'진입') + ' · ' + (test.v*(1-u)).toFixed(2)+' m/s';
    pulse(ui.pulse,test,u);
    return u===1;
  }
  function prepare() {
    cancelAnimationFrame(raf);
    previous = latest;
    test = model(...keys.map(k=>Number(ui[k].value)));
    keys.forEach((key,i)=>{
      const value = [test.m+' kg',test.v+' m/s',test.t.toFixed(2)+' s'][i];
      ui[key+'Out'].textContent = value;
      ui[key].setAttribute('aria-valuetext',value);
    });
    state = 'idle';
    elapsed = 0;
    ui.run.textContent = '시험 시작';
    ui.msg.textContent = '수레가 완충기에 닿으면 ¼배속으로 재생돼요. 설정을 바꾸면 수레가 출발점으로 돌아와요.';
    stats.forEach(k=>{ui[k].className='';ui[k].textContent='—';});
    chart();
    paint();
  }
  function complete() {
    state = 'done';
    latest = test;
    ui.run.textContent = '다시 시험';
    const bad = misses(test);
    const values = [fmt(test.impulse)+' N·s', Number(test.force.toFixed(2))+' N', fmt(test.distance)+' m'];
    stats.forEach((k,i)=>{
      ui[k].textContent = values[i];
      ui[k].className = mission[k] ? (bad[k] ? 'bad' : 'good') : '';
    });
    if (!stage) {
      ui.msg.textContent = previous ? '충격량 크기가 직전 '+fmt(previous.impulse)+' N·s, 이번 '+values[0]+'예요. 두 그래프의 높이와 폭을 비교해 보세요.' :
        '주황색 영역의 넓이는 '+values[0]+'예요. 충돌 시간만 바꿔 다시 시험해 보세요.';
    } else if (bad.impulse) ui.msg.textContent = '충격량이 목표와 달라요. 질량과 진입 속력의 곱을 18 kg·m/s로 맞춰 보세요.';
    else if (stage===3 && test.v*test.impulse/(2*mission.force) > mission.distance+1e-8)
      ui.msg.textContent = '이 속력으로는 힘과 거리 제한을 동시에 지킬 수 없어요. 질량을 늘리고 속력을 낮춰 보세요.';
    else if (bad.force) ui.msg.textContent = '힘이 제한을 넘었어요. 정지까지 걸리는 시간을 늘려 보세요.';
    else if (bad.distance) ui.msg.textContent = '허용선을 넘었어요. 힘 제한을 지키는 범위에서 충돌 시간을 줄여 보세요.';
    else {
      ui.msg.textContent = '시험 통과! '+test.t.toFixed(2)+' s 동안 '+values[1]+'의 힘으로 수레를 멈췄어요.';
      if (!won) {won=true; win();}
    }
  }
  function frame(now) {
    if (state !== 'playing') return;
    if (stamp !== null) elapsed += Math.min(.06,(now-stamp)/1000);
    stamp = now;
    if (paint()) complete();
    else raf = requestAnimationFrame(frame);
  }
  ui.run.onclick = () => {
    if (state === 'playing') {
      cancelAnimationFrame(raf);
      state = 'paused';
      ui.run.textContent = '이어서 재생';
      paint();
      return;
    }
    if (state === 'done') prepare();
    state = 'playing';
    stamp = null;
    ui.run.textContent = '일시 정지';
    raf = requestAnimationFrame(frame);
  };
  ui.reset.onclick = () => {
    latest = null;
    keys.forEach(k=>ui[k].value=mission[k]);
    prepare();
  };
  keys.forEach(k=>ui[k].oninput=prepare);
  prepare();
  return () => {
    state='closed';
    cancelAnimationFrame(raf);
    ui.run.onclick=ui.reset.onclick=null;
    keys.forEach(k=>ui[k].oninput=null);
  };
};
