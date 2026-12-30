# Calendar

월별 달력과 날짜 입력을 함께 표시합니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 모듈 components/component.js를 한 번 연결하세요. 미연결 시 기본 날짜 입력을 사용합니다.

## 속성

- `data-size` — sm (최소 28px), md (최소 32px), lg (최소 36px)
- `min / max` — 선택 가능한 첫 날짜와 마지막 날짜입니다.
- `value` — 초기 선택 날짜입니다.
- `disabled` — 컨트롤의 조작과 제출을 막습니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<div class="uix-field">
  <label class="label" for="visit">방문 날짜</label>
  <div class="uix-calendar">
    <input class="uix-date-picker" type="date" name="visit" id="visit" >
  </div>
</div>
```

## Limits

윤년과 선택 가능한 기간을 확인합니다.

```html
<div class="uix-field">
  <label class="label" for="leap">방문 날짜</label>
  <div class="uix-calendar">
    <input class="uix-date-picker" type="date" name="visit" id="leap" value="2028-02-20" min="2028-02-10" max="2028-02-29">
  </div>
</div>
```

## JavaScript

문서에 추가하면 자동으로 연결됩니다. 직접 value를 대입한 뒤에는 refresh(root)를 호출하세요. 전역 모듈 components/component.global.js에서는 window.UIX로 같은 함수를 사용합니다.

```js
import { init, getOrCreateInstance, refresh, destroy, reset } from './components/component.js'

const root = document.querySelector('.uix-calendar')
init(root)
const instance = getOrCreateInstance(root)
root.querySelector('input').addEventListener('change', event => {
  console.log(event.target.value)
})
refresh(root) // 외부에서 값을 대입한 후 동기화
// destroy(root)  연결 해제
// reset(root)    다시 연결
```

사용자 선택 시 원본 요소에서 input과 change가 순서대로 발생합니다. 폼 초기화 후 기본값을 다시 읽습니다. instance.refresh()는 화면을 갱신하며 반환값은 없습니다.

## 접근성

날짜 입력에서 직접 편집하거나 달력의 날짜 버튼을 선택하세요. 방향키로 하루 또는 일주일씩 이동하고 Enter나 Space로 선택합니다. 월 이동 버튼은 표시 월만 변경합니다. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
