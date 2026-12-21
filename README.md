# Web Components

순수 HTML/CSS/vanilla JS로 시작해 추후 네이티브 Custom Elements로 전환하는 웹 컴포넌트 프로젝트입니다.

## 폴더 구조

```text
.
├── index.html                          # (빈 파일)
├── README.md
├── assets/
│   ├── fonts/.gitkeep                  # (빈 파일)
│   ├── icons/.gitkeep                  # (빈 파일)
│   └── images/.gitkeep                 # (빈 파일)
├── components/
│   └── button/
│       ├── button.html                 # (빈 파일)
│       ├── button.css                  # (빈 파일)
│       └── button.js                   # (빈 파일)
├── docs/
│   ├── index.html                      # (빈 파일)
│   ├── components/
│   │   └── button.html                 # (빈 파일)
│   ├── scripts/
│   │   ├── code-view.js                # (빈 파일)
│   │   └── docs.js                     # (빈 파일)
│   └── styles/
│       ├── code-view.css               # (빈 파일)
│       └── docs.css                    # (빈 파일)
└── styles/
    ├── color.css                       # 디자인 컬러 토큰
    ├── token.css                       # 사이즈·타이포·모션 등 토큰
    └── base.css                        # (빈 파일)
```

## CSS 로드 순서 (예정)

1. `styles/color.css`
2. `styles/token.css`
3. `styles/base.css`
4. 컴포넌트 CSS
5. docs 스타일
