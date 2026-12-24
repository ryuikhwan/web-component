# Button Group

[미리보기](button-group.html) · [Button 명세](../button/button.md)

관련된 독립 작업을 묶습니다. 단일 값 선택에는 Segmented, 패널 전환에는 Tabs를 사용합니다.

## 사용법

루트 기준으로 다음 순서로 로드합니다. 그룹 자체는 초기화나 스크립트가 필요 없습니다. 비활성 링크 처리는 Button 스크립트를 사용합니다. Icon과 Tooltip을 조합할 때는 각 명세의 파일도 불러옵니다.

```html
<link rel="stylesheet" href="styles/color.css">
<link rel="stylesheet" href="styles/token.css">
<link rel="stylesheet" href="styles/base.css">
<link rel="stylesheet" href="components/button/button.css">
<link rel="stylesheet" href="components/button-group/button-group.css">
<script src="components/button/button.js" defer></script>

<div class="el-button-group" role="group" aria-label="기간 이동"
     data-button-variant="outline" data-color="neutral">
  <button type="button" class="el-button"><span class="label">이전</span></button>
  <button type="button" class="el-button"><span class="label">다음</span></button>
</div>
```

## 속성

| 속성 | 기본값 | 동작 |
|---|---|---|
| `data-variant` | attached | 연결형은 맞닿는 테두리를 겹치고 바깥 모서리만 유지합니다. separated는 버튼을 띄웁니다. |
| `data-orientation` | horizontal | vertical은 위에서 아래로 배치하며 일반 버튼의 너비를 맞춥니다. |
| `data-button-variant` | solid | solid, outline, ghost, text, link 중 하나 |
| `data-color` | primary | primary, secondary, neutral, positive, negative, warning |
| `data-size` | md | 2xs, xs, sm, md, lg, xl |
| `data-shape` | rounded | pill은 외곽을 완전히 둥글게 합니다. 아이콘 전용 모양은 버튼에서 지정합니다. |
| `data-gap` | sm | separated에만 적용합니다. xs, sm, md, lg 순으로 4, 8, 12, 16px입니다. |
| `data-full-width` | 없음 | 그룹이 가용 너비를 채우고 일반 버튼이 남은 공간을 나눕니다. |
| `data-equal` | 없음 | 가로형 일반 버튼 너비를 균등하게 합니다. 아이콘 전용 버튼은 고정 크기를 유지합니다. |
| `data-wrap` | 없음 | 가로 separated에서만 줄바꿈합니다. 줄바꿈 시 콘텐츠 폭이 균등 분할보다 우선합니다. |

불리언 옵션은 속성을 제거하면 해제됩니다. 크기·색상·표현·모양은 개별 버튼 속성, 그룹 기본값, Button 기본값 순으로 적용합니다. 연결부의 직각 처리는 개별 모양보다 우선합니다. 연결형에는 같은 높이의 버튼을 권장합니다. 좁은 화면에서 작업이 많으면 분리형과 줄바꿈을 사용합니다.

## 조합과 갱신

직계 자식은 `.el-button` 또는 트리거 하나를 감싼 `.el-tooltip`입니다. 툴팁 본문 안의 다른 버튼은 그룹에 속하지 않습니다. 감출 때는 버튼이나 래퍼에 `hidden`을 지정합니다. 임의의 CSS로 숨긴 항목은 순서 계산에 남을 수 있습니다.

```html
<div class="el-button-group" role="group" aria-label="저장 작업"
     data-variant="separated" data-color="secondary" data-wrap>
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

애플리케이션이 DOM과 상태를 소유합니다. 삽입·삭제·재정렬 시 CSS가 다시 적용되며 속성 복사와 전용 이벤트는 없습니다. 사용자 조작은 기존 click, submit 등 표준 이벤트로 처리합니다. React·Vue에서도 안정적인 키로 항목을 렌더링합니다.

## 접근성 및 검증

- 그룹에는 role="group"과 aria-label 또는 aria-labelledby를 제공합니다. 이동은 href가 있는 링크, 실행은 버튼을 사용합니다. 아이콘 전용 버튼은 접근 가능한 이름이 필요합니다.
- Tab과 Shift+Tab으로 순회하며 버튼은 Enter 및 Space, 링크는 Enter로 실행합니다. 그룹은 방향키나 선택 상태를 관리하지 않습니다.
- 미리보기에서 첫 항목을 숨기고 툴팁 트리거가 바깥 모서리를 이어받는지 확인합니다. RTL에서는 시작 방향이 반대로 바뀝니다.
- 세로형, 균등 분할, 개별 색상, 다크 테마와 팝오버 열기 및 Escape 닫기를 확인합니다.
- 현재 HTML 버전입니다. 향후 Custom Element 전환 시 기본 슬롯의 순서와 버튼의 네이티브 포커스를 보존합니다.
