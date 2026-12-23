# Agent Guide

순수 HTML/CSS/JS로 컴포넌트를 만들고, 이후 Shadow DOM Custom Element로 옮기는 프로젝트입니다.

## 문서

- 공통 규칙: 이 파일
- 컴포넌트 명세: `components/<name>/<name>.md`
- 변경 이력은 git에 맡기고, 코드·주석·명세에 수정 기록을 남기지 않습니다.

## 폴더 역할

- `components/<name>/`: 컴포넌트 구현과 미리보기
- `docs/`: 컴포넌트를 불러와 설명하는 문서
- `styles/color.css`, `styles/token.css`: 디자인 토큰
- `styles/base.css`: 문서·페이지용 전역 스타일. 컴포넌트 내부 초기화는 각 컴포넌트 CSS가 가집니다.
- `styles/preview.css`: 컴포넌트 미리보기 페이지의 공통 레이아웃

## CSS 로드 순서

1. `styles/color.css`
2. `styles/token.css`
3. `styles/base.css`
4. 컴포넌트 CSS
5. 미리보기 또는 docs 스타일

## 공통 컴포넌트 규칙

- 구현의 기준은 `components/<name>/`입니다. 문서에 컴포넌트 스타일을 복제하지 않습니다.
- 루트에 `el-<name>` 클래스를 붙입니다. 예: `el-button`
- 변형 속성은 루트의 `data-*`에 둡니다. boolean은 값이 있으면 켜짐, 없으면 꺼짐입니다.
- `disabled`처럼 표준 HTML 속성이 있으면 그대로 사용합니다.
- 색은 `--palette-*`가 아니라 시맨틱 토큰만 사용합니다. 테마는 `[data-theme="dark"]`로 전환됩니다.
- 크기·간격·반경·타이포·모션은 `styles/token.css` 토큰을 사용합니다.
- 가로·세로 크기는 `inline-size`와 `block-size`를 사용합니다. 최솟값·최댓값은 `min-inline-size`, `max-inline-size`, `min-block-size`, `max-block-size`를 사용합니다.
- 숫자 크기와 `auto`, `max-content`, `min-content`, `fit-content` 사이 전환은 `styles/base.css`의 `interpolate-size: allow-keywords`로 켭니다. 실제로 전환할 크기 속성에만 `transition`을 둡니다.
- 컴포넌트 CSS는 해당 루트와 그 안쪽에만 적용합니다. Shadow DOM 전환을 위해 `box-sizing: border-box` 등 초기화를 컴포넌트 CSS에 직접 둡니다.
- CSS는 네스팅으로 작성하고, 들여쓰기는 스페이스 2칸입니다.
- 주석은 코드만으로 의도가 드러나지 않을 때만 남깁니다.
- 장식 아이콘은 `aria-hidden="true"`이고, 색은 `currentColor`를 따릅니다.
- 아이콘 전용 컨트롤에는 접근 가능한 이름을 제공합니다.
- 포커스 표시는 `:focus-visible`과 포커스 링 토큰을 사용합니다.
- 이동은 `<a>`, 동작 실행은 `<button>`을 사용합니다.
- Custom Element 전환 전까지 컴포넌트 JS는 필요한 동작이 생기기 전까지 비워 둘 수 있습니다.
- `display`가 바뀌며 나타나고 사라지는 전환은 `transition-behavior: allow-discrete`와 `@starting-style`을 해당 컴포넌트에 둡니다.

## 버튼

버튼 속성, 마크업, 상태 규칙은 `components/button/button.md`를 따릅니다.

## 아이콘

아이콘 속성, 마크업, 접근성 규칙은 `components/icon/icon.md`를 따릅니다.

## 툴팁

툴팁 속성, 마크업, 접근성 규칙은 `components/tooltip/tooltip.md`를 따릅니다.
