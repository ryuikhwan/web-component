# Input Field

한 줄의 텍스트나 이메일, 전화번호, 숫자를 입력합니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 별도 스크립트와 초기화는 필요 없습니다.

## 속성

- `data-size` — sm (28px), md (32px), lg (36px)
- `type` — text, email, search, tel, url, password, number
- `readonly` — 값을 유지하고 편집만 제한합니다.
- `aria-invalid` — 검증 실패 시 true로 지정하고 설명을 연결하세요.
- `data-state` — success, warning
- `disabled` — 컨트롤의 조작과 제출을 막습니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<div class="uix-field">
  <label class="label" for="email">이메일</label>
  <input class="uix-input" id="email" type="email" name="email" autocomplete="email" required placeholder="name@example.com">
</div>
```

## Sizes

공통 컨트롤의 세 크기를 비교합니다.

```html
<div class="uix-field">
  <label class="label" for="size-sm">sm</label>
  <input class="uix-input" id="size-sm" data-size="sm" placeholder="텍스트 입력">
</div>
<div class="uix-field">
  <label class="label" for="size-md">md</label>
  <input class="uix-input" id="size-md" data-size="md" placeholder="텍스트 입력">
</div>
<div class="uix-field">
  <label class="label" for="size-lg">lg</label>
  <input class="uix-input" id="size-lg" data-size="lg" placeholder="텍스트 입력">
</div>
```

## States

읽기 전용과 비활성 상태를 비교합니다.

```html
<div class="uix-field">
  <label class="label" for="read">회원 번호</label>
  <input class="uix-input" id="read" readonly value="A-014">
</div>
<div class="uix-field">
  <label class="label" for="locked">관리자 코드</label>
  <input class="uix-input" id="locked" disabled value="사용 불가">
</div>
```

## 접근성

목적에 맞는 type과 autocomplete을 지정하세요. placeholder는 입력 예시이며 라벨을 항상 제공합니다. readonly 값은 전송되며 disabled 값은 제외됩니다. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
