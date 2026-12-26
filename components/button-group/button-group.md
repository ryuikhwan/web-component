# Button Group

[미리보기](button-group.html) · [Button 명세](../button/button.md)

관련된 독립 작업을 묶습니다. 필수 단일 폼 입력에는 Segmented, 패널 전환에는 Tabs를 사용합니다.

## 사용법

루트 기준으로 다음 순서로 로드합니다. 배치에는 스크립트가 필요 없습니다. 토글 및 비활성 링크 처리는 Button 스크립트를 한 번 로드하면 별도 초기화 없이 동작합니다. Icon과 Tooltip을 조합할 때는 각 명세의 파일도 불러옵니다.

```html
<link rel="stylesheet" href="styles/color.css">
<link rel="stylesheet" href="styles/token.css">
<link rel="stylesheet" href="styles/base.css">
<link rel="stylesheet" href="components/button/button.css">
<link rel="stylesheet" href="components/button-group/button-group.css">
<script type="module" src="components/button/button.js"></script>

<div class="el-button-group" role="group" aria-label="기간 이동"
     data-button-variant="outline" data-color="neutral">
  <button type="button" class="el-button"><span class="label">이전</span></button>
  <button type="button" class="el-button"><span class="label">다음</span></button>
</div>
```

## 속성

| 속성 | 기본값 | 동작 |
|---|---|---|
| `data-selection` | none | none은 독립 동작, single은 최대 한 개, multiple은 여러 개 선택합니다. |
| `data-variant` | attached | 연결형은 맞닿는 테두리를 겹치고 바깥 모서리만 유지합니다. separated는 버튼을 띄웁니다. |
| `data-orientation` | horizontal | vertical은 위에서 아래로 배치하며 일반 버튼의 너비를 맞춥니다. |
| `data-button-variant` | solid | solid, outline, ghost, text, link 중 하나 |
| `data-color` | primary | primary(퍼플), secondary(핑크), muted(회색), neutral(흑백), positive, negative, warning |
| `data-size` | md | Button과 동일하게 2xs 20px, xs 24px, sm 28px, md 32px, lg 36px, xl 40px |
| `data-shape` | rounded | pill은 외곽을 완전히 둥글게 합니다. 아이콘 전용 모양은 버튼에서 지정합니다. |
| `data-gap` | sm | separated에만 적용합니다. xs, sm, md, lg 순으로 4, 8, 12, 16px입니다. |
| `data-full-width` | 없음 | 그룹이 가용 너비를 채우고 일반 버튼이 남은 공간을 나눕니다. |
| `data-equal` | 없음 | 가로형 일반 버튼 너비를 균등하게 합니다. 아이콘 전용 버튼은 고정 크기를 유지합니다. |
| `data-wrap` | 없음 | 가로 separated에서만 줄바꿈합니다. 줄바꿈 시 콘텐츠 폭이 균등 분할보다 우선합니다. |

불리언 옵션은 속성을 제거하면 해제됩니다. 크기·색상·표현·모양은 개별 버튼 속성, 그룹 기본값, Button 기본값 순으로 적용합니다. 연결부의 직각 처리는 개별 모양보다 우선합니다. 연결형에는 같은 높이의 버튼을 권장합니다. 좁은 화면에서 작업이 많으면 분리형과 줄바꿈을 사용합니다.

## 토글 그룹

```html
<div class="el-button-group" role="group" aria-label="텍스트 서식"
     data-selection="multiple" data-button-variant="outline">
  <button type="button" class="el-button" value="bold" aria-pressed="true">
    <span class="label">굵게</span>
  </button>
  <button type="button" class="el-button" value="italic" aria-pressed="false">
    <span class="label">기울임</span>
  </button>
</div>
```

- 각 항목에 고유한 value와 초기 aria-pressed를 제공합니다. 생략한 일반 버튼, 링크, 툴팁 본문은 선택 대상에서 제외합니다. none에서 명시적으로 선언한 토글은 서로 독립적입니다.
- single은 선택된 버튼을 다시 누르면 해제합니다. 새 항목 선택 시 기존 선택을 해제하며 이벤트는 누른 버튼에서 한 번만 발생합니다. multiple은 누른 항목만 전환합니다. 폼 전송이 필요한 라디오 입력은 Segmented를 사용합니다.
- `buttonchange`의 `detail.values`는 DOM 순서로 aria-pressed가 true인 항목만 포함합니다. mixed는 포함하지 않습니다. 그룹은 일부 항목이 선택됐다는 이유로 다른 버튼에 mixed를 넣지 않습니다. mixed는 앱이 실제 데이터에 따라 지정합니다. 비활성·로딩 버튼은 직접 누를 수 없습니다.
- 연결형 그룹에서는 누르는 동안의 scale을 적용하지 않아 맞닿은 버튼 사이에 틈이 생기지 않습니다. 분리형과 단독 버튼의 눌림 효과는 유지합니다. 선택 상태에서도 hover, active, focus-visible이 동작합니다.
- 초기 렌더링, 비동기 데이터 반영, 선택 모드 변경 시 single에 최대 한 개의 true만 지정하는 것은 앱의 책임입니다. 외부 제어 및 이벤트 규칙은 [Button 명세](../button/button.md)를 따릅니다.

```js
const format = document.querySelector('[aria-label="텍스트 서식"]');
format.addEventListener("buttonchange", event => {
  console.log(event.detail.values);
});
```

## 조합과 갱신

직계 자식은 `.el-button` 또는 트리거 하나를 감싼 `.el-tooltip`입니다. 툴팁 본문 안의 다른 버튼은 그룹에 속하지 않습니다. 감출 때는 버튼이나 래퍼에 `hidden`을 지정합니다. 임의의 CSS로 숨긴 항목은 순서 계산에 남을 수 있습니다.

```html
<div class="el-button-group" role="group" aria-label="저장 작업"
     data-variant="separated" data-color="muted" data-wrap>
  <button type="button" class="el-button"><span class="label">취소</span></button>
  <button type="submit" class="el-button" data-color="primary"><span class="label">저장</span></button>
</div>
```

```js
const group = document.querySelector('.el-button-group[aria-label="저장 작업"]');
group.dataset.size = "sm";
group.toggleAttribute("data-full-width", compact);
group.querySelector('[type="submit"]').disabled = pending;
```

애플리케이션이 DOM과 상태를 소유합니다. 삽입·삭제·재정렬 시 CSS가 다시 적용되며 배치 변경으로 선택 이벤트가 발생하지 않습니다. 사용자 조작은 기존 click, submit 등 표준 이벤트로 처리합니다. React·Vue에서도 안정적인 키로 항목을 렌더링합니다.

## 접근성 및 검증

- 그룹에는 role="group"과 aria-label 또는 aria-labelledby를 제공합니다. 이동은 href가 있는 링크, 실행은 버튼을 사용합니다. 아이콘 전용 버튼은 접근 가능한 이름이 필요합니다.
- Tab과 Shift+Tab으로 순회하며 버튼은 Enter 및 Space, 링크는 Enter로 실행합니다. 그룹은 방향키 탐색을 가로채지 않습니다. 단일 선택 해제와 다중 선택 유지, 툴팁 트리거 교체 후 이벤트 횟수를 확인합니다.
- 미리보기에서 첫 항목을 숨기고 툴팁 트리거가 바깥 모서리를 이어받는지 확인합니다. RTL에서는 시작 방향이 반대로 바뀝니다.
- 세로형, 균등 분할, 개별 색상, 다크 테마와 팝오버 열기 및 Escape 닫기를 확인합니다.
- 현재 HTML 버전입니다. 향후 Custom Element 전환 시 기본 슬롯의 순서와 버튼의 네이티브 포커스를 보존합니다.
