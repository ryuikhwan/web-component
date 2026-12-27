# YOUI 현재 구조

YOUI는 빌드 없는 정적 HTML/CSS/JS 디자인 시스템입니다. 폴더 골격은 잡혀 있고, 지금 실제로 채워진 것은 파운데이션 스타일, 브랜드 오브, 문서 셸, 버튼 CSS 일부입니다.

## 전체 트리

```
youi/
├── index.html                  비어 있음
├── AGENTS.md                   이 문서
├── styles/                     시스템 스타일
├── components/                 UI 컴포넌트
├── custom-components/          비어 있음
├── docs/                       문서 사이트
├── scripts/                    브랜드 스크립트
├── assets/                     폰트, 아이콘, 유틸
├── vendors/                    비어 있음
└── .vscode/settings.json       Live Server 포트 5502
```

## 스타일 계층

로드 순서는 `token.css` → `base.css` → `color-semantic.css`입니다. `color-semantic.css`가 `color-palette.css`를 `@import`합니다.

| 파일 | 역할 | 상태 |
|---|---|---|
| `styles/token.css` | 길이, 크기, 간격, 반경, 서체, z-index, 모션 | 작성됨 |
| `styles/base.css` | 리셋, 기본 타이포, 문서 레이아웃 변수 | 작성됨 |
| `styles/color-palette.css` | OKLCH 팔레트. 라이트/다크 100–1200 | 작성됨 |
| `styles/color-semantic.css` | 역할 색. `:root` 라이트, `[data-theme="dark"]` 다크 | 작성됨 |
| `styles/youi-orb.css` | 헤더 오브 크기 | 작성됨 |

색은 팔레트(`--palette-*`)를 시맨틱(`--color-*`)이 참조하는 구조입니다. 컴포넌트는 시맨틱 토큰을 씁니다.

## 컴포넌트

각 컴포넌트는 `components/<name>/` 아래에 둡니다.

```
components/
├── component.css     button.css만 import
├── component.js      비어 있음
└── <name>/
    ├── <name>.css
    ├── <name>.js
    └── <name>.md
```

폴더는 42개입니다.

`accordion` `alert` `avatar` `badge` `breadcrumb` `button` `button-group` `calendar` `card` `carousel` `checkbox` `combobox` `combobox-native` `command` `context-menu` `date-picker` `divider` `drawer` `dropdown` `icon` `indicator` `input-field` `input-file` `loading` `modal` `pagination` `popover` `progress` `radio` `range` `rating` `segmented` `select` `select-native` `skeleton` `steps` `switch` `tab` `table` `textarea` `tooltip`

`badge`만 `badge.html`이 추가로 있습니다. 내용이 있는 파일은 `button/button.css`뿐입니다. 클래스 접두어는 `el-button`, 변형은 `data-variant`, `data-color`, `data-size`입니다. `ghost`, `neutral`, 크기 `2xs`–`xl`까지 들어가 있습니다. 문서에 적힌 `solid`/`outline`/`text`/`link`, shape, loading, disabled는 아직 CSS에 없습니다.

## 문서 사이트

현재 작업 중인 페이지는 `docs/docs.html`입니다. 내용은 Button 문서입니다.

```
docs/
├── docs.html
├── styles/
│   ├── docs.css          작성됨
│   └── code-block.css    비어 있음
├── scripts/
│   ├── docs.js           비어 있음
│   ├── docs-header.js    비어 있음
│   └── code-block.js     비어 있음
├── components/           페이지 31개, 전부 비어 있음
└── custom-components/    비어 있음
```

`docs.html` 레이아웃은 헤더 + 3열입니다.

- 헤더: 로고(`Y` + orb + `UI`), Components / Custom Elements / Playground, 테마 버튼
- 왼쪽: Foundation(Token, Color, Typography, Icon System), Action(Button)
- 가운데: 사용법, 기본 사용, Variant/Color/Size/Shape/Icon/Full Size/Loading/Disabled
- 오른쪽: 목차. 960px 이하에서 숨김, 720px 이하에서 사이드바도 숨김

로드하는 스타일은 `token.css`, `base.css`, `color-semantic.css`, `docs.css`, `code-block.css`, `youi-orb.css`입니다. `component.css`와 `button.css`는 아직 연결되어 있지 않습니다. 사이드 링크 `href`도 비어 있습니다. 기본 사용 예제만 채워져 있고, 나머지 `docs-code-block`은 빈 껍데기입니다.

문서 페이지 파일은 있지만 라이브러리 컴포넌트와 1:1은 아닙니다. 문서가 없는 항목은 `badge`, `button-group`, `icon`, `input-field`, `popover`, `radio`, `segmented`, `select`, `select-native`, `tab`, `table`, `textarea`, `tooltip`입니다. Foundation용으로 `token.html`, `color.html`, `typography.html`이 따로 있습니다.

## 에셋과 브랜드

- `assets/fonts/pretendard`: Variable + Static. `token.css`가 로드
- `assets/icons/library/remixIcon`: SVG 3229개
- `assets/images`: `.gitkeep`만
- `assets/utility/color-generator.js`, `icon-generator.js`: 비어 있음
- `scripts/youi-orb.js` + `styles/youi-orb.css`: 헤더 오브. 작성됨

## 현재 채워진 파일

내용이 있는 핵심 파일은 이 10개입니다.

- `styles/token.css`
- `styles/base.css`
- `styles/color-palette.css`
- `styles/color-semantic.css`
- `styles/youi-orb.css`
- `scripts/youi-orb.js`
- `docs/docs.html`
- `docs/styles/docs.css`
- `components/component.css`
- `components/button/button.css`

나머지는 자리만 있는 빈 파일입니다.
