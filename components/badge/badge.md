# Badge

상태, 분류, 수량을 표시하는 인라인 요소입니다. 자체 클릭이나 선택 동작이 없고 초점을 받지 않습니다.

## 연결

공통 스타일은 `styles/token.css`, `styles/base.css`, `styles/color-semantic.css`, `styles/theme.css` 순서로 연결합니다. 그다음 `components/badge/badge.css` 또는 `components/component.css`를 연결합니다. 아이콘을 넣으면 Icon 스타일과 매핑 CSS도 연결합니다. JS와 초기화가 필요 없습니다.

```html
<span class="el-badge" data-color="positive" data-dot>온라인</span>
<span class="el-badge" data-type="count" data-color="negative">3</span>
<span class="el-badge" data-type="dot" data-color="primary" role="img" aria-label="새 소식"></span>
```

## 속성

| 속성 | 기본값 | 선택지 |
| --- | --- | --- |
| data-type | label | label, count, dot |
| data-variant | 라벨은 soft, 수량과 점은 solid | soft, solid, outline, text |
| data-color | neutral | primary, brand, secondary, neutral, inverse, positive, negative, warning, informative |
| data-shape | 라벨은 rounded, 수량은 pill, 상태 점은 원형 고정 | rounded, pill |
| data-size | md | 2xs, xs, sm, md, lg, xl |
| data-dot | 없음 | 라벨 앞에 작은 장식용 점을 표시합니다. |
| hidden | 없음 | 숨김을 해제하려면 속성을 제거합니다. |

수량은 한 자리일 때 원형이며 내용에 따라 가로로 늘어납니다. text는 최소 크기와 가로 여백을 해제합니다. 독립된 점은 빈 요소로 작성합니다. 점은 모양과 data-dot 설정을 무시하고 text를 지정해도 solid로 표시합니다.

| 크기 | 2xs | xs | sm | md | lg | xl |
| --- | --- | --- | --- | --- | --- | --- |
| 최소 높이(px) | 14 | 16 | 18 | 20 | 24 | 28 |
| 내부 아이콘(px) | 10 | 10 | 12 | 12 | 14 | 16 |
| 점 지름(px) | 4 | 6 | 8 | 8 | 10 | 12 |

## 조합과 접근성

아이콘을 넣으려면 Icon 스타일과 매핑 CSS를 연결하세요. 장식 아이콘에는 aria-hidden="true"를 적용합니다. 점만 상태를 전달한다면 접근 가능한 이름을 지정하고 중요한 상태는 문구로도 설명합니다.

## 수량 갱신

기준 요소와 배지를 .el-badge-anchor 안에 형제로 배치합니다. 배지는 위쪽 끝에 겹치며 포인터 입력을 가로채지 않습니다. 상위 요소의 overflow와 여백을 확인하세요.

```html
<span class="el-badge-anchor">
  <button type="button" class="el-button"><span class="label">알림</span></button>
  <span class="el-badge" data-type="count" data-color="negative" aria-hidden="true" hidden></span>
</span>
```

```js
function showUnread(anchor, count) {
  const badge = anchor.querySelector('.el-badge')
  badge.hidden = count === 0
  badge.textContent = count > 99 ? '99+' : String(count)
  anchor.querySelector('button').setAttribute('aria-label', '알림 ' + count + '개')
}
```

숫자 제한과 0을 숨길지는 서비스에서 결정합니다. 프레임워크에서는 같은 상태로 내용, hidden, 접근 가능한 이름을 렌더링하세요. 크기, 색상, 겹침과 동적 갱신을 확인합니다.

## RTL

겹친 배지는 글이 끝나는 쪽의 위 모서리에 붙습니다. RTL에서는 왼쪽 위에 표시됩니다.

## 접근성 지침

- **상태 구분** 성공과 실패는 색상에 더해 ‘완료’, ‘실패’처럼 문구로 구분하세요. 점만 표시한다면 주변에 상태 문구를 제공하거나 `role="img"`와 `aria-label="온라인"`을 지정합니다.
- **수량과 이름** 알림 버튼의 수량을 이름에 포함할 때는 ‘알림 3개’처럼 보이는 문구를 유지하세요. 중복되는 숫자 배지는 `aria-hidden="true"`로 숨기고 수량과 이름을 함께 갱신합니다.
- **대비와 포커스** 작은 배지 글자와 배경의 대비는 `4.5:1` 이상으로 유지하세요. 정보 표시용 배지는 탭 순서에서 제외하고 동작은 연결된 버튼이나 링크에서 제공합니다.
