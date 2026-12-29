# Loading

완료 시점을 알 수 없는 작업이 진행 중임을 표시합니다.

## 연결

공통 디자인 토큰은 `styles/foundation.css`로 연결합니다. 전역 스타일도 사용하려면 대신 `styles/global.css`를 연결합니다. MPA와 SPA 모두 그다음 `components/loading/loading.css` 또는 통합 `components/component.css`를 한 번 연결합니다. 일반 표시는 CSS로 동작합니다. spinner는 회전하는 고리, dots는 세 점, ring은 중심에서 퍼지는 파동입니다. 전체 화면 대화상자 명령이 없는 환경에서는 `components/loading/loading.js` 또는 `components/component.js`를 연결합니다.

```html
<span role="status"><span class="uix-loading" aria-hidden="true"></span> 불러오는 중</span>
```

| 속성 | 기본 | 지원 값 |
| --- | --- | --- |
| data-variant | spinner | spinner, dots, ring |
| data-size | md | 2xs, xs, sm, md, lg, xl 순으로 12, 14, 16, 20, 24, 32px |
| data-color | 부모 글자색 상속 | primary, brand, secondary, neutral, inverse, positive, negative, warning, informative |

버튼 안에서 크기를 생략하면 1em입니다. `--uix-loading-size`로 한 변의 길이를 직접 지정할 수 있습니다. 버튼의 `data-loading`이 있을 때만 버튼 안 로딩이 보입니다. 별도 이미지나 SVG가 필요하면 서비스에서 자체 마크업으로 구현합니다.

비동기 요청을 시작할 때 갱신 영역에 aria-busy="true"를 설정하고 영역 밖의 status에 진행 문구를 넣습니다. 완료와 실패 모두 표시를 제거하고 aria-busy를 해제합니다. 실패하면 원인과 재시도 방법을 안내합니다. 동작 줄이기를 켜면 세 모양 모두 정지합니다.

확인할 항목은 두 테마의 색상, 세 점의 순서, 동작 줄이기, 상태 문구 중복 여부와 버튼 복원입니다.

## RTL

RTL에서는 `dots`가 오른쪽부터 순서대로 움직입니다. 스피너와 링의 회전 방향은 같습니다.

## JavaScript API

일반 로딩은 CSS 전용입니다. 전체 화면은 네이티브 dialog의 `showModal()`과 `close()`를 사용합니다. 두 메서드는 값을 반환하지 않습니다. 별도 UIX 인스턴스가 없어 getInstance와 getOrCreateInstance는 null을 반환합니다.

AJAX로 추가한 dialog에도 고유한 id를 지정하세요. 명령을 지원하지 않는 브라우저에서는 loading.js의 위임 리스너가 처리합니다.

외부 작업의 성공·실패와 관계없이 finally에서 열린 대화상자를 닫으세요. 화면 이탈 시에는 요청을 중단하고 대화상자를 정리하세요.

네이티브 cancel 이벤트에서 취소 요청을 처리하고 close 이벤트에서 종료를 확인합니다. 취소된 작업에는 AbortController를 연결하세요.



```js
const dialog = document.querySelector('dialog.uix-loading-overlay')
const controller = new AbortController()
dialog.addEventListener('cancel', () => controller.abort(), { once: true })
dialog.showModal()
try {
  await fetch('/api/status', { signal: controller.signal })
} finally {
  if (dialog.open) dialog.close()
}
```

## 접근성 지침

- **진행 안내** ‘파일 업로드 중’처럼 작업을 밝히고 로딩 모양은 `aria-hidden="true"`로 중복 낭독을 막으세요. 갱신 영역 밖에 `role="status"`를 미리 두고 시작할 때 문구를 갱신합니다.
- **완료와 실패** 갱신하는 영역에 `aria-busy="true"`를 설정하세요. 성공과 실패 모두 처리가 끝나면 속성을 해제하고 진행 표시를 제거합니다. 상태 영역에 결과를 알리고 실패 시 재시도 방법을 제공합니다.
- **움직임과 포커스** 동작 줄이기 설정에서는 세 모양이 모두 정지합니다. 움직임 없이도 진행 상태가 전달되는지 확인하고 로딩 표시로 키보드 포커스를 옮기지 마세요.

## 전체 화면 표시

`dialog.uix-loading-overlay`를 `showModal()`로 열면 배경은 비활성화되고 스크롤은 잠깁니다. `open` 속성만 직접 설정하면 모달이 되지 않습니다. 명령 버튼에 `command="show-modal"`과 대화상자 ID를 가리키는 `commandfor`를 지정하세요. 선언형 명령 미지원 환경에는 통합 모듈 또는 loading.js를 연결합니다. 흐림 미지원 환경에서도 반투명 배경은 유지됩니다.

작업 상태는 이름이 있는 대화상자 안에서 알립니다. 취소와 Escape가 실제 요청 중단으로 이어지도록 처리하고 완료·실패·화면 이탈 시 열린 대화상자를 닫으세요. 닫은 뒤 원래 버튼으로 초점이 돌아오는지 확인하세요.
