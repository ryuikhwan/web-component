# YOUI

빌드 없이 쓰는 HTML·CSS·JavaScript 컴포넌트입니다. 현재 Button, Button Group, Dropdown, Tab, Icon, Tooltip, Badge, Loading, Modal, Popover와 폼 컴포넌트 17종을 사용할 수 있습니다. 나머지 폴더는 구현을 위한 골격입니다.

각 컴포넌트의 사용법은 `components/<name>/<name>.md`에 있습니다. 속성 이름과 값의 공통 규칙은 [컴포넌트 속성 설계 지침과 기존 마크업 변경표](AGENTS.md#컴포넌트-속성-설계-지침)를 따릅니다.

## 브라우저 호환성

공통 스타일은 `@supports (interpolate-size: allow-keywords)`를 통과할 때만 길이와 자동 크기 사이의 전환을 허용합니다. 미지원 환경에서는 자동 크기로 즉시 바뀝니다. 컴포넌트별 대체 동작은 [Icon](components/icon/icon.md)과 [Tooltip](components/tooltip/tooltip.md) 명세에서 확인하세요.

## 프로젝트에 적용

저장소 루트와 같은 깊이의 HTML에서 아래 코드를 사용합니다. styles, components, assets의 상대 경로를 유지하세요. 서버 템플릿과 SPA 모두 CSS를 한 번 연결하면 됩니다.

```html
<link rel="stylesheet" href="styles/global.css">
<link rel="stylesheet" href="components/component.css">
<link rel="stylesheet" href="assets/icons/library/origin/origin-selected.css">

<button type="button" class="uix-button">
  <span class="uix-icon" data-icon-library="origin" data-name="search-line" aria-hidden="true"></span>
  <span class="label">검색</span>
</button>
```

기존 프로젝트에는 `styles/global.css` 대신 `styles/foundation.css`를 연결하면 토큰과 색상, 테마만 적용합니다. 두 파일을 동시에 연결할 필요는 없습니다. 기존 접두어 `el-`은 클래스와 컴포넌트 변수에서 `uix-`로 변경했습니다. 기존 Element Size는 공통 Control 규격으로 통합했습니다.

`global.css`는 Foundation에 표준 초기화(reset), 사이트 기본값(base), HTML 요소 디자인(elements), 문서 간격(prose), 접근성 클래스(utility)를 추가합니다. 제목과 문단 사이 간격은 일반 화면에서 레이아웃으로 정하고 긴 글에는 `.uix-prose`를 사용합니다. 제외할 영역은 `.uix-not-prose`로 감쌉니다. 기존 화면의 특정 영역에 문서 스타일만 적용하려면 Foundation 다음에 `styles/prose.css`를 연결합니다.

 Button만 쓸 때는 component.css 대신 components/button/button.css를 연결하고 아이콘 매핑을 생략할 수 있습니다. 기존 `data-theme="dark"`는 `data-mode="dark"`로 옮기세요. html 또는 독립 영역에 `data-mode="light|dark"`와 `data-theme="default|ocean|custom"`을 함께 지정합니다. 기본값은 light와 default입니다. [Theme](docs/docs.html?page=theme)에서 시스템 연동과 사용자 정의 방법을 확인하세요.

포커스 표시는 CSS `:focus-visible`로 브라우저의 입력 방식 판정을 따릅니다. 텍스트 입력란은 포인터로 선택해도 표시될 수 있습니다. `docs/scripts/appearance.js`는 문서 헤더와 설정 저장 전용입니다.

글 방향은 상위 HTML의 `dir="rtl"` 또는 `dir="ltr"`을 상속합니다. 방향을 따라 반전할 아이콘에만 `data-mirror`를 지정하고 Tooltip은 글 방향에 따라 배치할 때 `start`, `end`를 사용하세요.

## 컴포넌트 선택

| 컴포넌트 | 개별 스타일 | 실행에 필요한 JS |
| --- | --- | --- |
| [Button](components/button/button.md) | components/button/button.css | 없음 |
| [Button Group](components/button-group/button-group.md) | components/button/button.css + components/button-group/button-group.css | 없음 |
| [Icon](components/icon/icon.md) | components/icon/icon.css + 파일 아이콘 매핑 | 없음 |
| [Loading](components/loading/loading.md) | components/loading/loading.css | 전체 화면 명령 대체용 components/loading/loading.js |
| [Popover](components/popover/popover.md) | components/popover/popover.css + Button, Icon | components/popover/popover.js |
| [Modal](components/modal/modal.md) | components/modal/modal.css + Button, Icon | 명령 호환 및 이벤트 연동용 components/modal/modal.js |
| [Badge](components/badge/badge.md) | components/badge/badge.css | 없음 |
| [Calendar](components/calendar/calendar.md) | components/component.css | components/calendar/calendar.js |
| [Checkbox](components/checkbox/checkbox.md) | components/component.css | 없음 |
| [Combobox](components/combobox/combobox.md) | components/component.css | components/combobox/combobox.js |
| [Combobox Native](components/combobox-native/combobox-native.md) | components/component.css | 없음 |
| [Date Picker](components/date-picker/date-picker.md) | components/component.css | 없음 |
| [Field](components/field/field.md) | components/component.css | 없음 |
| [Fieldset](components/fieldset/fieldset.md) | components/component.css | 없음 |
| [File Input](components/input-file/input-file.md) | components/component.css | 없음 |
| [Input Field](components/input-field/input-field.md) | components/component.css | 없음 |
| [Radio](components/radio/radio.md) | components/component.css | 없음 |
| [Range](components/range/range.md) | components/component.css | 없음 |
| [Rating](components/rating/rating.md) | components/component.css | 없음 |
| [Segmented](components/segmented/segmented.md) | components/component.css | 없음 |
| [Select](components/select/select.md) | components/component.css | 없음 |
| [Select Native](components/select-native/select-native.md) | components/component.css | 없음 |
| [Switch](components/switch/switch.md) | components/component.css | 없음 |
| [Textarea](components/textarea/textarea.md) | components/component.css | 없음 |
| [Dropdown](components/dropdown/dropdown.md) | components/button/button.css + components/dropdown/dropdown.css | components/dropdown/dropdown.js |
| [Tab](components/tab/tab.md) | components/tab/tab.css (스크롤 버튼은 Button과 Icon 및 Origin 매핑 추가) | components/tab/tab.js |
| [Tooltip](components/tooltip/tooltip.md) | components/tooltip/tooltip.css | components/tooltip/tooltip.js |

Calendar, Combobox, 전체 화면 Loading, Dropdown, Modal, Popover, Tab 또는 Tooltip 사용 시 통합 스타일과 함께 다음 모듈을 한 번 연결합니다. 서버가 JS 파일을 올바른 JavaScript MIME 형식으로 제공해야 합니다. 동적으로 마크업을 추가해도 별도 초기화가 필요 없습니다.

```html
<script type="module" src="components/component.js"></script>
<div class="uix-tooltip" data-arrow>
  <button type="button" class="uix-button"><span class="label">저장</span></button>
  <div class="content" popover="hint" role="tooltip">현재 기기에만 저장됩니다.</div>
</div>
```

## Foundation

Token과 Typography는 styles/token.css, styles/control.css, styles/typography.css, Color는 styles/color-semantic.css와 연결된 팔레트를 읽습니다. 이름을 누르면 var(--변수명)이 복사됩니다. Iconography의 Library에서 라이브러리와 스타일을 선택한 뒤 검색 버튼을 누르면 카테고리별 아이콘이 표시됩니다. 검색어가 비어 있으면 선택한 조건 전체를 조회합니다. 아이콘을 누르면 이름만 복사합니다. 마우스를 올리거나 키보드로 초점을 옮기면 전체 이름이 표시됩니다. 토큰·아이콘·예제 코드를 복사하면 성공 후에만 툴팁에 복사됨이 표시됩니다. 이 기능은 문서 전용입니다. 서비스에 docs/scripts를 복사할 필요가 없습니다.

## 문서 편집

정적 HTTP 서버에서 저장소 루트를 열면 [문서](docs/docs.html)로 이동합니다. 본문을 fetch로 가져오므로 file://로 파일을 직접 열면 동작하지 않습니다. Python이 있는 환경이라면 루트에서 `python3 -m http.server 8000 --bind 127.0.0.1`을 실행하고 http://127.0.0.1:8000/ 을 엽니다.

1. [메뉴 설정](docs/scripts/navigation.js)의 원하는 그룹에 `['checkbox', 'Checkbox']`처럼 파일명과 표시 이름을 추가합니다. docs.js가 메뉴와 항목 수를 생성합니다. 빈 HTML 파일도 클릭할 수 있으며 제목과 작성 중 안내가 자동으로 표시됩니다. 빈 그룹은 숨겨집니다. 첫 화면은 defaultPage로 지정합니다.
2. [Button 본문](docs/components/button.html)을 참고해 docs/components/checkbox.html에 본문만 작성합니다. 문서 안의 상대 URL은 docs/docs.html을 기준으로 합니다.
3. 제목은 h1 하나로 작성합니다. 목차는 h2와 h3에서 생성합니다. 고정 링크에 사용할 id를 지정하세요.
4. 예제는 아래처럼 이스케이프한 HTML을 한 번 작성합니다. 이 원문을 미리보기에 쓰고, 소스 영역과 복사에는 줄바꿈한 HTML을 씁니다. 저장소에서 관리하는 신뢰할 수 있는 예제만 넣으세요.

```html
<article class="docs-code-block">
  <pre><code class="language-html">&lt;button type="button" class="uix-button"&gt;&lt;span class="label"&gt;저장&lt;/span&gt;&lt;/button&gt;</code></pre>
</article>
```

## 아이콘 갱신

[아이콘 생성기 등록과 실행](docs/docs.html?page=iconography#register)을 참고하세요. Node.js는 SVG 목록이 바뀌어 CSS를 갱신할 때만 사용합니다. 외부 패키지는 필요 없습니다.

## JavaScript 연동

Calendar, Combobox, Dropdown, Modal, Popover, Tab, Tooltip, Loading 문서에서 Guide는 마크업과 속성, JavaScript는 연동 예제를 다룹니다. Loading은 dialog의 showModal()과 close()로 제어합니다.

일반 페이지에서는 component.js가 동적으로 삽입한 마크업도 처리합니다. 렌더링 직후 동기적으로 접근해야 할 때는 다음처럼 사용합니다.

```js
import { getOrCreateInstance, destroy } from './components/component.js'

const root = document.querySelector('.uix-tab')
const tabs = getOrCreateInstance(root)
root.addEventListener('tab:change', event => console.log(event.detail.index))
await tabs.select(1) // 두 번째 탭
// 뷰를 해제할 때 destroy(root)를 호출합니다.
```

전역 API가 필요한 MPA에서는 components/component.global.js를 type="module"로 연결하고 로드 후 window.UIX에서 같은 메서드를 호출합니다. 전환 전 이벤트에서 preventDefault()로 취소하거나 이벤트 처리 중 detail.waitUntil(promise)으로 완료를 기다릴 수 있습니다. 일반 전환은 boolean, 대기 중에는 Promise<boolean>을 반환합니다.

## 이전 버전에서 변경할 부분

- 탭 변경 리스너는 tab-change에서 tab:change로 바꿉니다.
- 기존 --el-size-* 참조는 --control-height-*로 바꾸고 간격은 새 토큰 표에서 확인합니다.
- styles/foundation.css는 토큰과 테마를 제공합니다. 페이지 전체에 reset과 base가 필요하면 styles/global.css를 사용합니다.
