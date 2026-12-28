# Tab

관련 콘텐츠를 한 영역에서 전환합니다. 페이지 이동에는 링크를 사용합니다.

## 연결

공통 스타일은 `styles/token.css`, `styles/base.css`, `styles/color-semantic.css`, `styles/theme.css` 순서로 연결합니다. MPA와 SPA 모두 그다음 `components/component.css`와 `components/component.js` 모듈을 한 번 연결합니다. 개별 사용 시 `components/tab/tab.css`와 `components/tab/tab.js`를 연결하고, 스크롤 버튼에는 `components/button/button.css`, `components/icon/icon.css`, Origin 선택 매핑을 추가합니다.

```html
<div class="el-tab">
  <div class="list" role="tablist" aria-label="주문 상태">
    <button type="button" role="tab" aria-selected="true"><span class="label">전체</span></button>
    <button type="button" role="tab" aria-selected="false"><span class="label">진행중</span></button>
    <button type="button" role="tab" aria-selected="false"><span class="label">완료</span></button>
  </div>
  <div class="content">
    <div role="tabpanel">전체 내역</div>
    <div role="tabpanel" hidden>진행중 내역</div>
    <div role="tabpanel" hidden>완료 내역</div>
  </div>
</div>
```

## 속성

- `data-variant` `text` 기본 · `line` · `lift` · `button`
- `data-shape` 버튼 모양은 `rounded` 기본 · `pill` · `square`
- `data-tone` 버튼 선택 배경은 `solid` 기본 · `soft`
- `data-color` `primary` 기본 · `brand` · `secondary` · `neutral` · `inverse` · `positive` · `negative` · `warning` · `informative`
- `data-size` `2xs` · `xs` · `sm` · `md` 기본 · `lg` · `xl` 순으로 최소 높이는 20, 24, 28, 32, 40, 48px입니다.
- `data-orientation` `horizontal` 기본 · `vertical`
- `data-overflow` `scroll` 기본 · `wrap`
- `data-controls` 넘치면 원형 이전·다음 버튼을 표시합니다. 양 끝에서 다시 누르면 반대쪽 끝으로 이동합니다. 가로와 세로 모두 이동 버튼이 표시되는 동안만 스크롤바를 숨깁니다. 터치와 키보드 이동은 유지합니다.
- `data-label-previous`, `data-label-next` 이동 버튼의 접근 가능한 이름입니다. 생략하면 `lang`이 `ko`로 시작할 때 `이전 탭 보기`, `다음 탭 보기`를 쓰고, 그 밖에는 `Previous tabs`, `Next tabs`를 씁니다.
- `data-position` 세로 메뉴를 start(기본) 또는 end에 배치합니다. RTL에서는 좌우가 반전됩니다.
- `data-border` `line`에 전체 기준선을 추가합니다.
- `data-align` `start` 기본 · `center` · `end`
- `data-equal` 메뉴의 남는 공간을 탭에 균등하게 배분합니다.
- `data-activation` `auto` 기본 · `manual`
- `aria-selected` 초기 탭 버튼 하나에 `true`를 지정합니다. 생략하면 첫 번째 활성 탭을 선택합니다.
- `disabled / hidden` 선택할 수 없는 버튼에는 `disabled`, 숨길 버튼에는 `hidden`을 지정합니다.
- `.content` 기본은 여백과 테두리가 없습니다. `data-border`로 테두리를 표시하고 `data-shape`로 `square`(기본) 또는 `rounded`를 선택합니다. `data-no-padding`으로 안쪽 여백을 제거합니다.

버튼과 패널은 목록과 콘텐츠의 직계 자식입니다. `aria-controls`로 패널 ID를 지정하거나 순서로 자동 연결합니다. 세로 메뉴는 `--el-tab-max-height`로 제한합니다. 마스크 미지원 시 흐림 없이 스크롤합니다.

## 이벤트와 갱신

프로그램에서 전환할 때는 대상 버튼의 `click()`을 호출하세요. 초기화 시 이벤트가 발생하지 않습니다. 선택 항목 제거 시에는 대체 선택 후 `tab-change`만 발생합니다. 전환 전에 `tab-beforechange`에서 `preventDefault()`를 호출하면 선택을 취소합니다. 전환 후 `tab-change`가 발생합니다. 두 이벤트는 상위 요소로 전파되며 `detail.previousTab`, `detail.tab`, `detail.panel`을 제공합니다. 중첩 탭은 `event.target`으로 구분하세요.

버튼과 패널을 한 쌍으로 추가하거나 제거하세요. 선택 항목이 사라지면 다음 활성 탭, 없으면 이전 탭으로 이동합니다. API 요청 중에는 패널에 `aria-busy`를 설정하고 실패하면 해제한 뒤 오류와 재시도 방법을 안내하세요.

## 접근성 지침

목록에 `aria-label` 또는 `aria-labelledby`를 지정하세요. Tab으로 진입하고 가로는 좌우, 세로는 상하 방향키로 이동합니다. Home과 End로 처음과 끝에 이동하세요. 패널 첫 요소가 포커스를 받는다면 패널에 `tabindex="-1"`을 지정해 중복 정지를 줄이세요. RTL에서는 가로 방향키를 반전합니다. 이동 버튼 이름은 페이지 언어와 맞추고, 기본 이름과 다르면 `data-label-previous`와 `data-label-next`로 지정하세요. 두 테마에서 초점, 선택, 동작 줄이기와 스크롤 경계를 확인하세요.
