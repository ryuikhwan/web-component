# Button

README의 공통 스타일과 `button.css`를 연결합니다. 컴포넌트 JS나 초기화가 필요 없습니다.

```html
<button type="button" class="el-button">
  <span class="label">저장</span>
</button>
```

- 기본값은 `solid`, `primary`, `md`(`32px`), `rounded`입니다. 속성별 선택지는 [Button 문서](../../docs/components/button.html)에 있습니다.
- 보이는 글씨는 `<span class="label">`에 넣습니다. 아이콘만 있는 버튼은 `label`을 넣지 않고 `aria-label`로 이름을 줍니다.
- 폼 제출은 `type="submit"`으로 명시합니다. 일반 동작은 네이티브 `click` 이벤트로 처리합니다.
- `data-full-size`와 `data-loading`은 속성이 있으면 적용됩니다. 끄려면 속성을 제거하세요.
- 처리 중에는 업무 코드가 `data-loading`, `aria-busy="true"`, `disabled`를 함께 설정합니다. 완료나 실패 시 로딩 속성을 제거하고 원래의 비활성 조건을 다시 반영하세요. `data-loading` 단독으로는 클릭을 막지 않습니다.
- 아이콘만 표시할 때 버튼에 `aria-label`을 추가하고 장식 아이콘은 `aria-hidden="true"`로 설정합니다.
