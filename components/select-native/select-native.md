# Select Native

운영체제와 브라우저의 기본 목록에서 선택합니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 별도 스크립트와 초기화는 필요 없습니다.

## 속성

- `data-size` — sm (최소 28px), md (최소 32px), lg (최소 36px)
- `multiple` — 두 개 이상의 항목을 선택할 수 있습니다.
- `size` — 한 번에 표시할 행 수를 지정합니다.
- `disabled` — 컨트롤의 조작과 제출을 막습니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<div class="uix-field">
  <label class="label" for="nation">국가</label>
  <select class="uix-select" id="nation" name="nation"><option value="kr">대한민국</option><option value="jp">일본</option><option value="ca">캐나다</option></select>
</div>
```

## Multiple

여러 값을 선택합니다.

```html
<div class="uix-field">
  <label class="label" for="regions">지역</label>
  <select class="uix-select" id="regions" multiple name="region"><option value="kr">대한민국</option><option value="jp">일본</option><option value="ca">캐나다</option></select>
</div>
```

## 접근성

option에 전송할 value와 읽기 쉬운 이름을 지정합니다. multiple의 키보드 조작은 운영체제에 따라 다릅니다. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
