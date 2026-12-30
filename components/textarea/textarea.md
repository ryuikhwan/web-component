# Textarea

여러 줄의 텍스트를 입력합니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 별도 스크립트와 초기화는 필요 없습니다.

## 속성

- `data-size` — sm (최소 28px), md (최소 32px), lg (최소 36px)
- `rows` — 초기 줄 수입니다.
- `maxlength` — 입력 가능한 최대 길이입니다.
- `data-auto` — 내용에 따라 높이를 조정합니다.
- `--uix-textarea-max-height` — 자동 높이의 상한입니다. 기본은 12lh입니다.
- `disabled` — 컨트롤의 조작과 제출을 막습니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<div class="uix-field">
  <label class="label" for="memo">메모</label>
  <textarea class="uix-textarea" id="memo" aria-describedby="memo-help" rows="4" name="memo" maxlength="200"></textarea>
  <p class="description" id="memo-help">200자까지 입력할 수 있습니다.</p>
</div>
```

## Auto Height

지원 브라우저에서는 내용에 따라 높이가 변합니다.

```html
<div class="uix-field">
  <label class="label" for="auto">의견</label>
  <textarea class="uix-textarea" id="auto" data-auto rows="3"></textarea>
</div>
```

## 접근성

rows로 초기 줄 수를 정하고 maxlength로 길이를 제한하세요. 자동 높이 미지원 환경에서는 rows와 수직 크기 조절을 사용합니다. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
