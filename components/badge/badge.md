# Badge

상태, 분류, 수량을 표시하는 인라인 요소입니다. [미리보기](badge.html)에서 테마, 색상, 크기, 아이콘 및 겹침 배치를 확인합니다. 배지 자체에는 클릭, 선택, 삭제 동작이나 탭 정지점이 없습니다.

`primary`는 퍼플, `secondary`는 핑크입니다. `data-color="muted"`는 회색 보조 정보에 사용합니다. Button과 같은 회색 배경과 글자색을 solid에 적용하고 outline에는 neutral보다 옅은 테두리를 적용합니다. soft와 text는 neutral과 같습니다.

```html
<span class="el-badge" data-color="muted" data-variant="solid">참고</span>
<span class="el-badge" data-color="muted" data-variant="outline">선택 사항</span>
```

## 사용 방법

저장소 루트 기준으로 다음 순서로 로드합니다. 아이콘이 없으면 icon.css와 remix-icon.css를 생략할 수 있습니다. badge.js는 비어 있으며 초기화도 필요 없습니다.

```html
<link rel="stylesheet" href="styles/color.css">
<link rel="stylesheet" href="styles/token.css">
<link rel="stylesheet" href="styles/base.css">
<link rel="stylesheet" href="components/icon/icon.css">
<link rel="stylesheet" href="assets/icons/remix-icon.css">
<link rel="stylesheet" href="components/badge/badge.css">

<span class="el-badge">기본</span>
<span class="el-badge" data-color="positive" data-shape="pill">완료</span>
<span class="el-badge" data-color="positive" data-variant="text" data-dot>온라인</span>
<span class="el-badge" data-color="negative" data-type="count">3</span>
<span class="el-badge" data-color="primary" data-type="dot" role="img" aria-label="새 소식"></span>
```

## 속성과 기본값

| 속성 | 값 | 동작 |
|---|---|---|
| `data-type` | `label` 기본, `count`, `dot` | 라벨, 수량, 독립된 점 |
| `data-variant` | `soft`, `solid`, `outline`, `text` | 연한 배경, 채운 배경, 테두리, 좌우 패딩이 없는 텍스트 |
| `data-color` | `neutral` 기본, `secondary`, `muted`, `primary`, `positive`, `negative`, `warning` | 테마별 시맨틱 토큰 사용 |
| `data-shape` | `rounded`, `pill` | 모서리 형태 |
| `data-size` | `2xs`, `xs`, `sm`, `md` 기본, `lg`, `xl` | 높이 14, 16, 18, 20, 24, 28px |
| `data-dot` | 불리언, 기본 꺼짐 | 라벨 앞에 현재 글자색의 장식용 점을 추가. 해제 시 속성 제거 |
| `hidden` | 표준 불리언 | 레이아웃과 접근성 트리에서 숨김 |

- Label은 soft와 rounded가 기본입니다. 텍스트만 넣거나 아이콘과 함께 사용합니다.
- Count는 solid와 pill이 기본입니다. 한 자리 숫자는 원형이며 자릿수가 늘어나면 내용에 맞춰 늘어납니다. rounded도 허용합니다. text는 최소 너비와 높이를 해제합니다.
- Dot은 자식이 없는 원형입니다. 기본은 solid이고 soft와 outline도 지원합니다. text를 지정하면 solid로 표시하며 shape와 data-dot은 무시합니다.

| 크기 | 최소 높이 | 내부 아이콘 | 점 지름 |
|---|---:|---:|---:|
| 2xs | 14px | 10px | 4px |
| xs | 16px | 10px | 6px |
| sm | 18px | 12px | 8px |
| md | 20px | 12px | 8px |
| lg | 24px | 14px | 10px |
| xl | 28px | 16px | 12px |

## 아이콘과 접근성

직계 자식 `.el-icon`과 `.label`의 순서로 위치를 정합니다. 아이콘 크기는 배지가 결정합니다. 장식 아이콘은 숨기고, 의미 있는 아이콘만 남거나 점만 표시할 때는 배지에 `role="img"`와 이름을 제공합니다. 중요 상태는 보이는 문구로도 설명합니다.

```html
<span class="el-badge" data-color="positive">
  <span class="el-icon" aria-hidden="true" data-icon-library="remix" data-name="check-line"></span>
  <span class="label">완료</span>
</span>
```

## 겹침 배치와 실시간 갱신

선택적 `.el-badge-anchor` 안에 기준 요소와 배지를 형제로 둡니다. 배지는 위쪽 끝에 겹치며 포인터 입력을 가로채지 않습니다. 주변에 여백을 확보하고 조상 요소의 overflow에 잘리지 않는지 확인합니다.

```html
<span class="el-badge-anchor">
  <button type="button" aria-describedby="inbox-status">받은 편지함</button>
  <span class="el-badge" data-type="count" data-color="negative" aria-hidden="true" hidden></span>
</span>
<span id="inbox-status" hidden>읽지 않은 편지가 없습니다.</span>
```

```js
function renderUnread(count) {
  const badge = document.querySelector(".el-badge-anchor > .el-badge");
  badge.textContent = count > 99 ? "99+" : String(count);
  badge.hidden = count === 0;
  document.getElementById("inbox-status").textContent = count
    ? `읽지 않은 편지 ${count}개`
    : "읽지 않은 편지가 없습니다.";
}
```

수량 제한, 0 표시와 오류 처리 정책은 애플리케이션이 결정합니다. 여러 인스턴스는 각각의 루트로 조회 범위를 제한하고 고유한 설명 ID를 사용합니다. 변경을 즉시 알려야 할 때만 별도 상태 알림 영역을 사용합니다. React·Vue에서는 동일한 값으로 텍스트와 hidden을 렌더링합니다. 별도의 프로퍼티, 이벤트, 재초기화 호출은 없습니다.

## 검증과 확장

- 밝은 테마와 어두운 테마에서 각 색상과 표현 방식, 긴 라벨, 숫자 변경, 아이콘 크기를 확인합니다.
- 동적으로 삽입하거나 숨겼다 다시 표시해도 크기와 정렬이 맞고 기준 버튼의 이름과 조작이 유지되어야 합니다.
- Custom Element 전환 시 기본 슬롯의 텍스트와 아이콘 순서, 속성 기본값, 현재 색상 상속을 유지합니다.
