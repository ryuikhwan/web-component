# Web Components

순수 HTML/CSS/vanilla JS로 시작해 추후 네이티브 Custom Elements로 전환하는 웹 컴포넌트 프로젝트입니다.

공통 작업 규칙은 `AGENTS.md`, 버튼 명세는 `components/button/button.md`, 아이콘 명세는 `components/icon/icon.md`, 툴팁 명세는 `components/tooltip/tooltip.md`를 참고합니다.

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
│   ├── button/
│   │   ├── button.md
│   │   ├── button.html
│   │   ├── button.css
│   │   └── button.js
│   ├── icon/
│   │   ├── icon.md
│   │   ├── icon.html
│   │   ├── icon.css
│   │   └── icon.js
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

로컬 서버에서 루트 `index.html`, `components/button/button.html`, `components/icon/icon.html`, `components/tooltip/tooltip.html`을 엽니다.
