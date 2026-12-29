# Dropdown

버튼에 연결된 동작이나 링크를 펼칩니다. 폼 값 선택에는 네이티브 select를 사용합니다.

## 연결

공통 디자인 토큰은 `styles/foundation.css`로 연결합니다. 전역 스타일도 사용하려면 대신 `styles/global.css`를 연결합니다. MPA와 SPA 모두 그다음 `components/component.css`와 `<script type="module" src="components/component.js"></script>`를 한 번 연결합니다. 개별 사용은 `components/button/button.css`, `components/dropdown/dropdown.css`, `components/dropdown/dropdown.js` 순입니다. 아이콘, 배지, 버튼 그룹을 쓰면 해당 스타일과 아이콘 매핑도 연결합니다.

일반 링크 목록에는 Native Popover를 권장합니다. 버튼의 `popovertarget`과 패널의 고유 `id`를 일치시키면 버튼이 암시적 앵커가 됩니다. Native Popover는 `data-native`와 `popovertarget`으로 브라우저에 열기·닫기를 맡깁니다. CSS 앵커 미지원 시 화면 중앙에 표시합니다. Popover API가 없으면 네이티브 트리거를 숨기고 목록을 본문에 노출합니다. 이 환경에서 접고 펼쳐야 한다면 `details`를 사용합니다.

```html
<div class="uix-dropdown" data-indicator>
  <button type="button" class="uix-button"><span class="label">문서 작업</span></button>
  <ul class="content" popover="auto">
    <li><button type="button" class="item"><span class="label">수정</span></button></li>
    <li><a class="item" href="/button">버튼 문서</a></li>
  </ul>
</div>
```

```html
<div class="uix-dropdown" data-native data-indicator>
  <button type="button" class="uix-button" popovertarget="related-pages"><span class="label">관련 문서</span></button>
  <ul class="content" id="related-pages" popover="auto">
    <li><a class="item" href="/button">Button</a></li>
    <li><a class="item" href="/button-group">Button Group</a></li>
  </ul>
</div>
```

```html
<details class="uix-dropdown" data-indicator>
  <summary class="uix-button"><span class="label">관련 문서</span></summary>
  <ul class="content">
    <li><a class="item" href="/button">Button</a></li>
    <li><a class="item" href="/button-group">Button Group</a></li>
  </ul>
</details>
```

## 공개 속성

| 루트 속성 | 기본 | 지원 값과 동작 |
| --- | --- | --- |
| data-position | bottom | top, bottom, left, right, start, end. 공간이 부족하면 반대편과 화면 경계를 확인합니다. |
| data-align | start | start, center, end. 좌우로 열면 위, 가운데, 아래에 맞춥니다. |
| data-trigger | click | hover는 마우스 진입으로도 미리 엽니다. 터치와 키보드 조작을 유지합니다. |
| data-type | 생략 | menu만 명령 메뉴 탐색을 적용합니다. |
| data-size | md | 2xs, xs, sm, md, lg, xl, 2xl, 3xl의 항목 최소 높이는 20, 24, 28, 32, 36, 40, 48, 56px입니다. |
| data-width | auto | trigger는 버튼 너비, full은 루트 너비와 위치를 사용합니다. |
| data-close | auto | outside는 항목 실행 후 유지하고 manual은 외부 클릭에도 유지합니다. 트리거 재클릭과 Escape로 닫습니다. |
| data-hover | 배경 강조 | `bold`는 항목의 배경을 유지하고 글자 굵기를 600으로 바꿉니다. 텍스트 트리거에도 적용되며 `--uix-dropdown-hover-weight`로 조절합니다. |
| data-check | 생략 | 현재 항목 끝에 체크 아이콘을 배치합니다. 일반 목록은 `aria-current`, 명령 메뉴는 `menuitemradio`와 `aria-checked`를 사용합니다. |
| data-native | 생략 | 브라우저의 기본 팝오버로 제어합니다. |
| data-indicator | 생략 | 단일 버튼 끝에 펼침 표시를 추가합니다. |
| data-arrow | 생략 | 실제 배치 방향에 맞춰 패널 화살표를 그립니다. |
| data-full-size | 생략 | 루트와 트리거 영역이 가용 너비를 채웁니다. |

- `.content`의 `data-color`로 역할별 soft 배경을 적용합니다. `role="separator"` 구분선은 패널 너비를 채웁니다.
- `--uix-dropdown-indicator-icon`, `--uix-dropdown-selected-icon`은 mask용 이미지 URL입니다. 각각 `--uix-dropdown-indicator-size`, `--uix-dropdown-selected-size`로 크기를 조절합니다. 기본 이미지는 Origin의 `arrow-down-s-line.svg`와 `check-line.svg`입니다. 항목 간격은 `--uix-dropdown-item-gap`입니다.
- `--uix-dropdown-width`는 자동 너비를, `--uix-dropdown-max-height`는 최대 높이를 조정합니다. 화면에 남은 공간이 더 작으면 내부 스크롤을 사용합니다.
- 직접 자식인 트리거 버튼과 `.content`를 하나씩 둡니다. Split Button은 루트 안에 `.uix-button-group`을 두고 옵션 버튼에만 `data-dropdown-trigger`를 붙입니다. 그 버튼에 장식용 `span.indicator`를 넣고 접근 가능한 이름을 제공합니다.
- 항목은 `li > button.item` 또는 `li > a.item`을 사용합니다. `.label`, `.description`, `kbd.shortcut`, 아이콘, 배지, 로딩을 조합합니다. 제목은 `li.title`, 구분선은 `li.divider[role=separator]`입니다.
- 항목의 `data-color`는 neutral 기본과 primary, brand, secondary, inverse, positive, negative, warning, informative를 지원합니다. 현재 링크에는 `aria-current="page"`를 사용합니다.

명령 메뉴에서 현재 항목을 고를 때는 아래처럼 작성합니다. 선택한 항목에 `aria-checked="true"`를 지정하고, 기본은 서비스에서 선택 상태를 관리합니다. `data-check="auto"`는 명령 메뉴에서 클릭 또는 키보드로 항목을 선택할 때 체크를 자동으로 옮깁니다. 클릭의 기본 동작을 취소하면 기존 선택을 유지합니다. 모듈은 항목을 `menuitemradio`로 연결하고 `aria-checked`를 맞춥니다.

```html
<div class="uix-dropdown" data-type="menu" data-check data-indicator>
  <button type="button" class="uix-button"><span class="label">보기</span></button>
  <ul class="content" popover="auto">
    <li><button type="button" class="item" aria-checked="true"><span class="label">목록</span></button></li>
    <li><button type="button" class="item"><span class="label">격자</span></button></li>
  </ul>
</div>
```

## 상태와 이벤트

동적으로 삽입한 요소와 교체된 트리거·목록은 자동으로 연결됩니다. 목록 ID가 없으면 생성합니다. `popovertarget`, 앵커 이름과 ARIA 상태는 모듈이 관리합니다. 직접 삽입한 직후 같은 실행 흐름에서 제어할 때는 연결이 끝난 다음에 호출합니다.

네이티브 환경에서는 목록의 `showPopover()`, `hidePopover()`, `togglePopover()`와 `beforetoggle`, `toggle`을 사용합니다. 실행 이벤트는 항목의 `click`입니다. 서비스가 실제 저장·이동·단축키를 연결합니다. 항목에 `data-keep-open`을 붙이면 auto에서도 열린 상태를 유지합니다. 클릭 기본 동작을 취소해도 자동 닫기를 생략합니다.

비동기 요청 전 해당 버튼에 `disabled`, `data-loading`, `aria-busy="true"`를 지정하고 상태 문구와 `uix-loading`을 제공합니다. 성공과 실패 모두 원래 상태를 복원하고 실패 시 이유와 재시도 방법을 안내합니다. `aria-disabled` 링크에서는 `href`도 제거합니다. 숨긴 항목과 비활성 항목은 명령 탐색에서 건너뜁니다.

## 브라우저와 RTL

- 위치 계산은 `dropdown.js` 안에 둡니다. CSS Anchor Positioning과 `anchor-size()`를 조건부로 사용하고 미지원 환경에서는 뷰포트 좌표와 실측 너비를 사용합니다. Popover API가 없으면 JS로 표시와 닫기를 관리합니다. 이때 최상위 레이어가 없어 상위 요소의 transform과 overflow에 영향을 받을 수 있습니다.
- overlay 전환은 지원할 때만 적용하며 동작 줄이기에서는 전환을 생략합니다. `dir`을 상속하고 `start`와 `end`만 글 방향에 따라 반전합니다. `left`와 `right`는 화면 기준입니다.
- 두 테마, 강제 색상, 긴 문구, 스크롤, 화면 모서리, RTL, 동적 추가·삭제와 입력 방식 전환을 검증합니다.

## 공통 규격

기본 밀도의 2xs부터 3xl까지 높이는 루트 16px에서 20, 24, 28, 32, 36, 40, 48, 56px입니다. `data-touch`는 최소 44px의 타깃 공간을 확보합니다. `--control-touch-target`으로 조정합니다. 2xs는 인접 타깃 간격을 확인하세요.

공개 변수 `--uix-dropdown-height`, `--uix-dropdown-padding-inline`, `--uix-dropdown-gap`, `--uix-dropdown-radius`, `--uix-dropdown-font-size`, `--uix-dropdown-font-weight`, `--uix-dropdown-icon-size`는 공통 규격보다 우선합니다. 아이콘 방향의 여백은 2xl 이상에서 기본 4px, 그 외 2px을 줄입니다. `--uix-dropdown-icon-offset: 0px`로 해제합니다. 직접 지정한 아이콘 크기를 우선합니다.

## JavaScript API

`open()`, `close()`, `toggle()`로 열기, 닫기, 전환을 요청합니다. 동기 처리는 성공 여부를 boolean으로, 대기 작업이 있으면 Promise<boolean>으로 반환합니다. 취소되거나 실패하면 false입니다.

동적으로 추가한 루트는 자동 연결됩니다. 바로 조작하려면 `getOrCreateInstance(target)`으로 연결하세요. `getInstance(target)`은 연결된 인스턴스만 조회합니다. 둘 다 사용할 수 없으면 null을 반환합니다. target은 CSS 선택자 또는 요소입니다. HTML 전용 details와 data-native 예제에는 인스턴스가 없습니다.

`init(target)`은 연결, `refresh(target)`는 상태를 유지한 갱신, `destroy(target)`는 연결 해제, `reset(target)`은 해제 후 재연결입니다. 반환값은 없습니다. 대상을 생략하면 문서 전체에 적용합니다. 외부 Grid나 모달의 표시 완료 후 해당 영역에 refresh를 호출할 수 있습니다.

`dropdown:beforeopen` → `dropdown:open`, `dropdown:beforeclose` → `dropdown:close`. trigger와 panel은 DOM 요소입니다. 브라우저가 직접 닫는 경로는 완료 이벤트만 받을 수 있습니다. detail에는 component(문자열), element(루트 요소), source(pointer, keyboard, api, attribute, system), originalEvent(Event 또는 null)가 포함됩니다. 이벤트는 상위 요소로 전파됩니다.

전환 전 이벤트에서 preventDefault()로 취소하거나 동기적으로 waitUntil(promise)을 등록하세요. 모두 성공한 경우에만 적용합니다. 실패 시 `dropdown:error`의 detail.error와 action을 확인하고 재시도하세요. 중복 요청은 합치고 요청 교체나 연결 해제 시 signal로 취소를 알립니다.

```js
import { getOrCreateInstance } from './components/component.js'

const root = document.querySelector('.uix-dropdown')
const instance = getOrCreateInstance(root)
await instance?.open()
```

```js
// components/component.global.js를 모듈로 연결한 후 실행합니다.
const instance = window.UIX.getOrCreateInstance('.uix-dropdown')
instance?.open()
```

```js
document.addEventListener('dropdown:beforeopen', event => {
  const { element, signal, waitUntil } = event.detail
  if (!element.dataset.url) return
  waitUntil(fetch(element.dataset.url, { signal }).then(response => {
    if (!response.ok) throw new Error(String(response.status))
    return response.json()
  }))
})
```

## 접근성 지침

일반 목록은 버튼과 링크의 기본 역할과 Tab 순서를 유지합니다. 명령 메뉴는 `aria-haspopup="menu"`, `role="menu"`, `role="menuitem"`과 트리거 이름을 연결합니다. `data-check`와 함께 쓰면 항목은 `menuitemradio`이고 선택 여부는 `aria-checked`로 전달합니다. 명령 메뉴는 Enter·스페이스·아래 방향키로 첫 항목, 위 방향키로 마지막 항목에 진입합니다. 위아래 방향키, Home, End, 문자로 이동하고 Tab으로 빠져나갑니다. Escape는 메뉴 내부 포커스를 트리거로 복원하며 외부 클릭은 이동한 포커스를 유지합니다. 수동 모드는 트리거를 계속 조작할 수 있는 경우에만 사용합니다.
