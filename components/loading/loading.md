# Loading

MPA와 SPA 모두 공통 스타일 다음에 `components/loading/loading.css` 또는 통합 `components/component.css`를 한 번 연결합니다. JS 초기화와 전용 이벤트는 없습니다.

```html
<span role="status"><span class="el-loading" aria-hidden="true"></span> 불러오는 중</span>
```

| 속성 | 기본 | 지원 값 |
| --- | --- | --- |
| data-variant | spinner | spinner, dots, ring |
| data-size | md | 2xs, xs, sm, md, lg, xl 순으로 12, 14, 16, 20, 24, 32px |
| data-color | 부모 글자색 상속 | primary, brand, secondary, neutral, inverse, positive, negative, warning, informative |

버튼 안에서 크기를 생략하면 1em입니다. [Button](../button/button.md)의 data-loading으로 표시를 제어합니다. 별도 이미지나 SVG가 필요하면 서비스에서 자체 마크업으로 구현합니다.

비동기 요청을 시작할 때 갱신 영역에 aria-busy="true"를 설정하고 영역 밖의 status에 진행 문구를 넣습니다. 완료와 실패 모두 표시를 제거하고 aria-busy를 해제합니다. 실패하면 원인과 재시도 방법을 안내합니다. 동작 줄이기를 켜면 세 모양 모두 정지합니다.

확인할 항목은 두 테마의 색상, 세 점의 순서, 동작 줄이기, 상태 문구 중복 여부와 버튼 복원입니다.

## RTL

RTL에서는 `dots`가 오른쪽부터 순서대로 움직입니다. 스피너와 링의 회전 방향은 같습니다.

## 접근성 지침

- **진행 안내** ‘파일 업로드 중’처럼 작업을 밝히고 로딩 모양은 `aria-hidden="true"`로 중복 낭독을 막으세요. 갱신 영역 밖에 `role="status"`를 미리 두고 시작할 때 문구를 갱신합니다.
- **완료와 실패** 갱신하는 영역에 `aria-busy="true"`를 설정하세요. 성공과 실패 모두 처리가 끝나면 속성을 해제하고 진행 표시를 제거합니다. 상태 영역에 결과를 알리고 실패 시 재시도 방법을 제공합니다.
- **움직임과 포커스** 동작 줄이기 설정에서는 세 모양이 모두 정지합니다. 움직임 없이도 진행 상태가 전달되는지 확인하고 로딩 표시로 키보드 포커스를 옮기지 마세요.
