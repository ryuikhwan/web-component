# Date Picker

브라우저와 운영체제의 날짜 선택기를 사용합니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 별도 스크립트와 초기화는 필요 없습니다.

## 속성

- `data-size` — sm (28px), md (32px), lg (36px)
- `min / max` — 최소 날짜와 최대 날짜입니다.
- `step` — 선택 간격을 일 단위로 지정합니다.
- `disabled` — 컨트롤의 조작과 제출을 막습니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<div class="uix-field">
  <label class="label" for="start">시작일</label>
  <input class="uix-date-picker" type="date" id="start" name="start">
</div>
```

## Limits

선택할 수 있는 날짜 범위를 제한합니다.

```html
<div class="uix-field">
  <label class="label" for="period">예약일</label>
  <input class="uix-date-picker" type="date" id="period" aria-describedby="period-help" min="2028-02-01" max="2028-02-29">
  <p class="description" id="period-help">2028년 2월 중 선택하세요.</p>
</div>
```

## 접근성

value, min, max에는 YYYY-MM-DD를 사용합니다. 표시 형식은 브라우저 지역 설정을 따릅니다. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
