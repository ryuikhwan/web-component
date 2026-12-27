# YOUI 작업 원칙

- 저장소 루트가 배포 루트다. 구조와 빠른 시작은 README.md를 따른다. 비어 있는 컴포넌트 폴더는 다음 구현을 위한 자리다.
- 기존 마크업과 data-* 계약을 우선한다. 컴포넌트마다 components/<name>/에 CSS, 필요한 JS, 한국어 명세를 두고 docs/components/<name>.html에 복사 가능한 예제를 둔다.
- MPA, SPA, 폐쇄망에서 빌드나 패키지 설치 없이 사용한다. 네이티브 HTML과 CSS를 우선하고 필요한 동작만 표준 JS로 구현한다. 동적 삽입과 속성 변경에 별도 초기화를 요구하지 않는다.
- 폼 제출, 포커스, 키보드 동작과 접근 가능한 이름을 유지한다. 상태별 기준 속성, 업무 코드가 관리할 값과 이벤트를 문서에 적는다.
- 기본 컨트롤 md는 32px이다. 길이 원본은 --static-size-*, 모션 시간은 fast, normal, slow 세 단계다. 동작 줄이기 설정을 존중한다.
- 색상 원본은 styles/color-palette.css의 테마별 OKLCH 100~1200과 고정색이다. styles/color-semantic.css는 단일 변수 참조만 사용한다. 컴포넌트는 역할 색상을 사용한다.
- 문서 공통 틀은 docs/docs.html, 메뉴와 순서는 docs/scripts/navigation.js에서 관리한다. 본문에 헤더, 탐색, 목차, 뷰어 도구 모음을 중복 작성하지 않는다. 예제는 HTML만 노출한다.
- 아이콘 CSS는 assets/utility/icon-generator.js로 재생성한다. 생성 파일을 수동으로 수정하지 않는다.
- 실제 HTTP 루트에서 320·390·1280px, 라이트와 다크, 키보드와 터치, 복사 원문, 리소스 오류를 확인한다. 사용자가 요청할 때만 푸시한다.
