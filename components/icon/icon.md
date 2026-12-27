# Icon

`components/icon/icon.css`와 `assets/icons/library/remixIcon/remix-selected.css`를 연결합니다. 전체 목록을 쓸 때는 선택 파일 대신 `remix.css`를 연결합니다. 매핑은 `SVG` 파일을 상대 경로로 참조합니다.

```html
<span class="el-icon" data-icon-library="remix" data-name="add-line" aria-hidden="true"></span>
```

아이콘은 `currentColor`를 따릅니다. 크기는 `--el-icon-size`로 지정합니다. 장식용이면 숨기고 아이콘만 있는 버튼에는 `aria-label`로 이름을 부여합니다.

## 생성

1. `assets/icons/library`에 라이브러리별 폴더를 만듭니다. 하위 카테고리를 포함하여 같은 라이브러리 안에서 `SVG` 파일명은 고유해야 합니다.
2. `assets/utility/icon-generator.js`의 `libraries`에 키와 `{ folder: '폴더명', selected: ['파일명'] }`을 등록합니다. 키는 `data-icon-library`, 확장자를 뺀 파일명은 `data-name`입니다.
3. 루트에서 `node assets/utility/icon-generator.js`를 실행합니다. 각 라이브러리 폴더에 키 이름의 전체 CSS와 `키-selected.css`가 생성됩니다. 문서에서 사용하는 아이콘은 `selected`에 유지합니다.
