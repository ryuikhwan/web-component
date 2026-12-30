# Checkbox

서로 독립적인 항목을 선택하거나 해제합니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 별도 스크립트와 초기화는 필요 없습니다.

## 속성

- `data-size` — sm (15.4px), md (17.6px), lg (19.8px)
- `checked` — 초기 선택 여부입니다.
- `required` — 이 항목에 동의해야 제출할 수 있습니다.
- `disabled` — 컨트롤의 조작과 제출을 막습니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<div class="uix-field" data-orientation="horizontal" data-control="start">
  <label class="label" for="agree">이용약관 동의</label>
  <input class="uix-checkbox" type="checkbox" id="agree" name="agree" required>
</div>
```

## Multiple

여러 항목을 함께 선택합니다.

```html
<fieldset class="uix-fieldset">
  <legend class="legend">관심 분야</legend>
  <div class="uix-field" data-orientation="horizontal" data-control="start">
    <label class="label" for="art">디자인</label>
    <input class="uix-checkbox" type="checkbox" id="art" name="topic" value="design" checked>
  </div>
  <div class="uix-field" data-orientation="horizontal" data-control="start">
    <label class="label" for="dev">개발</label>
    <input class="uix-checkbox" type="checkbox" id="dev" name="topic" value="dev">
  </div>
</fieldset>
```

## 접근성

라벨을 눌러도 선택할 수 있습니다. 같은 name을 사용하는 여러 체크박스의 최소 선택 개수는 서비스에서 검증합니다. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
