# Icon

등록한 라이브러리의 아이콘을 표시합니다. `data-name`은 확장자를 제외한 SVG 파일명입니다. Origin 라이브러리를 쓰면 `assets/icons/library/origin/origin-selected.css`를 연결하고, 그 매핑에 있는 이름만 표시됩니다.

## 연결과 사용

공통 스타일은 `styles/token.css`, `styles/base.css`, `styles/color-semantic.css`, `styles/theme.css` 순서로 연결합니다. 그다음 `components/icon/icon.css` 또는 `components/component.css`와 해당 라이브러리의 매핑 CSS를 연결합니다. 매핑이 참조하는 SVG 폴더의 상대 경로를 유지하세요. 표시용 JS나 초기화는 필요 없습니다.

```html
<span class="el-icon" data-icon-library="origin" data-name="search-line" aria-hidden="true"></span>
```

- `data-icon-library`는 등록 키입니다.
- `data-name`은 확장자를 제외한 파일명입니다. 선택 매핑에 없는 이름은 표시되지 않습니다.
- `data-size`를 생략하면 글자 크기에 비례해 1.15em으로 표시합니다. 기본 색상은 부모의 currentColor를 따릅니다.
- `data-color`로 primary, brand, secondary, neutral, inverse, positive, negative, warning, informative 중 하나를 지정합니다. 인라인 SVG의 fill 또는 stroke에는 currentColor를 사용하세요.

| data-size | 2xs | xs | sm | md | lg | xl |
| --- | --- | --- | --- | --- | --- | --- |
| 크기 | 12px | 12px | 14px | 16px | 20px | 20px |

## 접근성과 상태 변경

장식 아이콘은 aria-hidden="true"로 숨깁니다. 의미가 있는 단독 그림은 role="img"와 aria-label을 사용하고, 아이콘 전용 버튼의 이름은 버튼에 둡니다. 상태에 따라 data-name과 접근 가능한 이름을 함께 변경합니다. 크기별 출력과 색상 상속을 확인합니다.

## 브라우저별 표시 방식

강제 색상 모드에서 마스크 아이콘은 시스템 글자색 `CanvasText`로 표시합니다. `@supports`로 `forced-color-adjust: preserve-parent-color` 지원을 확인하면 부모의 글자색을 따릅니다. 인라인 SVG에는 이 처리를 적용하지 않습니다.

## RTL

뒤로 가기처럼 방향에 따라 의미가 바뀌는 아이콘에만 `data-mirror`를 붙이세요. RTL에서 좌우를 반전합니다. 검색, 로고, 재생 아이콘은 기본 모양을 유지합니다.

## 접근성 지침

- **장식과 정보** 옆 문구와 의미가 같으면 `aria-hidden="true"`로 중복 낭독을 막으세요. 아이콘만으로 정보를 전달하면 `role="img"`와 `aria-label="알림"`처럼 의미를 담은 이름을 제공합니다.
- **조작과 이름** 클릭 동작은 아이콘을 감싼 버튼이나 링크에 연결하세요. 조작 요소에 이름을 주고 내부 아이콘은 숨겨, 포커스가 한 번만 멈추고 이름이 한 번만 읽히게 합니다.
- **식별 가능성** 의미를 전달하는 아이콘은 인접한 배경과 `3:1` 이상의 대비를 확보하세요. 두 테마와 강제 색상 모드에서 모양을 구분할 수 있는지 확인합니다.
