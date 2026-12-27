# Button

## 역할과 연결

현재 화면에서 동작을 실행할 때 씁니다. 이동에는 링크를 사용합니다. [공통 스타일](../../README.md)을 연결한 뒤 components/button/button.css 또는 통합 components/component.css를 한 번만 읽습니다. 스크립트와 초기화는 필요 없습니다.

```html
<button type="button" class="el-button">저장</button>
```

폼 전송은 type="submit", 초기화는 type="reset"을 명시합니다. 표준 click, submit 이벤트를 사용하며 별도 컴포넌트 이벤트는 없습니다.

## 속성

| 속성 | 기본값 | 선택지와 용도 |
| --- | --- | --- |
| data-variant | solid | solid, outline, ghost, text, link. link는 시각적 표현이며 요소의 의미를 바꾸지 않습니다. |
| data-color | primary | primary, secondary, muted, neutral, inverse, positive, negative, warning, informative |
| data-size | md | 2xs, xs, sm, md, lg, xl 순서로 20, 24, 28, 32, 40, 48px |
| data-shape | rounded | rounded, square, pill, icon-square, icon-rounded, icon-circle |
| data-full-size | 없음 | 부모 너비를 채웁니다. |
| data-loading | 없음 | 진행 표시를 추가합니다. 클릭은 disabled로 차단합니다. |
| disabled | 없음 | 네이티브 비활성 상태입니다. 키보드 초점과 제출 대상에서 제외됩니다. |

속성 존재 여부로 작동하는 항목은 끌 때 제거합니다. disabled="false"도 비활성입니다. 아이콘 전용 버튼에는 반드시 접근 가능한 이름을 제공합니다.

```html
<button type="button" class="el-button" data-shape="icon-circle" aria-label="추가">
  <span class="el-icon" data-icon-library="remix" data-name="add-line" aria-hidden="true"></span>
</button>
```

## 외부 상태와 접근성

서버나 프레임워크가 처리 상태를 소유합니다. 요청 시작과 종료에 같은 상태를 반영하고 실패 시에도 기존 권한 조건을 보존합니다.

```js
function updateSaveButton(button, busy, canSave) {
  button.toggleAttribute('data-loading', busy)
  button.disabled = busy || !canSave
  if (busy) button.setAttribute('aria-busy', 'true')
  else button.removeAttribute('aria-busy')
}
```

현재 CSS는 일반 버튼을 다룹니다. 선택 상태를 자체 계산하거나 클릭으로 aria-pressed를 바꾸지 않습니다. 토글을 추가할 때는 외부에서 지정한 mixed를 지원하고 클릭하면 true로 바꾸며 선택 상태와 같은 표현을 사용합니다.

## 확인 항목

[Button 문서](../../docs/components/button.html)에서 기본 높이, 키보드 Enter와 Space, 아이콘 이름, 부모 너비, 비활성 상태, 로딩 해제와 두 테마를 확인합니다. 텍스트 교체나 동적 삽입에 초기화가 필요 없어야 합니다.
