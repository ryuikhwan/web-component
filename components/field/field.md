# Field

한 입력 요소에 라벨, 설명, 상태 메시지를 연결합니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 별도 스크립트와 초기화는 필요 없습니다.

## 내부 구조

- `.label`은 입력과 연결할 label입니다. 필수 입력은 required로 지정하고 직접 표시할 때는 라벨 안에 `.required`를 넣습니다.
- `.header`는 라벨과 보조 액션을 함께 배치할 때 사용합니다. `.footer`는 설명과 `.counter`를 나란히 배치합니다.
- `.description`은 입력 앞이나 뒤에 둘 수 있습니다. 가로 배치에서는 하단에 정렬됩니다. `.message`에는 상태 문구를 넣고 data-color로 의미를 표시합니다.
- 입력 검증은 네이티브 제약 조건과 서비스 로직에서 처리합니다. aria-invalid는 단독으로 폼 제출을 막지 않습니다.

## 속성

- `data-size` — sm, md, lg
- `data-orientation` — vertical, horizontal
- `data-control` — end, start
- `data-reserve-message` — 빈 .message 요소에 한 줄 높이를 확보합니다.
- `data-color` — neutral, negative, positive, warning, informative
- `--uix-field-gap` — 라벨과 입력, 설명 사이의 간격입니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<div class="uix-field">
  <label class="label" for="page-title">페이지 제목</label>
  <input class="uix-input" id="page-title" aria-describedby="page-title-help" name="title" placeholder="새 페이지">
  <p class="description" id="page-title-help">설정에서 나중에 변경할 수 있습니다.</p>
</div>
```

## Horizontal

라벨과 입력을 한 줄에 배치합니다.

```html
<div class="uix-field" data-orientation="horizontal">
  <label class="label" for="nickname">닉네임</label>
  <input class="uix-input" id="nickname" aria-describedby="nickname-help" required minlength="2">
  <p class="description" id="nickname-help">2자 이상 입력하세요.</p>
</div>
```

## Validation

설명을 유지하면서 오류를 함께 안내합니다.

```html
<div class="uix-field" data-reserve-message>
  <label class="label" for="mail">이메일</label>
  <input class="uix-input" id="mail" aria-describedby="mail-help mail-error" type="email" required aria-invalid="true" value="name@">
  <p class="description" id="mail-help">로그인에 사용할 주소입니다.</p>
  <p class="message" id="mail-error" data-color="negative">오류 · 이메일 형식을 확인하세요.</p>
</div>
```

## Header and Footer

선택 표시와 글자 수를 배치한 정적 예제입니다.

```html
<div class="uix-field">
  <div class="header">
    <label class="label" for="bio">소개 <span class="optional">(선택)</span></label>
    <span class="uix-badge" data-size="xs">공개</span>
  </div>
  <textarea class="uix-textarea" id="bio" rows="3" maxlength="80" aria-describedby="bio-help" readonly>안녕하세요</textarea>
  <div class="footer">
    <p class="description" id="bio-help">프로필에 표시됩니다.</p>
    <span class="counter">5 / 80</span>
  </div>
</div>
```

## Messages

상태는 색과 문구로 함께 전달합니다.

```html
<div class="uix-field">
  <label class="label" for="note-positive">아이디</label>
  <input class="uix-input" id="note-positive" value="spring" aria-describedby="msg-positive" readonly>
  <p class="message" id="msg-positive" data-color="positive">확인 완료 · 사용 가능한 아이디입니다.</p>
</div>
<div class="uix-field">
  <label class="label" for="note-warning">저장 공간</label>
  <input class="uix-input" id="note-warning" value="95%" aria-describedby="msg-warning" readonly>
  <p class="message" id="msg-warning" data-color="warning">주의 · 저장 공간이 부족합니다.</p>
</div>
<div class="uix-field">
  <label class="label" for="note-informative">배송 방법</label>
  <input class="uix-input" id="note-informative" value="택배" aria-describedby="msg-informative" readonly>
  <p class="message" id="msg-informative" data-color="informative">안내 · 주말은 배송일에서 제외됩니다.</p>
</div>
```

## RTL

오른쪽에서 왼쪽으로 읽는 화면에 맞춰 정렬합니다.

```html
<div class="uix-field" dir="rtl" lang="ar">
  <label class="label" for="arabic">الاسم</label>
  <input class="uix-input" id="arabic" aria-describedby="arabic-help" placeholder="اسمك">
  <p class="description" id="arabic-help">أدخل اسمك</p>
</div>
```

## 접근성

라벨의 for와 입력 id를 맞추고 도움말과 오류의 ID를 aria-describedby에 공백으로 구분해 넣으세요. 필수 여부는 실제 required로 지정합니다. 오류 내용과 글자 수는 서비스가 갱신합니다. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
