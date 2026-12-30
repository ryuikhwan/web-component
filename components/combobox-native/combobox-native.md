# Combobox Native

추천 목록을 제공하면서 직접 입력도 허용합니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 별도 스크립트와 초기화는 필요 없습니다.

## 속성

- `data-size` — sm (28px), md (32px), lg (36px)
- `list` — 추천값을 담은 datalist의 ID입니다.
- `disabled` — 컨트롤의 조작과 제출을 막습니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<div class="uix-field">
  <label class="label" for="fruit">과일</label>
  <input class="uix-input uix-combobox-native" id="fruit" list="fruits" name="fruit">
  <datalist id="fruits"><option value="사과"></option><option value="바나나"></option></datalist>
</div>
```

## Email

이메일 후보를 제공합니다.

```html
<div class="uix-field">
  <label class="label" for="contact">이메일</label>
  <input class="uix-input uix-combobox-native" id="contact" type="email" list="contacts">
  <datalist id="contacts"><option value="team@example.com"></option></datalist>
</div>
```

## 접근성

input의 list와 datalist의 id를 연결하세요. 목록 밖의 값도 입력할 수 있습니다. 추천 목록의 표시와 낭독은 브라우저에 따라 다릅니다. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
