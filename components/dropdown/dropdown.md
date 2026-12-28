# Dropdown

버튼에 연결된 동작이나 링크를 펼친다. 폼 값 선택에는 네이티브 select를 사용한다.

## 연결

MPA와 SPA 모두 공통 스타일 다음에 `components/component.css`와 `<script type="module" src="components/component.js"></script>`를 한 번 연결한다. 개별 사용은 Button CSS, Dropdown CSS, Dropdown JS 모듈 순이다. 사용하는 Icon, Badge, Button Group의 개별 스타일과 아이콘 매핑도 연결한다. JS가 없는 페이지에는 [문서 예제](../../docs/components/dropdown.html)의 Native Popover 또는 Details를 사용한다. Native Popover는 data-native와 popovertarget으로 브라우저에 열기·닫기를 맡긴다. CSS 앵커 미지원 시 화면 중앙에 표시한다. Popover API 자체가 없는 브라우저의 무스크립트 환경에는 details를 사용한다.

```html
<div class="el-dropdown" data-indicator>
  <button type="button" class="el-button"><span class="label">문서 작업</span></button>
  <ul class="content" popover="auto">
    <li><button type="button" class="item"><span class="label">수정</span></button></li>
    <li><a class="item" href="?page=button">버튼 문서</a></li>
  </ul>
</div>
```

## 공개 속성

| 루트 속성 | 기본 | 지원 값과 동작 |
| --- | --- | --- |
| data-position | bottom | top, bottom, left, right, start, end. 공간이 부족하면 반대편과 화면 경계를 확인한다. |
| data-align | start | start, center, end. 좌우로 열면 위, 가운데, 아래에 맞춘다. |
| data-trigger | click | hover는 마우스 진입으로도 미리 연다. 터치와 키보드 조작을 유지한다. |
| data-type | 생략 | menu만 명령 메뉴 탐색을 적용한다. |
| data-size | md | xs, sm, md, lg, xl의 항목 최소 높이는 24, 28, 32, 40, 48px이다. |
| data-width | auto | trigger는 버튼 너비, full은 루트 너비와 위치를 사용한다. |
| data-close | auto | outside는 항목 실행 후 유지하고 manual은 외부 클릭에도 유지한다. 트리거 재클릭과 Escape로 닫는다. |
| data-check | 생략 | 현재 항목 끝에 체크 아이콘을 배치한다. 일반 목록은 `aria-current`, 명령 메뉴는 `menuitemradio`와 `aria-checked`를 사용한다. |
| data-native | 생략 | 브라우저의 기본 팝오버로 제어한다. |
| data-indicator | 생략 | 단일 버튼 끝에 펼침 표시를 추가한다. |
| data-arrow | 생략 | 실제 배치 방향에 맞춰 패널 화살표를 그린다. |
| data-full-size | 생략 | 루트와 트리거 영역이 가용 너비를 채운다. |

- .content의 data-color로 역할별 soft 배경을 적용한다. role="separator" 구분선은 패널 너비를 채운다.
- `--dropdown-indicator-icon`, `--dropdown-selected-icon`은 mask용 이미지 URL이다. 각각 `--dropdown-indicator-size`, `--dropdown-selected-size`로 크기를 조절한다. 기본 이미지는 Origin의 arrow-down-s-line.svg와 check-line.svg다. 항목 간격은 `--dropdown-item-gap`이다.
- `--el-dropdown-width`는 자동 너비를, `--el-dropdown-max-height`는 최대 높이를 조정한다. 화면에 남은 공간이 더 작으면 내부 스크롤을 사용한다.
- 직접 자식인 트리거 버튼과 `.content`를 하나씩 둔다. Split Button은 루트 안에 `.el-button-group`을 두고 옵션 버튼에만 `data-dropdown-trigger`를 붙인다. 그 버튼에 장식용 `span.indicator`를 넣고 접근 가능한 이름을 제공한다.
- 항목은 `li > button.item` 또는 `li > a.item`을 사용한다. `.label`, `.description`, `kbd.shortcut`, 아이콘, 배지, 로딩을 조합한다. 제목은 `li.title`, 구분선은 `li.divider[role=separator]`다.
- 항목의 data-color는 neutral 기본과 primary, brand, secondary, inverse, positive, negative, warning, informative를 지원한다. 현재 링크에는 aria-current="page"를 사용한다.

## 상태와 이벤트

동적으로 삽입한 요소와 교체된 트리거·목록은 MutationObserver가 연결한다. 목록 ID가 없으면 생성한다. popovertarget, 앵커 이름과 ARIA 상태는 모듈이 관리한다. 직접 삽입한 직후 같은 실행 흐름에서 제어할 때는 연결이 끝난 다음에 호출한다.

네이티브 환경에서는 목록의 showPopover(), hidePopover(), togglePopover()와 beforetoggle, toggle을 사용한다. 실행 이벤트는 항목의 click이다. 서비스가 실제 저장·이동·단축키를 연결한다. 항목에 data-keep-open을 붙이면 auto에서도 열린 상태를 유지한다. 클릭 기본 동작을 취소해도 자동 닫기를 생략한다.

비동기 요청 전 해당 버튼에 disabled, data-loading, aria-busy="true"를 지정하고 상태 문구와 el-loading을 제공한다. 성공과 실패 모두 원래 상태를 복원하고 실패 시 이유와 재시도 방법을 안내한다. aria-disabled 링크에서는 href도 제거한다. 숨긴 항목과 비활성 항목은 명령 탐색에서 건너뛴다.

## 브라우저와 RTL

- 위치 계산은 dropdown.js 안에 둔다. CSS Anchor Positioning과 anchor-size()를 조건부로 사용하고 미지원 환경에서는 뷰포트 좌표와 실측 너비를 사용한다. Popover API가 없으면 JS로 표시와 닫기를 관리한다. 이때 최상위 레이어가 없어 상위 요소의 transform과 overflow에 영향을 받을 수 있다.
- overlay 전환은 지원할 때만 적용하며 동작 줄이기에서는 전환을 생략한다. dir을 상속하고 start와 end만 글 방향에 따라 반전한다. left와 right는 화면 기준이다.
- 두 테마, 강제 색상, 긴 문구, 스크롤, 화면 모서리, RTL, 동적 추가·삭제와 입력 방식 전환을 검증한다.

## 접근성 지침

일반 목록은 버튼과 링크의 기본 역할과 Tab 순서를 유지한다. 명령 메뉴는 aria-haspopup="menu", role="menu", role="menuitem"과 트리거 이름을 연결한다. `data-check`와 함께 쓰면 항목은 `menuitemradio`이고 선택 여부는 `aria-checked`로 전달한다. 명령 메뉴는 Enter·스페이스·아래 방향키로 첫 항목, 위 방향키로 마지막 항목에 진입한다. 위아래 방향키, Home, End, 문자로 이동하고 Tab으로 빠져나간다. Escape는 메뉴 내부 포커스를 트리거로 복원하며 외부 클릭은 이동한 포커스를 유지한다. 수동 모드는 트리거를 계속 조작할 수 있는 경우에만 사용한다.
