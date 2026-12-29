# YOUI 작업 원칙

- 저장소 루트가 배포 루트다. 구조와 빠른 시작은 README.md를 따른다. 비어 있는 컴포넌트 폴더는 다음 구현을 위한 자리다.
- 별도 요청이 없으면 재사용 코드의 클래스, 이벤트, ID, API, 내부 식별자에 서비스명을 붙이지 않는다. 클래스는 uix- 접두사를 사용한다.
- 기존 마크업과 data-* 계약을 우선한다. 컴포넌트마다 components/<name>/에 CSS, 필요한 JS, 한국어 명세를 두고 docs/components/<name>.html에 복사 가능한 예제를 둔다. 명세는 그 파일만으로 연결, 속성, 예제, 접근성을 읽을 수 있게 작성한다. 문서 사이트 링크는 보조로만 둔다.
- MPA, SPA, 폐쇄망에서 빌드나 패키지 설치 없이 사용한다. 네이티브 HTML과 CSS를 우선하고 필요한 동작만 표준 JS로 구현한다. 동적 삽입과 속성 변경에 별도 초기화를 요구하지 않는다.
- 최신 안정판 Chrome, Edge, Firefox, Safari(iOS 포함)에서 공통으로 지원하는 최신 표준 CSS와 브라우저 API를 우선 사용한다. Chromium 전용 기능은 가급적 피하고, 꼭 필요하면 선택적 개선에만 쓴다. 먼저 공통 기능으로 동작과 접근성을 보장한 뒤 CSS는 `@supports`, JS는 브라우저 이름 대신 기능 감지로 분기한다. 지원·미지원 경로를 모두 검증하고 차이와 대체 동작을 컴포넌트 명세와 문서에 적는다. 새 기능을 도입하기 전에 MDN 호환성 표나 Web Platform Baseline으로 지원 범위를 확인한다.
- 모든 컴포넌트는 HTML dir을 상속하고 CSS 논리 속성을 우선한다. RTL에서도 DOM 순서를 유지하며 방향 아이콘과 물리 좌표는 별도로 검토한다. 문서에 RTL 예제를 넣고 양방향 배치와 키보드·터치 동작을 검증한다.
- 키보드 포커스는 CSS :focus-visible과 브라우저 기본 입력 방식 판정을 사용한다. 포커스 표시를 전역으로 숨기지 않는다.
- 폼 제출, 포커스, 키보드 동작과 접근 가능한 이름을 유지한다. 상태별 기준 속성, 업무 코드가 관리할 값과 이벤트를 문서에 적는다.
- 직접 작성하는 CSS는 공백 두 칸과 선언당 한 줄을 사용한다. 컴포넌트 변수를 먼저 두고 레이아웃, 크기와 간격, 테두리와 색상, 타이포그래피, 전환 순으로 작성한다. 하위 요소와 상태는 CSS Nesting으로 묶고 기존 역할 토큰을 우선한다.
- 기본 컨트롤 md는 32px이다. 길이 원본은 --static-size-*, 모션 시간은 fast, normal, slow 세 단계다. 동작 줄이기 설정을 존중한다.
- 색상 원본은 styles/color-palette.css의 테마별 OKLCH 100~1200과 고정색이다. styles/color-semantic.css는 단일 변수 참조만 사용한다. 컴포넌트는 역할 색상을 사용한다.
- 모드(data-mode)와 테마(data-theme)는 독립적으로 관리하고 영역마다 둘 다 지정한다. 컴포넌트에서 테마 이름으로 분기하지 않는다. styles/themes/에서 역할 토큰을 재정의하고 각 테마의 라이트·다크, 중첩, 포커스 및 상태 대비를 확인한다.
- 문서 공통 틀은 docs/docs.html, 메뉴와 순서는 docs/scripts/navigation.js에서 관리한다. 본문에 헤더, 탐색, 목차, 뷰어 도구 모음을 중복 작성하지 않는다. 예제는 HTML만 노출한다.
- 아이콘 CSS는 assets/utility/icon-generator.js로 재생성한다. 생성 파일을 수동으로 수정하지 않는다.
- 실제 HTTP 루트에서 320·390·1280px, 라이트와 다크, 키보드와 터치, 복사 원문, 리소스 오류를 확인한다. 사용자가 요청할 때만 푸시한다.

## 현재 구성과 문서 계약

- 개편 전 구현은 설계 참고용이다. 현재 배포 경로와 동작은 루트 README, components/<name>/<name>.md, 실제 CSS와 JS를 함께 확인한다. 구현이 끝난 항목은 Button, Button Group, Dropdown, Tab, Icon, Tooltip, Badge, Loading이다.
- styles/foundation.css(토큰·색상·테마) 또는 styles/global.css(Foundation과 reset, base, elements, prose, utility)를 연결하고 component.css를 연결한다. 레이어는 uix.reset과 uix.base만 사용한다. 컴포넌트는 레이어 밖에서 전역 초기화 없이 동작하도록 작성한다. HTML 기본 디자인은 elements.css, 문서 간격은 .uix-prose로 한정하고 .uix-not-prose와 컴포넌트 내부를 제외한다. 공통 크기는 control.css의 규격을 사용한다. 공개 변수는 요소에 선언하지 않고 기본값으로만 읽으며, 내부 변수는 `--_` 접두사를 쓴다. 파일 아이콘의 매핑은 별도로 연결한다. 통합 component.js에는 실제 동작이 필요한 모듈만 등록한다. Button, Button Group, Icon, Badge, Loading의 일반 표시에는 실행 JS를 추가하지 않는다. 전체 화면 Loading만 선언형 대화상자 명령의 대체 모듈을 사용한다.
- Button의 보이는 문구는 button의 span.label 또는 input의 value에 두고 아이콘 전용 버튼에는 aria-label을 제공한다. 기본 본문은 14px이며 브랜드와 주요 동작의 색상은 별도로 관리한다.
- Button은 네이티브 폼과 disabled를 보존한다. data-loading은 표시만 담당한다. 향후 토글을 구현할 때 aria-pressed="mixed"는 외부 지정값으로만 받고 선택 상태와 같은 모양을 유지한다. 클릭 후 true로 전환하며 추가 속성이나 아이콘을 만들지 않는다.
- 설명의 속성, 값, 단위와 파일 경로는 code.docs-code로 표시한다. 실행하지 않는 설치 예제는 pre[data-language] > code로 작성한다.
- Badge는 정보 표시 전용으로 둔다. Tooltip과 Badge의 data-color는 Button과 같은 시맨틱 색상 이름을 사용한다.
- 공개 문서에는 사용자가 알아야 할 기능과 사용법을 작성한다. 내부 제작 사정과 임시 작업 내역, 교체 계획은 포함하지 않는다.
- Iconography는 아이콘 디자인 원칙과 라이브러리 관리와 검색, Actions의 Icon은 컴포넌트 사용법을 담당한다. 라이브러리 변경 시 전체·선택 CSS와 catalog.json을 한 번에 생성하고 문서에 쓰는 아이콘의 선택 매핑을 확인한다.
- Tooltip은 hover 설명과 click 팝오버의 역할을 구분한다. 기존 설명 ID, Escape, 동적 문구, 빈 상태, 터치, 요소 제거 후 정리를 검증한다. 문서의 아이콘 이름, 테마, 코드 복사와 변수 복사 안내에는 같은 Tooltip을 사용한다. 실제 클립보드 쓰기가 성공한 뒤에만 복사됨을 표시한다.

## 접근성

- 새 컴포넌트와 변경 사항은 설계부터 WCAG 2.2 AA를 기준으로 검토한다. 네이티브 요소를 우선하고 이름·역할·상태, 대체 텍스트, 색상 외 단서, 동적 알림과 오류 복구를 설계한다.
- 배포 전 자동 점검과 함께 키보드 조작, 포커스 표시·순서·복귀와 가림, 터치 대상 크기와 간격, 두 테마의 대비, 화면 확대와 줄바꿈, 동작 줄이기를 해당 기능에 맞춰 검증한다. 자동 검사만으로 준수를 단정하지 않고 보조 기술 등 미검증 범위를 밝힌다.
- 각 컴포넌트 문서의 마지막에는 `section.docs-block.docs-accessibility`와 `h2#accessibility`로 ‘접근성 지침’을 작성한다. 컴포넌트가 제공하는 동작, 서비스가 설정할 속성과 실제 확인 방법을 구체적으로 안내한다. 한국어 명세도 함께 갱신한다.

## 문서 제작 순서

1. docs/scripts/navigation.js에 그룹과 파일명을 지정하고 docs/components에 본문 파일을 둔다. 메뉴 마크업과 카운트는 docs.js에서 만든다. h1은 목차에 넣지 않는다.
2. 컴포넌트 페이지에는 한 줄 용도, 파일과 순서, 속성·기본값, Examples 안의 최소 예제(제목은 ‘Basic Usage’), 접근성 및 상태별 설명을 적는다. 새 컴포넌트는 HTML 원문 하나로 예제와 복사 내용을 만든다.
3. 실행 JS가 있으면 JavaScript 탭은 별도 아이콘, Script 제목, 배경 박스 없이 일반 본문과 동일한 설명과 코드 예제로 시작한다. 한국어로 파일 연결, 자동 동작, 서비스 책임, 키보드와 터치, 브라우저 대체 동작을 적는다. JS가 없으면 그 사실을 사용법에 적는다.
4. 명세에는 MPA와 SPA의 적용 방법, 공개 속성, 공개 변수, 이벤트, 비동기 갱신 및 실패 복구, 확인 항목을 함께 갱신한다. 파일 하나만 받아도 사용할 수 있게 공통 스타일 순서와 필요한 파일 경로를 적는다. 계획한 기능과 구현된 기능을 구분한다.
5. Foundation은 docs.js에서 실제 CSS 선언과 활성 테마의 값을 읽고 docs/styles/docs.css에서 .docs-table과 미리보기를 관리한다. 토큰은 var(--이름), 아이콘은 data-name 값만 복사한다. CSS와 다른 매핑을 문서에 중복 작성하지 않는다.

## 컴포넌트 속성 설계 지침

속성 하나는 한 가지 선택을 담당합니다. 같은 값을 다른 컴포넌트에서도 같은 의미로 사용합니다. 각 컴포넌트는 필요한 속성과 값만 지원하고 기본값은 개별 명세에 기록합니다.

### 속성을 고르는 기준

| 질문 | 속성 | 예 |
| --- | --- | --- |
| 표시할 정보나 동작의 종류가 달라지나요? | `data-type` | Badge의 label, count, dot 또는 Dropdown의 menu |
| 같은 기능을 어떤 스타일로 표현하나요? | `data-variant` | Button의 solid, outline, ghost, text, link 또는 Loading의 spinner, dots, ring |
| 모서리와 외곽 형태가 어떻게 달라지나요? | `data-shape` | square, rounded, pill, circle |
| 선택한 스타일 안에서 강조 강도를 조절하나요? | `data-tone` | Tab의 button 스타일 안에서 solid, soft |
| 자식 요소를 어떻게 묶나요? | `data-layout` | Button Group의 attached, separated |
| 색상 역할과 크기는 무엇인가요? | `data-color`, `data-size` | primary, neutral과 sm, md |
| 배치 축과 정렬은 어떻게 정하나요? | `data-orientation`, `data-align` | horizontal, vertical과 start, center, end |
| 어디에서 어떻게 열리나요? | `data-position`, `data-trigger` | bottom, start와 click, hover |

- Button과 Badge에서 solid와 soft처럼 표현 방식 자체를 선택할 때는 지원되는 `data-variant`를 사용합니다. Tab은 text, line, lift, button 중 button을 고른 뒤에만 `data-tone`을 적용합니다.
- square는 직각, rounded는 크기에 따른 모서리 반경, pill은 양 끝이 둥근 모양입니다. circle은 폭과 높이가 같은 아이콘 전용 버튼에 사용합니다.
- 플래그는 속성의 존재로 켭니다. 끌 때는 속성을 제거하세요. 예를 들어 `data-border="false"`도 테두리를 표시합니다.
- Button Group의 `data-layout`과 각 버튼의 `data-variant`는 독립적입니다. Tab 루트의 `data-border`는 line의 기준선을, 직계 자식 .content의 `data-border`는 패널 테두리를 표시합니다.

### 상태와 접근성

네이티브 요소의 type, disabled, readonly, hidden을 우선합니다. 탭 선택은 aria-selected, 토글 버튼은 aria-pressed, 펼침은 aria-expanded, 현재 위치는 aria-current로 관리합니다. 명령 메뉴에서 현재 항목을 고를 때는 menuitemradio와 aria-checked를 사용합니다. ARIA 값은 해당 역할에 맞게 true 또는 false로 갱신합니다.

`data-loading`은 진행 표시를 제어합니다. 중복 실행을 막을 때는 disabled를 함께 적용하고 처리 영역에는 aria-busy를 지정합니다. 아이콘 전용 버튼은 aria-label이나 aria-labelledby로 이름을 제공하고 장식 아이콘은 aria-hidden="true"로 숨깁니다.

### 기존 마크업 변경표

| 대상 | 이전 | 현재 |
| --- | --- | --- |
| Button | `data-shape="icon-square"` | `data-icon-only data-shape="square"` |
| Button | `data-shape="icon-rounded"` | `data-icon-only data-shape="rounded"` |
| Button | `data-shape="icon-circle"` | `data-icon-only data-shape="circle"` |
| Button Group | `data-variant="attached"` | `data-layout="attached"` 또는 생략 |
| Button Group | `data-variant="separated"` | `data-layout="separated"` |
| Tab .content | `data-variant="rounded"` | `data-border data-shape="rounded"` |
| Tab .content | `data-variant="square"` | `data-border data-shape="square"` |

기존 페이지에 복사한 HTML과 동적 생성 코드, 사용자 정의 CSS의 선택자도 함께 변경하세요. 그룹 안의 개별 버튼과 Tab 루트의 data-variant는 유지합니다.

### 작성과 검증

클래스는 uix-로 시작하고 속성 값과 이벤트는 소문자와 하이픈을 사용합니다. 재사용 코드에 서비스명을 넣지 않습니다. 역할별 색상과 크기 토큰을 사용하고 모드, 테마, RTL, 키보드 포커스, 터치, 동작 줄이기를 확인합니다. 공개 속성을 바꾸면 명세, 문서 예제, 생성되는 마크업과 변경표를 함께 갱신합니다.

- CSS 변수는 컴포넌트명과 역할을 풀어 쓴다. 의미를 추측해야 하는 약어는 피한다. 마크업으로 교체할 수 없는 화살표와 상태 아이콘은 컴포넌트 상단에 크기와 이미지 등 사용자 정의 변수를 선언하고 명세에 기록한다.
- 문서 제목 아래에는 개념과 용도를 쓰고 설치와 사용 안내는 별도 .docs-note에 둔다. RTL 예제는 아랍어와 lang="ar"를 사용한다.

- 짧은 소개는 .docs-desc 문단, 독립적인 설명은 ul.docs-content-list, 순서가 필요한 절차는 ol.docs-content-list로 작성한다. 설치 안내가 목록이면 .docs-note를 함께 쓴다. 복사 안내는 별도 p.docs-hint로 분리한다. 본문의 code.docs-code는 primary 글자색과 500 굵기를 사용한다.

## 크기와 JavaScript 문서 계약

- md 32px은 루트 16px 기준이다. 크기는 rem 기반 공통 토큰으로 연결하고 선 및 포커스 두께는 px을 유지한다. 공통 컨트롤은 styles/control.css의 높이, 글자, 아이콘, 간격을 사용한다. 공개 변수는 --uix-컴포넌트-역할, 내부 변수는 --_컴포넌트-역할로 작성한다.
- JavaScript가 필요한 문서는 Iconography와 같은 중립색 md 탭으로 Guide와 JavaScript를 구분한다. 접근성 지침은 두 패널 밖의 맨 아래에 둔다. 직접 링크와 키보드 전환도 검증한다.
- Guide에는 마크업과 속성을, JavaScript 탭과 컴포넌트 Markdown에는 모듈 및 전역 연결, 동적 DOM, 초기화와 해제, 메서드와 반환값, 이벤트와 detail, 취소·비동기 처리 및 오류 사례를 기록한다. 네이티브 API만 사용하는 경우 차이와 제약을 명시한다.
- 공통 수명 주기는 components/core에서 관리한다. 중복 초기화, 동적 삽입과 제거, 대기 중 취소, 오류 후 재시도를 확인한다. 이벤트는 컴포넌트명:동작 형식으로 작성한다.

## 예제와 제목

- 사용 예제는 `h2#examples` Examples 아래에 모은다. 최소 예제가 있으면 첫 항목은 Basic Usage이고, 속성 비교·조합·RTL 예제는 그 아래 `h3`로 둔다. Structure, Behavior, Usage & Properties, Browser Support, Methods, Events, Dynamic Content, Return Value, 접근성 지침은 Examples 밖에 `h2`로 둔다. 목차는 Examples 아래 예제를 하위 항목으로 표시한다.
- 예제에서 버튼, 아이콘, 배지, 로딩 등 기존 컴포넌트를 용도에 맞게 조합한다. 새로운 스타일을 중복 작성하지 않는다. 복사한 코드에 필요한 파일과 설정도 안내한다.
- 예제 제목과 목차는 영문으로 표시한다. h2와 h3에 data-description으로 짧은 한국어 설명을 작성한다. 개발 용어는 동작이나 쓰임을 설명한다. 공통 접근성 지침과 예제 내부의 실제 콘텐츠는 제외한다.
- 공통 문서 스크립트가 제목에 오른쪽 Tooltip을 연결한다. 마우스, 키보드, 터치, 좁은 화면의 대체 위치를 확인한다. 툴팁 설명은 목차와 복사 코드에 포함하지 않는다.
- .docs-note와 .docs-accessibility는 코드 뷰어 소스 영역의 배경과 코드 블록 테두리를 공유한다.

## 구조와 동작을 설명하는 문서

- 여러 요소가 연결되는 컴포넌트는 Guide 첫 부분에 Structure를 둔다. Dropdown처럼 figure.docs-structure 안에 복사 가능한 HTML 원문과 figcaption의 역할 목록을 작성한다. 각 li의 data-line은 원문 첫 줄부터 1로 세며 strong에 역할을 쓴다. 연결선과 행 번호는 공통 코드 뷰어가 만든다.
- 네이티브 동작, JavaScript의 역할, 필요한 대체 동작을 구분한다. 실제로 권장하는 구현과 예제만 싣고 Browser Support에서 미지원 환경의 동작을 설명한다.
- 구조 설명은 모바일 세로 배치, RTL, 다크 모드, 행 번호와 연결선, 복사한 HTML의 키보드 동작까지 확인한다.
