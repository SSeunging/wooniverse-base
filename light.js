/* WOONIVERSE 광학 연구소 — angles measured from the normal */
window.labs.light = function (host, stage, win) {
  "use strict";
  const d = Math.PI / 180, target = [0,27,63,50][stage];
  const start = [[42,100,150],[25,100,150],[45,150,100],[38,150,133]][stage];
  const fixed = [[],[1,2],[0,1],[2]][stage];
  const titles = ["매질의 경계에서 빛은 어디로 갈까?", "유리 속 수신기", "전반사를 풀어라", "2° 차이로 전반사 전환"];
  const tasks = [
    "광원을 끌거나 입사각을 바꿔 보세요. 위아래 매질을 바꾸면 어떤 각도에서 굴절광이 사라질까요?",
    "입사각을 바꿔 아래쪽 수신기에 굴절광을 보내세요. 목표 굴절각은 27° ± 1°예요.",
    "아래쪽 굴절률만 바꿔 굴절광을 되살리고, 수신기에 보내세요. 목표 굴절각은 63° ± 1°예요.",
    "전반사로 위쪽 수신기(반사각 50° ± 1°)를 맞히세요. 그 상태에서 입사각을 2° 줄이면 빛이 아래로도 나가야 해요. 두 조건을 한 번에 검사해요."
  ];
  let values = start.slice(), done = false, drag = null;
  const $ = s => host.querySelector(s);
  const deg = t => t.toFixed(2) + "°";
  const format = (v,i) => i ? (v/100).toFixed(2) : v + "°";
  // Optical indices in hundredths. At the critical angle the transmitted ray is grazing.
  function solve(a,n,m) {
    const c = n>m ? Math.asin(m/n)/d : null;
    const edge = c !== null && Math.abs(a-c)<1e-9;
    const tir = c !== null && a>c && !edge;
    const t = tir ? null : edge ? 90 : Math.asin(Math.min(1,n/m*Math.sin(a*d)))/d;
    const hit = stage===3 ? tir && Math.abs(a-target)<=1 && a-2<c-1e-9
      : stage>0 && t!==null && Math.abs(t-target)<=1+1e-9;
    return {c,t,edge,tir,hit};
  }
  function point(angle,r) {
    return [Math.sin(angle*d)*r, -Math.cos(angle*d)*r].join(" ");
  }
  function arc(a,b,r) {
    return `M${point(a,r)} A${r} ${r} 0 0 1 ${point(b,r)}`;
  }
  const names = ["입사각 θ₁","위쪽 굴절률 n₁","아래쪽 굴절률 n₂"];
  const controls = names.map((name,i) => {
    const locked = fixed.includes(i);
    return `<div class="li-field">
      <div class="li-row"><span>${name} ${locked?'<small>고정</small>':''}</span><b data-val="${i}"></b></div>
      ${locked ? "" : `<div class="li-row li-range">
        <button type="button" aria-label="${name} 줄이기" data-down="${i}">−</button>
        <input type="range" data-input="${i}" aria-label="${name}" min="${i?100:0}" max="${i?240:85}" step="1" value="${start[i]}">
        <button type="button" aria-label="${name} 늘리기" data-up="${i}">+</button></div>`}
      </div>`;
  }).join("");
  let ticks = "", stars = "";
  for(let a=0;a<360;a+=2){
    const major = a%10===0;
    ticks+=`<path d="M${point(a,major?165:171)} L${point(a,176)}" stroke="${major?'#9cbad7':'#678aac'}" stroke-width="${major?1.6:.9}"/>`;
  }
  [30,60,120,150].forEach(a=>{
    ticks+=`<text transform="translate(${point(a,192)})" text-anchor="middle" dy=".35em" fill="#c7d9ed" font-size="14">${a>90?180-a:a}°</text>`;
  });
  for(let i=0;i<180;i++){
    stars+=`<circle cx="${Math.sin(321.63*i)*550}" cy="${Math.cos(812*i)*218}" r="${i%9?.7:1.35}" fill="#bee6ff" opacity="${.15+(i%13)/27}"/>`;
  }
  host.innerHTML = `<style>
    .li-lab{--ice:#86caff;display:grid;grid-template-columns:minmax(0,1.65fr) minmax(285px,1fr);grid-template-rows:auto 1fr auto;gap:14px 22px;color:#f4f8ff;font-size:15px;line-height:1.5;word-break:keep-all;font-variant-numeric:tabular-nums}
    .li-lab *{box-sizing:border-box}
    .li-title{grid-column:2}
    .li-title strong{font-size:20px}
    .li-title p,.li-note p{margin:5px 0 0;color:#c9d9ed}
    .li-scene{grid-area:1/1/3/2;align-self:start;border:1px solid #3a526f;border-radius:18px;overflow:hidden;background:#0a1427}
    .li-frame{position:relative;isolation:isolate}
    .li-frame svg{width:100%;height:clamp(310px,47vh,380px);display:block;touch-action:pan-y;overflow:hidden}
    .li-frame svg text{font-family:inherit;paint-order:stroke;stroke:#101f3c;stroke-width:3px}
    .li-frame label{position:absolute;left:12px;background:#081629c9;padding:3px 8px;color:#d8eaff;border-radius:8px;font-size:13px;pointer-events:none}
    .li-upper{top:10px}.li-lower{bottom:10px}
    .li-frame .li-emitter.move{touch-action:none;cursor:grab}
    .li-key{display:flex;justify-content:center;gap:15px;padding:6px 3px;background:#101f34;font-size:13px;color:#d6e3f6}
    .li-key span:before{content:"";display:inline-block;width:13px;height:3px;vertical-align:middle;margin-right:5px;background:#f7ae6a}
    .li-key span+span:before{background:#ff80ad}.li-key span+span+span:before{background:#65e8fb}
    .li-key span:last-child.li-receiver:before{height:9px;width:9px;border:2px solid #a7ffb2;border-radius:3px;background:none}
    .li-stats{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;padding:10px 0}
    .li-stats span{font-size:13px;color:#bed2e9}
    .li-stats span+span{border-left:1px solid #283b56}
    .li-stats b{display:block;font-size:18px;color:#fff}
    .li-fields{grid-column:2}
    .li-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
    .li-field{margin:0 0 12px}
    .li-field small{margin-left:5px;color:#abbdd4}
    .li-row b{font-size:17px;color:var(--ice)}
    .li-lab button{color:inherit;font:inherit;cursor:pointer;padding:8px 13px;background:#182940;border:1px solid #405673;border-radius:11px}
    .li-range{margin-top:4px}
    .li-range button{width:34px;height:32px;padding:0;font-size:18px}
    .li-range input{width:0;flex:1;min-width:0;height:28px;accent-color:var(--ice);cursor:pointer}
    .li-lab button:hover{filter:brightness(1.17)}
    .li-lab button:disabled{opacity:.45;cursor:default}
    .li-lab .li-apply{flex:1;background:var(--ice);color:#09172d;border-color:transparent;font-weight:700}
    .li-msg{margin:10px 0 0;color:#b8e4ff;font-size:14px}
    .li-note{grid-column:1/-1;padding:10px 14px;background:#16243c9c;border-radius:12px;font-size:14px}
    .li-note summary{cursor:pointer;color:#d8eaff}
    .li-hit{animation:liHit .6s ease-out}
    @keyframes liHit{30%{filter:brightness(2)}}
    .li-glint{opacity:0;animation:liGlow .45s linear both}
    @keyframes liGlow{0%{opacity:0;stroke-dashoffset:8}10%,85%{opacity:1}100%{opacity:0;stroke-dashoffset:-100}}
    @media(prefers-reduced-motion:reduce){.li-hit,.li-glint{animation:none}}
    @media(max-width:760px){
      .li-lab{display:flex;flex-direction:column;gap:12px}
      .li-scene{width:100%}
      .li-frame svg{height:clamp(260px,89vw,352px)}
      .li-key{gap:8px;font-size:12px}
      .li-title strong{font-size:18px}
    }
  </style>
  <div class="li-lab">
    <div class="li-title"><strong>${titles[stage]}</strong><p>${tasks[stage]}</p></div>
    <div class="li-scene">
      <div class="li-frame"><label class="li-upper"></label><label class="li-lower"></label>
        <svg viewBox="-205 -213 410 426" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="수평 경계면 위아래의 광선 경로. 세로 점선은 법선.">
          <defs>
            <linearGradient id="li-metal"><stop stop-color="#556b89"/><stop offset=".35" stop-color="#d9eeff"/><stop offset=".7" stop-color="#95adc9"/><stop offset="1" stop-color="#405476"/></linearGradient>
            <radialGradient id="li-halo"><stop stop-color="#fff"/><stop offset=".18" stop-color="#c7edff" stop-opacity=".83"/><stop offset="1" stop-color="#89dcff" stop-opacity="0"/></radialGradient>
          </defs>
          ${stars}
          <circle r="181" fill="#07152e" fill-opacity=".16" stroke="#addbff" stroke-opacity=".27"/>
          <circle r="159" fill="none" stroke="#91c7fb" stroke-opacity=".18"/>
          <circle r="119" fill="none" stroke="#91c7fb" stroke-opacity=".16" stroke-dasharray="2 5"/>
          ${ticks}
          <path d="M-1600 0 H1600" stroke="#8eeaff" stroke-opacity=".18" stroke-width="9"/>
          <path d="M-1600 0 H1600" stroke="#b7e7ff" stroke-width="1.5"/>
          <path d="M0 -194V188" stroke="#ebf4ff" stroke-opacity=".74" stroke-dasharray="6 5"/>
          <text x="11" y="204" font-size="16" fill="#e4eeff">법선</text>
          <g class="li-optics"></g>
          <g class="li-emitter ${fixed.includes(0)?'':'move'}">
            <rect x="-25" y="-203" width="50" height="64" rx="12" fill="transparent"/>
            <rect x="-13" y="-188" width="26" height="40" rx="6" fill="url(#li-metal)" stroke="#14253b" stroke-width="2"/>
            <path d="M-13 -181H13 M-13 -177H13 M-13 -173H13" stroke="#263958" stroke-width="2.7"/>
            <circle cy="-163" r="4.4" fill="#ffbc6c" stroke="#485c6e" stroke-width="2"/>
            <rect x="-9" y="-150" width="18" height="7" rx="2" fill="#354861"/>
            <path d="M-6 -144H6" stroke="#ffd391" stroke-width="3"/>
          </g>
        </svg>
      </div>
      <div class="li-key"><span>입사광</span><span>반사광</span><span>굴절광</span>${stage?'<span class="li-receiver">수신기</span>':''}</div>
      <div class="li-stats"><span>반사각<b class="li-ref"></b></span><span>굴절각 θ₂<b class="li-tra"></b></span><span>임계각<b class="li-crit"></b></span></div>
    </div>
    <div class="li-fields">${controls}
      <div class="li-row"><button type="button" class="li-reset">초기화</button><button type="button" class="li-apply">${stage?'수신 확인':'위아래 매질 바꾸기'}</button></div>
      <p class="li-msg" role="status"></p>
    </div>
    <details class="li-note"><summary>스넬 법칙과 전반사 조건</summary>
      <p>각도는 경계면에 수직인 법선에서 재요. 반사각은 입사각과 같고, 굴절각은 <b>n₁ sin θ₁ = n₂ sin θ₂</b>를 만족해요.</p>
      <p>n₁ &gt; n₂일 때 임계각 θ<sub>c</sub>는 sin θ<sub>c</sub> = n₂/n₁로 구해요. 임계각에서는 굴절각이 90°이고, 입사각이 임계각보다 커지면 전반사가 일어나요.</p>
      <p>평평한 경계면과 빛을 흡수하지 않는 균일한 등방성 매질을 가정해요. 광선의 색은 경로를 구별하는 표시예요. 밝기는 빛의 세기를 나타내지 않아요.</p>
    </details>
  </div>`;
  const svg = $(".li-frame svg"), emitter = $(".li-emitter"), msg = $(".li-msg");
  const field = names.map((_,i) => ({
    input: $(`[data-input="${i}"]`), val: $(`[data-val="${i}"]`),
    down: $(`[data-down="${i}"]`), up: $(`[data-up="${i}"]`)
  }));
  const orange="#ffb451", pink="#ff74a6", blue="#5aeafc";
  function ray(angle,color,incoming=false,dashed=false) {
    const line = incoming ? "M0 -144V0" : "M0 0V-157";
    return `<g transform="rotate(${angle})" fill="none" stroke="${color}" stroke-linecap="round">
      <path d="${line}" stroke-width="20" opacity=".08"/>
      <path d="${line}" stroke-width="10" opacity=".25"/>
      <path d="${line}" stroke-width="4.6" ${dashed?'stroke-dasharray="8 9"':''}/>
      <path d="${line}" stroke-width="1.2" stroke="white" opacity=".78"/>
      <path d="${incoming?'M-6 -104l6 10 6-10':'M-6 -73l6-10 6 10'}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="${line}" pathLength="100" stroke="white" stroke-width="5" stroke-dasharray="8 110" class="li-glint" style="animation-delay:${incoming?0:.38}s"/>
    </g>`;
  }
  function angleMark(a,b,r,color) {
    return b>a ? `<path d="${arc(a,b,r)} L0 0Z" fill="${color}" opacity=".14"/>
      <path d="${arc(a,b,r)}" stroke="${color}" stroke-width="2" fill="none"/>` : "";
  }
  function render(check=false) {
    const [a,n,m] = values, {tir,t,c,edge,hit} = solve(a,n,m);
    field.forEach(({input,val,down,up},i)=>{
      val.textContent = format(values[i],i);
      if(input) {
        input.value = values[i];
        input.setAttribute("aria-valuetext",val.textContent);
        down.disabled = values[i]===+input.min;
        up.disabled = values[i]===+input.max;
      }
    });
    $(".li-ref").textContent = n===m ? "없음" : a+"°";
    $(".li-tra").textContent = tir ? "전반사" : deg(t);
    $(".li-crit").textContent = c===null ? "없음" : deg(c);
    $(".li-upper").textContent = "n₁ = "+format(n,1);
    $(".li-lower").textContent = "n₂ = "+format(m,2);
    const tint = v => `hsl(${220-(v-100)*.18},60%,${15+(v-100)*.18}%)`;
    svg.style.background = `linear-gradient(#08132b,${tint(n)} 50%,${tint(m)} 50%,#08132b)`;
    emitter.setAttribute("transform",`rotate(${-a})`);
    let paths = angleMark(-a,0,55,orange) + ray(-a,orange,true);
    if(n!==m) paths += angleMark(0,a,40,pink) + ray(a,pink,false,a===0);
    if(!tir) paths += angleMark(180-t,180,55,blue) + ray(180-t,blue);
    if(stage) paths += `<g transform="rotate(${stage===3?target:180-target})" class="${check&&hit?"li-hit":""}">
      <rect x="-14" y="-182" width="28" height="25" rx="5" fill="#1c3750" stroke="#a7ffb2" stroke-width="2"/>
      <path d="M-9 -176 H9 M-9 -172 H9" stroke="#6b9398" stroke-width="2.3"/>
      <rect x="-3" y="-166" width="6" height="12" rx="2" fill="#a7ffb2"/>
      ${hit?'<circle cy="-157" r="25" fill="url(#li-halo)"/>':''}
    </g>`;
    $(".li-optics").innerHTML = paths + '<circle r="23" fill="url(#li-halo)"/><circle r="4" fill="#fff"/>';
    let note = tir ? "입사각이 임계각보다 커서 전반사가 일어나요."
      : edge ? "입사각이 임계각과 같아 굴절광이 경계면을 따라가요."
      : n===m ? "굴절률이 같으면 반사 없이 그대로 통과해요."
      : a===0 ? "수직으로 입사하면 굴절광은 직진하고 반사광은 왔던 길을 되짚어요."
      : n<m ? "굴절광이 법선에 가까워져요." : "굴절광이 법선에서 멀어져요.";
    if(check) {
      if(hit) note = stage===3
        ? `수신 성공! ${a}°에서는 전반사하고 ${a-2}°에서는 굴절각 ${deg(solve(a-2,n,m).t)}로 빛이 나가요.`
        : `수신 성공! 굴절각 ${deg(t)}로 빛이 도달했어요.`;
      else if(stage===3) {
        note = Math.abs(a-target)>1 ? "반사각은 입사각과 같아요. 입사각부터 수신기 방향에 맞춰 보세요."
          : !tir ? "전반사가 필요해요. 위쪽 굴절률을 높여 임계각을 낮춰 보세요."
          : `${a-2}°에서도 아래쪽으로 빛이 나가지 않아요. 위쪽 굴절률을 조금 낮춰 보세요.`;
      } else if(tir) note = "전반사 중이에요. 아래쪽 굴절률을 높여 임계각이 45°보다 커지게 해 보세요.";
      else note = `굴절각 ${deg(t)}가 목표보다 ${t>target?'커요':'작아요'}. ` +
        (stage===1 ? `입사각을 ${t>target?'줄여':'늘려'} 보세요.` : `아래쪽 굴절률을 ${t>target?'높여':'낮춰'} 보세요.`);
    }
    msg.textContent = note;
    msg.style.color = check ? hit ? "#a7ffb2" : "#ffd198" : "";
    if(check && hit && !done) { done = true; win(); }
  }
  const events = [];
  function listen(el,type,fn) {
    el.addEventListener(type,fn);
    events.push(()=>el.removeEventListener(type,fn));
  }
  field.forEach(({input,up,down},i)=>{
    if(!input) return;
    listen(input,"input",()=>{values[i]=+input.value;render();});
    listen(up,"click",()=>{values[i]++;render();});
    listen(down,"click",()=>{values[i]--;render();});
  });
  listen($(".li-reset"),"click",()=>{ values=start.slice(); render(); });
  listen($(".li-apply"),"click",()=>{
    if(!stage) [values[1],values[2]]=[values[2],values[1]];
    render(!!stage);
  });
  if(!fixed.includes(0)) {
    listen(emitter,"pointerdown",e=>{
      if(!e.isPrimary || e.button!==0) return;
      emitter.setPointerCapture(drag=e.pointerId);
    });
    listen(emitter,"lostpointercapture",()=>{drag=null;});
    listen(emitter,"pointermove",e=>{
      if(e.pointerId!==drag) return;
      const bounds = svg.getBoundingClientRect();
      const x=bounds.left+bounds.width/2-e.clientX, y=bounds.top+bounds.height/2-e.clientY;
      if(x*x+y*y<100) return;
      values[0]=Math.min(85, Math.max(0, Math.round(Math.atan2(x,y)/d)));
      render();
    });
  }
  render();
  return () => events.forEach(remove=>remove());
};
