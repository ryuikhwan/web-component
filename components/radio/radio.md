# Radio

같은 그룹에서 한 항목을 선택합니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 별도 스크립트와 초기화는 필요 없습니다.

## 속성

- `data-size` — sm (15.4px), md (17.6px), lg (19.8px)
- `name` — 그룹을 식별하는 동일한 이름입니다.
- `value` — 각 항목이 제출할 값입니다.
- `checked` — 처음 선택할 한 항목에 지정합니다.
- `disabled` — 컨트롤의 조작과 제출을 막습니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<fieldset class="uix-fieldset">
  <legend class="legend">배송 방법</legend>
  <div class="uix-field" data-orientation="horizontal" data-control="start">
    <label class="label" for="radio0">일반</label>
    <input class="uix-radio" type="radio" id="radio0" name="radio" value="1" checked>
  </div>
  <div class="uix-field" data-orientation="horizontal" data-control="start">
    <label class="label" for="radio1">빠른 배송</label>
    <input class="uix-radio" type="radio" id="radio1" name="radio" value="2">
  </div>
</fieldset>
```

## Disabled

모든 선택지를 비활성화합니다.

```html
<fieldset class="uix-fieldset" disabled>
  <legend class="legend">배송 방법</legend>
  <div class="uix-field" data-orientation="horizontal" data-control="start">
    <label class="label" for="radio-locked0">일반</label>
    <input class="uix-radio" type="radio" id="radio-locked0" name="radio-locked" value="1" checked>
  </div>
  <div class="uix-field" data-orientation="horizontal" data-control="start">
    <label class="label" for="radio-locked1">빠른 배송</label>
    <input class="uix-radio" type="radio" id="radio-locked1" name="radio-locked" value="2">
  </div>
</fieldset>
```

## 접근성

같은 그룹 안에서는 name을 통일하고 다른 그룹과 구분하세요. Tab으로 진입하고 방향키로 선택합니다. 각 선택지에는 고유한 이름과 값을 제공합니다. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
