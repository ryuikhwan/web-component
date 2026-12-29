# Button Group

연관된 동작을 한 그룹으로 배치합니다. 각 버튼은 독립적으로 실행됩니다.

## 연결

공통 디자인 토큰은 `styles/foundation.css`로 연결합니다. 전역 스타일도 사용하려면 대신 `styles/global.css`를 연결합니다. MPA와 SPA 모두 그다음 `components/component.css`를 연결합니다. 개별 사용 시 `components/button/button.css` 다음에 `components/button-group/button-group.css`를 연결하고 Loading 상대 경로를 유지합니다. JS 초기화나 전용 이벤트는 없습니다.

```html
<div class="uix-button-group" role="group" aria-label="문서 편집">
  <button type="button" class="uix-button"><span class="label">복사</span></button>
  <input type="button" class="uix-button" value="수정">
</div>
```

## 속성

| 속성 | 기본값 | 동작 |
| --- | --- | --- |
| data-orientation | horizontal | vertical은 위에서 아래로 배치하고 너비를 통일합니다. |
| data-layout | attached | separated는 모양을 유지하고 크기별 간격을 둡니다. |
| data-size | 생략 시 개별 Button 기본 md | 명시하면 자식보다 우선합니다. 2xs, xs, sm, md, lg, xl, 2xl, 3xl의 높이는 각각 20, 24, 28, 32, 36, 40, 48, 56px이고 분리 간격은 2, 4, 4, 8, 8, 12, 12, 12px입니다. |
| data-shape | 개별 Button 값 | rounded, square, pill로 묶음의 모서리를 지정합니다. |
| data-full-size | 없음 | 부모 너비를 채웁니다. |
| data-equal | 없음 | 가로에서 너비를 균등하게 나눕니다. |
| data-wrap | 없음 | 분리형 가로 배치만 줄바꿈합니다. equal과 함께 쓰면 줄마다 가용 공간을 나누되 긴 문구의 최소 너비를 유지합니다. |

마지막 세 속성은 지우면 해제됩니다. 너비 속성은 그룹에 지정합니다. 직접 자식으로 `.uix-button`만 넣습니다. 개별 버튼의 색상과 variant를 사용하며 연결형은 끝 모서리만 유지합니다. 다음 버튼이 경계를 그리므로 outline은 한 줄만 표시합니다. text와 link에는 구분선 앞뒤 여백을 둡니다.

## 상태와 RTL

- 동적 추가·삭제와 `hidden` 변경은 CSS로 반영됩니다. 버튼을 한 개만 표시하면 두 끝의 모양이 모두 유지됩니다.
- 개별 click과 폼의 submit, reset은 네이티브 동작을 따릅니다. 비동기 처리 시 해당 button에 `data-loading`, `aria-busy`, `disabled`를 적용하고 성공·실패 시 모두 복원합니다. input에는 `value`로 문구를 표시합니다.
- 상위 `dir`을 상속합니다. RTL에서 가로 첫 항목은 오른쪽에 놓이고 세로 순서는 같습니다. DOM 순서를 바꾸지 않습니다.
- 그룹은 선택 상태를 관리하지 않습니다. 토글이 필요하면 서비스가 해당 버튼의 `aria-pressed`와 표시를 함께 갱신합니다.

## 공통 규격

기본 밀도의 2xs부터 3xl까지 높이는 루트 16px에서 20, 24, 28, 32, 36, 40, 48, 56px입니다. `data-touch`는 최소 44px의 타깃 공간을 확보합니다. `--control-touch-target`으로 조정합니다. 2xs는 인접 타깃 간격을 확인하세요.

공개 변수 `--uix-button-height`, `--uix-button-padding-inline`, `--uix-button-gap`, `--uix-button-radius`, `--uix-button-font-size`, `--uix-button-font-weight`, `--uix-button-icon-size`는 공통 규격보다 우선합니다. 아이콘 방향의 여백은 2xl 이상에서 기본 4px, 그 외 2px을 줄입니다. `--uix-button-icon-offset: 0px`로 해제합니다. 직접 지정한 아이콘 크기를 우선합니다.

## 접근성 지침

- `role="group"`에 `aria-labelledby` 또는 `aria-label`로 이름을 제공합니다. 아이콘 버튼에는 각각 이름을 줍니다.
- Tab과 Shift+Tab, Enter와 스페이스 키를 확인합니다. disabled와 hidden을 건너뛰고 포커스가 가려지지 않아야 합니다.
- 24px 미만인 2xs는 대상 간격을 확인합니다. 터치에서는 xs 이상을 권장합니다. 확대 시 긴 문구가 넘치면 세로 배치나 분리형 줄바꿈을 사용합니다.
- 양쪽 방향과 두 테마에서 경계, 강제 색상, 첫 항목 숨김, 로딩·실패 후 포커스 복원을 확인합니다.
