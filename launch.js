/* All distances and times in the trajectory calculation are SI units. */
window.labs.launch = function(host, stage, win) {
  const mission = [
    "각도를 바꾸며 같은 거리에 도착하는 두 궤적을 찾아보세요.",
    "달의 보급 기지에 캡슐을 보내세요. 착륙 범위는 86~94 m입니다.",
    "달에서 44 m 지점의 장벽(높이 23 m)을 넘어 87~93 m에 착륙하세요.",
    "화성에서 34 m 지점의 관측창(높이 27~29 m)을 지나 71~73 m에 착륙하세요."
  ];
  const bodies = ["달", "화성", "지구"], gravity = [1.62, 3.71, 9.81];
  const fixed = stage === 1 || stage === 2;
  const goal = stage === 3 ? 72 : 90, tolerance = [0,4,3,1][stage], gate = stage === 2 ? 44 : 34;
  const root = document.createElement("section");
  root.className = "wv-launch";
  root.innerHTML = `
  <style>
  .wv-launch{container-type:inline-size;color:#f1f4ff;font-size:15px;text-align:left;line-height:1.52}
  .wv-launch *{box-sizing:border-box}
  .wv-launch .lg-goal{background:#ffcb6512;border:1px solid #ffcb6540;border-radius:13px;padding:10px 15px;margin-bottom:12px;font-weight:650;word-break:keep-all}
  .wv-launch .lg-goal b{color:#ffcb65;margin-right:10px}
  .wv-launch .lg-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,32%);gap:14px;align-items:start}
  .wv-launch .lg-scene,.wv-launch .lg-panel{background:#111b34;border:1px solid #384461;border-radius:16px;overflow:hidden}
  .wv-launch canvas{display:block;width:100%;height:clamp(260px,32cqi,345px)}
  .wv-launch .lg-stats{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;background:#111b34;padding:8px 0;color:#abbada;font-size:13px}
  .wv-launch .lg-stats div+div{border-left:1px solid #34405b}
  .wv-launch .lg-stats strong{display:block;color:white;font-size:clamp(15px,1.8cqi,19px);font-variant-numeric:tabular-nums}
  .wv-launch .lg-panel{display:grid;gap:12px;padding:16px}
  .wv-launch label{display:block;font-weight:640}
  .wv-launch output{float:right;color:#ffda86;font-variant-numeric:tabular-nums}
  .wv-launch input{width:100%;display:block;height:23px;margin:4px 0 0;accent-color:#ffcb65;cursor:pointer}
  .wv-launch button,.wv-launch select{font:inherit;color:inherit;border:1px solid #4c5979;border-radius:10px;background:#1a2745;cursor:pointer;padding:9px 12px}
  .wv-launch button:hover,.wv-launch select:hover{filter:brightness(1.13)}
  .wv-launch select{padding:6px 8px;font-size:14px}
  .wv-launch .lg-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
  .wv-launch .lg-main{flex:1;background:#ffcb65;color:#21180c;border-color:transparent;font-weight:750}
  .wv-launch .lg-message{padding:10px 11px;background:#080f23;border-radius:10px;font-size:14px;word-break:keep-all}
  .wv-launch .lg-message[data-result=win]{color:#71f4ce}
  .wv-launch .lg-message[data-result=miss]{color:#ffbfac}
  .wv-launch details{color:#c8d4f0;font-size:14px;margin:10px 0 5px;word-break:keep-all}
  .wv-launch summary{cursor:pointer;font-weight:700;padding:3px;color:#ffda86}
  .wv-launch details p{margin:8px 0}
  .wv-launch :focus-visible{outline:3px solid #84e3ff;outline-offset:3px}
  @container(max-width:745px){.wv-launch .lg-grid{grid-template-columns:1fr;gap:10px}.wv-launch .lg-panel{gap:9px;padding:13px}.wv-launch .lg-stats{padding:5px 0}.wv-launch canvas{height:clamp(230px,53cqi,340px)}}
  </style>
  <div class="lg-goal"><b>${stage ? "목표" : "탐구"} </b>${mission[stage]}</div>
  <div class="lg-grid">
   <div class="lg-scene">
    <canvas role="img" aria-label="같은 축척으로 표시한 캡슐의 포물선 궤적. 가로축은 수평 거리, 세로축은 높이."></canvas>
    <div class="lg-stats"><div>경과 시간<strong></strong></div><div>수평 거리<strong></strong></div><div>높이<strong></strong></div></div>
   </div>
   <div class="lg-panel">
    <div class="lg-row"><b>중력 가속도</b>${stage ? '<span>'+ (fixed ? '달 · 1.62' : '화성 · 3.71') +' m/s²</span>' :
      '<select aria-label="중력 가속도">'+bodies.map((b,i)=>'<option value="'+i+'">'+b+' · '+gravity[i]+' m/s²</option>').join('')+'</select>'}</div>
    <label>발사 각도<output></output><input aria-label="발사 각도 (도)" type="range" min="5" max="80" step="1" value="${[45,45,30,40][stage]}"></label>
    ${fixed ? '<div class="lg-row"><b>초기 속력</b><span>13.0 m/s · 고정</span></div>' : '<label>초기 속력<output></output><input aria-label="초기 속력 (m/s)" type="range" min="5" max="20" step="0.1" value="13"></label>'}
    <div class="lg-row"><button type="button" class="lg-main"></button><button type="button" class="lg-reset">초기화</button></div>
    <div class="lg-message" role="status"></div>
   </div>
  </div>
  <details><summary>포물선 운동 원리와 실험 조건</summary>
   <p>초기 속력이 v, 수평면과 이루는 발사 각도가 θ일 때, 수평 속도 v cos θ는 일정합니다. 위쪽을 양(+)으로 잡으면 수직 속도는 v sin θ − gt입니다.</p>
   <p>시간 t 뒤의 위치는 x = vt cos θ, y = vt sin θ − gt²/2입니다. 출발 높이에 돌아올 때까지의 시간은 T = 2v sin θ / g, 수평 도달 거리는 R = v² sin(2θ) / g입니다. 같은 속력과 중력에서 θ와 90° − θ의 도달 거리를 비교해 보세요.</p>
   <p>공기 저항을 무시하고 중력 가속도가 일정한 평지로 가정합니다. 캡슐은 발사 후 추진하지 않으며, 크기를 무시하고 중심 위치로 판정합니다. 장벽에 닿으면 실험이 끝납니다. 애니메이션은 재생 속도를 조절하며, 표시된 시간은 모형 속 시간입니다.</p>
  </details>`;
  host.append(root);
  const q = s=>root.querySelector(s);
  const [angle,speed] = root.querySelectorAll("input");
  const [ao,vo] = root.querySelectorAll("output");
  const planet = q("select"), play = q(".lg-main"), message = q(".lg-message");
  const stats = root.querySelectorAll("strong"), canvas = q("canvas");
  const back = document.createElement("canvas");
  const fg = canvas.getContext("2d"), bg = back.getContext("2d");
  let c, W, H, sc, ox, oy, gridStep, body, p, old, phase, elapsed, frame, stamp, won=false;
  const tau=2*Math.PI, num = n=>n.toFixed(2);
  function trajectory(degrees,v,g){
    const a=degrees*Math.PI/180, vx=v*Math.cos(a), vy=v*Math.sin(a);
    const T=2*vy/g, R=T*vx, peak=vy*vy/(2*g);
    const y=t=>Math.max(0,t*(vy-g*t/2));
    const check=gate/vx, h=check<=T?y(check):null;
    const hit=stage===2 && h!==null && h<=23;
    const end=hit?check:T;
    const ok=!!stage && !hit && Math.abs(R-goal)<=tolerance && (stage!==3 || (h>=27 && h<=29));
    return {a,vx,vy,g,T,R,peak,y,h,check,hit,end,ok};
  }
  function status(text, result=""){message.textContent=text;message.dataset.result=result}
  function prepare(){
    cancelAnimationFrame(frame);
    if(phase==="done") old=p;
    phase="ready";elapsed=0;
    body=planet?Number(planet.value):fixed?0:1;
    ao.textContent=angle.value+"°";
    if(speed)vo.textContent=Number(speed.value).toFixed(1)+" m/s";
    p=trajectory(+angle.value,speed?+speed.value:13,gravity[body]);
    play.textContent="캡슐 발사";
    status(stage ? (old ? "파란 점선은 직전 궤적입니다. 새 조건으로 발사해 보세요." :
      ["","각도를 조절한 뒤 발사하세요.","같은 거리에 더 높은 궤적으로 보낼 수 있을까요?","각도와 속력을 조절하세요. 하늘색 관측창을 통과해야 합니다."][stage]) :
      "예상 도달 거리 "+num(p.R)+" m · 최고 높이 "+num(p.peak)+" m · 비행 시간 "+num(p.T)+" s");
    resize();
  }
  function finish(){
    phase="done";play.textContent="다시 발사";
    if(!stage){status("착륙! 최고 높이는 "+num(p.peak)+" m였습니다. 조건을 바꾸면 이번 궤적이 파란 점선으로 남아요.");return}
    const land="착륙 "+num(p.R)+" m";
    const height=stage>=2 && p.h!==null ? gate+" m 지점 높이 "+p.h.toFixed(3)+" m · " : "";
    if(p.ok){
      status("보급 성공! "+height+land,"win");
      if(!won){won=true;win()}
    }else if(p.hit){
      status("높이 "+num(p.h)+" m에서 장벽에 닿았어요. 더 높은 궤적을 찾아보세요.","miss");
    }else{
      let notes=[];
      if(stage===3 && !(p.h>=27 && p.h<=29)) notes.push(p.h===null ? "관측창까지 도달하지 못했어요." : p.h<27 ? "관측창 아래로 지나갔어요." : "관측창 위로 지나갔어요.");
      if(Math.abs(p.R-goal)>tolerance)notes.push(p.R<goal?"기지에 못 미쳤어요.":"기지를 지나쳤어요.");
      status(height+land+". "+notes.join(" "),"miss");
    }
  }
  function tick(now){
    if(stamp!=null)elapsed=Math.min(p.end,elapsed+Math.min(0.06,(now-stamp)/1000)*p.T/Math.min(4,Math.max(1.4,p.T/3)));
    stamp=now;render();
    if(elapsed>=p.end){finish();return}
    frame=requestAnimationFrame(tick);
  }
  play.onclick=()=>{
    if(phase==="flying"){
      cancelAnimationFrame(frame);phase="paused";play.textContent="계속";
      status("수평 속도 "+num(p.vx)+" m/s · 수직 속도 "+num(p.vy-p.g*elapsed)+" m/s");return;
    }
    if(phase==="done")prepare();
    phase="flying";stamp=null;play.textContent="일시 정지";
    status("비행 중 · 일시 정지하면 속도 성분을 볼 수 있어요.");
    frame=requestAnimationFrame(tick);
  };
  q(".lg-reset").onclick=()=>{
    old=null;phase="ready";angle.value=angle.defaultValue;
    if(speed)speed.value=speed.defaultValue;
    if(planet)planet.value=0;
    prepare();
  };
  angle.oninput=prepare;
  if(speed)speed.oninput=prepare;
  if(planet)planet.onchange=prepare;

  // The background is cached. Both plot axes share one pixels-per-metre scale.
  const X=x=>ox+x*sc, Y=y=>oy-y*sc;
  function resize(){
    W=canvas.clientWidth;H=canvas.clientHeight;
    if(W<100 || H<100)return;
    const d=Math.min(2,window.devicePixelRatio || 1);
    for(const ctx of [fg,bg]){
      ctx.canvas.width=Math.round(W*d);ctx.canvas.height=Math.round(H*d);
      ctx.setTransform(ctx.canvas.width/W,0,0,ctx.canvas.height/H,0,0);
    }
    const span=stage?110:Math.max(p.R,old?.R||0,p.peak,old?.peak||0);
    const top=stage?54:Math.max(p.peak,old?.peak||0);
    oy=H-43;
    sc=Math.min((W-73)/span,(oy-48)/top);
    ox=40+Math.max(0,(W-73-sc*span)*.43);
    gridStep=[.1,.25,.5,1,2,5,10,20,25,50,100,200].find(x=>x*sc>=42)||500;
    backdrop();render();
  }
  function path(points,fill,color,w=1){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(fill){c.fillStyle=fill;c.fill()}
    if(color){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
  }
  function line(x,y,x2,y2,col,w){path([[x,y],[x2,y2]],null,col,w)}
  function disk(x,y,r,fill){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill();
  }
  function glow(x,y,r,col){
    const grad=c.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+"00");disk(x,y,r,grad);
  }
  function label(str,x,y,col="#dae6ff",align="center"){
    c.font="600 12px system-ui, sans-serif";c.textAlign=align;
    c.lineJoin="round";c.strokeStyle="#101833cc";c.lineWidth=3;c.strokeText(str,x,y);
    c.fillStyle=col;c.fillText(str,x,y);
  }
  function backdrop(){
    c=bg;
    let seed=73;
    function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
    const tint=["#7596cb","#db866b","#58c1b7"][body],sky=c.createLinearGradient(0,0,0,oy);
    sky.addColorStop(0,"#090e24");sky.addColorStop(.65,["#242c58","#492d50","#143658"][body]);sky.addColorStop(1,tint);
    c.fillStyle=sky;c.fillRect(0,0,W,H);
    for(let i=0;i<W*.29;i++){
      const x=rand()*W,y=rand()*oy,r=rand();
      disk(x,y,.3+r*.85,r>.7?"#fff4daaa":"#adcfff75");
      if(r>.977){line(x,y-3,x,y+3,"#ddefff88");line(x-2,y,x+2,y,"#ddefff88")}
    }
    const cx=W*.77,cy=H*.27,r=H*.112;
    glow(cx,cy,2.9*r,tint+"60");
    const orb=c.createRadialGradient(cx-r*.85,cy-r*.45,0,cx-r*.85,cy-r*.45,r*1.6);
    orb.addColorStop(0,"#ecf8ff");orb.addColorStop(.24,tint);orb.addColorStop(.72,"#353862");orb.addColorStop(1,"#161a39");
    disk(cx,cy,r,orb);
    c.save();c.clip();
    for(let i=0;i<60;i++){
      const x=cx+(rand()*2-1)*r,y=cy+(rand()*2-1)*r;
      c.beginPath();c.ellipse(x,y,rand()*r*(body ? .21 : .49),rand()*r*.12,-.28,0,tau);
      c.fillStyle=rand()<.5?"#10173524":"#fffbe411";c.fill();
    }
    c.restore();
    for(let j=0;j<3;j++){
      let pts=[[0,H]];
      for(let x=-20;x<W+55;x+=10+rand()*35){
        pts.push([x,oy-(3-j)*H*(.023+.023*Math.cos(x/70+j)+rand()*.038)]);
      }
      pts.push([W,H]);path(pts,["#22274767","#202742aa","#151e37"][j],tint+"58");
    }
    c.fillStyle="#0e162a";c.fillRect(0,oy,W,H-oy);
    for(let i=0;i<W/6;i++){const x=rand()*W,y=oy+rand()*42;line(x,y,x+rand()*18,y,tint+"28")}
    for(let n=0;X(n)<W-30;n+=gridStep){
      line(X(n),36,X(n),oy+4,n?"#c3d7ff19":"#d8e5ff72");
      label(String(+n.toFixed(2)),X(n),oy+25);
    }
    for(let n=gridStep;Y(n)>49;n+=gridStep){
      line(ox-4,Y(n),W-12,Y(n),"#c3d7ff21");
      label(String(+n.toFixed(2)),ox-7,Y(n)+4,undefined,"right");
    }
    line(0,oy,W,oy,"#9ccffb99");
    label("m",W-14,oy+25);label("m",ox-7,35,undefined,"right");
    label(bodies[body],14,20,"#ffda86","left");
    label([old?"┄ 직전":"",!stage?"·· 예상":""].filter(Boolean).join("    "),W-14,20,"#cfe9ff","right");
    // Landing pad and instrument gates have their true in-model widths and heights.
    if(stage){
      const x=X(goal),l=X(goal-tolerance),u=X(goal+tolerance);
      glow(x,oy,36,"#29edbd66");
      c.fillStyle="#53ffc733";c.fillRect(l,oy-18,u-l,18);
      line(l,oy,u,oy,"#75ffd6",5);
      path([[x-4,oy-23],[x+4,oy-23],[x,oy-18]],"#84ffda");
      label(goal+" m",x,oy-29,"#93ffdb");
    }
    if(stage===2){
      const x=X(gate),y=Y(23);
      line(x,oy,x,y,"#ff756639",12);line(x,oy,x,y,"#ff886e",3);
      for(let a=y+5;a<oy;a+=9)line(x-4,a,x+4,a-4,"#ffae90");
      disk(x,y,3,"#fff2bf");label("23 m",x,y-10,"#ffc5a7");
    }
    if(stage===3){
      const x=X(gate);
      glow(x,Y(28),30,"#63eaff55");line(x,oy,x,Y(29),"#88e8ff66");
      for(const h of [27,29]){
        const y=Y(h),d=h===29?-6:6;
        path([[x-7,y+d],[x-4,y],[x+4,y],[x+7,y+d]],null,"#84f6ff",2);
      }
      label("27~29 m",x,Y(29)-12,"#91edff");
    }
    path([[ox-18,oy+6],[ox-12,oy-2],[ox+12,oy-2],[ox+18,oy+6]],"#657ca7","#abc9eb");
    line(ox-17,oy+6,ox+17,oy+6,"#233657",3);
    for(let i=-1;i<=1;i++)line(ox+6*i-2,oy+3,ox+6*i+2,oy+3,"#ffcb65",2);
    if(old)curve(old,old.end,"#87c5ff",1.6,[5,4]);
    if(!stage)curve(p,p.T,"#ffe4a9",2,[2,5]);
  }
  function curve(model,t,col,width,dash=[]){
    c.beginPath();c.moveTo(ox,oy);
    c.quadraticCurveTo(X(model.vx*t/2),Y(model.vy*t/2),X(model.vx*t),Y(model.y(t)));
    c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=width;c.stroke();c.setLineDash([]);
  }
  function render(){
    if(W<100 || H<100)return;
    c=fg;c.drawImage(back,0,0,W,H);
    const t=elapsed,x=X(t*p.vx),y=Y(p.y(t)),end=t>=p.end;
    if(t>0){
      curve(p,t,"#ffbe452f",8);curve(p,t,"#ffd572",2.5);
      for(let i=1;i<15;i++){
        const time=p.T*i/15;
        if(time>=t)break;
        disk(X(p.vx*time),Y(p.y(time)),2.4,"#fff7df");
      }
      if(stage===3 && t>=p.check){
        const col=p.h>=27&&p.h<=29?"#83ffdf":"#ff8d83";
        glow(X(gate),Y(p.h),16,col+"aa");disk(X(gate),Y(p.h),3,col);
      }
    }else{
      c.save();c.translate(ox,oy);c.rotate(-p.a);
      line(10,0,38,0,"#ffda86",2);path([[34,-4],[42,0],[34,4]],"#ffda86");c.restore();
    }
    glow(x,y,24,end&&stage?(p.ok?"#5bffe5bb":"#ff7860aa"):"#ffe2967c");
    c.save();c.translate(x,y);c.rotate(-Math.atan2(p.vy-p.g*t,p.vx));
    path([[-8,-6],[3,-6],[10,-2],[10,2],[3,6],[-8,6],[-8,-6]],"#edf5ff","#18243f",1.5);
    path([[-7,2],[9,1],[3,5],[-7,5]],"#8da7ce");
    line(-5,-5,-5,5,"#ffad36",3);
    disk(0,0,3.6,"#1e3656");disk(0,0,2,"#83f7ff");c.restore();
    stats[0].textContent=num(t)+" s";
    stats[1].textContent=num(p.vx*t)+" m";
    stats[2].textContent=num(p.y(t))+" m";
  }
  prepare();
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  return ()=>{cancelAnimationFrame(frame);observer.disconnect();root.remove()};
};
