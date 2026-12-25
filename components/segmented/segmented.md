# Segmented

여러 값 중 하나를 선택하는 네이티브 라디오 그룹입니다. 기간, 정렬, 보기 방식처럼 선택지가 적고 한 줄에 들어갈 때 사용합니다. 패널을 전환할 때는 [Tabs](../tabs/tabs.md)를 사용합니다.

## 파일과 최소 마크업

[미리보기](segmented.html)에서 두 모양, 여섯 크기, 폼 초기화 및 탭 조합을 확인할 수 있습니다. 저장소 루트 기준으로 다음 순서로 로드합니다. 아이콘을 사용하는 경우 `components/icon/icon.css`를 컴포넌트 스타일 앞에 추가합니다. 선택 이동 효과가 필요 없으면 스크립트를 생략할 수 있습니다.

```html
<link rel="stylesheet" href="styles/color.css">
<link rel="stylesheet" href="styles/token.css">
<link rel="stylesheet" href="styles/base.css">
<link rel="stylesheet" href="components/segmented/segmented.css">
<script src="components/segmented/segmented.js" defer></script>

<div class="el-segmented" role="radiogroup" aria-label="조회 기간">
  <label>
    <input type="radio" name="period" value="day" checked>
    <span class="label">일간</span>
  </label>
  <label>
    <input type="radio" name="period" value="week">
    <span class="label">주간</span>
  </label>
</div>
```

## 구조와 속성

- 각 직계 label 안에 radio 하나와 보이는 텍스트 `.label`을 둡니다. 장식용 `.el-icon`을 함께 쓸 수 있습니다. 링크나 다른 입력 요소를 넣지 않습니다.
- 그룹에 `aria-label` 또는 `aria-labelledby`로 이름을 제공합니다. 장식 아이콘과 SVG에는 `aria-hidden="true"`를 지정합니다.
- 같은 그룹은 동일한 `name`과 서로 다른 `value`를 사용합니다. **같은 폼에 있는 독립 그룹은 반드시 다른 name을 사용합니다.** 폼 밖의 그룹끼리도 마찬가지입니다. 탭이나 모달의 경계가 라디오 그룹을 분리하지 않습니다.

| 루트 속성 | 기본값 | 동작 |
|---|---|---|
| `data-variant` | `surface` | `surface`는 표면과 그림자, `soft`는 연한 배경, `solid`는 채운 배경, `outline`은 테두리로 선택 표시 |
| `data-color` | `neutral` | `neutral`, `primary`, `secondary`. `data-variant="solid" data-color="secondary"`는 선택 항목에 Button의 보조 액션과 같은 회색 배경과 전경색을 사용합니다. 다른 표현에서는 secondary가 기본 색상을 유지합니다. 표면형은 선택 글자, 나머지는 선택 배경 또는 테두리와 글자에 적용 |
| `data-shape` | `pill` | `rounded`는 버튼 크기에 대응하는 모서리 반경 사용 |
| `data-size` | `md` | 2xs, xs, sm, md, lg, xl 순으로 바깥 높이 20, 24, 28, 32, 36, 40px. 공통 토큰은 순서대로 s2, s3, s4, m, l1, l2 |
| `data-full-width` | 없음 | 컨테이너 전체 너비 사용 |
| `data-equal` | 없음 | 각 열을 동일 너비로 분할. 전체 너비 옵션과 조합 가능 |

불리언 옵션은 속성이 있으면 켜지고 제거하면 꺼집니다. 기본은 콘텐츠 너비이며 텍스트가 길면 한 줄로 줄입니다. 항목이 많거나 레이블 구분이 어려우면 다른 입력 방식을 선택합니다.

## 폼과 데이터

`checked` 속성은 초기값과 폼 재설정 시 기본값입니다. 현재 상태는 `input.checked`가 결정합니다. 초기 선택을 생략할 수 있으며 필수 그룹은 라디오에 `required`를 지정합니다. 개별 항목은 `disabled`, 전체는 부모 `fieldset disabled`로 비활성화합니다. 비활성 항목은 선택된 상태라도 폼 제출에서 제외됩니다.

```js
const group = document.querySelector(".el-segmented");
group.addEventListener("change", event => {
  console.log(event.target.value);
});
const week = group.querySelector('input[value="week"]');
week.checked = true;
const value = group.querySelector("input:checked")?.value ?? null;
```

사용자 선택은 표준 input과 change 이벤트로 받습니다. 외부에서 checked 프로퍼티를 설정하거나 폼을 초기화하면 스타일이 즉시 반영되며 사용자 변경 이벤트를 생성하지 않습니다. API 요청, 실패 시 이전 값 복구와 선택 항목 삭제 시 대체값 결정은 애플리케이션이 담당합니다. React·Vue에서는 안정적인 항목 키와 checked 또는 v-model을 이용합니다. 동적 추가와 교체에 초기화 호출은 필요 없습니다.

## 스타일과 검증

- 기본 그룹 배경은 `--color-neutral-soft`, 선택 배경은 `--color-surface-elevated`와 `--shadow-sm`을 사용합니다. 크기는 Button과 같은 `--el-size-*` 토큰을 사용합니다.
- Tab으로 진입하고 방향키로 선택하거나 Space로 현재 항목을 선택합니다. 비활성 항목은 건너뛰어야 합니다. 포인터와 터치로 레이블 전체를 누를 수 있습니다.
- 선택 배경은 CSS `:checked`로 표시합니다. JS는 입력 직전과 직후의 위치 차이만 애니메이션으로 보완합니다. 모션 감소, JS 미사용, 외부 데이터 갱신 시 즉시 표시합니다.
- 선택값 제출, 필수 검증, 폼 초기화, 동적 삽입, 다크 테마, 탭 내부 표시 및 형제 그룹 독립성을 확인합니다.
- 향후 Custom Element에서는 기본 슬롯에 네이티브 라벨과 라디오를 유지해 폼 소유권, 이벤트, 키보드 동작을 검증합니다.
