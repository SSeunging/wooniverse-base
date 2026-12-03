/* Teacher guide and local student notes. No accounts or network calls. */
(() => {
  "use strict";
  const labs = [
    ["탐사선 발사장", "속력을 고정하고 30°와 60°로 발사하면 착지 거리와 최고 높이는 각각 어떻게 달라질까요?", "평지에서 중력 가속도는 일정하며 공기 저항을 무시해요."],
    ["궤도 관측소", "같은 거리에서 원 궤도 속력보다 조금 빠르게 출발하면 출발점은 근지점일까요, 원지점일까요?", "지구 중심에서 거리를 재며 위성에는 지구의 중력만 작용해요."],
    ["파동 통신소", "경로차가 2 m이고 파장이 2 m일 때, B의 초기 위상을 0°에서 180°로 바꾸면 P의 진폭은 어떻게 달라질까요?", "두 파원의 진동수와 진폭은 같고 거리에 따른 진폭 감소는 무시해요."],
    ["충돌 시험장", "질량과 충돌 직전 속력이 같을 때 충돌 시간을 두 배로 늘리면 충격량, 힘, 압축 거리는 각각 몇 배가 될까요?", "완충기가 일정한 힘을 가해 수레를 멈추며 수레는 튕겨 나오지 않아요."],
    ["광학 연구소", "위쪽과 아래쪽의 굴절률을 서로 바꾸면 전반사가 일어나는 조건은 어떻게 달라질까요?", "매질은 각각 균일하고 경계면은 평면이에요. 각도는 법선을 기준으로 재요."]
  ];
  const css = `
    dialog.wg{position:fixed;inset:0;margin:auto;padding:0;width:min(650px,94vw);max-height:90vh;max-height:90dvh;overflow:auto;border:1px solid #536088;border-radius:22px;background:#101a34;color:#eff3ff;box-shadow:0 24px 70px #020818a8;line-height:1.55;font-size:15px;word-break:keep-all;overflow-wrap:anywhere;text-align:left;overscroll-behavior:contain}
    dialog.wg::backdrop{background:#04081bd6;backdrop-filter:blur(6px)}
    .wg *,.wg-paper *{box-sizing:border-box}
    .wg .wg-top{position:sticky;top:0;background:#101a34;display:flex;align-items:center;gap:8px;padding:14px 20px;border-bottom:1px solid #394362;z-index:1}
    .wg h2,.wg p,.wg h3{margin:0}
    .wg h2{font-size:21px;margin-right:auto}
    .wg h3,.wg label{font-size:16px;color:#ffd780;font-weight:bold}
    .wg .wg-in{display:grid;gap:12px;padding:20px}
    .wg .wg-box{background:#1a2644;padding:12px 15px;border-radius:13px}
    .wg .wg-box p{margin:4px 0}
    .wg .wg-sub{font-size:13px;color:#b8c8e6}
    .wg .wg-stars,.wg-paper .wg-stars{display:flex;justify-content:space-between;align-items:center}
    .wg .wg-stars b{color:#ffd780;letter-spacing:4px;font-size:17px}
    .wg textarea{display:block;width:100%;min-height:84px;resize:vertical;margin-top:5px;padding:9px 12px;border-radius:11px;border:1px solid #4b5b7b;background:#0b132a;color:#fff;font:inherit;font-weight:400;user-select:text}
    .wg button{font:inherit;font-weight:bold;font-size:14px;border:none;border-radius:11px;background:#283759;color:#fff;padding:9px 12px;cursor:pointer}
    .wg button:first-of-type{background:#ffd780;color:#251d0f}
    .wg button:focus-visible,.wg textarea:focus-visible{outline:2px solid #fff;outline-offset:2px}
    .wg-paper{display:none}
    @media(max-width:420px){.wg .wg-in,.wg .wg-top{padding:13px}.wg h2{font-size:17px}}
    @media print{
      @page{size:A4 portrait;margin:16mm}
      html,body{display:block!important;position:static!important;height:auto!important;min-height:0!important;width:auto!important;overflow:visible!important;margin:0!important;padding:0!important;background:white!important}
      body>*:not(.wg-paper),body::before,body::after,dialog.wg::backdrop{display:none!important}
      body>.wg-paper{display:block!important;color:#14203b;font:10.5pt/1.45 "Malgun Gothic",sans-serif;word-break:keep-all;overflow-wrap:anywhere;text-align:left}
      .wg-paper *{text-shadow:none}
      .wg-paper h2{font-size:21pt;border-bottom:2pt solid #14203b;padding-bottom:2mm;margin:0 0 4mm}
      .wg-paper h3{font-size:12pt;margin:0}
      .wg-paper p{margin:1mm 0}
      .wg-paper .wg-box{border:1px solid #9ca8bb;border-radius:3mm;margin:3mm 0;padding:2mm 4mm;break-inside:avoid}
      .wg-paper .wg-sub{font-size:9.5pt;color:#495670}
      .wg-paper .wg-stars b{letter-spacing:2mm;font-size:12pt}
      .wg-paper .wg-note{min-height:47mm}
      .wg-paper .wg-answer{margin-top:3mm;word-break:normal;white-space:normal}
    }`;
  function add(parent,tag,text="",cls="") {
    const el=document.createElement(tag);
    el.textContent=text;
    if(cls)el.className=cls;
    parent.append(el);
    return el;
  }
  function open(title,fill){
    if(document.querySelector("dialog.wg"))return;
    const style=add(document.head,"style",css);
    const paper=add(document.body,"div","","wg-paper");
    const dialog=add(document.body,"dialog","","wg");
    dialog.setAttribute("aria-label",title);
    const top=add(dialog,"div","","wg-top");
    add(top,"h2",title);
    add(top,"button","인쇄").onclick=()=>window.print();
    const close=add(top,"button","닫기");
    close.autofocus=true;
    close.onclick=()=>dialog.close();
    add(paper,"h2","WOONIVERSE  ·  "+title);
    fill(add(dialog,"div","","wg-in"),paper);
    dialog.onclose=()=>{dialog.remove();paper.remove();style.remove();};
    dialog.addEventListener("keydown",e=>e.stopPropagation());
    dialog.showModal();
  }
  window.showGuide=()=>open("교사용 가이드",(view,paper)=>{
    const box=add(view,"div","","wg-box");
    add(box,"h3","50분 수업 예시");
    [
      "5분 · 두 명씩 한 기지를 골라 아래 질문의 답을 예측합니다.",
      "15분 · 자유 탐구에서 변인 하나만 바꿔 세 번 실험하고 수치를 기록합니다.",
      "20분 · 조작자와 기록자 역할을 바꿔 미션에 도전합니다.",
      "10분 · 탐구 기록에 예측과 결과를 비교해 적고 다른 모둠과 공유합니다."
    ].forEach(s=>add(box,"p",s));
    labs.forEach(([title,q,assumption])=>{
      const section=add(view,"div","","wg-box");
      add(section,"h3",title);
      add(section,"p",q);
      add(section,"p",assumption,"wg-sub");
    });
    add(view,"p","학생 기록은 교사에게 자동 제출되지 않습니다. 인쇄하거나 인쇄 창에서 PDF로 저장해 제출하도록 안내하세요.","wg-sub");
    paper.append(view.cloneNode(true));
  });
  window.showRecord=(nickname,progress)=>open("탐구 기록",(view,paper)=>{
    const name=String(nickname||"탐험가");
    const total=progress.flat().filter(Boolean).length;
    const box=add(view,"div","","wg-box");
    const date=new Date().toLocaleDateString("ko-KR");
    add(box,"h3",name+"  ·  별 "+total+" / 15");
    add(box,"p",date+"  ·  왼쪽부터 미션 1, 2, 3 순서예요.","wg-sub");
    labs.forEach(([title],i)=>{
      const row=add(box,"div","","wg-stars");
      add(row,"span",title);
      const stars=add(row,"b",progress[i].map(ok=>ok?"★":"☆").join(""));
      stars.setAttribute("aria-label",progress[i].map((ok,j)=>"미션 "+(j+1)+(ok?" 성공":" 미완료")).join(", "));
    });
    paper.append(box.cloneNode(true));
    const storage=add(view,"p","메모는 이 브라우저에 자동 저장되고 별명을 바꿔도 남아요. 공용 기기에서는 다른 사람도 볼 수 있어요. 각 칸은 180자까지 쓸 수 있어요.","wg-sub");
    storage.setAttribute("role","status");
    function warn(){storage.textContent="이 브라우저에서는 메모를 저장할 수 없어요. 닫기 전에 인쇄하거나 PDF로 저장하세요.";}
    [
      ["1. 질문과 예측","어느 기지에서 무엇을 바꾸면 어떤 결과가 나올까요?"],
      ["2. 실험과 결과","고정한 조건과 바꾼 조건을 구분하고, 측정값을 단위와 함께 비교해 보세요."],
      ["3. 해석과 다음 탐구","결과가 예측과 맞았나요? 물리 원리로 설명하고 다음에 확인할 점을 적어 보세요."]
    ].forEach(([title,prompt],i)=>{
      const key="wooniverse.notes.v1."+i;
      const label=add(view,"label",title);
      const area=add(label,"textarea");
      area.maxLength=180;
      area.placeholder=prompt;
      try{area.value=localStorage.getItem(key)||"";}catch{warn();}
      const block=add(paper,"div","","wg-box wg-note");
      add(block,"h3",title);
      add(block,"p",prompt,"wg-sub");
      const answer=add(block,"p",area.value,"wg-answer");
      area.oninput=()=>{
        answer.textContent=area.value;
        try{localStorage.setItem(key,area.value);}catch{warn();}
      };
    });
  });
})();
