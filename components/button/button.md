# Button

[Button Group](../button-group/button-group.md) 안에서는 생략한 크기·색상·표현 방식에 그룹 기본값이 적용됩니다. 직접 지정한 속성은 기본값인 md, primary, solid도 우선합니다.

HTML 단계의 버튼 명세입니다. 이후 Shadow DOM Custom Element로 옮길 때도 이 속성 의미와 시각 규칙을 유지합니다.

미리보기: `components/button/button.html`  
스타일: `components/button/button.css`  
동작 스크립트: `components/button/button.js`

## 시작하기

저장소 루트의 HTML에서 다음 순서로 한 번만 연결합니다. 공통 CSS가 이미 있다면 중복 연결하지 않습니다.

```html
<link rel="stylesheet" href="styles/color.css">
<link rel="stylesheet" href="styles/token.css">
<link rel="stylesheet" href="styles/base.css">
<link rel="stylesheet" href="components/button/button.css">
<script type="module" src="components/button/button.js"></script>
```

## 토글과 선택 상태

```html
<button type="button" class="el-button" value="favorite" aria-pressed="false">
  <span class="label">즐겨찾기</span>
</button>
```

- `aria-pressed` 생략 시 일반 버튼입니다. 토글은 명시적인 `button type="button"`에 사용하고 같은 레이블을 유지합니다. 링크와 제출 버튼에는 사용하지 않습니다.
- `aria-pressed="false"`는 해제, `"true"`는 선택, `"mixed"`는 여러 대상의 상태가 섞인 경우입니다. `aria-pressed`가 없는 일반 버튼은 토글하지 않습니다. 선택 상태는 `aria-pressed`만 사용하며 `data-selected`, `data-active`, `data-mixed`를 두지 않습니다. `aria-selected`를 맞출 필요도 없습니다.
- `mixed`는 텍스트 편집기의 굵게처럼 여러 대상의 값이 다를 때 앱이 직접 지정합니다. 컴포넌트와 Button Group은 일부 버튼이 선택됐다는 이유로 mixed를 계산하지 않습니다. mixed에서 누르면 `true`가 되고, 이후에는 `true`와 `false`만 전환합니다. mixed 전용 API나 스크립트는 없습니다. 현재 mixed는 selected와 같은 스타일을 쓰며 두꺼운 테두리, 점선, 별도 아이콘을 추가하지 않습니다. 혼합 상태를 알려야 하는 화면에서는 보조 설명으로 상태를 전달합니다.
- `:active`는 누르는 동안만 적용되고, selected는 `aria-pressed="true"` 또는 `"mixed"`가 유지되는 상태입니다. 선택 중에도 hover, active, focus-visible이 동작합니다. 선택 후 solid는 누름 색을 유지하고, outline과 ghost는 옅은 배경으로 표시합니다. 선택 상태에 별도 그림자나 추가 테두리는 두지 않습니다. `--el-button-bg-selected`와 `--el-button-selected-active`로 선택 배경과 선택 중 누름 배경을 조정합니다. text는 투명한 배경과 굵은 글자로 표시합니다. link는 이동용으로 권장하며 hover 시에만 밑줄을 표시하고 배경색을 넣지 않습니다.
- 외부에서 `aria-pressed`를 바꾸면 스타일이 즉시 반영됩니다. 비활성·로딩 중에는 선택이 바뀌지 않습니다.
- `button.js`를 한 번 로드하면 클릭과 키보드의 네이티브 click으로 동작합니다. 변경 직후 해당 버튼에서 `buttonchange`가 한 번 발생합니다. 이 이벤트는 버블링하고 composed가 true입니다. `detail.value`는 누른 버튼의 문자열 value, `selected`는 변경 후 boolean, `values`는 선택된 값의 배열입니다. 단독 토글은 선택 시 한 값, 해제 시 빈 배열입니다.
- React·Vue 등에서 앱이 직접 제어하면 버튼의 click 핸들러에서 `event.preventDefault()` 후 상태를 갱신하고 `aria-pressed`를 렌더링합니다. 문서의 위임 핸들러는 취소된 클릭을 무시합니다. 외부 속성 변경은 이벤트를 만들지 않습니다.

```js
const isFavorite = true; // 앱에서 받은 초기값 예시
const favorite = document.querySelector('button[value="favorite"]');
favorite.setAttribute("aria-pressed", String(isFavorite));
favorite.addEventListener("buttonchange", event => {
  console.log(event.detail.selected);
});
```

## 파일

- 구현과 미리보기는 `components/button/`에 둡니다.
- `docs/`는 이 컴포넌트를 불러와 설명합니다.
- 아이콘은 Icon 컴포넌트를 사용합니다. 아이콘을 넣는 페이지는 `components/icon/icon.css`도 불러옵니다.

## 요소

기본은 `<button class="el-button">`입니다. 폼 안 기본 `type`이 `submit`이므로, 일반 동작 버튼에는 `type="button"`을 적습니다.

페이지 이동을 버튼처럼 보이게 할 때만 `<a class="el-button" href="...">`를 사용합니다. 링크는 링크 의미와 Enter 동작을 유지합니다.

## 기본값

속성을 생략하면 아래와 같습니다.

- `data-variant`: `solid`
- `data-color`: `primary`
- `data-size`: `md`
- `data-shape`: 없음. 기본 라운드
- `data-icon`: 없음. 아이콘이 있으면 마크업 순서를 따름

## 속성

### data-variant

- `solid`
- `outline`
- `ghost`
- `text`는 배경과 밑줄 없이 글자를 표시합니다.
- `link`는 투명한 배경에서 마우스 호버 시에만 직계 `.label`에 밑줄을 표시합니다. 포커스 링은 유지하며 disabled, aria-disabled="true", data-loading에서는 밑줄을 표시하지 않습니다. 링크 의미가 필요하면 href가 있는 a를 사용합니다.

### data-color

- `primary`
- `neutral`
- `secondary`
- `muted`
- `positive`
- `negative`
- `warning`

`primary`는 퍼플, `secondary`는 핑크입니다. `muted`는 회색 바탕의 보조 동작으로 사용하고, `neutral`은 테마에 따라 흑백의 강한 대비를 제공합니다. outline 테두리는 배경과 3:1 이상 대비되는 `--color-*-stroke`를 사용합니다.

```html
<button type="button" class="el-button" data-color="muted"><span class="label">취소</span></button>
<a class="el-button" href="/docs" data-variant="link"><span class="label">문서 보기</span></a>
```

### data-size

`min-inline-size`는 해당 크기의 높이와 같습니다. 데이터 로딩 중 라벨이 비어도 이 너비를 유지합니다. 텍스트가 없을 때도 버튼의 접근 가능한 이름을 제공합니다.

공개 크기 2xs부터 xl까지 각각 공통 크기 s2, s3, s4, m, l1, l2에 연결합니다.

- `2xs`: 20px
- `xs`: 24px
- `sm`: 28px
- `md`: 32px
- `lg`: 36px
- `xl`: 40px

`2xs`는 짧은 라벨과 아이콘 전용에 적합합니다.

### data-shape

- 생략 또는 `rounded`: 크기별 기본 라운드
- `pill`: 텍스트 버튼의 알약형
- `icon-square`: 아이콘 전용, 둥근 사각
- `icon-circle`: 아이콘 전용, 원형

아이콘 전용은 `.label`을 넣지 않고, `aria-label`로 이름을 줍니다.

### data-icon

텍스트와 아이콘을 함께 쓸 때 아이콘 위치입니다.

- `start`: `.el-icon` 다음 `.label`
- `end`: `.label` 다음 `.el-icon`

`both`는 사용하지 않습니다. 아이콘 전용에는 `data-icon`을 쓰지 않습니다.

### boolean

- `data-full-width`: 텍스트 버튼 너비를 100%로 늘립니다. 아이콘 전용에는 적용하지 않습니다.
- `data-loading`: 로딩 상태입니다.

### 표준 속성

- `disabled`: `<button>` 비활성
- `<a>` 비활성: `aria-disabled="true"`와 `tabindex="-1"`

## 마크업

텍스트:

```html
<button type="button" class="el-button">
  <span class="label">저장</span>
</button>
```

아래 아이콘 예제는 `icon.css` 뒤에 필요한 매핑 CSS를 연결합니다. 문서 미리보기는 `assets/icons/remix-docs.css`를 사용합니다.

아이콘 + 텍스트:

```html
<button type="button" class="el-button" data-variant="solid" data-color="primary" data-size="md" data-icon="start">
  <span class="el-icon" data-size="md" aria-hidden="true" data-icon-library="remix" data-name="add-line"></span>
  <span class="label">추가</span>
</button>
```

아이콘 전용:

```html
<button type="button" class="el-button" data-variant="ghost" data-color="neutral" data-size="md" data-shape="icon-square" aria-label="닫기">
  <span class="el-icon" data-size="md" aria-hidden="true" data-icon-library="remix" data-name="close-line"></span>
</button>
```

링크:

```html
<a class="el-button" href="/docs" data-variant="outline" data-color="neutral">
  <span class="label">문서</span>
</a>
```

## 색

라벨, 아이콘, 스피너, 테두리는 `data-variant`와 `data-color` 조합의 시맨틱 토큰을 사용합니다.

- `solid`: `--color-*-solid`, `--color-*-on-solid`, hover/active는 `--color-*-solid-hover`, `--color-*-solid-active`
- `outline`: 배경 투명, 글자·아이콘은 강조색, 테두리는 `--color-*-stroke` 또는 neutral의 `--color-neutral-stroke`
- `ghost`: 배경 투명, hover/active는 `--color-*-ghost-hover`, `--color-*-ghost-active`

neutral의 outline/ghost 글자색은 `--color-fg-100`을 사용합니다.

## 로딩

기본 마크업에는 스피너 노드를 넣지 않습니다. `[data-loading]`일 때 CSS가 스피너를 그립니다.

- 텍스트 버튼: 라벨과 아이콘을 숨기고 스피너를 가운데 표시합니다. 너비는 유지합니다.
- 아이콘 전용: 아이콘을 숨기고 스피너만 표시합니다. 정사각·원 크기는 유지합니다.

로딩 예시에는 `data-loading`, `aria-busy="true"`, 버튼이면 `disabled`를 함께 둡니다. 링크 로딩은 `aria-busy="true"`, `aria-disabled="true"`, `tabindex="-1"`을 둡니다. 로딩 중에는 입력을 막고, 비활성 투명도는 적용하지 않습니다.

애플리케이션에서 요청 전후에 `button.disabled = pending`, `button.toggleAttribute("data-loading", pending)`, `button.setAttribute("aria-busy", String(pending))`를 함께 갱신합니다. 기존 비활성 조건도 유지합니다. 로딩 중에도 레이블은 접근성 트리에 남깁니다.

비활성·로딩 링크는 `href`를 빼고 `role="link" aria-disabled="true" tabindex="-1"`을 사용합니다. 다시 활성화할 때 원래 주소와 탭 순서를 복원합니다. `button.js`를 `type="module"`로 한 번 로드하면 동적으로 추가된 버튼과 링크에서도 비활성·로딩 중 click과 auxclick 실행을 차단합니다. 활성 상태는 기본 click 이벤트를 사용합니다.

## 접근성

- 아이콘 전용 버튼과 아이콘 전용 링크에는 `aria-label`을 둡니다.
- 장식 SVG와 `.el-icon`은 `aria-hidden="true"`입니다.
- `:focus-visible`에 `--color-stroke-focus`, `--focus-ring-width`, `--focus-ring-offset`을 사용합니다.
- 로딩 중에는 클릭과 키보드 실행이 되지 않아야 합니다.
- 스피너 애니메이션은 `prefers-reduced-motion: reduce`에서 멈춥니다.

## 스타일 범위

`button.css`는 `.el-button`과 그 안쪽만 다룹니다. 초기화는 이 파일에 포함합니다.

- `box-sizing: border-box`
- `margin: 0`
- `appearance: none`
- 기본 테두리·배경 제거
- 글꼴은 토큰으로 지정
- `<a>`는 밑줄 제거

미리보기 공통 레이아웃은 `docs/styles/docs.css`, 이 페이지에만 필요한 스타일은 `button.html`에 두고, 컴포넌트 CSS에 넣지 않습니다.

## 연동과 검증

`color.css`, `token.css`, `base.css`, 아이콘 사용 시 `icon.css`, `button.css` 순으로 로드합니다. 비활성·로딩 입력 차단에는 `button.js`를 `type="module"`로 로드합니다. 텍스트 버튼은 `.label`에 이름을 넣고 아이콘 전용 버튼은 루트에 이름을 지정합니다.

```js
function renderSave(button, { pending, canSave }) {
  button.disabled = pending || !canSave;
  button.toggleAttribute("data-loading", pending);
  button.setAttribute("aria-busy", String(pending));
  button.querySelector(":scope > .label").textContent = pending ? "저장 중" : "저장";
}
```

- 요청 성공과 실패 모두 최신 권한과 요청 상태로 갱신합니다. React·Vue에서는 같은 상태로 속성과 레이블을 렌더링합니다.
- 일반 버튼은 Enter와 Space, 링크는 Enter로 동작합니다. 로딩 중에는 스피너가 표시되고 접근성 이름은 유지되며 재실행되지 않아야 합니다. 요청 종료 후에도 권한이 없으면 비활성 상태를 유지합니다.
- Custom Element로 전환할 때 레이블과 아이콘 전달 영역을 구분하고 네이티브 버튼의 포커스, 폼 제출과 비활성 동작을 검증합니다.
