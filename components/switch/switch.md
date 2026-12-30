# Switch

즉시 적용되는 설정을 켜거나 끕니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 별도 스크립트와 초기화는 필요 없습니다.

## 속성

- `data-size` — sm (21px), md (24px), lg (27px)
- `checked` — 켜진 상태로 시작합니다.
- `role` — switch로 지정해 켜짐과 꺼짐을 전달합니다.
- `disabled` — 컨트롤의 조작과 제출을 막습니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<div class="uix-field" data-orientation="horizontal">
  <label class="label" for="alerts">알림 수신</label>
  <input class="uix-switch" type="checkbox" role="switch" id="alerts" aria-describedby="alerts-help" name="alerts" checked>
  <p class="description" id="alerts-help">새 메시지가 도착하면 알려드립니다.</p>
</div>
```

## RTL

오른쪽에서 왼쪽으로 스위치가 이동합니다.

```html
<div class="uix-field" data-orientation="horizontal" dir="rtl" lang="ar">
  <label class="label" for="notify">التنبيهات</label>
  <input class="uix-switch" type="checkbox" role="switch" id="notify" >
</div>
```

## 접근성

체크박스에 role="switch"를 지정합니다. 상태가 바뀌어도 라벨은 동일하게 유지하고 Space 키로 전환하세요. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
