# Combobox

검색 결과에서 하나 또는 여러 값을 선택합니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 모듈 components/component.js를 한 번 연결하세요. 미연결 시 기본 선택 목록을 사용합니다.

## 속성

- `data-size` — sm (28px), md (32px), lg (36px)
- `multiple` — 원본 select에 지정하면 여러 값을 선택합니다.
- `data-placeholder` — 검색창 안내 문구입니다.
- `data-empty` — 일치하는 결과가 없을 때의 안내 문구입니다.
- `disabled` — 컨트롤의 조작과 제출을 막습니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<div class="uix-field">
  <label class="label" for="country-search">국가 검색</label>
  <div class="uix-combobox">
    <select class="uix-select" id="country-search" aria-describedby="country-search-help" name="country"><option value="kr">대한민국</option><option value="jp">일본</option><option value="ca">캐나다</option></select>
  </div>
  <p class="description" id="country-search-help">이름을 검색하고 목록에서 선택하세요.</p>
</div>
```

## Multiple

여러 선택을 유지하면서 목록을 검색합니다.

```html
<div class="uix-field">
  <label class="label" for="countries">관심 지역</label>
  <div class="uix-combobox">
    <select class="uix-select" id="countries" aria-describedby="countries-help" name="country" multiple><option value="kr">대한민국</option><option value="jp">일본</option><option value="ca">캐나다</option></select>
  </div>
  <p class="description" id="countries-help">여러 항목을 선택하거나 다시 눌러 해제하세요.</p>
</div>
```

## JavaScript

문서에 추가하면 자동으로 연결됩니다. 직접 value를 대입한 뒤에는 refresh(root)를 호출하세요. 전역 모듈 components/component.global.js에서는 window.UIX로 같은 함수를 사용합니다.

```js
import { init, getOrCreateInstance, refresh, destroy, reset } from './components/component.js'

const root = document.querySelector('.uix-combobox')
init(root)
const instance = getOrCreateInstance(root)
root.querySelector('select').addEventListener('change', event => {
  console.log(event.target.value)
})
refresh(root) // 외부에서 값을 대입한 후 동기화
// destroy(root)  연결 해제
// reset(root)    다시 연결
```

사용자 선택 시 원본 요소에서 input과 change가 순서대로 발생합니다. 폼 초기화 후 기본값을 다시 읽습니다. instance.refresh()는 화면을 갱신하며 반환값은 없습니다. instance.open()과 instance.close()는 목록을 열고 닫으며 반환값은 없습니다. multiple의 전체 선택값은 selectedOptions를 읽으세요. Popover API가 없으면 고정 위치로 표시합니다.

## 접근성

입력한 검색어는 전송하지 않습니다. 방향키로 탐색하고 Enter로 선택합니다. Escape는 선택을 유지한 채 목록을 닫습니다. 제출 값은 원본 select에서 읽습니다. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
