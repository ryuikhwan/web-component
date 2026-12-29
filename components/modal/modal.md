# Modal

네이티브 `dialog.showModal()`이 대화상자를 최상위 레이어에 표시하고 배경을 비활성화합니다. 일반 알림은 페이지 안에서 제공하고 즉각적인 응답이 필요한 경고에만 `role="alertdialog"`를 사용합니다.

## 연결

`styles/foundation.css` 또는 전역 기본 스타일을 포함한 `styles/global.css` 다음에 `components/component.css`를 연결합니다. 개별 스타일은 `components/modal/modal.css`와 사용하는 Button, Icon 스타일이 필요합니다. CSS 가져오기 경로에 있는 `components/core/dialog.css`도 함께 배포하세요. 닫기 아이콘은 `assets/icons/library/origin/origin-selected.css`와 SVG를 사용합니다.

```html
<button type="button" class="uix-button" commandfor="notice" command="show-modal">
  <span class="label">안내 열기</span>
</button>
<dialog id="notice" class="uix-modal" aria-labelledby="notice-title">
  <header class="header">
    <h2 class="title" id="notice-title">저장 완료</h2>
  </header>
  <div class="body">문서를 저장했습니다.</div>
  <footer class="footer">
    <button class="uix-button" type="button" commandfor="notice" command="request-close">
      <span class="label">확인</span>
    </button>
  </footer>
</dialog>
```

## 속성

| 대상 | 속성 | 동작 |
| --- | --- | --- |
| dialog | data-size | sm 25rem (400px), 기본 md 35rem (560px), lg 50rem (800px). 루트 16px 기준 |
| dialog | data-full | width, height, both는 외부 여백 유지. screen은 안전 영역만 유지 |
| dialog | data-full-mobile | 화면 너비 40rem 이하에서 screen 적용 |
| dialog | data-scroll | 기본 lock. allow는 배경 스크롤만 허용. 다른 잠금 모달이나 전체 화면 Loading이 우선 |
| dialog | closedby | 기본 closerequest는 Escape 허용. any는 외부 클릭도 허용. none은 명시적인 닫기 필요 |
| .header, .footer | data-border | 기본 구분선을 숨기려면 해당 영역에 `data-border="none"`을 지정합니다. 두 영역에 각각 지정하면 양쪽 구분선이 사라집니다. |
| .header, .footer | data-sticky | 한 곳 이상 지정하면 헤더와 푸터를 제외한 .body에서 가로·세로 스크롤 |
| .footer | data-align | start, center, 기본 end, between. 글 방향을 상속 |


푸터의 `data-align="between"`과 `.uix-button-group`을 함께 사용하면 버튼 하나와 그룹을 양 끝에 배치할 수 있습니다. 균등 배분은 그룹의 `data-equal`로 지정합니다.

헤더와 푸터는 선택입니다. 본문, 헤더, 푸터는 직접 자식으로 둡니다. 헤더 닫기 버튼은 기본 44px 영역에 24px 아이콘을 사용합니다. `.uix-button.close`에 접근 가능한 이름을 지정합니다. 푸터 밖 폼은 제출 버튼의 `form`으로 연결합니다. `method="dialog"` 제출은 검증 후 버튼의 value를 반환하며 서버로 전송하지 않습니다.

## CSS 변수

`--uix-modal-width`, `--uix-modal-margin`, `--uix-modal-padding`, `--uix-modal-background`, `--uix-modal-radius`, `--uix-modal-shadow`, `--uix-modal-backdrop`, `--uix-modal-backdrop-blur`를 모달에서 재정의합니다. 기본 외부 여백은 24px, 작은 화면은 16px입니다. 배경은 라이트에서 흰색, 다크에서 검은색에 불투명도 52%와 6px 블러를 적용합니다. color-mix 미지원 시 오버레이 토큰을 사용합니다.

## JavaScript

명령을 지원하는 환경에서는 HTML만으로 열고 닫을 수 있습니다. 명령과 closedby 대체 처리, 취소 및 비동기 전환은 `components/modal/modal.js` 또는 `components/component.js` 모듈을 한 번 연결합니다. dialog와 showModal 지원이 필요합니다.

```js
import { getOrCreateInstance, destroy } from './components/component.js'

const dialog = document.querySelector('#notice')
const modal = getOrCreateInstance(dialog)
dialog.addEventListener('modal:close', event => console.log(event.detail.returnValue))
await modal.open()
// SPA 뷰 해제 시 destroy(dialog)
```

MPA는 `components/component.global.js`를 모듈로 연결하고 로드 후 `window.UIX.getOrCreateInstance(dialog)`를 사용합니다. 문서에 삽입한 모달은 자동으로 연결합니다. 삽입 직후 직접 호출하려면 getOrCreateInstance를 사용합니다. ShadowRoot 내부는 직접 초기화하고 페이지 잠금은 호스트에서 처리하세요.

- `open()`, `close(value)`, `toggle()`은 boolean 또는 Promise<boolean>을 반환합니다. `isOpen`과 `returnValue`는 읽기 전용입니다. 열 때 이전 결과를 비웁니다.
- `refresh()`는 닫힌 창의 포커스 상태를 정리합니다. `destroy()`는 대기를 중단하고 창과 리스너를 정리합니다. 하위 컴포넌트까지 해제할 때는 공통 destroy를 사용합니다.
- `modal:beforeopen`과 `modal:beforeclose`에서 preventDefault로 취소하거나 동기적으로 detail.waitUntil(promise)을 등록합니다. detail.signal로 요청 중단을 연결합니다. 새 반대 요청이 이전 대기를 취소합니다.
- 완료 시 `modal:open`, `modal:close`를 보냅니다. detail은 component, element, source, originalEvent, trigger를 포함합니다. 닫기에는 reason과 returnValue가 추가됩니다. 애니메이션 종료를 기다리지 않습니다.
- 대기 실패 시 `modal:error`의 detail.error와 action을 확인합니다. 창을 유지하고 서비스에서 오류 안내, 중복 제출 방지, 재시도와 aria-busy 해제를 담당합니다.
- 네이티브 showModal과 close 직접 호출은 공통 전환을 우회합니다. 직접 닫기도 관찰하려면 네이티브 close 이벤트를 사용하세요.

## 접근성 지침

제목은 aria-labelledby로 연결하고 제목이 없으면 aria-label을 제공합니다. 짧은 경고는 aria-describedby로 설명을 연결합니다. 위험한 작업에서는 취소에 autofocus를 지정합니다. 항상 키보드와 터치로 닫을 수 있는 버튼을 제공합니다. 포커스가 창 안에 머무르고 닫은 뒤 호출 위치로 복원되는지 확인합니다. 중첩 창, 드롭다운, 툴팁은 Escape로 위에서부터 닫히는지 확인하세요. 좁은 화면, 확대, RTL, 강제 색상과 동작 줄이기 환경에서 모든 조작 요소에 접근할 수 있어야 합니다.
