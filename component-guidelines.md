# 컴포넌트 속성 설계 지침

속성 하나는 한 가지 선택을 담당합니다. 같은 값을 다른 컴포넌트에서도 같은 의미로 사용합니다. 각 컴포넌트는 필요한 속성과 값만 지원하고 기본값은 개별 명세에 기록합니다.

## 속성을 고르는 기준

| 질문 | 속성 | 예 |
| --- | --- | --- |
| 표시할 정보나 동작의 종류가 달라지나요? | `data-type` | Badge의 label, count, dot 또는 Dropdown의 menu |
| 같은 기능을 어떤 스타일로 표현하나요? | `data-variant` | Button의 solid, outline, ghost, text, link 또는 Loading의 spinner, dots, ring |
| 모서리와 외곽 형태가 어떻게 달라지나요? | `data-shape` | square, rounded, pill, circle |
| 선택한 스타일 안에서 강조 강도를 조절하나요? | `data-tone` | Tab의 button 스타일 안에서 solid, soft |
| 자식 요소를 어떻게 묶나요? | `data-layout` | Button Group의 attached, separated |
| 색상 역할과 크기는 무엇인가요? | `data-color`, `data-size` | primary, neutral과 sm, md |
| 배치 축과 정렬은 어떻게 정하나요? | `data-orientation`, `data-align` | horizontal, vertical과 start, center, end |
| 어디에서 어떻게 열리나요? | `data-position`, `data-trigger` | bottom, start와 click, hover |

- Button과 Badge에서 solid와 soft처럼 표현 방식 자체를 선택할 때는 지원되는 `data-variant`를 사용합니다. Tab은 text, line, lift, button 중 button을 고른 뒤에만 `data-tone`을 적용합니다.
- square는 직각, rounded는 크기에 따른 모서리 반경, pill은 양 끝이 둥근 모양입니다. circle은 폭과 높이가 같은 아이콘 전용 버튼에 사용합니다.
- 플래그는 속성의 존재로 켭니다. 끌 때는 속성을 제거하세요. 예를 들어 `data-border="false"`도 테두리를 표시합니다.
- Button Group의 `data-layout`과 각 버튼의 `data-variant`는 독립적입니다. Tab 루트의 `data-border`는 line의 기준선을, 직계 자식 .content의 `data-border`는 패널 테두리를 표시합니다.

## 상태와 접근성

네이티브 요소의 type, disabled, readonly, hidden을 우선합니다. 탭 선택은 aria-selected, 토글 버튼은 aria-pressed, 펼침은 aria-expanded, 현재 위치는 aria-current로 관리합니다. ARIA 값은 해당 역할에 맞게 true 또는 false로 갱신합니다.

`data-loading`은 진행 표시를 제어합니다. 중복 실행을 막을 때는 disabled를 함께 적용하고 처리 영역에는 aria-busy를 지정합니다. 아이콘 전용 버튼은 aria-label이나 aria-labelledby로 이름을 제공하고 장식 아이콘은 aria-hidden="true"로 숨깁니다.

## 기존 마크업 변경표

| 대상 | 이전 | 현재 |
| --- | --- | --- |
| Button | `data-shape="icon-square"` | `data-icon-only data-shape="square"` |
| Button | `data-shape="icon-rounded"` | `data-icon-only data-shape="rounded"` |
| Button | `data-shape="icon-circle"` | `data-icon-only data-shape="circle"` |
| Button Group | `data-variant="attached"` | `data-layout="attached"` 또는 생략 |
| Button Group | `data-variant="separated"` | `data-layout="separated"` |
| Tab .content | `data-variant="rounded"` | `data-border data-shape="rounded"` |
| Tab .content | `data-variant="square"` | `data-border data-shape="square"` |

기존 페이지에 복사한 HTML과 동적 생성 코드, 사용자 정의 CSS의 선택자도 함께 변경하세요. 그룹 안의 개별 버튼과 Tab 루트의 data-variant는 유지합니다.

## 작성과 검증

클래스는 el-로 시작하고 속성 값과 이벤트는 소문자와 하이픈을 사용합니다. 재사용 코드에 서비스명을 넣지 않습니다. 역할별 색상과 크기 토큰을 사용하고 모드, 테마, RTL, 키보드 포커스, 터치, 동작 줄이기를 확인합니다. 공개 속성을 바꾸면 명세, 문서 예제, 생성되는 마크업과 변경표를 함께 갱신합니다.
