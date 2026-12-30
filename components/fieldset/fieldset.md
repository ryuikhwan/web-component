# Fieldset

관련된 Field를 하나의 이름으로 묶고 그룹 단위의 안내와 상태를 표시합니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 별도 스크립트와 초기화는 필요 없습니다.

## 내부 구조

- 첫 번째 자식은 그룹 이름인 `legend.legend`입니다. 각 `.uix-field`는 개별 라벨을 유지합니다.
- `.description`과 `.message`는 전체 열에 걸쳐 표시합니다. 메시지의 data-color는 neutral, informative, warning, positive, negative를 지원합니다.
- data-columns를 지정하면 가로로 정렬하고 공간이 부족하면 열 수를 줄입니다. 미지정 시 세로가 기본입니다. Fieldset의 크기는 자식 Field에 전달되며 자식의 data-size가 우선합니다.

## 속성

- `data-size` — sm, md, lg
- `data-orientation` — vertical, horizontal
- `data-columns` — auto, 2, 3, 4 (최대 열 수)
- `data-variant` — plain, outline
- `data-reserve-message` — 빈 .message 요소에 한 줄 높이를 확보합니다.
- `aria-invalid` — 그룹 오류 시 true로 설정합니다.
- `disabled` — 하위 컨트롤을 함께 비활성화합니다.
- `--uix-fieldset-gap` — 그룹 안쪽 간격입니다.
- `--uix-fieldset-min-width` — 열 하나의 최소 너비입니다. 기본은 12rem(192px)입니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<fieldset class="uix-fieldset">
  <legend class="legend">연락처</legend>
  <div class="uix-field">
    <label class="label" for="full-name">이름</label>
    <input class="uix-input" id="full-name" name="name" autocomplete="name">
  </div>
  <div class="uix-field">
    <label class="label" for="phone">전화번호</label>
    <input class="uix-input" id="phone" type="tel" autocomplete="tel">
  </div>
</fieldset>
```

## Columns

가용 너비가 줄면 열 수를 자동으로 줄입니다.

```html
<fieldset class="uix-fieldset" data-columns="2" data-variant="outline" aria-describedby="delivery-help">
  <legend class="legend">배송지</legend>
  <div class="uix-field">
    <label class="label" for="city">도시</label>
    <input class="uix-input" id="city" autocomplete="address-level2">
  </div>
  <div class="uix-field">
    <label class="label" for="postal">우편번호</label>
    <input class="uix-input" id="postal" autocomplete="postal-code">
  </div>
  <p class="description" id="delivery-help">실제 수령할 주소를 입력하세요.</p>
</fieldset>
```

## Group Error

개별 항목과 별개로 그룹 전체의 오류를 안내합니다.

```html
<fieldset class="uix-fieldset" data-orientation="horizontal" aria-invalid="true" aria-describedby="channel-error">
  <legend class="legend">수신 채널</legend>
  <div class="uix-field" data-orientation="horizontal" data-control="start">
    <label class="label" for="sms">문자</label>
    <input class="uix-checkbox" type="checkbox" id="sms" >
  </div>
  <div class="uix-field" data-orientation="horizontal" data-control="start">
    <label class="label" for="mail-opt">이메일</label>
    <input class="uix-checkbox" type="checkbox" id="mail-opt" >
  </div>
  <p class="message" id="channel-error" data-color="negative">오류 · 하나 이상 선택하세요.</p>
</fieldset>
```

## Disabled

그룹에 속한 입력을 함께 비활성화합니다.

```html
<fieldset class="uix-fieldset" disabled data-variant="outline">
  <legend class="legend">계정</legend>
  <div class="uix-field">
    <label class="label" for="user">사용자</label>
    <input class="uix-input" id="user" value="홍길동">
  </div>
  <div class="uix-field" data-orientation="horizontal">
    <label class="label" for="push">알림</label>
    <input class="uix-switch" type="checkbox" role="switch" id="push" checked>
  </div>
</fieldset>
```

## RTL

논리 방향으로 열이 배치됩니다.

```html
<fieldset class="uix-fieldset" dir="rtl" lang="ar" data-columns="2">
  <legend class="legend">العنوان</legend>
  <div class="uix-field">
    <label class="label" for="city-ar">المدينة</label>
    <input class="uix-input" id="city-ar" >
  </div>
  <div class="uix-field">
    <label class="label" for="zip-ar">الرمز البريدي</label>
    <input class="uix-input" id="zip-ar" >
  </div>
</fieldset>
```

## 접근성

첫 번째 legend에 그룹 이름을 넣고 각 컨트롤의 라벨을 유지하세요. disabled는 첫 legend 안의 컨트롤을 제외한 하위 입력을 비활성화합니다. 그룹 오류는 별도로 검증하세요. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
