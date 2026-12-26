# Tooltip

HTML 단계의 툴팁 명세입니다. 이후 Shadow DOM Custom Element로 옮길 때도 이 속성 의미와 시각 규칙을 유지합니다.

미리보기: `components/tooltip/tooltip.html`  
스타일: `components/tooltip/tooltip.css`  
동작 스크립트: `components/tooltip/tooltip.js`

## 파일

저장소 루트의 HTML에서 다음 순서로 한 번만 연결합니다. 공통 CSS가 이미 있다면 중복 연결하지 않습니다.

```html
<link rel="stylesheet" href="styles/color.css">
<link rel="stylesheet" href="styles/token.css">
<link rel="stylesheet" href="styles/base.css">
<link rel="stylesheet" href="components/tooltip/tooltip.css">
<script type="module" src="components/tooltip/tooltip.js"></script>
```

- 구현과 미리보기는 `components/tooltip/`에 둡니다.
- `docs/`는 이 컴포넌트를 불러와 설명합니다.

## 요소

루트는 `<div class="el-tooltip">`입니다. 바로 아래에 트리거와 `.content`를 둡니다.

호버 트리거는 `<button>` 또는 `<a>`, 클릭 트리거는 `<button type="button">`입니다. 루트는 문단 밖에 둡니다. `.content`는 `popover`로 띄우고, CSS Anchor로 트리거에 붙입니다.

내용은 `.content` 안 DOM에 둡니다. 속성 문자열로 문구를 넣지 않습니다.

## 최소 마크업

```html
<div class="el-tooltip">
  <button type="button">저장</button>
  <div class="content" popover="hint" role="tooltip">변경 사항을 저장합니다.</div>
</div>
```

루트 안에 트리거 한 개와 `.content` 한 개가 필요합니다. 클릭 모드에서는 본문 `.body`와 닫기 버튼 `.close`를 각각 `.content`의 직계 자식으로 둡니다. 트리거는 태그로 식별하므로 별도 클래스가 필요 없습니다.

## 기본값

속성을 생략하면 아래와 같습니다.

- `data-position`: `top`
- `data-trigger`: `hover`
- `data-arrow`: 없음. 화살표 없음
- `data-size`: 없음. 기본 크기. `sm`은 짧은 안내용입니다.

## 속성

### data-position

선호 위치입니다. 화면 끝에 닿으면 반대편으로 넘어갑니다. 그래도 남으면 화면 안쪽으로 밀어 넣습니다.

- `top`
- `bottom`
- `left`
- `right`

### data-trigger

- 없음 또는 `hover`: 포인터를 올리거나 포커스하면 열립니다.
- `click`: 트리거를 누르면 열립니다.

### data-arrow

앵커 배치 시 트리거와 툴팁 사이를 네 방향 모두 4px 띄웁니다. 화살표가 있으면 끝에서부터 측정합니다.

값이 있으면 트리거 쪽을 가리키는 화살표를 그립니다.

공간이 부족해 말풍선이 다른 방향에 놓이면 화살표도 그 방향에 맞춰 바뀝니다. 실제로 놓인 방향은 `tooltip.js`가 `.content`의 `data-side`에 적으며, 마크업에 직접 쓰지 않습니다.

### boolean

- `data-arrow`: 화살표를 표시합니다.

## 호버 툴팁

짧은 보조 설명입니다. `.content`에는 `popover="hint"`와 `role="tooltip"`을 둡니다.

트리거와 툴팁 문구가 다르면 트리거에 `aria-describedby`를 연결합니다. 아이콘 전용 버튼의 이름은 계속 `aria-label`에 두고, 툴팁이 그 이름과 같으면 `aria-describedby`를 두지 않습니다.

호버 툴팁 안에는 링크나 버튼을 넣지 않습니다. 닫기 버튼도 두지 않습니다.

```html
<div class="el-tooltip" data-position="top" data-arrow>
  <button type="button" class="el-button" data-shape="icon-square" aria-label="저장">
    <span class="el-icon" data-size="md" aria-hidden="true">...</span>
  </button>
  <div class="content" popover="hint" role="tooltip">저장</div>
</div>
```

## 클릭 팝오버

`data-trigger="click"`이면 클릭으로 열고, `.content` 안에 닫기 버튼을 둡니다. `.content`는 `popover="auto"`입니다.

이 안에서는 문단, 목록, 링크 같은 HTML을 쓸 수 있습니다. 호버 툴팁과 달리 사용자가 내용을 읽고 닫을 수 있어야 하므로, 필요한 안내를 여기에 둡니다.

```html
<div class="el-tooltip" data-trigger="click" data-position="bottom" data-arrow>
  <button type="button" class="el-button" data-variant="outline" data-color="neutral">
    <span class="label">도움말</span>
  </button>
  <div class="content" popover="auto">
    <div class="body">
      <p>저장하면 변경 내용이 반영됩니다.</p>
      <a href="#details">자세히</a>
    </div>
    <button type="button" class="close" aria-label="닫기">...</button>
  </div>
</div>
```

## 접근성

- 호버 툴팁은 포커스를 받지 않습니다.
- 클릭 팝오버의 트리거는 `aria-expanded`로 열림 상태를 알립니다.
- 닫기 버튼에는 `aria-label="닫기"`를 둡니다.
- `Escape`로 닫을 수 있습니다.
- 호버 툴팁은 열린 뒤에도 포인터를 말풍선 위로 옮길 수 있습니다.
- 비활성 트리거에서는 열리지 않습니다.
- 나타나고 사라질 때는 `opacity`와 `transform`을 전환하고, `display`와 `overlay`에는 `allow-discrete`를 씁니다. `prefers-reduced-motion: reduce`에서는 전환을 끕니다.

## 스타일 범위

`tooltip.css`는 `.el-tooltip`과 그 안쪽만 다룹니다. 초기화는 이 파일에 포함합니다.

- `box-sizing: border-box`
- 말풍선 배경은 `--color-neutral-solid`, 글자는 `--color-neutral-on-solid`
- 긴 문구와 공백 없는 문자열은 말풍선 너비 안에서 줄바꿈합니다
- 위치는 `position-area`와 `position-try-fallbacks`
- 화면 가장자리에서는 말풍선이 잘리지 않게 안쪽으로 옮깁니다

미리보기 공통 레이아웃은 `docs/styles/docs.css`, 이 페이지에만 필요한 스타일은 `tooltip.html`에 두고, 컴포넌트 CSS에 넣지 않습니다.

## 연동과 상태 변경

공통 색상·토큰과 `tooltip.css`를 로드하고 `tooltip.js`를 `type="module"`로 한 번 불러옵니다. 예시의 버튼과 아이콘에는 해당 컴포넌트 스타일도 로드합니다. 루트와 자식을 추가·교체할 때 수동 초기화는 필요 없습니다. DOM 변경은 MutationObserver가 처리하므로 같은 호출 스택에서 즉시 조작해야 한다면 먼저 변경 처리를 기다립니다.

- 일반 툴팁은 포커스 또는 호버가 유지되는 동안 열립니다. 표시 지연은 200ms, 이탈 유예 시간은 450ms입니다. Escape로 닫을 수 있습니다.
- 빈 일반 툴팁은 열지 않습니다. 기존 설명 ID를 보존하고 트리거 이름과 다른 설명만 연결합니다. 명시하는 ID는 페이지 내에서 고유하게 지정합니다.
- 클릭은 네이티브 버튼과 Popover API가 처리합니다. 열림은 `:popover-open`, 상태 변경은 말풍선의 `toggle` 이벤트로 확인합니다. 비활성·로딩 중에는 열지 않습니다.
- 서버 요청과 오류 처리는 애플리케이션이 담당합니다. 일반 설명은 텍스트로, 클릭 팝오버는 `.body` 안에서 갱신합니다. 열린 동안 크기 변경에 맞춰 위치를 보정합니다.

```js
const content = root.querySelector(":scope > .content");
const target = root.dataset.trigger === "click"
  ? content.querySelector(":scope > .body")
  : content;
target.textContent = result.description ?? "";
```

Custom Element에서는 트리거와 설명을 각각 슬롯으로 받을 수 있도록 구분합니다. 프레임워크가 자식을 렌더링한다면 위의 직접 DOM 변경 대신 해당 프레임워크의 상태로 문구를 갱신합니다.

## 호환성과 검증

- CSS 위치 지정 기능인 `position-area`를 지원하지 않으면 열린 콘텐츠를 화면 중앙에 표시하고 화살표를 숨깁니다. `:popover-open` 미지원 환경에서는 내용을 인라인으로 노출합니다.
- 키보드로 진입한 뒤 마우스만 이동해도 설명이 유지되고 Escape로 닫혀야 합니다. 터치로 반드시 확인해야 하는 정보는 클릭 모드로 제공합니다.
- 클릭 팝오버에서 본문을 교체해도 닫기 버튼과 트리거 연결이 유지되어야 합니다. 트리거를 비활성화하면 열린 콘텐츠가 닫혀야 합니다.
- 동적으로 추가한 여러 인스턴스에서 설명 ID가 충돌하지 않고 개별 교체·삭제가 다른 항목에 영향을 주지 않아야 합니다.
