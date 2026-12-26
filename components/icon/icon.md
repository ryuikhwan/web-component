# Icon

HTML 단계의 아이콘 명세입니다. 이후 Shadow DOM Custom Element로 옮길 때도 이 속성 의미와 시각 규칙을 유지합니다.

미리보기: `components/icon/icon.html`  
스타일: `components/icon/icon.css`  
동작 스크립트: `components/icon/icon.js` (현재 비어 있음)

## 파일

저장소 루트의 HTML에서 다음 순서로 한 번만 연결합니다. 공통 CSS가 이미 있다면 중복 연결하지 않습니다.

```html
<link rel="stylesheet" href="styles/color.css">
<link rel="stylesheet" href="styles/token.css">
<link rel="stylesheet" href="styles/base.css">
<link rel="stylesheet" href="components/icon/icon.css">
<link rel="stylesheet" href="assets/icons/remix-docs.css">
```

- 구현과 미리보기는 `components/icon/`에 둡니다.
- `docs/`는 이 컴포넌트를 불러와 설명합니다.
- Remix 원본은 `assets/icons/remixIcon/`에 있습니다. 인라인 SVG만 사용하면 매핑 CSS를 생략합니다.

## 요소

기본은 `<span class="el-icon">`입니다. 아이콘은 이동이나 동작을 실행하지 않습니다.

인라인 방식은 루트 안에 SVG를 둡니다. `viewBox`는 `0 0 16 16`을 기준으로 하고, 선과 면은 `currentColor`를 사용합니다.

## 기본값

속성을 생략하면 아래와 같습니다.

- `data-size`: `md`
- 색: 부모의 `color`를 따름
- 접근성: 장식으로 보고 `aria-hidden="true"`

## 속성

### data-size

이름은 버튼 `data-size`와 같고, 값은 버튼 안 아이콘 크기와 맞춥니다. 공통 크기 토큰을 아이콘 크기에 맞춰 별도로 매핑합니다.

- `2xs`: 12px
- `xs`: 12px
- `sm`: 14px
- `md`: 16px
- `lg`: 20px
- `xl`: 20px

버튼 안에 넣을 때는 버튼 `data-size`와 같은 이름을 씁니다.

### 색

`data-color`는 두지 않습니다. `.el-icon`은 `color: inherit`이고, SVG는 `currentColor`를 따릅니다. 의미 색이 필요하면 감싸는 요소의 `color`에 시맨틱 토큰을 지정합니다.

## 마크업

장식:

```html
<span class="el-icon" data-size="md" aria-hidden="true">
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  </svg>
</span>
```

텍스트와 함께:

```html
<p>
  <span class="el-icon" data-size="sm" aria-hidden="true">
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="3.25" stroke="currentColor" stroke-width="1.5"/>
      <path d="M9.5 9.5 13 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  </span>
  검색
</p>
```

아이콘만으로 의미가 있을 때:

```html
<span class="el-icon" data-size="md" role="img" aria-label="경고">
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M8 3.5 14 13.5H2L8 3.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M8 7v3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="8" cy="12" r="0.75" fill="currentColor"/>
  </svg>
</span>
```

버튼 안:

```html
<button type="button" class="el-button" data-shape="icon-square" data-size="md" aria-label="닫기">
  <span class="el-icon" data-size="md" aria-hidden="true">
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  </span>
</button>
```

## 접근성

- 텍스트나 컨트롤 이름과 함께 쓰는 장식 아이콘은 `.el-icon`과 SVG에 `aria-hidden="true"`를 둡니다.
- 아이콘만으로 의미를 전달하면 `role="img"`와 `aria-label`을 둡니다.
- 아이콘 전용 버튼·링크의 이름은 컨트롤의 `aria-label`에 두고, 안쪽 아이콘은 장식으로 숨깁니다.
- 아이콘은 포커스를 받지 않습니다.

## 스타일 범위

`icon.css`는 `.el-icon`과 그 안쪽만 다룹니다. 초기화는 이 파일에 포함합니다.

- `box-sizing: border-box`
- `margin: 0`
- 크기는 `--el-size-*`
- 색은 `inherit`, SVG는 부모 크기를 채움

미리보기 공통 레이아웃은 `docs/styles/docs.css`와 `docs/styles/code-view.css`, 이 페이지에만 필요한 스타일은 `icon.html`에 두고, 컴포넌트 CSS에 넣지 않습니다.

## 연동과 상태 변경

`color.css`, `token.css`, `base.css`, `icon.css` 순으로 로드합니다. 버튼과 조합할 때는 그 뒤에 `button.css`를 로드합니다. Icon 자체는 JS 초기화, 전용 프로퍼티, 이벤트가 없습니다. 인라인 SVG 또는 아래 이름 매핑을 사용합니다.

```js
// 독립적인 의미를 가진 role="img" 아이콘
icon.dataset.size = compact ? "sm" : "md";
icon.setAttribute("aria-label", statusLabel);
```

상태에 따라 SVG를 교체할 때 시각적 의미와 접근성 이름을 함께 갱신합니다. 장식용으로 전환하면 루트의 `role`과 `aria-label`을 제거하고 `aria-hidden="true"`를 지정합니다. 버튼 내부에서는 버튼 크기가 아이콘의 표시 크기를 결정합니다.

## 검증과 향후 전환

- 크기 속성을 제거하면 독립 아이콘은 16px로 돌아가고, 테마 전환 시 선과 면은 부모의 글자색을 따라야 합니다.
- 장식 아이콘은 컨트롤 이름에 중복되지 않고 의미 있는 아이콘은 이미지 이름으로 읽혀야 합니다. 아이콘 자체에 탭 정지점이 없어야 합니다.
- Custom Element에서는 SVG를 기본 슬롯으로 전달하고 크기 속성과 색상 상속을 유지하는 방식을 우선 검토합니다.

## 라이브러리와 이름 매핑

Docs에서 테마 전환 동작은 라이트 모드에서 `moon-line`, 다크 모드에서 `sun-line`을 표시합니다. 버튼에 접근 가능한 이름과 `aria-pressed`를 제공하고 아이콘은 장식으로 숨깁니다. 문서 공통 UI와 컴포넌트 미리보기는 `remix-docs.css`를 쓰고, 전체 목록이 필요한 Icons 페이지만 `remix-icon.css`를 씁니다. 같은 페이지에서 두 파일을 함께 불러오지 않습니다. Foundation Icons 페이지의 목록과 검색 데이터는 `docs/scripts/generate-foundation.mjs`가 SVG와 라이브러리 설정에서 만듭니다.

공통 CSS와 icon.css 뒤에 필요한 매핑 CSS만 연결합니다. 전체 매핑과 선택 매핑은 같은 마크업을 사용합니다. 다음 예시는 저장소 루트 기준입니다.

```html
<link rel="stylesheet" href="./assets/icons/remix-docs.css">
<span class="el-icon" data-icon-library="remix" data-name="home-line" role="img" aria-label="홈"></span>
<span class="el-icon" data-icon-library="remix" data-name="check-line" aria-hidden="true"></span>
```

현재 Remix Icon의 실제 파일명을 확장자 없이 사용합니다. 배포할 때 CSS와 해당 SVG의 상대 경로를 유지하고 같은 출처의 HTTP 서버에서 제공합니다.

- `data-icon-library` 생략은 직접 만든 original 전용입니다. original을 등록하기 전에는 인라인 SVG를 쓰거나 라이브러리를 명시합니다.
- `data-name`은 확장자를 뺀 파일명 또는 별칭입니다. 영문, 숫자, 밑줄과 하이픈을 허용하고 대소문자를 구분합니다.
- 단색 SVG는 CSS mask와 currentColor로 표시합니다. 다색이나 별도 스타일이 필요한 경우 인라인 SVG를 사용합니다. 직접 자식 SVG가 우선합니다.
- 속성을 바꾸면 즉시 다시 매핑됩니다. 매핑이 없으면 빈 영역이 남습니다. 의미가 바뀌면 접근 가능한 이름도 함께 변경합니다.

### 생성과 관리

추가 패키지 없이 Node.js로 실행합니다. 설정 파일은 `assets/icons/generate-icons/icon-libraries.mjs`입니다. 기존 Remix의 `outputs` 배열에 다음 객체를 추가하면 앱 전용 선택 매핑을 만들 수 있습니다. 기존 문서용 이름 목록을 덮어쓰지 않습니다.

```js
{
  output: "assets/icons/remix-app.css",
  include: ["home-line", "check-line"],
}
```

라이브러리 `id`와 출력 파일 이름은 따로 관리합니다. 한 라이브러리에서 전체 매핑과 여러 선택 매핑을 만들 수 있습니다. 이전처럼 `output`과 `include`를 라이브러리에 직접 적어도 됩니다.

1. SVG를 추가하거나 삭제합니다. 하위 폴더까지 검색하며 같은 원본은 한 번만 읽습니다. include 생략 또는 "*"는 전체이며 배열은 선택 목록입니다. 파일명 충돌은 `getName: ({ file, stem }) => ...`으로 이름을 변경하거나 null을 반환해 제외합니다.
2. 통합 목록의 icons에는 별칭과 원본 라이브러리의 이름을 연결합니다. 원본의 include와 무관하게 전체 원본에서 찾습니다. 원본 설정에서 output과 outputs를 생략하면 통합용으로만 사용합니다.
3. `node assets/icons/generate-icons/generate-icons.mjs`로 CSS를 재생성하고 `node assets/icons/generate-icons/generate-icons.mjs --check`로 일치 여부를 확인합니다. 없는 이름, 중복 출력 경로, 잘못된 상대 경로는 생성 전에 실패합니다. 삭제한 이름을 참조하는 목록도 갱신합니다. 설정에서 출력 파일을 제거한 경우 이전 CSS는 직접 정리합니다.
4. `node docs/scripts/generate-foundation.mjs`로 문서 데이터를 갱신합니다. `node docs/scripts/generate-foundation.mjs --check`와 `node --test tests/icons.mjs tests/foundation.mjs`로 검증합니다. 전체 목록을 표시하는 라이브러리에는 전체 매핑도 생성하세요.
