# Select

네이티브 선택 목록에 항목 강조와 선택 표시를 적용합니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 별도 스크립트와 초기화는 필요 없습니다.

## 속성

- `data-size` — sm (28px), md (32px), lg (36px)
- `data-custom` — 지원 브라우저에서 선택 목록의 디자인을 확장합니다.
- `disabled` — 컨트롤의 조작과 제출을 막습니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<div class="uix-field">
  <label class="label" for="country">국가</label>
  <select class="uix-select" id="country" data-custom name="country"><option value="kr">대한민국</option><option value="jp">일본</option><option value="ca">캐나다</option></select>
</div>
```

## Option Group

비슷한 선택지를 그룹으로 구분합니다.

```html
<div class="uix-field">
  <label class="label" for="region">지역</label>
  <select class="uix-select" id="region" data-custom><optgroup label="아시아"><option value="kr">대한민국</option><option value="jp">일본</option></optgroup><optgroup label="북미"><option value="ca">캐나다</option></optgroup></select>
</div>
```

## 접근성

appearance: base-select와 ::picker(select)를 함께 지원할 때 확장 디자인을 사용합니다. 미지원 환경과 다중 선택은 네이티브 목록을 유지합니다. 검색과 다중 선택을 함께 쓰려면 Combobox를 사용하세요. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
