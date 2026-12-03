'use strict';
(()=>{
const $=s=>document.querySelector(s)
const sites=[
 ["launch","탐사선 발사장","#ffcb65","포물선 운동","달에서 화성으로 가면 같은 각도로 던진 물체는 어디에 떨어질까요? 보급 캡슐을 목표 지점에 착륙시켜 보세요."],
 ["orbit","궤도 관측소","#bda0ff","중력과 위성 운동","같은 위치에서 위성을 더 빠르게 출발시키면 궤도는 어떻게 바뀔까요? 원 궤도부터 12시간 주기의 타원 궤도까지 설계해 보세요."],
 ["wave","파동 통신소","#58e4db","파동의 간섭","한 곳에서는 신호를 키우고 다른 곳에서는 지울 수 있을까요? 두 파동의 파장과 위상차를 바꾸며 간섭 무늬를 관찰하세요."],
 ["impact","충돌 시험장","#ff9768","운동량과 충격량","같은 수레를 멈출 때 충돌 시간을 늘리면 힘과 충격량은 어떻게 달라질까요? 좁은 도크에서도 시료를 보호할 완충기를 설계하세요."],
 ["light","광학 연구소","#86caff","빛의 굴절과 전반사","매질의 경계에서 빛은 어디로 향할까요? 굴절률과 입사각을 조절해서 빛을 수신기에 보내 보세요."]
]
const paths={
launch:'M8 12Q12 3 21 3Q21 12 12 16ZM10 9H6L2 14L8 13M15 14V18L10 22L11 16M7 17Q4 16 3 21Q8 20 7 17M14 8a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
orbit:'M5 13A7 7 0 0 1 17 7M19 11A7 7 0 0 1 7 17M5 12C-5 23 7 20 14 15C24 9 25 2 17 6M3 4h4M5 2v4M18 20h3m-1.5-1.5v3',
wave:'M4 6L18 16A9 9 0 0 1 4 6ZM11 11L15 6M15 2Q22 2 22 9M16 5Q19 5 19 8M8 17L6 21H15L13 18',
impact:'M2 10H11L14 14V17H2M5 20a1.5 1.5 0 1 0 0-3a1.5 1.5 0 1 0 0 3M12 20a1.5 1.5 0 1 0 0-3a1.5 1.5 0 1 0 0 3M19 10V21M22 10L19 13M22 15L19 18M14 8L12 4M17 7V2M20 7L22 4M2 13H7',
light:'M3 19L11 4L19 19ZM1 13L7 12L15 12L23 16M15 12L23 12M15 12L23 8',
left:'M15 5L8 12L15 19',right:'M9 5l7 7-7 7',exit:'M6 6l12 12M18 6L6 18',
drag:'M19 10Q27 15 13 17M9 17Q-3 15 5 10M16 14L12 17L16 20M9 12V7a3 3 0 0 1 6 0v5M12 7V8',
reset:'M4 5v5h5M4 10a8 8 0 1 1 0 5',edit:'M4 20l1-5L17 3l4 4L9 19zM14 6l4 4',
book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
help:'M9 9a3 3 0 1 1 5 2Q12 12 12 14M12 17v.1M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0',
full:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',
share:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
off:'M12 5L7 9H3V15H7L12 19ZM16 9L22 15M22 9L16 15',on:'M12 5L7 9H3V15H7L12 19ZM16 9Q19 12 16 15M19 6Q25 12 19 18'
}
const icon=k=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))
const key='wooniverse.base.v1', modal=$('#modal'),body=$('#contents'),host=$('#host')
let saved,timer,sound=false,audio,cleanup,turn
try{saved=JSON.parse(localStorage.getItem(key))}catch{}
let nickname=String(saved?.nickname||'우주 탐험가').slice(0,12)
const stars=sites.map((_,i)=>[0,1,2].map(j=>saved?.stars?.[i]?.[j]===true))
function notify(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3000)}
function save(){try{localStorage.setItem(key,JSON.stringify({stars,nickname}))}catch{notify('저장이 차단되어 이 화면을 닫으면 기록이 사라져요.')}}
function tone(win=false){
 if(!sound)return
 try{
 audio??=new AudioContext()
 audio.resume()
 ;(win?[523,659,784,1047]:[659]).forEach((f,j)=>{
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+.11*j
 o.frequency.value=f;o.connect(g);g.connect(audio.destination)
 g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);o.start(t);o.stop(t+.33)
 })
 }catch{}
}

const count=i=>stars[i].filter(Boolean).length, medals=i=>'<span class="medals">'+stars[i].map(v=>v?'<em>★</em>':'☆').join('')+'</span>'
const emblem=k=>'<span class="emblem">'+icon(k)+'</span>'
const pins=[],dock=[]
sites.forEach(([k,n,c],i)=>{
 for(let [parent,list] of [['#dock',dock],['#pins',pins]]){
  let b=document.createElement('button')
  b.onclick=()=>openSite(i);b.style.setProperty('--c',c);$(parent).append(b);list.push(b)
  if(list===pins)b.className='pin'
 }
})
for(let i=0;i<24;i++){
 let s=document.createElement('i'),w=5+Math.random()*10
 s.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;width:'+w+'px;height:'+w+'px;animation-delay:-'+Math.random()*5+'s'
 $('.stars').append(s)
}
function update(){
 let t=stars.flat().filter(Boolean).length
 $('#nickname').textContent=nickname;$('#total').textContent='★ '+t+' / 15'
 $('#rank').textContent=t===15?'수석 연구원':t>=9?'선임 연구원':t>=3?'연구원':'수습 연구원'
 $('.progress i').style.width=t/15*100+'%'
 sites.forEach(([k,n],i)=>{
  pins[i].innerHTML='<b>'+(i+1)+'</b><span>'+n+'</span><small>★ '+count(i)+'</small>'
  dock[i].innerHTML=emblem(k)+'<span><b>'+n.replace(' ',' <span>')+'</span></b>'+medals(i)+'</span>'
  for(let b of [pins[i],dock[i]])b.setAttribute('aria-label',(i+1)+' '+n+', 별 '+count(i)+'개')
 })
}
function dialog(html,c='#ffd57e'){
 body.innerHTML=html;modal.style.setProperty('--c',c)
 modal.setAttribute('aria-label',body.querySelector('h2').textContent)
 modal.showModal()
}
$('#dismiss').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
function go(k,s){if(modal.open)modal.close();location.hash=k+'/'+s}
function openSite(i){
 const [k,n,c,topic,q]=sites[i],next=stars[i].indexOf(false)+1
 tone()
 dialog(emblem(k)+'<small>기지 0'+(i+1)+'　·　'+topic+'</small><h2>'+n+medals(i)+'</h2><p>'+q+'</p><button id="free">자유 실험</button><button id="mission" class="primary">'+(next?'미션 '+next+' 도전':'미션 다시 하기')+'　→</button>',c)
 $('#free').onclick=()=>go(k,0);$('#mission').onclick=()=>go(k,next||1)
}
$('#profile').onclick=()=>{
 dialog('<form><h2>내 탐험가 카드</h2><p>별 3개를 모으면 연구원, 9개면 선임 연구원, 15개면 수석 연구원이 됩니다.</p><label>별명 (최대 12자)<input id="nameInput" autocomplete="off" maxlength="12"></label><p>이 브라우저에 한 명의 기록을 보관해요. 별명을 바꿔도 별과 메모는 유지돼요.</p><button class="primary">저장</button><button type="button" id="clear">기록 초기화</button></form>')
 const input=$('#nameInput');input.value=nickname
 const renderer=$('#world').dataset.renderer==='webgl'?'WebGL':'호환 모드'
 body.querySelector('form .primary').insertAdjacentHTML('beforebegin','<label class="flight-choice"><input type="checkbox" id="arrivalOn" checked>입장 장면 자동 재생</label><p style="font-size:12px;margin:4px 0">기기에서 동작 줄이기를 켜면 자동 재생을 건너뛰어요.<br>현재 기지 그래픽 · '+renderer+'</p>')
 try{$('#arrivalOn').checked=localStorage.getItem('wooniverse.arrival')!=='off'}catch{}
 body.querySelector('form').onsubmit=e=>{
  e.preventDefault();nickname=input.value.trim()||'우주 탐험가'
  try{localStorage.setItem('wooniverse.arrival',$('#arrivalOn').checked?'on':'off')}catch{}
  save();update();modal.close()
 }
 $('#clear').onclick=()=>{
  if(!confirm('별명과 별, 탐구 메모를 모두 지울까요? 되돌릴 수 없어요.'))return
  try{for(let j=0;j<3;j++)localStorage.removeItem('wooniverse.notes.v1.'+j);localStorage.removeItem(key);location.reload()}catch{notify('브라우저 저장소에 접근할 수 없어요.')}
 }
}
$('#record').onclick=()=>showRecord(nickname,stars)
$('#help').onclick=()=>showGuide()
$('#sound').innerHTML=icon('off')
$('#sound').onclick=e=>{sound=!sound;tone();e.currentTarget.innerHTML=icon(sound?'on':'off');$('#sound').setAttribute('aria-label',sound?'효과음 끄기':'효과음 켜기')}
$('#full').onclick=async()=>{try{await(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}catch{notify('이 브라우저에서는 전체 화면을 지원하지 않아요.')}}
$('#share').onclick=async()=>{
 if(location.protocol==='file:'){notify('온라인에서 열면 링크를 공유할 수 있어요.');return}
 try{await navigator.clipboard.writeText(location.href);notify('실험 주소를 복사했어요.')}catch{prompt('주소를 복사하세요.',location.href)}
}
$('#back').onclick=()=>location.hash='base'
function route(){
 if(modal.open)modal.close()
 cleanup?.();cleanup=null;host.replaceChildren()
 let [k,num]=location.hash.slice(1).split('/'),i=sites.findIndex(info=>info[0]===k),s=/^[0123]$/.test(num)?+num:0
 $('#map').hidden=i>=0;$('#activity').hidden=i<0;window.scrollTo(0,0)
 if(i<0){document.title='WOONIVERSE · 물리 탐험 기지';turn??=createIsland($('#world'),$('#fx'),pins,openSite);return}
 const [,n,c]=sites[i]
 document.title=n+' · WOONIVERSE'
 $('#labtitle').textContent=n;$('#activity').style.setProperty('--c',c)
 const tabs=$('#tabs'),success=$('#success'),next=$('#advance')
 success.hidden=true;tabs.replaceChildren()
 for(let j=0;j<=3;j++){
  let b=document.createElement('button')
  b.textContent=j?(stars[i][j-1]?'★ ':'')+'미션 '+j:'자유 실험'
  if(j===s)b.setAttribute('aria-current','page')
  b.onclick=()=>go(k,j);tabs.append(b)
 }
 cleanup=labs[k](host,s,()=>{
  if(!s)return
  stars[i][s-1]=true;save();update();tone(true)
  tabs.children[s].textContent='★ 미션 '+s;success.hidden=false
  next.textContent=s===3?'기지로 돌아가기':'다음 미션 →'
  next.onclick=s===3?$('#back').onclick:()=>go(k,s+1)
 })
}
$('#left').onclick=()=>turn(-1);$('#right').onclick=()=>turn(1);$('#reset').onclick=()=>turn(0)
window.addEventListener('hashchange',route)
update();route()
})()
