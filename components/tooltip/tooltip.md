# Tooltip

HTML 단계의 툴팁 명세입니다. 이후 Shadow DOM Custom Element로 옮길 때도 이 속성 의미와 시각 규칙을 유지합니다.

미리보기: `components/tooltip/tooltip.html`  
스타일: `components/tooltip/tooltip.css`  
동작 스크립트: `components/tooltip/tooltip.js`

## 파일

- 구현과 미리보기는 `components/tooltip/`에 둡니다.
- `docs/`는 이 컴포넌트를 불러와 설명합니다.

## 요소

루트는 `<span class="el-tooltip">`입니다. 바로 아래에 트리거와 `.bubble`을 둡니다.

트리거는 `<button>` 또는 `<a>`입니다. `.bubble`은 `popover`로 띄우고, CSS Anchor로 트리거에 붙입니다.

내용은 `.bubble` 안 DOM에 둡니다. 속성 문자열로 문구를 넣지 않습니다.

## 기본값

속성을 생략하면 아래와 같습니다.

- `data-position`: `top`
- `data-trigger`: `hover`
- `data-arrow`: 없음. 화살표 없음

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

값이 있으면 트리거 쪽을 가리키는 화살표를 그립니다.

공간이 부족해 말풍선이 다른 방향에 놓이면 화살표도 그 방향에 맞춰 바뀝니다. 실제로 놓인 방향은 `tooltip.js`가 `.bubble`의 `data-side`에 적으며, 마크업에 직접 쓰지 않습니다.

### boolean

- `data-arrow`: 화살표를 표시합니다.

## 호버 툴팁

짧은 보조 설명입니다. `.bubble`에는 `popover="hint"`와 `role="tooltip"`을 둡니다.

트리거와 툴팁 문구가 다르면 트리거에 `aria-describedby`를 연결합니다. 아이콘 전용 버튼의 이름은 계속 `aria-label`에 두고, 툴팁이 그 이름과 같으면 `aria-describedby`를 두지 않습니다.

호버 툴팁 안에는 링크나 버튼을 넣지 않습니다. 닫기 버튼도 두지 않습니다.

```html
<span class="el-tooltip" data-position="top" data-arrow>
  <button type="button" class="el-button" data-shape="icon-square" aria-label="저장">
    <span class="el-icon" data-size="md" aria-hidden="true">...</span>
  </button>
  <span class="bubble" popover="hint" role="tooltip">저장</span>
</span>
```

## 클릭 팝오버

`data-trigger="click"`이면 클릭으로 열고, `.bubble` 안에 닫기 버튼을 둡니다. `.bubble`은 `popover="auto"`입니다.

이 안에서는 문단, 목록, 링크 같은 HTML을 쓸 수 있습니다. 호버 툴팁과 달리 사용자가 내용을 읽고 닫을 수 있어야 하므로, 필요한 안내를 여기에 둡니다.

```html
<span class="el-tooltip" data-trigger="click" data-position="bottom" data-arrow>
  <button type="button" class="el-button" data-variant="outline" data-color="neutral">
    <span class="label">도움말</span>
  </button>
  <div class="bubble" popover="auto">
    <div class="content">
      <p>저장하면 변경 내용이 반영됩니다.</p>
      <a href="#details">자세히</a>
    </div>
    <button type="button" class="close" aria-label="닫기">...</button>
  </div>
</span>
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

미리보기 공통 레이아웃은 `styles/preview.css`, 이 페이지에만 필요한 스타일은 `tooltip.html`에 두고, 컴포넌트 CSS에 넣지 않습니다.
