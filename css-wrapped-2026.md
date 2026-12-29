# YOUI CSS Wrapped 2026 적용 지침

첨부 가이드의 33개 항목을 YOUI의 실제 사용처에 맞춰 검토했다. 아래 번호는 원문 4절 표의 순서다. 예제는 도입 후보이며 이 문서만으로 제품 스타일이 바뀌지 않는다.

**우선순위**는 모바일 메뉴와 툴팁의 기존 동작 검증 → 헤더 투명도 표현 개선 → 색상 견본에 텍스트가 필요할 때 대비색 적용 순이다. 기존 디자인 토큰과 접근성 동작을 유지한다.

## 1. 현재 코드에서 바로 확인할 항목

| 원문 | 위치 | 적용 기준과 확인 방법 |
| --- | --- | --- |
| 3. 스크롤 전파 | [문서 메뉴](docs/styles/docs.css)의 `#drawer`, [전체 화면 로딩](components/loading/loading.css)의 모달 처리 | 이미 `overscroll-behavior: contain`과 모달이 열릴 때의 문서 스크롤 제한을 함께 쓴다. 메뉴 맨 위·아래에서 계속 스크롤해도 본문 위치가 바뀌지 않아야 한다. 메뉴가 화면보다 짧을 때도 확인한다. 속성 지원만으로 모달의 스크롤 동작까지 판별할 수 없다. |
| 14. 앵커 위치와 변환 | [Tooltip CSS](../components/tooltip/tooltip.css), [Tooltip JS](../components/tooltip/tooltip.js) | 기본 앵커 배치와 미지원 시 중앙 배치를 유지한다. `position-anchor` 문법 지원은 변환된 요소 추적을 보장하지 않는다. 버튼의 부모에 `transform`을 적용한 뒤 스크롤·확대·화면 모서리에서 위치와 설명 가림을 확인한다. |

## 2. 다음 변경 때 사용할 수 있는 패턴

### 22. 헤더 배경의 투명도

[문서 헤더](styles/docs.css)의 불투명한 캔버스 색에 **88% 불투명도**를 적용한다. 기존 혼합식은 그대로 대체 경로로 쓸 수 있다. 원문의 `alpha(red / 50%)`에는 `from`이 빠져 있다.

```css
.docs-header {
  background-color: color-mix(in srgb, var(--color-bg-canvas) 88%, transparent);
}

@supports (color: alpha(from red / 50%)) {
  .docs-header {
    background-color: alpha(from var(--color-bg-canvas) / 88%);
  }
}
```

기존 색에 알파가 있으면 두 표현의 결과가 달라질 수 있다. 예를 들어 불투명도 50%인 색을 투명색과 88% 비율로 섞으면 44%가 되지만 위 함수는 88%로 지정한다. [Loading](../components/loading/loading.css)의 `currentColor` 트랙에는 일괄 치환하지 않는다.

### 18. 색상 견본 위의 짧은 문자

[색상표 생성 코드](docs/scripts/docs.js)의 `preview()`는 현재 빈 견본을 만든다. 향후 불투명한 색상 견본에 ‘Aa’를 표시할 때만 다음 규칙을 사용한다. 기본 상태에서는 견본 바깥의 설명으로 색상을 식별한다.

```css
@supports (color: contrast-color(white)) {
  .docs-sample[data-kind="color"][data-opaque]::after {
    content: "Aa";
    color: contrast-color(var(--sample));
  }
}
```

`data-opaque`는 새로 제안하는 표시다. 두 테마 모두에서 실제 배경이 단색이고 불투명할 때만 부여한다. 견본은 장식용이므로 색상 이름과 값은 계속 표의 텍스트로 제공한다. 검정과 흰색 중 하나를 선택해도 실제 배경과의 대비를 따로 측정한다. Button·Badge·Tooltip은 [시맨틱 색상](../styles/color-semantic.css)의 `on-solid`를 유지한다.

### 26. 테마별 이미지

현재 [테마 전환 코드](docs/scripts/appearance.js)는 사용자가 선택한 테마와 `color-scheme`을 함께 갱신한다. 향후 밝은 이미지와 어두운 이미지가 따로 있는 장식에만 적용한다. 아래 클래스와 파일명은 예시다.

```css
.docs-illustration {
  background-image: url("light.svg");
}

[data-mode="dark"] .docs-illustration {
  background-image: url("dark.svg");
}

@supports (background-image: light-dark(url("a"), url("b"))) {
  [data-mode] .docs-illustration {
    background-image: light-dark(url("light.svg"), url("dark.svg"));
  }
}
```

색상용 `light-dark()` 지원과 이미지 지원은 별개다. 운영체제와 문서 테마를 반대로 설정해 확인한다. 의미 있는 이미지는 대체 텍스트를 제공하는 HTML로 유지한다.

## 3. 브라우저 지원과 도입 판단

[MDN Browser Compatibility Data 8.1.14](https://www.npmjs.com/package/@mdn/browser-compat-data/v/8.1.14) 기준이다. 표는 해당 문법의 지원 시작 버전이며 Preview는 정식 지원으로 세지 않는다. 각 엔진의 실제 렌더링과 보조 기술 동작은 별도 검증한다.

| 문법 | Chrome | Edge | Firefox | Safari / iOS | YOUI 판단 |
| --- | ---: | ---: | ---: | ---: | --- |
| `position-area` | 129 | 129 | 147 | 26 | 기본 배치에 사용 중 |
| `contrast-color()` | 147 | 147 | 146 | 26 | 견본에 한정 |
| `alpha(from …)` | 152 | 152 | 155 | 27 | 헤더 후보 |
| 이미지 `light-dark()` | 150 | 150 | 150 | 27 | 테마 이미지가 생기면 적용 |
| 24. `margin-trim` | 155 | 155 | Preview | 16.4 | 문서 블록은 기존 여백 유지 |
| 21. `flex-wrap: balance` | 150 | 150 | 미지원 | 미지원 | 기존 `wrap` 유지 |
| 19. `row-rule` | 149 | 149 | 미지원 | 미지원 | 기존 구분선 유지 |

[예제 영역](styles/code-block.css)은 명시적으로 행을 나누는 예제가 있다. 균형 줄바꿈을 전체에 적용하면 색상별 비교가 어려워질 수 있다. [아이콘 검색 필터](styles/docs.css)에서 마지막 줄에 버튼만 남는 문제가 재현될 때만 아래 분기를 시험한다.

```css
.docs-filters {
  flex-wrap: wrap;
}

@supports (flex-wrap: balance) {
  .docs-filters {
    flex-wrap: balance;
  }
}
```

## 4. 나머지 25개 항목을 다시 검토할 시점

| 원문 항목 | 검토 조건과 기본 동작 |
| --- | --- |
| 1. `focusgroup`, 2. Customizable Select Listbox | 복합 입력을 만들 때 검토한다. 일반 버튼은 기본 탭 순서를 유지하고 선택 목록은 네이티브 `select`부터 시작한다. `appearance: base-select` 감지만으로 다중 선택 키보드 동작을 판단하지 않는다. |
| 4. 스크롤 트리거, 5. 스크롤 방향, 8. 타임라인 범위 | 스크롤 연출이 없어도 내용과 목차가 보여야 한다. 동작 줄이기 환경에서 연출을 끄고 현재 목차 표시 코드는 유지한다. |
| 6. 요소별 View Transitions, 7. CSSPseudoElement, 27. AnimationEvent.animation | 요소 단위 전환이나 애니메이션 제어가 필요할 때 해당 객체의 메서드·속성을 JS로 감지한다. 완료·실패 처리는 애니메이션 이벤트 없이도 끝나야 한다. |
| 9. 축 잠금, 10. 스크롤 마커 그룹, 13. 단일 축 스크롤 | 캐러셀 도입 시 검토한다. 기본 스크롤과 이름 있는 이전·다음 버튼을 제공하고 터치로 페이지를 벗어날 수 있는지 확인한다. |
| 11. `:navigation-source`, 12. 미디어 상태 선택자 | 현재 링크의 `aria-current`를 유지한다. 미디어 도입 시 `@supports selector(:playing)` 등 상태별로 검사하고 기본 재생 컨트롤을 남긴다. |
| 15. 다단 줄바꿈, 16. `text-scale`, 20. `text-fit` | 긴 한국어 문구와 확대 시 줄바꿈을 우선한다. 메타 태그의 효과는 CSS 조건문으로 확인할 수 없다. |
| 17. `border-shape`, 29. `random()` | 장식에만 검토한다. 기존 반경과 Loading의 일정한 점 순서를 유지한다. |
| 23. 반응형 iframe, 28. OpaqueRange | 현재 예제는 문서 안에 렌더링한다. 외부 프레임이나 입력 편집기가 생기면 각각 높이 동기화와 기본 텍스트 선택부터 검증한다. |
| 25. `at-rule()`·`named-feature()`, 30. `revert-rule` | 기본값을 먼저 선언하고 지원되는 분기에서만 덮어쓴다. 새 감지 문법 자체가 미지원이어도 기본 규칙은 남아야 한다. |
| 31. 순서 외 스트리밍, 32. HTML 삽입·스트리밍 API, 33. HTML-in-Canvas | 현재 정적 문서 로딩과 로고 렌더링을 유지한다. HTML·JS 기능은 CSS로 감지하지 않는다. 외부 입력은 신뢰하지 않고 조작 요소와 접근 가능한 이름은 DOM에 둔다. |

## 5. 적용 전 점검

1. [MDN 기능 쿼리](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@supports)와 [Baseline](https://web.dev/baseline)에서 필요한 값과 하위 기능까지 다시 확인한다. CSS 변수만 넣은 조건은 실제 함수 지원을 판별하기 어려우므로 검사용 리터럴을 쓴다.
2. 개발자 도구에서 개선 규칙을 끄고 기본 화면을 확인한다. 이후 지원 브라우저에서 규칙을 켜고 결과를 비교한다. 문법 인식만으로 실제 동작을 보장할 수 없다.
3. 320·390·1280px, 양쪽 테마, 키보드와 터치, 확대, 강제 색상과 동작 줄이기를 확인한다. 일반 텍스트 대비는 4.5:1 이상, 의미 있는 아이콘과 조작 경계는 3:1 이상을 확인한다.
4. 실제 도입한 기능과 대체 동작을 해당 컴포넌트의 명세와 문서에 기록한다. 모의 검사와 실기 확인을 구분한다.
