# WOONIVERSE 물리 탐험 기지

[홈페이지 열기](https://sseunging.github.io/wooniverse-base/)

## 수업에서 사용하기

건물이나 아래쪽 실험실 이름을 누른 뒤 자유 실험 또는 미션을 선택하세요. 미션은 순서와 관계없이 풀 수 있고, 성공한 미션마다 별 한 개를 얻습니다. 실험실 상단의 연결 고리 버튼을 누르면 현재 미션의 주소를 복사합니다. 학생의 별명, 측정값과 메모는 링크에 포함되지 않습니다.

| 실험실 | 자유 실험 | 미션 1 |
| --- | --- | --- |
| 탐사선 발사장 | [포물선 운동](https://sseunging.github.io/wooniverse-base/#launch/0) | [시작](https://sseunging.github.io/wooniverse-base/#launch/1) |
| 궤도 관측소 | [위성 운동](https://sseunging.github.io/wooniverse-base/#orbit/0) | [시작](https://sseunging.github.io/wooniverse-base/#orbit/1) |
| 파동 통신소 | [파동의 간섭](https://sseunging.github.io/wooniverse-base/#wave/0) | [시작](https://sseunging.github.io/wooniverse-base/#wave/1) |
| 충돌 시험장 | [운동량과 충격량](https://sseunging.github.io/wooniverse-base/#impact/0) | [시작](https://sseunging.github.io/wooniverse-base/#impact/1) |
| 광학 연구소 | [굴절과 전반사](https://sseunging.github.io/wooniverse-base/#light/0) | [시작](https://sseunging.github.io/wooniverse-base/#light/1) |

물음표 버튼을 누르면 50분 수업 예시와 실험별 질문을 볼 수 있습니다. 탐험 기록에 관찰한 값을 직접 적고 인쇄하거나 PDF로 저장하세요.

## 기록과 공용 기기

별명, 별, 메모는 브라우저의 로컬 저장소에 보관하며 자동 제출이나 다른 기기와의 동기화는 지원하지 않습니다. 공용 기기에서는 학생이 바뀌기 전 기록을 출력한 뒤 탐험가 카드의 **기록 초기화**를 누르세요. 별명만 변경하면 이전 기록이 남습니다.

## 홈페이지 수정하기

- 별도 설치 없이 저장소를 내려받아 압축을 풀고 index.html을 열 수 있습니다. 오프라인 파일에서는 브라우저에 따라 기록 저장이 제한됩니다.
- 실험을 수정할 때는 해당 파일(launch.js, orbit.js, wave.js, impact.js, light.js)을 고칩니다. 교사용 안내는 guide.js, 실험 소개와 별 저장은 base.js, 기지 모형은 island.js, 화면 꾸미기는 base.css에서 관리합니다.
- 수정본은 같은 파일명으로 이 저장소 첫 화면의 **Add file → Upload files**에서 올리고 **Commit changes**를 누릅니다. main 브랜치의 최상위 폴더가 GitHub Pages에 자동 배포됩니다. Actions에서 배포 완료를 확인하세요.
- 독립 실험을 추가할 때는 새 HTML 파일을 같은 위치에 올려 해당 파일의 주소를 공유할 수 있습니다. 탐험 기지와 별을 연동하려면 base.js, island.js, guide.js의 실험 목록과 별 개수, index.html의 스크립트, base.css의 메뉴 배치도 수정해야 합니다.


## 입장 장면과 그래픽

홈페이지를 열면 구름을 지나 기지에 도착합니다. **건너뛰기**나 Esc로 바로 이동하고 **▷ 입장 장면**으로 다시 볼 수 있습니다. 탐험가 카드에서 자동 재생을 끌 수 있습니다. 미션 주소로 바로 접속하거나 기기의 동작 줄이기 설정을 켜면 자동 재생하지 않습니다.

기지는 WebGL을 우선 사용하고, 사용할 수 없으면 Canvas 2D 호환 모드로 표시합니다. 현재 방식을 탐험가 카드에서 확인할 수 있습니다. 그래픽 가속은 gpu.js, 입장 장면은 arrival.js와 cloud.webp를 사용합니다.

기지가 천천히 회전하면 우주 배경도 같은 시점으로 움직입니다. 기지를 끌거나 방향 버튼을 누르면 자동 회전이 멈춥니다. **자동 회전** 버튼으로 다시 시작하거나 **처음 시점으로** 버튼으로 지구와 고리 행성이 보이는 위치로 돌아가세요. 동작 줄이기를 켠 기기에서는 정지한 상태로 시작하며 호환 모드에서는 수동 회전만 지원합니다. 연속 배경은 panorama.webp와 panorama-mobile.webp입니다.

