# Popover

버튼에 연결된 비모달 대화상자입니다. 링크와 명령 목록은 Dropdown, 짧은 보충 설명은 Tooltip, 배경 접근을 차단하는 작업은 Modal을 사용합니다.

## 설치와 구조

styles/foundation.css 또는 styles/global.css 뒤에 components/component.css를 연결합니다. components/component.js를 모듈로 한 번 불러옵니다. 개별 설치 시 popover.css와 popover.js, 사용하는 Button과 Icon 및 Origin 매핑이 필요합니다.

```html
<div class="uix-popover" data-arrow data-align="center">
  <button class="uix-button" type="button"><span class="label">옵션</span></button>
  <div class="content" popover="auto">
    <header class="header">
      <h3 class="title">보고서 옵션</h3>
      <p class="description">포함할 내용을 선택하세요.</p>
    </header>
    <div class="body">
      <div class="uix-field" data-orientation="horizontal" data-control="start">
        <label class="label" for="report-chart">차트</label>
        <input class="uix-checkbox" id="report-chart" type="checkbox">
      </div>
    </div>
    <footer class="footer">
      <button class="uix-button" type="button" data-popover-close><span class="label">닫기</span></button>
    </footer>
  </div>
</div>
```

- 루트 직계 버튼과 .content가 한 쌍입니다. .body에 폼, SVG, 차트, 다른 컴포넌트를 배치합니다. 폼 중첩은 피하세요.
- .header와 .footer는 선택 사항이며 각각 data-border="none"으로 선을 숨깁니다. 헤더 직계 button.close 또는 button[data-popover-close]로 닫습니다. 저장 버튼은 성공 후 API로 닫습니다.
- data-position은 bottom(기본), top, left, right, start, end를 지원합니다. data-align은 start(기본), center, end입니다. 논리 방향은 RTL을 따릅니다. 공간이 부족하면 반전하며 좌우가 모두 좁으면 세로로 엽니다. data-arrow는 기본 생략합니다.
- --uix-popover-width(20rem, 320px), --uix-popover-max-height(80dvh), --uix-popover-padding(16px), --uix-popover-background(상승 표면), --uix-popover-arrow-size(8px), --uix-popover-gap(8px, px 또는 rem)을 루트에서 재정의합니다.

## JavaScript

```js
import { getOrCreateInstance, init, refresh, destroy, reset } from './components/component.js'
const root = document.querySelector('.uix-popover')
const api = getOrCreateInstance(root)
root.addEventListener('popover:beforeopen', e => {
  // e.detail.waitUntil(loadData(e.detail.signal))
})
root.addEventListener('popover:error', e => console.error(e.detail.error))
await api.open()
```

- component.global.js 모듈 사용 시 window.UIX에서 동일한 API를 제공합니다. 문서 추가·삭제는 자동 감지합니다. 즉시 연결 또는 ShadowRoot 사용 시 init(root), 위치 갱신은 refresh(root), 해제는 destroy(root), 재연결은 reset(root)입니다.
- getInstance(root)는 미연결 시 null을 반환합니다. open(), close(), toggle()은 성공 여부 또는 비동기 대기 시 Promise&lt;boolean&gt;을 반환합니다.
- 버튼과 API 요청에서 popover:beforeopen, popover:beforeclose는 preventDefault()로 취소할 수 있습니다. 동기 리스너 안에서 detail.waitUntil(promise)을 호출하세요. 반대 요청과 해제는 signal을 중단합니다. 거부되면 popover:error의 action과 error를 확인하고 다시 시도합니다.
- popover:open과 popover:close의 detail에는 component, element, trigger, panel, source, originalEvent가 있습니다. 네이티브 외부 클릭과 Escape는 사전 이벤트 없이 닫힙니다. 브라우저 Popover API가 없으면 고정 위치와 문서 이벤트로 대체하며 상위 잘림의 영향을 받을 수 있습니다.

## 접근성

호출 버튼에 이름을 제공하세요. 모듈이 dialog 역할과 제목·설명을 연결하며 제목이 없으면 버튼 이름을 참조합니다. 직접 지정한 aria-label 또는 aria-labelledby가 우선합니다. 아이콘 닫기 버튼에는 aria-label을 지정하세요. Enter, Space, 터치로 엽니다. 패널 또는 autofocus 요소로 포커스가 이동합니다. Tab 이동과 배경 스크롤은 허용하며 Escape나 닫기 버튼으로 돌아옵니다. 차트는 동일 정보를 텍스트로도 제공합니다.
