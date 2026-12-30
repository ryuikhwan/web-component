# File Input

기기에서 업로드할 파일을 선택합니다.

## 설치

styles/foundation.css 또는 styles/global.css 다음에 components/component.css를 연결하세요. 별도 스크립트와 초기화는 필요 없습니다.

## 속성

- `data-size` — sm (최소 28px), md (최소 32px), lg (최소 36px)
- `accept` — 허용할 확장자나 MIME 유형을 안내합니다.
- `multiple` — 여러 파일을 선택합니다.
- `disabled` — 컨트롤의 조작과 제출을 막습니다.

기본 크기는 md입니다. 각 예제를 한 페이지에 여러 번 사용할 때는 ID와 참조를 함께 변경하세요.

## Basic Usage

기본 마크업과 동작을 확인합니다.

```html
<div class="uix-field">
  <label class="label" for="avatar">프로필 사진</label>
  <input class="uix-input-file" type="file" id="avatar" aria-describedby="avatar-help" name="photo" accept="image/*">
  <p class="description" id="avatar-help">이미지 파일을 선택하세요.</p>
</div>
```

## Multiple

여러 파일을 한 번에 선택합니다.

```html
<div class="uix-field">
  <label class="label" for="files">첨부 문서</label>
  <input class="uix-input-file" type="file" id="files" name="files" multiple>
</div>
```

## 접근성

accept는 선택을 돕는 힌트입니다. 서버에서 형식과 크기를 검증하고 폼 전송에는 multipart/form-data를 사용하세요. 도움말과 오류는 aria-describedby로 연결하세요. 동적 오류는 미리 준비한 aria-live="polite" 영역에 입력하세요.
