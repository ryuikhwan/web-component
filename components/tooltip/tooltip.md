# Tooltip

짧은 보충 설명을 제공합니다. 입력 조건과 오류처럼 항상 읽어야 할 정보는 본문에 둡니다.

## 연결

공통 디자인 토큰은 `styles/foundation.css`로 연결합니다. 전역 스타일도 사용하려면 대신 `styles/global.css`를 연결합니다. 그다음 개별 CSS와 JS를 연결하거나 통합 `components/component.css`와 `components/component.js`를 사용하세요. 둘을 중복으로 불러올 필요가 없습니다. 닫기 아이콘을 쓰면 아이콘 CSS와 라이브러리 매핑도 연결합니다.

```html
<link rel="stylesheet" href="components/tooltip/tooltip.css">
<script type="module" src="components/tooltip/tooltip.js"></script>

<div class="uix-tooltip" data-arrow>
  <button type="button"><span class="label">저장</span></button>
  <div class="content" popover="hint" role="tooltip">현재 기기에만 저장됩니다.</div>
</div>
```

## 구조와 속성

루트의 직계 자식으로 트리거 한 개와 .content 한 개를 둡니다. 호버형에는 버튼 또는 href가 있는 링크를 씁니다. 트리거가 Dropdown이면 루트 바로 아래에 `.uix-dropdown`을 두고, 설명은 그 안의 버튼에 연결됩니다. 설명 안에 조작 요소를 넣지 않습니다. 닫기 같은 조작이 필요하면 클릭형을 사용합니다. 클릭형과 Dropdown은 같은 버튼의 `popovertarget`을 함께 쓰지 않습니다.

| 루트 속성 | 기본값 | 동작 |
| --- | --- | --- |
| data-trigger | hover | 포인터 또는 키보드 초점으로 표시합니다. click은 버튼이 여는 팝오버입니다. |
| data-color | inverse | primary, brand, secondary, neutral, inverse, positive, negative, warning, informative. 루트에 지정하면 말풍선, 글자, 화살표에 함께 적용됩니다. |
| data-position | top | top, bottom, left, right, start, end 중 선호 위치입니다. 공간에 따라 바뀔 수 있습니다. |
| data-arrow | 없음 | 있으면 화살표가 표시됩니다. 끌 때 속성을 제거합니다. |
| data-size | 생략 | sm은 짧은 설명에 맞춰 여백과 글자를 줄입니다. |

말풍선 색은 `--uix-tooltip-background`, 글자색은 `--uix-tooltip-foreground`로 바꿉니다. 생략하면 `data-color`의 기본 색을 사용합니다.

## 클릭형

```html
<div class="uix-tooltip" data-trigger="click" data-position="bottom">
  <button type="button"><span class="label">배송 안내</span></button>
  <div class="content" popover="auto">
    <div class="body">영업일 기준 2~3일 내에 도착합니다.</div>
    <button type="button" class="close" aria-label="닫기"><span class="label">×</span></button>
  </div>
</div>
```

클릭형에는 role="tooltip"을 사용하지 않습니다. 모듈이 패널에 `role="dialog"`를 두고, 이름이 없으면 트리거 이름으로 `aria-labelledby`를 연결합니다. 트리거와 닫기 버튼에는 type="button"을 지정합니다. Escape, 바깥 클릭, 닫기 버튼으로 닫습니다. 팝오버 안에서 작업을 강제하거나 초점을 가두지 않습니다.

## Script

- 문서 단위로 이벤트를 위임하고 MutationObserver로 동적 삽입, 교체, 제거, 문구 및 관련 속성 변경을 감지합니다. 초기화 호출이 필요 없습니다. 별도의 Shadow DOM 안은 자동 탐색하지 않습니다.
- 호버형은 초점 또는 포인터 진입 후 200ms에 열립니다. 트리거의 포커스와 포인터가 모두 벗어나고 설명 위에도 포인터가 없으면 450ms 뒤 닫힙니다. Escape는 대기 중인 표시도 취소합니다.
- 고유한 설명 ID를 자동으로 부여합니다. 호버형은 기존 aria-describedby를 보존하고 중복 설명을 피합니다. 클릭형은 popovertarget과 aria-expanded를 관리합니다. 동일한 속성을 프레임워크에서 중복 관리하지 마세요.
- 열린 동안 크기와 스크롤 변화를 추적합니다. 상태를 읽으려면 .content의 네이티브 toggle 이벤트와 event.newState를 사용합니다. 별도의 커스텀 이벤트는 없습니다.
- 빈 문구, disabled, aria-disabled="true", data-loading에는 열리지 않습니다. aria-disabled는 업무 동작 자체를 차단하지 않습니다.
- 서비스는 데이터 조회와 오류 처리를 담당합니다. 서버 응답은 textContent로 넣습니다. 클릭형의 닫기 버튼이 지워지지 않게 .body만 갱신합니다.

```js
function updateMessage(root, message) {
  const body = root.querySelector(':scope > .content > .body')
  const target = body || root.querySelector(':scope > .content')
  target.textContent = message ?? ''
}
```

Popover API가 없으면 설명을 일반 내용으로 표시합니다. CSS Anchor Positioning이 없으면 화면 중앙에 표시합니다. Popover API를 지원하는 브라우저에서 JS를 생략하면 자동 연결이 작동하지 않습니다.

키보드, 포인터, 터치, 모서리 위치, 닫기, 비동기 문구 변경 및 제거 후 재삽입을 확인하세요.

## 브라우저별 표시 방식

`@supports`로 `overlay: auto`와 `transition-behavior: allow-discrete`를 모두 지원하는지 확인합니다. 지원하면 닫힘 효과가 끝날 때까지 툴팁을 최상위 레이어에 유지합니다. 미지원 환경에서는 열릴 때 투명도와 위치를 전환하고 닫을 때 바로 사라질 수 있습니다. 동작 줄이기를 켜면 전환을 생략합니다.

## RTL

화면 기준 좌우는 `left`, `right`로 지정합니다. 글 방향을 따르는 `start`와 `end`는 RTL에서 각각 오른쪽과 왼쪽을 우선합니다. 공간이 부족하면 실제 표시 위치가 바뀔 수 있습니다.

## JavaScript API

`open()`, `close()`, `toggle()`로 열기, 닫기, 전환을 요청합니다. 동기 처리는 성공 여부를 boolean으로, 대기 작업이 있으면 Promise<boolean>으로 반환합니다. 취소되거나 실패하면 false입니다.

동적으로 추가한 루트는 자동 연결됩니다. 바로 조작하려면 `getOrCreateInstance(target)`으로 연결하세요. `getInstance(target)`은 연결된 인스턴스만 조회합니다. 둘 다 사용할 수 없으면 null을 반환합니다. target은 CSS 선택자 또는 요소입니다.

`init(target)`은 연결, `refresh(target)`는 상태를 유지한 갱신, `destroy(target)`는 연결 해제, `reset(target)`은 해제 후 재연결입니다. 반환값은 없습니다. 대상을 생략하면 문서 전체에 적용합니다. 외부 Grid나 모달의 표시 완료 후 해당 영역에 refresh를 호출할 수 있습니다.

`tooltip:beforeopen` → `tooltip:open`, `tooltip:beforeclose` → `tooltip:close`. trigger와 panel은 DOM 요소입니다. 브라우저가 직접 닫는 경로는 완료 이벤트만 받을 수 있습니다. detail에는 component(문자열), element(루트 요소), source(pointer, keyboard, api, attribute, system), originalEvent(Event 또는 null)가 포함됩니다. 이벤트는 상위 요소로 전파됩니다.

전환 전 이벤트에서 preventDefault()로 취소하거나 동기적으로 waitUntil(promise)을 등록하세요. 모두 성공한 경우에만 적용합니다. 실패 시 `tooltip:error`의 detail.error와 action을 확인하고 재시도하세요. 중복 요청은 합치고 요청 교체나 연결 해제 시 signal로 취소를 알립니다.

```js
import { getOrCreateInstance } from './components/component.js'

const root = document.querySelector('.uix-tooltip')
const instance = getOrCreateInstance(root)
await instance?.open()
```

```js
// components/component.global.js를 모듈로 연결한 후 실행합니다.
const instance = window.UIX.getOrCreateInstance('.uix-tooltip')
instance?.open()
```

```js
document.addEventListener('tooltip:beforeopen', event => {
  const { element, signal, waitUntil } = event.detail
  if (!element.dataset.url) return
  waitUntil(fetch(element.dataset.url, { signal }).then(response => {
    if (!response.ok) throw new Error(String(response.status))
    return response.json()
  }))
})
```

## 접근성 지침

- **설명 연결** 버튼 자체에 동작을 알 수 있는 이름을 제공하세요. 호버형은 `aria-describedby`로 추가 설명을 연결합니다. Dropdown 버튼에도 같은 방식으로 연결할 수 있고, 메뉴가 열리면 설명은 닫힙니다. 필수 안내는 본문에도 표시하고 링크나 버튼은 호버형 설명 안에 넣지 마세요.
- **클릭형 이름** 클릭형 패널은 대화상자로 읽힙니다. 패널 이름을 직접 주려면 `aria-label` 또는 `aria-labelledby`를 지정하세요.
- **키보드와 포인터** 키보드 포커스와 마우스 오버로 설명이 열리고, 설명 위로 포인터를 옮겨도 유지되는지 확인하세요. `Escape`로 포커스를 옮기지 않고 닫을 수 있어야 합니다.
- **터치와 닫기** 터치 화면이나 상호작용이 필요한 내용은 클릭형을 사용하세요. 닫기 버튼에 이름을 제공하고 키보드로 열고 닫은 뒤 원래 버튼에서 조작을 이어갈 수 있는지 확인합니다.
