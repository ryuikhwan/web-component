# Icon

`components/icon/icon.css`와 `assets/icons/library/remixIcon/remix-selected.css`를 연결합니다. 전체 목록을 쓸 때는 선택 파일 대신 `remix.css`를 연결합니다. 매핑은 `SVG` 파일을 상대 경로로 참조합니다.

```html
<span class="el-icon" data-icon-library="remix" data-name="add-line" aria-hidden="true"></span>
```

아이콘은 `currentColor`를 따릅니다. 크기는 `--el-icon-size`로 지정합니다. 장식용이면 숨기고 아이콘만 있는 버튼에는 `aria-label`로 이름을 부여합니다.

## 속성과 크기

- data-icon-library는 생성기의 키입니다. data-name은 확장자를 제외한 SVG 파일명입니다. 매핑에 없으면 그림이 보이지 않습니다.
- data-size는 버튼 크기와 같은 이름을 사용합니다. 두 크기 설정을 생략하면 기존 기본값 1.15em을 사용합니다. md를 명시하면 16px입니다.
- 색상은 currentColor를 따릅니다. 단색 SVG는 마스크로 표시하며 다색 로고는 원본 이미지 또는 인라인 SVG를 사용합니다.

| data-size | 2xs | xs | sm | md | lg | xl |
| --- | --- | --- | --- | --- | --- | --- |
| 기본 크기 | 12px | 12px | 14px | 16px | 20px | 20px |

인라인 SVG는 바로 아래에 넣고 viewBox와 fill 또는 stroke를 지정합니다. 이때는 라이브러리 CSS와 이름 속성을 생략합니다.

```html
<span class="el-icon" data-size="xl" role="img" aria-label="완료">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <path d="m4 12 5 5L20 6"/>
  </svg>
</span>
```

## 접근성과 상태 변경

장식용은 aria-hidden="true", 의미가 있는 단독 그림은 role="img"와 aria-label을 씁니다. 클릭 동작은 감싸는 버튼이나 링크가 담당합니다. 아이콘 전용 버튼의 이름은 버튼에 둡니다. 상태에 따라 이름을 바꿀 때는 data-name과 접근 가능한 이름을 함께 바꿉니다. 별도 이벤트나 갱신 호출은 없습니다.

## 라이브러리 등록과 생성

1. assets/icons/library 아래에 SVG 폴더를 넣습니다. 예를 들어 project/System/save-line.svg의 카테고리는 System, 이름은 save-line입니다. 하위 폴더가 달라도 같은 라이브러리의 이름은 고유해야 합니다.
2. assets/utility/icon-generator.js의 libraries에 `project: { folder: 'project', selected: ['save-line'] }`을 등록합니다.
3. 저장소 루트에서 `node assets/utility/icon-generator.js`를 실행합니다. 패키지 설치가 필요 없습니다.
4. 폴더의 project.css와 project-selected.css, 공통 catalog.json을 SVG와 함께 커밋합니다. 서비스는 필요한 CSS와 참조 SVG만 상대 경로를 유지해 가져갑니다. catalog.json은 문서 검색용입니다.

[Icon System](../../docs/components/icon-system.html)에서 검색, 스타일 필터와 이름 복사를 확인하고 [Icon](../../docs/components/icon.html)에서 크기, 인라인 SVG, 두 테마에서의 색상 상속을 확인합니다.
