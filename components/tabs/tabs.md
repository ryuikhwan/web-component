# Tabs

한 화면에서 연관된 패널 중 하나를 선택합니다. 다른 페이지로 이동하는 메뉴에는 링크를 사용합니다. [미리보기](tabs.html)에서 기본형, 중첩, 넘침, 다크 테마, 크기와 대화상자 예시를 확인할 수 있습니다.

## 사용 방법

저장소 루트 기준으로 공통 스타일과 탭 파일을 아래 순서로 한 번만 로드합니다. Button, Icon, Tooltip은 탭 자체의 의존성이 없습니다.

```html
<link rel="stylesheet" href="styles/color.css">
<link rel="stylesheet" href="styles/token.css">
<link rel="stylesheet" href="styles/base.css">
<link rel="stylesheet" href="components/tabs/tabs.css">
<script src="components/tabs/tabs.js" defer></script>

<div class="el-tabs" role="tablist" aria-label="상품" data-value="info">
  <button type="button" role="tab" value="info" aria-controls="product-info">상세 정보</button>
  <button type="button" role="tab" value="reviews" aria-controls="product-reviews">후기</button>
</div>

<section role="tabpanel" id="product-info" tabindex="0">상품 설명</section>
<section role="tabpanel" id="product-reviews" tabindex="0" hidden>구매 후기</section>
```

## 구조와 속성

- 이름이 있는 `.el-tabs[role="tablist"]` 자체가 목록입니다. 직계 자식은 `button[type="button"][role="tab"]`입니다. 탭 안에 다른 조작 요소를 넣지 않습니다.
- 각 탭의 `aria-controls`는 같은 문서에서 유일한 패널 ID 하나를 가리킵니다. 각 패널은 한 탭만 소유합니다. 패널은 목록 밖에 두고 DOM 순서와 키보드 이동 순서가 자연스럽게 배치합니다. 패널 안에 다른 탭 목록도 넣을 수 있습니다.
- 버튼 `value`는 목록 안에서 고유한 문자열입니다. 생략하면 `aria-controls` 값을 선택 키로 사용합니다. 다른 목록은 같은 `value`를 사용할 수 있습니다. 탭 ID를 생략하면 자동으로 생성해 패널의 `aria-labelledby`에 연결합니다. 패널이 나중에 삽입되거나 같은 ID로 교체되어도 선택 상태를 적용합니다.
- 탭의 `disabled`, `aria-disabled="true"`, `hidden`은 선택에서 제외합니다. 실제 비활성은 `disabled`를 권장합니다. 패널 첫 콘텐츠가 포커스를 받지 못하면 패널에 `tabindex="0"`을 둡니다.

| 루트 속성 | 기본값 | 동작 |
|---|---|---|
| `data-value` | 선택 가능한 첫 탭 | 유효한 값 우선, 없으면 기존 선택, 그다음 첫 활성 탭 |
| `data-activation` | `auto` | `manual`은 키보드 탐색과 선택을 분리합니다. |
| `data-variant` | `line` | 하단 이동선. `text`는 글자, `soft`는 연한 배경, `solid`는 채운 배경으로 선택 표시 |
| `data-color` | 생략 | `neutral`, `primary`, `secondary`. `data-variant="solid" data-color="secondary"`는 선택 항목에 Button의 보조 액션과 같은 회색 배경과 전경색을 사용합니다. 다른 표현에서는 secondary가 기본 색상을 유지합니다. 생략하면 기본 밑줄은 primary, 글자와 배경은 neutral. 미선택 탭 호버 배경은 생략 및 `primary`에서 투명하며 명시적 `neutral`에서만 옅게 표시 |
| `data-shape` | `rounded` | `rounded`, `pill`. 항목 배경의 모서리를 지정하며 이동선은 유지 |
| `data-full-width` | 없음 | 항목이 남은 공간을 나눠 채움. 긴 라벨은 기존 넘침 처리 유지 |
| `data-equal` | 없음 | 한 줄에서 균등 분할. 전체 너비와 조합 가능. 공간이 부족하면 라벨의 최소 필요 너비를 보존하며, 줄바꿈 옵션이 우선 |
| `data-size` | `md` | Button과 동일한 최소 높이. 2xs 20px, xs 24px, sm 28px, md 32px, lg 36px, xl 40px. 공통 토큰은 순서대로 s2, s3, s4, m, l1, l2 |
| `data-wrap` | 없음 | 여러 줄 허용. 스크롤 버튼보다 우선 |
| `data-scroll-buttons` | 없음 | 한 줄 목록이 넘칠 때 이전·다음 버튼 표시 |

불리언 속성은 존재하면 켜집니다. 해제할 때 속성을 제거합니다. 선택 가능한 탭이 하나도 없으면 모든 패널을 숨깁니다. 로딩 중에도 탭과 패널의 키를 유지하고 패널 본문만 갱신하는 방식을 권장합니다.

기존 `data-variant="button"`은 `soft`와 `rounded`, `data-variant="pill"`은 `soft`와 `pill`로 해석합니다. 명시적인 `data-shape`가 우선합니다. 새 마크업은 모양과 표현 방식을 분리합니다.

## 패널 없는 필터

```html
<div class="el-tabs" role="group" aria-label="작업 상태" data-variant="soft" data-shape="pill">
  <button type="button" value="all">전체</button>
  <button type="button" value="active">진행 중</button>
  <button type="button" value="done">완료</button>
</div>
```

필터 버튼마다 고유한 `value`를 지정합니다. 루트 역할을 생략하면 `group`으로 초기화합니다. 선택 여부는 `aria-pressed`로 표시하고 하나만 선택합니다. 패널 연결 없이 동일한 `data-value`와 `tabchange`를 사용합니다. Tab으로 버튼을 이동하고 Enter·Space 또는 클릭으로 실행합니다. 탭 전용 방향키와 수동 선택 옵션은 적용하지 않습니다.

## 조작과 표시

- 클릭, Enter, Space로 선택합니다. 좌우 방향키는 활성 탭을 순환하며 기본 모드에서는 즉시 선택합니다. RTL에서는 방향을 반전합니다. Home과 End는 첫 탭과 마지막 탭으로 이동합니다. 줄바꿈에서도 DOM 순서를 따릅니다.
- 좌우 스크롤 페이드는 더 볼 수 있는 쪽에만 표시합니다. 세로 휠은 목록 안에서 가로 이동하며 끝에서는 상위 영역에 전달됩니다. 터치와 가로 트랙패드는 기본 스크롤을 사용합니다.
- 이전·다음은 현재 보이는 폭의 80%만큼 목록을 움직입니다. 선택을 바꾸지 않습니다. 끝에 도달한 방향은 비활성화합니다.
- 선택된 라벨은 700 굵기입니다. 이동선은 탭의 실제 위치와 너비를 따라갑니다. 모션 감소 설정에서는 이동 애니메이션을 생략합니다. 강제 색 모드에서는 밑줄로 선택을 구분합니다. 마스크 미지원 환경에서도 스크롤은 가능합니다.
- 가로 폭을 제한하는 flex/grid 부모에는 필요에 따라 `min-inline-size: 0` 또는 `minmax(0, 1fr)`을 적용합니다.

스크롤 버튼을 요청한 경우에만 목록을 감싸는 `.el-tabs-scroll` 영역에 이전·다음 버튼을 생성합니다. React·Vue 등에서 목록의 부모를 고정하려면 `<div class="el-tabs-scroll">`을 미리 렌더링하고 그 안에 목록 하나를 둡니다. 직접 제공한 영역은 옵션을 해제해도 유지합니다.

## 수동 선택

최소 마크업의 목록에 `data-activation="manual"`을 추가합니다. 좌우 방향키와 Home·End는 포커스와 목록 스크롤만 이동합니다. 기존 선택의 굵기, 밑줄, 패널, `aria-selected`, `data-value`는 유지됩니다. Tab으로 목록을 나갔다가 돌아오면 선택된 탭에서 시작합니다.

Enter·Space는 네이티브 버튼의 클릭으로 선택을 확정합니다. 마우스 클릭과 터치도 즉시 선택합니다. API 호출은 `tabchange`에 연결하면 탐색 중에는 발생하지 않습니다. 이미 선택한 항목을 다시 실행해도 이벤트가 중복되지 않습니다.

## 데이터와 이벤트

```js
const tabs = document.querySelector(".el-tabs");
tabs.addEventListener("tabchange", event => {
  if (event.target !== tabs) return;
  const { value, previous } = event.detail;
  console.log(previous, value);
});
tabs.dataset.value = "reviews";
tabs.toggleAttribute("data-scroll-buttons", true);
```

사용자 선택이 바뀐 뒤 루트에서 `tabchange`가 한 번 발생합니다. 버블링과 composed는 true이며 취소할 수 없습니다. 초기화, 외부 값 반영, 비활성화에 따른 대체 선택은 이벤트를 발생시키지 않습니다. 외부 속성 변경과 DOM 삽입·교체는 MutationObserver가 처리하므로 같은 JS 호출 스택에서는 반영 전일 수 있습니다.

애플리케이션은 탭·패널 목록과 데이터, 로딩·오류·재시도 UI를 관리합니다. 비동기 응답은 요청한 키와 최신 요청 여부를 확인한 후 해당 패널에 반영합니다. 요청 중에는 패널에 `aria-busy="true"`를 지정하고 완료 시 해제합니다. 기본 자동 선택 모드에서는 패널 골격은 미리 렌더링합니다.

컴포넌트가 선택 속성, 탭 순서, ID 연결, 패널 숨김, 이동선과 페이드, 목록 외부 스크롤 버튼을 관리합니다. React·Vue에서는 안정적인 key로 탭과 패널을 렌더링하고 선택 이벤트를 부모 상태에 반영합니다. 동일한 생성 버튼을 중복 렌더링하지 않습니다. 서버 렌더링은 초기 선택과 hidden을 일치시키고 하이드레이션과 자동 연결 순서를 확인합니다. 별도 init 호출은 없습니다.

## 검증과 향후 전환

- 탭 추가·삭제, 선택 항목 비활성화, 목록 폭 변경 후 활성 탭과 패널, 이동선과 양 끝 표시가 일치해야 합니다.
- 모달을 열었을 때 숨겨져 있던 목록을 다시 측정합니다. 하위 탭 선택은 상위 선택을 바꾸지 않아야 합니다. 내부 툴팁만 Escape로 닫을 수 있어야 합니다.
- Custom Element 전환 시 선택 값과 이벤트 의미를 유지하고 탭과 외부 패널 사이의 ID 연결과 포커스 이동을 검증합니다.
