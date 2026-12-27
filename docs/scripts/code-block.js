// 표시용 색상만 추가합니다. 복사는 원본 문자열을 그대로 사용합니다.
function highlight(code, source) {
  const parts = source.split(/(<!--[^]*?-->|<\/?[\w-]+|"[^"]*"|'[^']*'|[\w:-]+(?==)|\/?>)/g)
  for (const [i, part] of parts.entries()) {
    if (i % 2 === 0) code.append(part)
    else {
      const token = document.createElement('span')
      token.className = /^["']/.test(part) ? 'value' : /^[\w:]/.test(part) ? 'attr' : 'tag'
      token.textContent = part
      code.append(token)
    }
  }
}

function resizeStage(stage, grip) {
  const track = stage.parentElement
  function setWidth(width) {
    const max = track.clientWidth
    const min = Math.min(160, max)
    const value = Math.max(min, Math.min(max, Math.round(width)))
    stage.style.width = value === max ? '100%' : value + 'px'
    grip.setAttribute('aria-valuemin', min)
    grip.setAttribute('aria-valuemax', max)
    grip.setAttribute('aria-valuenow', value)
  }
  const observer = new ResizeObserver(() => setWidth(stage.offsetWidth))
  observer.observe(track)
  grip.addEventListener('pointerdown', event => {
    if (event.button === 0) grip.setPointerCapture(event.pointerId)
  })
  grip.addEventListener('pointermove', event => {
    if (grip.hasPointerCapture(event.pointerId)) setWidth(event.clientX - track.getBoundingClientRect().left + grip.offsetWidth / 2)
  })
  grip.addEventListener('keydown', event => {
    const widths = { ArrowLeft: stage.offsetWidth - 16, ArrowRight: stage.offsetWidth + 16, Home: 0, End: track.clientWidth }
    if (!Object.hasOwn(widths, event.key)) return
    event.preventDefault()
    setWidth(widths[event.key])
  })
}

export function mountExamples(content) {
  const template = document.querySelector('#code-block')
  for (const block of content.querySelectorAll('.docs-code-block')) {
    const source = block.querySelector('pre code')?.textContent
    if (!source) continue
    block.replaceChildren(template.content.cloneNode(true))
    block.querySelector('.docs-code-block__demo').innerHTML = source
    const code = block.querySelector('code')
    highlight(code, source)
    resizeStage(block.querySelector('.docs-code-block__stage'), block.querySelector('.docs-code-block__grip'))
    const copy = block.querySelector('.docs-code-block__toolbar button')
    const label = copy.querySelector('.label')
    let reset
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(source)
        label.textContent = '복사됨'
      } catch {
        const range = document.createRange()
        range.selectNodeContents(code)
        const selection = getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        label.textContent = '선택됨 · 직접 복사'
      }
      clearTimeout(reset)
      reset = setTimeout(() => { label.textContent = '코드 복사' }, 2200)
    })
  }
}
