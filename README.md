# Web Components

순수 HTML/CSS/vanilla JS로 시작해 추후 네이티브 Custom Elements로 전환하는 웹 컴포넌트 프로젝트입니다.

[공통 작업 규칙](AGENTS.md) · [Button 명세](components/button/button.md) · [Button Group 명세](components/button-group/button-group.md) · [Icon 명세](components/icon/icon.md) · [Tooltip 명세](components/tooltip/tooltip.md) · [Tabs 명세](components/tabs/tabs.md) · [Segmented 명세](components/segmented/segmented.md) · [Badge 명세](components/badge/badge.md)

## 폴더 구조

```text
.
├── AGENTS.md
├── index.html
├── README.md
├── assets/
│   ├── fonts/
│   ├── icons/
│   │   ├── generate-icons/
│   │   ├── remix-icon.css
│   │   └── remix-docs.css
│   └── images/.gitkeep
├── components/
│   ├── components.css
│   ├── components.js
│   ├── badge/
│   │   ├── badge.md
│   │   ├── badge.html
│   │   ├── badge.css
│   │   └── badge.js
│   ├── button/
│   │   ├── button.md
│   │   ├── button.html
│   │   ├── button.css
│   │   └── button.js
│   ├── button-group/
│   │   ├── button-group.md
│   │   ├── button-group.html
│   │   ├── button-group.css
│   │   └── button-group.js
│   ├── icon/
│   │   ├── icon.md
│   │   ├── icon.html
│   │   ├── icon.css
│   │   └── icon.js
│   ├── segmented/
│   │   ├── segmented.md
│   │   ├── segmented.html
│   │   ├── segmented.css
│   │   └── segmented.js
│   ├── tabs/
│   │   ├── tabs.md
│   │   ├── tabs.html
│   │   ├── tabs.css
│   │   └── tabs.js
│   └── tooltip/
│       ├── tooltip.md
│       ├── tooltip.html
│       ├── tooltip.css
│       └── tooltip.js
├── docs/
│   ├── pages/
│   ├── scripts/
│   │   ├── code-view.js
│   │   ├── docs.js
│   │   ├── foundation.js
│   │   └── generate-foundation.mjs
│   ├── data/
│   └── styles/
│       ├── code-view.css
│       ├── docs.css
│       └── foundation.css
└── styles/
    ├── color.css
    ├── token.css
    └── base.css
```

## CSS 로드 순서

1. `styles/color.css`
2. `styles/token.css`
3. `styles/base.css`
4. 컴포넌트 CSS
5. 미리보기 또는 docs 스타일

## 전체 로드와 개별 로드

공통 스타일 다음에 필요한 컴포넌트만 개별로 불러오거나 아래 두 파일로 전체를 연결합니다. 두 방식을 한 페이지에서 혼용하지 않습니다. Remix Icon은 사용하는 페이지에서만 추가합니다.

```html
<link rel="stylesheet" href="components/components.css">
<link rel="stylesheet" href="assets/icons/remix-docs.css">
<script type="module" src="components/components.js"></script>
```

CSS @import와 ES Module은 원본 파일을 각각 요청합니다. Button Group의 선택은 Button이 처리합니다. Icon과 Badge는 별도 동작 모듈이 필요 없습니다.

## Playground

[Playground](playground/index.html)는 루트에서 HTTP 서버를 실행하고 엽니다. 컴포넌트 7종의 CSS와 동작 파일을 직접 불러옵니다. 모바일은 상하 배치, 넓은 화면은 좌우 배치입니다.

- 옵션은 예제 HTML의 첫 번째 해당 컴포넌트를 편집합니다. HTML과 CSS는 자동으로 반영합니다. CSS는 선택한 컴포넌트의 실제 파일을 대체하므로 기존 선언을 삭제한 결과도 확인할 수 있습니다.
- JS는 현재 컴포넌트의 원본으로 시작하며 실행을 눌러 편집한 버전으로 교체합니다. 다른 편집이나 테마 전환은 원본 JS로 다시 시작합니다. 별도 동작이 없는 컴포넌트는 JS 파일이 비어 있습니다. Button Group의 선택 처리는 Button에 있습니다.
- 소스 탭에서 모든 컴포넌트의 전체 미리보기 HTML, CSS, JS, 명세와 공통 스타일을 읽고 복사할 수 있습니다. 편집 중인 내용은 원본 보기에 영향을 주지 않습니다.
- 자동완성은 HTML 클래스·속성·옵션 값, CSS 속성·변수, 자주 쓰는 JS API의 접두어를 기준으로 합니다. 후보를 누르거나 Tab으로 첫 후보를 선택하고 Esc로 닫습니다. 예전 저장본의 추가 CSS·JS는 원본 뒤에 붙여 복원합니다.
- 기기 저장은 컴포넌트별로 현재 브라우저의 localStorage에 코드 한 벌을 저장합니다. 저장하지 않은 수정은 새로고침 시 사라집니다. 초기화는 선택한 컴포넌트의 저장본도 지웁니다.
- 복사는 현재 코드 탭을 대상으로 하며 옵션에서는 HTML을 복사합니다. 내보내기는 편집한 세 코드를 텍스트 파일로 묶습니다. 프로젝트 원본과 GitHub에는 쓰지 않습니다.
- 격리된 iframe에서 실행합니다. HTML에 넣은 script나 이벤트 속성 대신 JS 탭을 사용합니다. 외부 리소스와 네트워크 요청은 제한됩니다. 직접 작성하거나 검토한 코드만 실행하세요. 무한 루프는 브라우저를 멈출 수 있습니다.
- Python Playwright와 Chromium 환경에서 `python tests/playground.py`로 검사합니다.

## 미리보기

저장소 루트에서 `python -m http.server 8000`을 실행하고 [시작 페이지](http://localhost:8000/)에서 컴포넌트를 선택합니다.

루트 [index.html](index.html)는 Foundation과 Native Components 목록을 두고 각 HTML로 직접 연결합니다. 예제는 `components/<name>/<name>.html`에서 한 번만 작성하며 Playground 소스 보기도 이 파일을 읽습니다. 서비스에는 사용하는 컴포넌트의 CSS와 필요한 JS만 추가합니다. 문서용 스타일과 스크립트는 배포 의존성에서 제외합니다.

목록의 분류별 링크가 좌측 메뉴의 원본입니다. 시작 페이지에는 좌측 메뉴와 우측 목차를 두지 않습니다. 우측 목차는 페이지의 제목과 id를 읽습니다. 작은 화면에서는 헤더의 문서 탐색 버튼으로 헤더 메뉴와 좌우 탐색을 엽니다.

Foundation 페이지는 `styles/token.css`, `styles/color.css`, 아이콘 라이브러리 설정과 SVG에서 문서 데이터를 생성합니다. GitHub Pages에서는 생성된 JSON만 읽고 별도 런타임이 필요 없습니다. 원본을 바꾼 뒤에는 아래 명령으로 다시 만들고 확인합니다.

```sh
node docs/scripts/generate-foundation.mjs
node docs/scripts/generate-foundation.mjs --check
node --test tests/foundation.mjs
```

Tokens, Colors, Typography에서는 변수명을 누르면 `var(--변수명)`을 복사합니다. Icons에서는 카드에서 `data-name` 값만 복사합니다.

각 예제는 `.docs-preview__theme` 안의 제목별로 나누고, 한 행만 따로 보여줄 때 `data-example`을 사용합니다. HTML은 초기 마크업에서 읽고, script 모듈의 data-for에 대응하는 예제 선택자를 지정하면 JS 탭이 추가됩니다. 코드는 처음에 95px까지 보이고, 넘치면 가운데 코드 더 보기로 최대 300px까지 펼친 뒤 스크롤합니다. 펼치면 같은 버튼이 오른쪽 아래로 이동하고 코드 접기로 바뀝니다. 복사 왼쪽의 코드 다 보기는 높이 제한 없이 전체를 열고, 다시 누르면 95px로 접습니다. 코드와 상세 명세 복사는 HTTPS 또는 localhost에서 동작합니다. 손잡이를 드래그하거나 방향키와 Home, End로 너비를 변경합니다.

기존 회색 secondary를 유지하려면 data-color를 muted로 변경합니다. primary는 퍼플, secondary는 핑크, neutral은 흑백입니다.

### 직접 조작할 수 있는 예제

| 미리보기 | 확인할 동작 |
|---|---|
| [Button](components/button/button.html) | 누름과 선택 상태, 부분 적용, 로딩과 비활성 전환 |
| [Button Group](components/button-group/button-group.html) | 단일·다중 선택 결과, 툴팁, 세로 정렬, 크기·간격·방향 변경과 항목 숨김 |
| [Icon](components/icon/icon.html) | 즐겨찾기 버튼에서 선과 채움 전환 |
| [Tooltip](components/tooltip/tooltip.html) | 네 방향 배치, 클릭 팝오버, 비동기 설명 교체 |
| [Tabs](components/tabs/tabs.html) | 수동 선택, 중첩, 스크롤, 대화상자, 필터 추가와 삭제 |
| [Segmented](components/segmented/segmented.html) | 폼 초기화, 필수 입력, 아이콘과 라벨, 선택 결과 |
| [Badge](components/badge/badge.html) | 알림 수 99+ 표시와 0개일 때 숨김, 긴 라벨 |

저장과 알림 갱신은 미리보기 내부에서 재현하며 서버 데이터를 변경하지 않습니다.

## 브라우저 회귀 테스트

런타임에 별도 패키지는 필요 없습니다. 테스트할 때만 Python 가상 환경에서 아래 명령을 저장소 루트에서 실행합니다.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/components.py
python tests/docs.py
python tests/playground.py
python tests/contrast.py
node --test tests/icons.mjs
node --test tests/foundation.mjs
```

기존 Chromium 실행 파일은 `CHROMIUM_PATH` 환경 변수로 지정할 수 있습니다. 테스트는 임시 로컬 서버를 열고 루트 미리보기에서 시작합니다.

## 아이콘 매핑

[Icon 명세](components/icon/icon.md#라이브러리와-이름-매핑)에 따라 `assets/icons/generate-icons/icon-libraries.mjs`를 설정하고 `node assets/icons/generate-icons/generate-icons.mjs`로 전체 매핑 `remix-icon.css`와 문서용 선택 매핑 `remix-docs.css`를 생성합니다. 두 파일은 같은 `.el-icon` 마크업을 사용합니다.
