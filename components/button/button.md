# Button

저장, 검색처럼 현재 화면에서 동작을 실행합니다. 페이지 이동에는 링크를 사용합니다.

## 연결

공통 디자인 토큰은 `styles/foundation.css`로 연결합니다. 전역 스타일도 사용하려면 대신 `styles/global.css`를 연결합니다. 그다음 `components/button/button.css` 또는 통합 `components/component.css`를 연결합니다. `button.css`는 `../loading/loading.css`를 불러오므로 상대 경로를 유지합니다. 아이콘을 쓰면 `components/icon/icon.css`와 라이브러리 매핑 CSS를 추가합니다. 컴포넌트 JS나 초기화가 필요 없습니다.

```html
<button type="button" class="uix-button">
  <span class="label">저장</span>
</button>
```

- 기본값은 `solid`, `primary`, `md`(`32px`), `rounded`입니다.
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
| data-size | md | 2xs, xs, sm, md, lg, xl, 2xl, 3xl 순서로 20, 24, 28, 32, 36, 40, 48, 56px |
| data-orientation | horizontal | vertical은 일반 버튼의 아이콘과 라벨 또는 두 라벨을 세로로 쌓고 내용에 맞춰 높이를 늘립니다. |
| data-shape | rounded | rounded, square, pill, circle(아이콘 전용) |
| data-icon-only | 생략 | 아이콘 전용 버튼의 폭을 높이에 맞춥니다. aria-label로 동작을 설명하세요. |
| data-full-size | 없음 | 부모 너비를 채웁니다. |
| data-loading | 없음 | 진행 표시만 추가합니다. 클릭을 막으려면 `disabled`를 함께 지정합니다. |
| disabled | 없음 | 네이티브 비활성 상태입니다. 키보드 초점과 제출 대상에서 제외됩니다. |

속성 존재 여부로 작동하는 항목은 끌 때 제거합니다. disabled="false"도 비활성입니다. 아이콘 전용 버튼에는 반드시 접근 가능한 이름을 제공합니다.

```html
<button type="button" class="uix-button" data-icon-only data-shape="circle" aria-label="추가">
  <span class="uix-icon" data-icon-library="origin" data-name="add-line" aria-hidden="true"></span>
</button>
```

일반 버튼은 누르면 배경과 테두리만 98%로 줄어듭니다. 라벨과 아이콘, 클릭 영역은 고정됩니다. 축소 효과를 끄려면 버튼에 `--uix-button-press-scale: 1`을 지정합니다. 그룹 내 일반 버튼과 input에는 적용되지 않습니다.

아이콘 전용 모양에 `data-variant="text"`를 조합하면 버튼 영역과 키보드 포커스는 유지되고 배경은 항상 투명합니다. 누르는 동안 직계 자식인 `.uix-icon`만 90%로 축소됩니다. 호버와 누름에 배경이 필요하면 `ghost`를 사용합니다.

직계 자식으로 `<span class="uix-loading" data-variant="dots" aria-hidden="true"></span>`을 두면 `data-loading`이 있을 때만 표시됩니다. 생략하면 기본 spinner가 나타납니다. 아이콘 전용 버튼은 처리 중 기존 아이콘을 숨깁니다.

## 공개 변수

버튼에 아래 변수를 지정하면 해당 값만 바꿉니다. 생략하면 크기와 색상 속성의 기본값을 사용합니다.

| 변수 | 용도 |
| --- | --- |
| `--uix-button-height` | 높이 |
| `--uix-button-padding-inline` | 가로 여백 |
| `--uix-button-gap` | 아이콘과 라벨 간격 |
| `--uix-button-radius` | 모서리 |
| `--uix-button-font-size` | 글자 크기 |
| `--uix-button-foreground` | 글자색 |
| `--uix-button-background` | 배경 |
| `--uix-button-background-hover` | 호버 배경 |
| `--uix-button-background-active` | 누름 배경 |
| `--uix-button-press-scale` | 누름 축소 비율. 기본은 `0.98`입니다. |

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

현재 CSS는 일반 버튼을 다룹니다. 선택 상태를 자체 계산하거나 클릭으로 `aria-pressed`를 바꾸지 않습니다.

## 확인 항목

기본 높이, 키보드 Enter와 Space, 아이콘 이름, 부모 너비, 비활성 상태, 로딩 해제와 두 테마를 확인합니다. 텍스트 교체나 동적 삽입에 초기화가 필요 없어야 합니다.

## Input Button

`<input type="button" class="uix-button" value="확인">`은 일반 실행용입니다. 폼에서는 `submit`으로 제출하거나 `reset`으로 초기값을 복원합니다. 크기, 색상, 변형, 텍스트용 모양, 전체 너비와 disabled를 지원합니다. 아이콘이나 진행 표시가 필요하면 button을 사용하세요. Button Group에서 두 요소를 함께 쓸 수 있습니다.

## RTL

아이콘과 문구는 상위 요소의 `dir`에 따라 배치됩니다. 입력 버튼은 `value`에 문구를 지정하세요.

## 공통 규격

기본 밀도의 2xs부터 3xl까지 높이는 루트 16px에서 20, 24, 28, 32, 36, 40, 48, 56px입니다. `data-touch`는 최소 44px의 타깃 공간을 확보합니다. `--control-touch-target`으로 조정합니다. 2xs는 인접 타깃 간격을 확인하세요.

공개 변수 `--uix-button-height`, `--uix-button-padding-inline`, `--uix-button-gap`, `--uix-button-radius`, `--uix-button-font-size`, `--uix-button-font-weight`, `--uix-button-icon-size`는 공통 규격보다 우선합니다. 아이콘 방향의 여백은 2xl 이상에서 기본 4px, 그 외 2px을 줄입니다. `--uix-button-icon-offset: 0px`로 해제합니다. 직접 지정한 아이콘 크기를 우선합니다.

## 접근성 지침

- **이름과 역할** 동작에는 `button`을 사용하고 폼 제출용이 아니면 `type="button"`을 지정하세요. 아이콘만 있는 버튼은 `aria-label="검색"`처럼 동작을 설명합니다. 보이는 문구가 있다면 접근 가능한 이름에 그대로 포함하세요.
- **키보드와 터치** `Tab`으로 이동하고 `Enter`와 스페이스 키로 실행되는지 확인하세요. 포커스 테두리가 가려지지 않게 합니다. 클릭 영역은 가로·세로 `24px` 이상을 권장합니다. 높이 `20px`인 `2xs`를 밀집 배치할 때는 간격을 확보하거나 `xs` 이상을 사용하세요.
- **처리 상태** `data-loading`은 진행 표시만 제어합니다. 중복 실행은 `disabled`로 막고 `aria-busy`로 처리 상태를 알리세요. 작업 후에는 기존 활성 상태를 복원하고 포커스가 사라지지 않았는지 확인하세요.
