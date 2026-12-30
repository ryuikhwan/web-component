# Range

정해진 구간 안에서 수치 하나를 선택합니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 별도 스크립트와 초기화는 필요 없습니다.

## 속성

- `data-size` — sm (28px), md (32px), lg (36px)
- `min / max` — 허용 범위의 양 끝을 지정합니다.
- `step` — 한 번에 이동할 간격입니다.
- `disabled` — 컨트롤의 조작과 제출을 막습니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<div class="uix-field">
  <label class="label" for="volume">음량</label>
  <input class="uix-range" type="range" id="volume" aria-describedby="volume-help" min="0" max="100" value="40" name="volume">
  <p class="description" id="volume-help">0에서 100까지 조절할 수 있습니다.</p>
</div>
```

## Step

일정 간격으로 값을 조절합니다.

```html
<div class="uix-field">
  <label class="label" for="zoom">확대 비율</label>
  <input class="uix-range" type="range" id="zoom" aria-describedby="zoom-help" min="50" max="200" step="25" value="100">
  <p class="description" id="zoom-help">50%부터 200%까지 25% 단위입니다.</p>
</div>
```

## 접근성

최소값과 최대값, 단위를 설명에 포함하세요. 방향키로 한 단계씩 조절할 수 있습니다. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
