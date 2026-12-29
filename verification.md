# 검증 기록

이 문서는 저장소 점검 결과입니다. 공개 컴포넌트 문서가 아니며, 사용법은 각 컴포넌트 명세와 문서 페이지를 따릅니다.

점검 기준은 빌드 없는 HTML·CSS·JavaScript, `uix-` 클래스, `data-*` 계약, 네이티브 API 우선, WCAG 2.2 AA, 모드와 테마의 독립, 논리 속성과 RTL입니다. 간격과 대비는 Chrome에서 계산값을 재서 확인했습니다. 별도의 디자인 점검 도구는 사용하지 않았습니다.

## 반영한 기초 구조

- 리셋과 기본 스타일에만 캐스케이드 레이어를 사용합니다. 문서 전용 변수는 `docs/styles/docs.css`로 옮겼습니다.
- 컴포넌트 CSS는 전역 리셋 없이도 같은 모양을 유지합니다. 숨김 요소는 컴포넌트에서 `display: none`을 지정합니다.
- 공개 변수는 기본값으로만 읽고, 내부 변수는 `--_` 접두사를 사용합니다. 조상 요소의 `--uix-button-height` 재정의는 유지됩니다.
- Tab, Dropdown, Tooltip은 `components/core/registry.js`의 공통 관찰을 사용합니다. 조회는 `getRootNode()`를 기준으로 합니다. Tooltip도 연결과 해제 단위로 맞췄습니다.

## 접근성 수정

| 항목 | 수정 |
| --- | --- |
| Tab 이동 버튼 이름 | `lang`이 `ko`이면 한국어, 그 밖에는 영어입니다. `data-label-previous`, `data-label-next`로 바꿀 수 있습니다. |
| Tooltip과 Dropdown | 호버 설명은 Dropdown 버튼에도 연결됩니다. 메뉴가 열리면 설명을 닫습니다. 클릭형 Tooltip과 Dropdown은 같은 버튼에서 함께 쓰지 않습니다. |
| 클릭형 Tooltip | 패널은 `role="dialog"`이고, 이름이 없으면 트리거 이름을 연결합니다. |
| 메뉴의 현재 항목 | `data-type="menu"`와 `data-check`를 함께 쓰면 `menuitemradio`와 `aria-checked`를 사용합니다. |
| 안내 문구 대비 | 라이트 모드 `--color-fg-placeholder`와 `--color-fg-quiet`를 `gray-900`으로 올렸습니다. |
| 포커스 표시 | 기본 링은 `--color-stroke-focus`를 사용합니다. Tab은 잘리지 않도록 안쪽 링을 유지합니다. 기본 다크 모드 포커스 색은 `orange-800`입니다. |

## 대비 측정

표면 기준 대비입니다. 본문 글자는 4.5:1, 포커스 링은 3:1을 기준으로 봤습니다.

| 테마와 모드 | placeholder / 표면 | quiet / 캔버스 | focus / 표면 | focus / raised |
| --- | --- | --- | --- | --- |
| default light | 6.01 | 5.61 | 5.24 | 4.51 |
| default dark | 6.53 | 7.25 | 4.71 | 4.09 |
| ocean light | 5.78 | 5.51 | 5.02 | 4.42 |
| ocean dark | 6.23 | 6.98 | 7.01 | 6.12 |

수정 전 라이트 placeholder는 default 3.80, ocean 3.65였습니다. 수정 전 기본 다크 focus는 표면 2.97, raised 2.58이었습니다.

## 확인한 범위

- 문서 페이지의 라이트·다크, 1280px와 390px 화면
- Tab, Dropdown, Tooltip의 키보드와 포인터 동작
- 컴포넌트 문서 8개의 axe 검사에서 위반 0건
- 동적 삽입, 속성 변경, 제거 후 다시 넣기

## 남은 관찰

아래 항목은 이번 수정에 포함하지 않았습니다.

- Button과 Tab의 크기별 글자 크기가 서로 다릅니다. Tab은 12, 12, 13, 14, 14, 16px이고 Button은 11, 12, 14, 14, 16, 18px입니다.
- Dropdown 항목의 모서리 반경은 모든 크기에서 6px입니다.
- Icon의 2xs와 xs는 둘 다 12px이고, lg와 xl은 둘 다 20px입니다.
- 화면 낭독기, Firefox, Safari는 이번 점검에서 확인하지 않았습니다.
- `--color-stroke-subtle`는 표면 대비가 3:1에 못 미칩니다. 구분선 용도이며 포커스 표시에는 쓰지 않습니다.

## Modal

Chromium에서 문서 예제와 동적 삽입용 별도 페이지를 확인했습니다.

- 1280×800에서 sm, md, lg 너비 400, 560, 800px과 both의 1232×752px, screen의 1280×800px을 확인했습니다. 양쪽 고정 시 본문만 스크롤됩니다.
- 360×740에서 모바일 전체 화면과 다크 모드, RTL을 확인했습니다. 390px 터치 에뮬레이션에서 명령과 closedby 속성 감지를 비활성화하고 대체 동작을 점검했습니다.
- 바깥 클릭과 Escape, 폼 유효성 검사, 반환값, 포커스 복원, 호출 버튼 제거 후 main으로 이동, 중첩 드롭다운·툴팁·모달 및 Loading 잠금 순서를 확인했습니다.
- 열기 250ms와 닫기 150ms, 동작 줄이기, 비동기 취소와 거절 후 재시도, 동적 제거와 reset 및 destroy를 확인했습니다.
- Safari와 Firefox 실기기 및 스크린 리더 검증은 남아 있습니다.
