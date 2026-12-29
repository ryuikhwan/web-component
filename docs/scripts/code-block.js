const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const COLLAPSED_SIZE = 150

function parseHtml(source) {
  const tokens = source.trim().match(/<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>|[^<]+/g) || []
  const root = { type: 'root', children: [] }
  const stack = [root]

  for (const raw of tokens) {
    const token = raw.trim()
    if (!token) continue
    const parent = stack[stack.length - 1]
    if (token.startsWith('<!--')) {
      parent.children.push({ type: 'comment', value: token })
      continue
    }
    if (token.startsWith('</')) {
      if (stack.length > 1) stack.pop()
      continue
    }
    if (token.startsWith('<')) {
      const name = token.match(/^<\/?([a-zA-Z][\w:-]*)/)?.[1]?.toLowerCase()
      const selfClosing = token.endsWith('/>') || VOID_TAGS.has(name)
      const node = {
        type: 'element',
        name,
        open: token,
        close: selfClosing ? '' : `</${name}>`,
        children: []
      }
      parent.children.push(node)
      if (!selfClosing) stack.push(node)
      continue
    }
    parent.children.push({ type: 'text', value: token })
  }

  return root
}

function printNode(node, indent) {
  if (node.type === 'text' || node.type === 'comment') return indent + node.value
  if (!node.close) return indent + node.open
  if (!node.children.length) return indent + node.open + node.close
  const onlyText = node.children.every(child => child.type === 'text')
  if (onlyText) return indent + node.open + node.children.map(child => child.value).join('') + node.close
  return [
    indent + node.open,
    ...node.children.map(child => printNode(child, indent + '  ')),
    indent + node.close
  ].join('\n')
}

function formatHtml(source) {
  return parseHtml(source).children.map(child => printNode(child, '')).join('\n')
}

function highlight(code, source, language) {
  if (language !== 'HTML') {
    const parts = source.split(/('[^']*'|[\w-]+(?=:)|^node\b|[\w.-]+\.(?:svg|css|json|js)\b)/g)
    parts.forEach((part, index) => {
      if (index % 2 === 0) code.append(part)
      else {
        const token = document.createElement('span')
        token.className = part.startsWith("'") ? 'value' : part.includes('.') ? 'attr' : 'tag'
        token.textContent = part
        code.append(token)
      }
    })
    return
  }
  const parts = source.split(/(<!--[^]*?-->|<\/?[\w-]+|"[^"]*"|'[^']*'|[\w:-]+(?==)|\/?>)/g)
  for (const [i, part] of parts.entries()) {
    if (!part) continue
    if (i % 2 === 0) code.append(part)
    else {
      const token = document.createElement('span')
      token.className = /^["']/.test(part) ? 'value' : /^[\w:]/.test(part) ? 'attr' : 'tag'
      token.textContent = part
      code.append(token)
    }
  }
}

function renderCode(code, source, language = 'HTML') {
  const lines = source.split('\n')
  code.replaceChildren()
  lines.forEach((line, index) => {
    const row = document.createElement('span')
    row.className = 'docs-code-block__line'
    const number = document.createElement('span')
    number.className = 'docs-code-block__number'
    number.textContent = String(index + 1)
    const content = document.createElement('span')
    content.className = 'docs-code-block__content'
    highlight(content, line, language)
    row.append(number, content)
    code.append(row)
  })
}

function afterHeightTransition(pre, done) {
  let finished = false
  const finish = () => {
    if (finished) return
    finished = true
    pre.removeEventListener('transitionend', onEnd)
    done()
  }
  const onEnd = event => {
    if (event.target !== pre) return
    if (event.propertyName !== 'max-block-size' && event.propertyName !== 'max-height') return
    finish()
  }
  const duration = getComputedStyle(pre).transitionDuration
  if (duration === '0s') {
    finish()
    return
  }
  pre.addEventListener('transitionend', onEnd)
  const ms = duration.split(',').map(value => Number.parseFloat(value) * (value.includes('ms') ? 1 : 1000))
  setTimeout(finish, Math.max(...ms, 0) + 50)
}

function setupOverflow(block) {
  const code = block.querySelector('.docs-code-block__code')
  const pre = code.querySelector('pre')
  const more = code.querySelector('.docs-code-block__more')
  let animating = false
  let following = false
  let stickyTop = 0

  function visibleBounds() {
    const headerBottom = document.querySelector('.docs-header')?.getBoundingClientRect().bottom ?? 0
    return {
      top: headerBottom,
      bottom: window.innerHeight
    }
  }

  function updateFollow() {
    if (!following) return
    const codeRect = code.getBoundingClientRect()
    const view = visibleBounds()
    const gap = 12
    const btnH = more.offsetHeight
    const codeMin = codeRect.top + gap
    const codeMax = Math.max(codeMin, codeRect.bottom - btnH - gap)
    const viewMin = Math.max(codeMin, view.top + gap)
    const viewMax = Math.min(codeMax, view.bottom - btnH - gap)
    let top = Math.min(Math.max(stickyTop, codeMin), codeMax)
    if (viewMin <= viewMax) top = Math.min(Math.max(top, viewMin), viewMax)
    more.style.setProperty('--docs-code-block-more-top', `${Math.round(top - codeRect.top)}px`)
  }

  function startFollow() {
    following = true
    stickyTop = more.getBoundingClientRect().top
    more.classList.add('is-following')
    updateFollow()
    addEventListener('scroll', updateFollow, { passive: true })
    addEventListener('resize', updateFollow)
  }

  function stopFollow() {
    if (!following) return
    following = false
    more.classList.remove('is-following')
    more.style.removeProperty('--docs-code-block-more-top')
    removeEventListener('scroll', updateFollow)
    removeEventListener('resize', updateFollow)
  }

  function setMoreLabel(text) {
    const label = more.querySelector('.label')
    if (label) label.textContent = text
    else more.textContent = text
  }

  function measure() {
    if (code.classList.contains('is-expanded') || animating) return
    const overflowing = pre.scrollHeight > COLLAPSED_SIZE + 1
    code.classList.toggle('is-collapsed', overflowing)
    more.hidden = !overflowing
    setMoreLabel('더 보기')
    more.setAttribute('aria-expanded', overflowing ? 'false' : 'true')
  }

  more.addEventListener('click', () => {
    if (animating) return
    const expanded = !code.classList.contains('is-expanded')
    setMoreLabel(expanded ? '접기' : '더 보기')
    more.setAttribute('aria-expanded', String(expanded))

    if (expanded) {
      const collapsedHeight = pre.getBoundingClientRect().height
      code.classList.remove('is-collapsed')
      code.classList.add('is-expanded', 'is-animating')
      const fullHeight = pre.scrollHeight
      pre.style.maxBlockSize = collapsedHeight + 'px'
      animating = true
      requestAnimationFrame(() => {
        pre.style.maxBlockSize = fullHeight + 'px'
      })
      afterHeightTransition(pre, () => {
        pre.style.maxBlockSize = ''
        code.classList.remove('is-animating')
        animating = false
        startFollow()
      })
      return
    }

    stopFollow()
    const fullHeight = pre.getBoundingClientRect().height
    pre.style.maxBlockSize = fullHeight + 'px'
    code.classList.add('is-collapsed', 'is-animating')
    code.classList.remove('is-expanded')
    animating = true
    requestAnimationFrame(() => {
      pre.style.maxBlockSize = COLLAPSED_SIZE + 'px'
    })
    afterHeightTransition(pre, () => {
      pre.style.maxBlockSize = ''
      code.classList.remove('is-animating')
      animating = false
    })
  })

  measure()
  new ResizeObserver(measure).observe(pre)
  document.fonts?.ready.then(measure)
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
    if (!grip.hasPointerCapture(event.pointerId)) return
    const rect = track.getBoundingClientRect()
    const width = track.matches(':dir(rtl)') ? rect.right - event.clientX : event.clientX - rect.left
    setWidth(width + grip.offsetWidth / 2)
  })
  grip.addEventListener('keydown', event => {
    const step = track.matches(':dir(rtl)') ? -16 : 16
    const widths = { ArrowLeft: stage.offsetWidth - step, ArrowRight: stage.offsetWidth + step, Home: 0, End: track.clientWidth }
    if (!Object.hasOwn(widths, event.key)) return
    event.preventDefault()
    setWidth(widths[event.key])
  })
}

// 설치 안내의 코드는 실행하거나 재정렬하지 않고 원문 그대로 표시합니다.
// 연결선은 장식입니다. 줄 번호와 설명은 작은 화면과 보조 기술에서도 읽을 수 있습니다.
function connectStructure(figure, block) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('aria-hidden', 'true')
  figure.append(svg)
  const rows = block.querySelectorAll('.docs-code-block__content')
  const pairs = []
  for (const item of figure.querySelectorAll('li[data-line]')) {
    const row = rows[Number(item.dataset.line) - 1]
    if (!row) continue
    const number = document.createElement('span')
    number.textContent = item.dataset.line + '행'
    item.querySelector('strong').prepend(number)
    const path = document.createElementNS(svg.namespaceURI, 'path')
    svg.append(path)
    pairs.push({ row, item, path })
  }

  function draw() {
    const box = svg.getBoundingClientRect()
    if (!box.width) return
    const rtl = getComputedStyle(figure).direction === 'rtl'
    const gap = rtl ? -8 : 8
    for (const { row, item, path } of pairs) {
      const from = row.getBoundingClientRect()
      const to = item.getBoundingClientRect()
      const x = (rtl ? row.parentElement.getBoundingClientRect().left : from.right) - box.left + gap
      const y = from.top - box.top + from.height / 2
      const end = (rtl ? to.right : to.left) - box.left - gap
      const bottom = to.top - box.top + to.height / 2
      const bend = (x + end) / 2
      path.setAttribute('d', `M${x} ${y} C${bend} ${y} ${bend} ${bottom} ${end} ${bottom}`)
    }
  }

  const observer = new ResizeObserver(draw)
  observer.observe(figure)
  observer.observe(svg)
  for (const { row, item } of pairs) {
    observer.observe(row)
    observer.observe(item)
  }
  new MutationObserver(draw).observe(document.documentElement, {
    attributeFilter: ['dir'], subtree: true
  })
}

function mountSnippet(pre, template, enableCopy) {
  const source = pre.querySelector('code').textContent
  const language = pre.dataset.language || 'HTML'
  const block = document.createElement('div')
  block.className = 'docs-code-block docs-snippet'
  block.append(template.content.querySelector('.docs-code-block__source').cloneNode(true))
  block.querySelector('.docs-code-block__tab').textContent = language
  renderCode(block.querySelector('code'), source, language)
  pre.replaceWith(block)
  enableCopy(block.querySelector('.docs-code-block__toolbar button'), source, '코드 복사')
  const figure = block.closest('.docs-structure')
  if (figure) connectStructure(figure, block)
  else setupOverflow(block)
}

export function mountExamples(content, enableCopy) {
  const template = document.querySelector('#code-block')
  for (const pre of content.querySelectorAll(':is(.docs-block, .docs-structure) > pre:has(> code)')) {
    mountSnippet(pre, template, enableCopy)
  }
  for (const block of content.querySelectorAll('.docs-code-block:not(.docs-snippet)')) {
    const source = block.querySelector('pre code')?.textContent
    if (!source) continue
    const formatted = formatHtml(source)
    block.replaceChildren(template.content.cloneNode(true))
    const demo = block.querySelector('.docs-code-block__demo')
    demo.innerHTML = source
    for (const br of demo.querySelectorAll('br')) {
      const line = document.createElement('span')
      line.className = 'docs-code-block__break'
      line.setAttribute('aria-hidden', 'true')
      br.replaceWith(line)
    }
    renderCode(block.querySelector('code'), formatted)
    resizeStage(block.querySelector('.docs-code-block__stage'), block.querySelector('.docs-code-block__grip'))
    setupOverflow(block)
    const copy = block.querySelector('.docs-code-block__toolbar button')
    enableCopy(copy, formatted, '코드 복사')
  }
}
