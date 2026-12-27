# Button

README의 공통 스타일과 `button.css`를 연결합니다. `button.css`는 `../loading/loading.css`를 불러오므로 상대 경로를 유지합니다. 컴포넌트 JS나 초기화가 필요 없습니다.

```html
<button type="button" class="el-button">
  <span class="label">저장</span>
</button>
```

- 기본값은 `solid`, `primary`, `md`(`32px`), `rounded`입니다. 속성별 선택지는 [Button 문서](../../docs/components/button.html)에 있습니다.
- 보이는 글씨는 `<span class="label">`에 넣습니다. 아이콘만 있는 버튼은 `label`을 넣지 않고 `aria-label`로 이름을 줍니다.
- 폼 제출은 `type="submit"`으로 명시합니다. 일반 동작은 네이티브 `click` 이벤트로 처리합니다.
- `data-full-size`와 `data-loading`은 속성이 있으면 적용됩니다. 끄려면 속성을 제거하세요.
- 처리 중에는 업무 코드가 `data-loading`, `aria-busy="true"`, `disabled`를 함께 설정합니다. 완료나 실패 시 로딩 속성을 제거하고 원래의 비활성 조건을 다시 반영하세요. `data-loading` 단독으로는 클릭을 막지 않습니다.
- 아이콘만 표시할 때 버튼에 `aria-label`을 추가하고 장식 아이콘은 `aria-hidden="true"`로 설정합니다.

## 속성

| 속성 | 기본값 | 선택지와 용도 |
| --- | --- | --- |
| data-variant | solid | solid, outline, ghost, text, link. link는 시각적 표현이며 요소의 의미를 바꾸지 않습니다. |
| data-color | primary | primary, brand, secondary, neutral, inverse, positive, negative, warning, informative |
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

아이콘 전용 모양에 `data-variant="text"`를 조합하면 버튼 영역과 키보드 포커스는 유지되고 배경은 항상 투명합니다. 누르는 동안 직계 자식인 `.el-icon`만 90%로 축소됩니다. 호버와 누름에 배경이 필요하면 `ghost`를 사용합니다.

직계 자식으로 `<span class="el-loading" data-variant="dots" aria-hidden="true"></span>`을 두면 `data-loading`이 있을 때만 표시됩니다. 생략하면 기본 spinner가 나타납니다. 아이콘 전용 버튼은 처리 중 기존 아이콘을 숨깁니다.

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
