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

<div class="el-tabs" data-value="info">
  <div class="header">
    <div role="tablist" aria-label="상품">
      <button type="button" role="tab" value="info">상세 정보</button>
      <button type="button" role="tab" value="reviews">후기</button>
    </div>
  </div>
  <section role="tabpanel" data-panel="info" tabindex="0">상품 설명</section>
  <section role="tabpanel" data-panel="reviews" tabindex="0" hidden>구매 후기</section>
</div>
```

## 구조와 속성

- 루트 직계 자식으로 `.header` 하나와 각 탭의 패널을 둡니다. 헤더 안에는 이름이 있는 `role="tablist"`와 그 직계 자식인 `button[type="button"][role="tab"]`을 둡니다. 탭 안에 또 다른 조작 요소를 넣지 않습니다.
- 탭의 `value`와 패널의 `data-panel`은 같은 루트 안에서 일대일로 매칭되는 고유한 비어 있지 않은 문자열입니다. 순서와 무관하며 다른 인스턴스와 같은 값을 쓸 수 있습니다. 중첩 탭은 패널 안에 둡니다.
- 탭의 `disabled`, `aria-disabled="true"`, `hidden`은 선택에서 제외합니다. 실제 비활성은 `disabled`를 권장합니다. 패널 첫 콘텐츠가 포커스를 받지 못하면 패널에 `tabindex="0"`을 둡니다.

| 루트 속성 | 기본값 | 동작 |
|---|---|---|
| `data-value` | 선택 가능한 첫 탭 | 유효한 값 우선, 없으면 기존 선택, 그다음 첫 활성 탭 |
| `data-activation` | `auto` | `manual`은 키보드 탐색과 선택을 분리합니다. |
| `data-variant` | `line` | 하단 이동선. `text`는 글자 강조, `button`은 뉴트럴 배경, `pill`은 둥근 뉴트럴 배경 |
| `data-size` | `md` | Button과 동일한 최소 높이. 2xs 20px, xs 24px, sm 32px, md 40px, lg 48px, xl 56px |
| `data-wrap` | 없음 | 여러 줄 허용. 스크롤 버튼보다 우선 |
| `data-scroll-buttons` | 없음 | 한 줄 목록이 넘칠 때 이전·다음 버튼 표시 |

불리언 속성은 존재하면 켜집니다. 해제할 때 속성을 제거합니다. 선택 가능한 탭이 하나도 없으면 모든 패널을 숨깁니다. 로딩 중에도 탭과 패널의 키를 유지하고 패널 본문만 갱신하는 방식을 권장합니다.

## 조작과 표시

- 클릭, Enter, Space로 선택합니다. 좌우 방향키는 활성 탭을 순환하며 기본 모드에서는 즉시 선택합니다. RTL에서는 방향을 반전합니다. Home과 End는 첫 탭과 마지막 탭으로 이동합니다. 줄바꿈에서도 DOM 순서를 따릅니다.
- 좌우 스크롤 페이드는 더 볼 수 있는 쪽에만 표시합니다. 세로 휠은 목록 안에서 가로 이동하며 끝에서는 상위 영역에 전달됩니다. 터치와 가로 트랙패드는 기본 스크롤을 사용합니다.
- 이전·다음은 현재 보이는 폭의 80%만큼 목록을 움직입니다. 선택을 바꾸지 않습니다. 끝에 도달한 방향은 비활성화합니다.
- 선택된 라벨은 700 굵기입니다. 이동선은 탭의 실제 위치와 너비를 따라갑니다. 모션 감소 설정에서는 이동 애니메이션을 생략합니다. 강제 색 모드에서는 밑줄로 선택을 구분합니다. 마스크 미지원 환경에서도 스크롤은 가능합니다.
- 가로 폭을 제한하는 flex/grid 부모에는 필요에 따라 `min-inline-size: 0` 또는 `minmax(0, 1fr)`을 적용합니다.

## 수동 선택

최소 마크업의 루트를 `<div class="el-tabs" data-activation="manual" data-value="info">`로 지정합니다. 좌우 방향키와 Home·End는 포커스와 목록 스크롤만 이동합니다. 기존 선택의 굵기, 밑줄, 패널, `aria-selected`, `data-value`는 유지됩니다. Tab으로 목록을 나갔다가 돌아오면 선택된 탭에서 시작합니다.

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

컴포넌트가 선택 속성, 탭 순서, ID 연결, 패널 숨김, 이동선과 페이드, 헤더 내 스크롤 버튼을 관리합니다. React·Vue에서는 안정적인 key로 탭과 패널을 렌더링하고 선택 이벤트를 부모 상태에 반영합니다. 동일한 생성 버튼을 중복 렌더링하지 않습니다. 서버 렌더링은 초기 선택과 hidden을 일치시키고 하이드레이션과 자동 연결 순서를 확인합니다. 별도 init 호출은 없습니다.

## 검증과 향후 전환

- 탭 추가·삭제, 선택 항목 비활성화, 목록 폭 변경 후 활성 탭과 패널, 이동선과 양 끝 표시가 일치해야 합니다.
- 모달을 열었을 때 숨겨져 있던 목록을 다시 측정합니다. 하위 탭 선택은 상위 선택을 바꾸지 않아야 합니다. 내부 툴팁만 Escape로 닫을 수 있어야 합니다.
- Custom Element 전환 시 선택 값과 이벤트 의미를 유지하고 헤더와 패널 슬롯 사이의 ID 연결과 포커스 이동을 검증합니다.
