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
│   ├── fonts/.gitkeep
│   ├── icons/.gitkeep
│   └── images/.gitkeep
├── components/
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
│   ├── index.html
│   ├── components/
│   │   ├── button.html
│   │   ├── icon.html
│   │   └── tooltip.html
│   ├── scripts/
│   │   ├── code-view.js
│   │   └── docs.js
│   └── styles/
│       ├── code-view.css
│       └── docs.css
└── styles/
    ├── color.css
    ├── token.css
    ├── base.css
    └── preview.css
```

## CSS 로드 순서

1. `styles/color.css`
2. `styles/token.css`
3. `styles/base.css`
4. 컴포넌트 CSS
5. 미리보기 또는 docs 스타일

## 미리보기

로컬 서버에서 루트 `index.html`, `components/button/button.html`, `components/button-group/button-group.html`, `components/icon/icon.html`, `components/tooltip/tooltip.html`, `components/tabs/tabs.html`, `components/segmented/segmented.html`, `components/badge/badge.html`을 엽니다.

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
```

기존 Chromium 실행 파일은 `CHROMIUM_PATH` 환경 변수로 지정할 수 있습니다. 테스트는 임시 로컬 서버를 열고 루트 미리보기에서 시작합니다.
