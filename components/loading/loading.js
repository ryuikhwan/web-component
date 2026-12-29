// 선언형 대화상자 명령을 지원하지 않는 브라우저의 전체 화면 로딩 전용 대체 동작입니다.
if (typeof document !== 'undefined' && !('commandForElement' in HTMLButtonElement.prototype)) {
  document.addEventListener('click', event => {
    const button = event.target.closest('button[commandfor][command="show-modal"]')
    if (!button || event.defaultPrevented || button.disabled) return
    const dialog = document.getElementById(button.getAttribute('commandfor'))
    if (dialog?.matches('dialog.uix-loading-overlay:not([open])')) dialog.showModal()
  })
}
