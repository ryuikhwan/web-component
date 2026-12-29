import { getInstance } from '../../components/core/lifecycle.js'
import { setupDrawer } from './docs-header.js'
import { navigation, defaultPage } from './navigation.js'
import { mountExamples } from './code-block.js'

const content = document.querySelector('.docs-content')
const toc = document.querySelector('.docs-toc')
const list = document.querySelector('.docs-toc__list')
const page = new URLSearchParams(location.search).get('page') || defaultPage

function append(parent, tag, className, text) {
  const node = document.createElement(tag)
  node.className = className
  node.textContent = text
  parent.append(node)
  return node
}

function createNavigation() {
  const nav = document.createElement('nav')
  nav.className = 'docs-nav'
  nav.setAttribute('aria-label', '컴포넌트')
  for (const [group, entries] of Object.entries(navigation)) {
    if (!entries.length) continue
    const label = append(nav, 'span', 'docs-label', group)
    const count = append(label, 'span', 'uix-badge', String(entries.length))
    count.dataset.type = 'count'
    count.dataset.size = '2xs'
    count.dataset.shape = 'pill'
    count.dataset.color = 'neutral'
    for (const [id, name, hasSpec] of entries) {
      const link = append(nav, 'a', 'docs-nav__item', name)
      link.href = '?page=' + encodeURIComponent(id)
      if (page === id) {
        currentPage = { group, name, hasSpec }
        link.setAttribute('aria-current', 'page')
      }
    }
  }

  return nav
}

let currentPage
const nav = createNavigation()
setupDrawer(nav, toc)

function describeHeading(heading) {
  const text = heading.dataset.description
  if (!text) return
  heading.lang = 'en'
  if (!HTMLElement.prototype.showPopover) {
    append(heading, 'span', 'docs-heading-description', text).lang = 'ko'
    return
  }

  const title = heading.textContent
  const root = document.createElement('span')
  root.className = 'uix-tooltip docs-heading-hint'
  root.dataset.position = 'right'
  root.dataset.arrow = ''
  const trigger = append(root, 'button', 'uix-button', '')
  trigger.type = 'button'
  trigger.dataset.variant = 'text'
  trigger.dataset.color = 'neutral'
  append(trigger, 'span', 'label', title)
  const hint = append(root, 'span', 'content', text)
  hint.lang = 'ko'
  hint.setAttribute('role', 'tooltip')
  hint.setAttribute('popover', 'hint')
  heading.replaceChildren(root)
  // 터치와 버튼 클릭 시 자동으로 초점을 옮기지 않는 브라우저도 지원합니다.
  trigger.addEventListener('click', () => {
    trigger.focus({ preventScroll: true })
    getInstance(root)?.open()
  })
}

function buildToc() {
  const headings = [...content.querySelectorAll('h2, h3:not(.docs-icon-title)')]
    .filter(heading => !heading.closest('.docs-code-block__demo'))
  const links = headings.map((heading, i) => {
    heading.id ||= 'section-' + i
    const link = append(list, 'a', 'docs-toc__link', heading.textContent)
    link.classList.toggle('docs-toc__link--sub', heading.matches('h3'))
    link.href = '#' + encodeURIComponent(heading.id)
    if (heading.dataset.description) {
      link.lang = 'en'
      describeHeading(heading)
    }
    heading.tabIndex = -1
    return link
  })
  toc.hidden = !links.length
  if (links.length) {
    const jump = document.querySelector('#toc-jump')
    jump.hidden = false
    jump.addEventListener('click', () => {
      const link = list.querySelector('[aria-current]') || links.find(item => !item.hidden) || links[0]
      link.focus({ preventScroll: true })
      link.scrollIntoView({ block: 'center' })
    })
  }
  const header = document.querySelector('.docs-header')
  let active
  function update() {
    const top = header.offsetHeight + 32
    const visible = []
    headings.forEach((h, i) => {
      links[i].hidden = Boolean(h.closest('.docs-tabs > .content > [hidden]'))
      if (!links[i].hidden) visible.push(i)
    })
    let index = visible[0]
    visible.forEach(i => {
      if (headings[i].getBoundingClientRect().top <= top) index = i
    })
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) index = visible.at(-1)
    if (active === links[index]) return
    active?.removeAttribute('aria-current')
    active = links[index]
    active?.setAttribute('aria-current', 'location')
    if (active && toc.parentElement.matches('.docs-layout')) {
      const bounds = active.getBoundingClientRect()
      const panel = toc.getBoundingClientRect()
      if (bounds.top < panel.top) toc.scrollTop += bounds.top - panel.top
      if (bounds.bottom > panel.bottom) toc.scrollTop += bounds.bottom - panel.bottom
    }
  }
  let scheduled = false
  addEventListener('scroll', () => {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(() => {
      scheduled = false
      update()
    })
  }, { passive: true })
  addEventListener('resize', update)
  const find = hash => hash === '#script' ? content.querySelector('.docs-block#script') : headings.find(h => '#' + encodeURIComponent(h.id) === hash)
  const target = find(location.hash)
  const tabs = content.querySelector(':scope > .docs-tabs')
  if (tabs) {
    function reveal(heading) {
      const panel = heading?.closest('.docs-tabs > .content > [role="tabpanel"]')
      if (!panel?.hidden) return false
      tabs.querySelector(':scope > .list > [aria-controls="' + CSS.escape(panel.id) + '"]')?.click()
      return !panel.hidden
    }
    tabs.addEventListener('tab:change', update)
    // 같은 해시를 다시 눌러도 숨겨진 패널을 엽니다.
    content.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]')
      if (link && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) reveal(find(link.hash))
    })
    addEventListener('hashchange', () => {
      const heading = find(location.hash)
      if (reveal(heading)) heading.scrollIntoView()
    })
    reveal(target)
  }
  target?.scrollIntoView()
  update()
}

// CSSOM에서 실제 선언을 읽고 활성 테마의 계산값을 함께 표시합니다.
const tokenSections = [
  ['static-size', 'Static Size', '다른 크기 토큰이 참조하는 rem 원본입니다. 컴포넌트에는 용도가 맞는 역할 변수를 우선합니다.'],
  ['layout', 'Layout', '페이지 여백과 섹션, 컴포넌트 사이의 간격입니다.'],
  ['control', 'Control Size', '버튼과 입력 요소의 높이 기준입니다. 기본 md는 --control-height-md를 사용합니다.'],
  ['space', 'Spacing', ['패딩과 요소 사이의 간격을 지정합니다.', '숫자는 루트 글자 크기 16px을 기준으로 합니다.', '공통 레이아웃에는 용도별 변수를 먼저 사용하세요.']],
  ['radius', 'Radius', '버튼과 카드의 border-radius에 적용합니다. full은 양 끝을 둥글게 만듭니다.'],
  ['stroke', 'Stroke', '테두리 두께입니다. 색상은 시맨틱 stroke 변수를 함께 사용합니다.'],
  ['focus', 'Focus', '키보드 포커스 윤곽선의 두께와 요소에서 떨어진 거리입니다.'],
  ['opacity', 'Opacity', '요소 전체의 투명도를 조정합니다. 실제 비활성화에는 disabled도 필요합니다.'],
  ['shadow', 'Shadow', '표면의 깊이를 나타내는 box-shadow 값입니다. 테마에 따라 그림자 색도 바뀝니다.'],
  ['z', 'Z-Index', '같은 쌓임 맥락 안에서 앞뒤 순서를 정합니다. 브라우저 최상위 레이어에는 적용되지 않습니다.'],
  ['duration', 'Duration', '색 변화, 일반 동작, 큰 영역 전환 순으로 선택하세요. 동작 줄이기 설정에서는 모두 0ms가 됩니다.'],
  ['ease', 'Easing', '전환 속도의 변화를 정합니다. 아래 막대의 처음부터 끝까지 기본 전환 시간(--duration-normal)으로 이동합니다. 미리보기에 포인터를 올리거나 복사 버튼에 초점을 맞춰 보세요.'],
]

const typeSections = [
  ['font-size', 'Font Size', '기본 본문은 14px입니다. 숫자 값과 역할별 크기를 함께 확인하세요.'],
  ['typo-display', 'Display', '페이지 대표 문구와 큰 제목에 사용합니다. 조합 변수는 font 속성에 그대로 넣으세요.'],
  ['typo-heading', 'Heading', '문서 섹션과 카드 제목에 사용합니다. 제목 단계는 HTML 구조에 맞춰 정하세요.'],
  ['typo-body', 'Body', '설명과 긴 본문에 사용합니다. compact는 공간이 좁은 목록에 적합합니다.'],
  ['typo-label', 'Label', '버튼과 입력 항목을 식별하는 짧은 문구입니다.'],
  ['typo-caption', 'Caption', '날짜와 단위처럼 내용을 보충하는 작은 문구에 적용합니다.'],
  ['font-family', 'Font Family', '첫 번째 글꼴을 불러오지 못하면 뒤에 적힌 글꼴을 순서대로 사용합니다.'],
  ['font-weight', 'Font Weight', '기본 본문부터 강조 문구까지 필요한 굵기를 선택하세요.'],
  ['line-height', 'Line Height', '단위 없는 배수입니다. 글자 크기가 바뀌어도 줄 간격 비율이 유지됩니다.']
]

const colorRoles = {
  static: '테마와 관계없이 유지할 흰색과 검정입니다. 이미지 위 문구처럼 배경이 고정된 곳에서 사용하세요.',
  bg: '페이지 바탕과 선택·비활성 영역의 배경입니다. overlay는 화면 위에 겹치는 반투명 배경입니다.',
  surface: '카드와 패널처럼 바탕 위에 놓이는 면입니다. recessed는 안쪽 영역, elevated는 떠 있는 영역에 사용합니다.',
  fg: '본문, 보조 문구와 아이콘의 전경색입니다. disabled는 조작할 수 없는 요소에만 적용합니다.',
  stroke: '경계선과 포커스 표시입니다. 장식용 구분선과 조작 영역의 테두리를 구분하세요.',
  inverse: '밝은 화면에서는 어두운 색, 어두운 화면에서는 밝은 색으로 강조합니다.',
  neutral: '색상 의미를 부여하지 않는 기본 컨트롤에 사용합니다. 테마에 맞춰 명암이 바뀝니다.',
  brand: '프로젝트의 대표 색상입니다. 현재 오렌지 팔레트를 사용합니다.',
  primary: '저장과 제출처럼 화면에서 우선하는 동작입니다. 현재 퍼플 팔레트를 사용합니다.',
  secondary: '주요 동작과 구분해야 하는 두 번째 강조색입니다.',
  positive: '작업 성공이나 정상 상태를 나타냅니다. 결과를 설명하는 문구를 함께 제공하세요.',
  negative: '오류와 삭제처럼 주의가 필요한 동작에 사용합니다.',
  warning: '진행하기 전에 확인해야 하는 조건이나 경고에 사용합니다.',
  informative: '오류나 성공과 구분되는 일반 안내에 사용합니다.',
  shadow: '그림자를 구성하는 외곽선과 빛의 농도입니다. 일반적인 표면에는 shadow 조합 토큰을 사용하세요.'
}

function variables(sheet) {
  const names = new Set()
  for (const rule of sheet.cssRules) {
    if (!rule.style) continue
    for (const key of rule.style) if (key.startsWith('--')) names.add(key)
  }
  return [...names]
}

// 문서 도구의 설명과 복사 결과에 같은 Tooltip을 사용합니다.
function addHint(button, text) {
  const cell = button.parentElement.closest('.docs-icon-cell')
  const root = cell || document.createElement('div')
  if (!cell) {
    button.before(root)
    root.append(button)
  }
  root.classList.add('uix-tooltip', 'docs-hint-trigger')
  root.dataset.size = 'sm'
  root.dataset.arrow = ''
  const hint = append(root, 'div', 'content', text)
  hint.setAttribute('popover', 'hint')
  hint.setAttribute('role', 'tooltip')
  return hint
}

const live = append(document.body, 'span', 'uix-visually-hidden', '')
live.setAttribute('role', 'status')
const resets = new WeakMap()

function showCopyResult(button, message) {
  live.textContent = message
  const hint = button.parentElement.querySelector(':scope > .content')
  if (!hint?.isConnected || !hint.showPopover) return
  clearTimeout(resets.get(button))
  const original = button.dataset.hint
  hint.textContent = message
  if (!hint.matches(':popover-open')) hint.showPopover()
  resets.set(button, setTimeout(() => {
    if (!hint.isConnected) return
    hint.textContent = original
    if (!button.matches(':hover, :focus-visible') && hint.matches(':popover-open')) hint.hidePopover()
  }, 1600))
}

function enableCopy(button, value, hint) {
  button.dataset.copy = value
  button.dataset.hint = hint
  addHint(button, hint)
}

function copyButton(parent, label, value) {
  const button = append(parent, 'button', 'docs-copy', '')
  button.type = 'button'
  button.setAttribute('aria-label', label + ' 복사')
  if (parent.classList.contains('docs-icon-cell')) {
    append(button, 'span', 'label', label)
    button.dataset.copy = value
  } else {
    append(button, 'code', 'docs-code', label)
    enableCopy(button, value, '변수 복사')
  }
  return button
}

content.addEventListener('click', async event => {
  const button = event.target.closest('button[data-copy]')
  if (!button) return
  const value = button.dataset.copy
  try {
    await navigator.clipboard.writeText(value)
  } catch {
    // 클립보드 접근이 제한된 사내 HTTP 환경에서는 직접 복사할 원문을 선택합니다.
    const source = button.closest('.docs-code-block__toolbar')?.parentElement.querySelector('pre code')
    if (source) {
      const range = document.createRange()
      range.selectNodeContents(source)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      showCopyResult(button, '선택됨 · 직접 복사')
      return
    }
    window.prompt('아래 내용을 복사하세요.', value)
    return
  }
  showCopyResult(button, '복사됨')
})

function preview(cell, key, kind) {
  const track = ['opacity', 'duration', 'ease'].includes(kind)
    ? append(cell, 'span', kind === 'opacity' ? 'docs-checker' : 'docs-track', '')
    : cell
  const sample = append(track, 'span', 'docs-sample', '')
  sample.setAttribute('aria-hidden', 'true')
  sample.style.setProperty('--sample', 'var(' + key + ')')
  sample.dataset.kind = kind
  if (kind === 'color') sample.classList.add('docs-color-block')
  if (/^(typo-|font-|line-height)/.test(kind)) {
    sample.textContent = kind === 'line-height' ? '가나다 Aa\n두 번째 줄' : '가나다 Aa'
    sample.dataset.kind = 'type'
    sample.style.setProperty(kind.startsWith('typo-') ? 'font' : kind, 'var(' + key + ')')
  } else if (kind === 'z') {
    sample.textContent = key.slice(4)
  } else if (key === '--focus-ring-offset') {
    sample.dataset.kind = 'offset'
  }
}

function referenceTable(parent, keys, kind, title) {
  const wrapper = append(parent, 'div', 'docs-table', '')
  const table = append(wrapper, 'table', '', '')
  table.setAttribute('aria-label', title)
  const head = table.createTHead().insertRow()
  for (const label of ['미리보기', 'Name', 'Value']) append(head, 'th', '', label).scope = 'col'
  const body = table.createTBody()
  for (const key of keys) {
    const row = body.insertRow()
    preview(row.insertCell(), key, kind)
    const name = append(row, 'th', '', '')
    name.scope = 'row'
    copyButton(name, key, 'var(' + key + ')')
    append(row.insertCell(), 'code', 'docs-value', '').dataset.value = key
  }
}

function renderReference(container) {
  const section = container.dataset.reference
  const globalSheet = document.querySelector('link[href="../styles/global.css"]').sheet
  const imported = (source, name) => [...source.cssRules].find(rule =>
    rule.type === CSSRule.IMPORT_RULE && rule.href.endsWith(name + '.css')
  ).styleSheet
  const sheet = name => imported(imported(globalSheet, 'foundation'), name)
  function describe(parent, className, text, tag = 'p') {
    const paragraph = append(parent, tag, className, '')
    const parts = text.split(/(var\(--[^)]+\)|--[a-z0-9-]+|data-[a-z-]+|[0-9.]+(?:px|ms)|on-solid|solid|disabled|border-radius|box-shadow|z-index)/g)
    parts.forEach((part, index) => {
      if (index % 2) append(paragraph, 'code', 'docs-code', part)
      else paragraph.append(part)
    })
  }
  describe(container, 'docs-hint', '토큰 이름을 누르면 CSS에 사용할 var(--변수명)이 복사됩니다.')
  function group(id, title, desc, level = 'h2') {
    const block = append(container, 'section', 'docs-block', '')
    const heading = append(block, level, 'docs-heading', title)
    heading.id = id
    const summary = Array.isArray(desc) ? desc[0] : desc
    heading.dataset.description = summary?.split(/(?<=다\.) /)[0] || '이 색상 계열의 단계별 값과 토큰입니다.'
    if (Array.isArray(desc)) {
      const list = append(block, 'ul', 'docs-content-list', '')
      for (const item of desc) describe(list, '', item, 'li')
    } else if (desc) {
      describe(block, 'docs-desc', desc)
    }
    return block
  }
  if (section === 'color') {
    const semantic = sheet('color-semantic')
    const palette = [...semantic.cssRules].find(rule => rule.type === CSSRule.IMPORT_RULE).styleSheet
    for (const [prefix, source, title, desc] of [
      ['color', semantic, 'Semantic Color', '컴포넌트에서 쓰는 역할별 색입니다. solid 배경에는 같은 역할의 on-solid 글자색을 조합하세요.'],
      ['palette', palette, 'Palette', '100부터 1200까지 라이트에서는 어두워지고 다크에서는 밝아집니다. 흰색·검정과 알파는 고정값입니다.']
    ]) {
      group(prefix === 'color' ? 'semantic-color' : prefix, title, desc)
      const groups = new Map()
      for (const key of variables(source)) {
        const family = key.split('-')[3]
        if (!groups.has(family)) groups.set(family, [])
        groups.get(family).push(key)
      }
      for (const [family, keys] of groups) {
        const label = ({ bg: 'Background', fg: 'Foreground' })[family] || family[0].toUpperCase() + family.slice(1)
        const help = prefix === 'color' ? colorRoles[family] : ''
        referenceTable(group(prefix + '-' + family, label, help, 'h3'), keys, 'color', title + ' ' + label)
      }
    }
  } else {
    const keys = section === 'token' ? [...variables(sheet('token')), ...variables(sheet('control'))] : variables(sheet('typography'))
    for (const [kind, title, desc] of section === 'token' ? tokenSections : typeSections) {
      const matches = keys.filter(key => key.startsWith('--' + kind + '-'))
      if (matches.length) referenceTable(group(kind === 'static-size' || kind === 'font-size' ? 'size' : kind, title, desc), matches, kind, title)
    }
  }

  const fields = container.querySelectorAll('[data-value]')
  function updateValues() {
    const root = getComputedStyle(document.documentElement)
    const rootSize = parseFloat(root.fontSize)
    const family = root.getPropertyValue('--font-family-sans').trim()
    const values = [...fields].map(field => {
      const key = field.dataset.value
      const value = root.getPropertyValue(key).trim()
      const display = key.startsWith('--typo-') && family ? value.replace(family, 'var(--font-family-sans)') : value
      return display.replace(/(-?\d*\.?\d+)rem\b/g, (length, number) => {
        const pixels = Number((Number(number) * rootSize).toFixed(2))
        return `${length} (${pixels}px)`
      })
    })
    fields.forEach((field, i) => { field.textContent = values[i] })
  }
  updateValues()
  new MutationObserver(updateValues).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-mode', 'data-scale', 'data-density', 'style'] })
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', updateValues)
}

async function renderIcons() {
  const library = content.querySelector('#icon-library')
  const style = content.querySelector('#icon-style')
  const query = content.querySelector('#icon-query')
  const results = content.querySelector('#icon-results')
  const count = content.querySelector('#icon-count')
  const root = '../assets/icons/library/'
  const exampleMapping = document.createElement('link')
  exampleMapping.rel = 'stylesheet'
  exampleMapping.href = root + 'remixIcon/remix-selected.css'
  document.head.append(exampleMapping)
  const response = await fetch(root + 'catalog.json')
  if (!response.ok) throw Error('아이콘 목록을 불러올 수 없습니다.')
  const catalog = await response.json()
  for (const { library: key } of catalog) {
    library.add(new Option(({ origin: 'Origin', remix: 'Remix Icon' })[key] ?? key, key))
  }

  // 화면에 접근하거나 키보드가 먼저 도달했을 때만 SVG와 Tooltip을 연결합니다.
  function prepareIcon(button) {
    if (button.dataset.hint) return
    button.firstElementChild.dataset.name = button.dataset.copy
    enableCopy(button, button.dataset.copy, button.dataset.copy)
  }
  function prepareTarget(event) {
    const button = event.target.closest('.docs-copy')
    if (button) prepareIcon(button)
  }
  results.addEventListener('focusin', prepareTarget)
  results.addEventListener('pointerover', prepareTarget)

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || !entry.target.isConnected) continue
      const item = entry.target
      prepareIcon(item)
      observer.unobserve(item)
    }
  }, { rootMargin: '320px' })

  const mapping = document.createElement('link')
  mapping.rel = 'stylesheet'
  mapping.onerror = () => { count.textContent = '아이콘 CSS를 찾지 못했습니다. 생성 파일을 확인하세요.' }
  document.head.append(mapping)

  function filter() {
    const terms = query.value.toLowerCase().split(/[\s,]+/).filter(Boolean)
    const selected = catalog[library.selectedIndex]
    const fragment = document.createDocumentFragment()
    observer.disconnect()
    let total = 0
    for (const [category, names] of Object.entries(selected.categories)) {
      const matches = names.filter(name => {
        if (style.value && !name.endsWith('-' + style.value)) return false
        const text = (category + ' ' + name).toLowerCase()
        return !terms.length || terms.some(term => text.includes(term))
      })
      if (!matches.length) continue
      total += matches.length
      const block = append(fragment, 'section', 'docs-icon-category', '')
      append(block, 'h3', 'docs-icon-title', category + ' (' + matches.length + ')')
      const grid = append(block, 'div', 'docs-icon-grid', '')
      for (const name of matches) {
        const cell = append(grid, 'div', 'docs-icon-cell', '')
        const button = copyButton(cell, name, name)
        const icon = document.createElement('span')
        icon.className = 'uix-icon'
        icon.dataset.iconLibrary = selected.library
        icon.dataset.size = 'xl'
        icon.setAttribute('aria-hidden', 'true')
        button.prepend(icon)
        observer.observe(button)
      }
    }
    results.replaceChildren(fragment)
    count.textContent = total ? total.toLocaleString('ko-KR') + '개 아이콘' : '검색 결과가 없습니다.'
  }

  const search = content.querySelector('#icon-search')
  search.disabled = false
  search.addEventListener('click', () => {
    const selected = catalog[library.selectedIndex]
    const href = root + encodeURIComponent(selected.folder) + '/' + encodeURIComponent(selected.library) + '.css'
    if (mapping.getAttribute('href') !== href) mapping.href = href
    filter()
  })
}

function addSpecMenu(group) {
  const path = 'components/' + page + '/' + page + '.md'
  const dropdown = append(group, 'div', 'uix-dropdown', '')
  dropdown.dataset.size = 'sm'
  dropdown.dataset.hover = 'bold'
  dropdown.dataset.indicator = ''
  const button = append(dropdown, 'button', 'uix-button', '')
  button.type = 'button'
  button.dataset.size = 'sm'
  button.dataset.variant = 'text'
  button.dataset.color = 'neutral'
  append(button, 'span', 'label', 'llms.txt')
  const panel = append(dropdown, 'ul', 'content', '')
  panel.setAttribute('popover', 'auto')
  panel.setAttribute('aria-label', currentPage.name + ' Markdown')
  const download = append(append(panel, 'li', '', ''), 'a', 'item', 'Markdown 다운로드')
  download.href = '../' + path
  download.download = page + '.md'
  const link = append(append(panel, 'li', '', ''), 'a', 'item', 'GitHub에서 열기')
  link.href = 'https://github.com/ryuikhwan/web-component/blob/main/' + path
  link.target = '_blank'
  link.rel = 'noopener'
  link.setAttribute('aria-label', 'GitHub에서 열기 (새 탭)')
}

async function loadPage() {
  if (!currentPage) {
    content.textContent = '등록되지 않은 문서입니다. 메뉴에서 다른 문서를 선택하세요.'
    return
  }
  const response = await fetch('./components/' + encodeURIComponent(page) + '.html')
  if (!response.ok) throw Error(response.statusText)
  const html = await response.text()
  const group = append(content, 'div', 'docs-content__group', '')
  append(group, 'span', 'docs-label', currentPage.group)
  if (currentPage.hasSpec) addSpecMenu(group)
  // 저장소에 등록한 정적 문서만 삽입합니다.
  if (html.trim()) {
    content.insertAdjacentHTML('beforeend', html)
  } else {
    const header = append(content, 'hgroup', 'docs-content__header', '')
    append(header, 'h1', 'docs-content__title', currentPage.name)
    append(header, 'p', 'docs-desc', '작성 중인 문서입니다.')
  }
  document.title = (content.querySelector('h1')?.textContent || currentPage.name) + ' · YOUI'
  const reference = content.querySelector('.docs-reference')
  if (reference) renderReference(reference)
  if (page === 'iconography') {
    try {
      await renderIcons()
    } catch (error) {
      console.error(error)
      content.querySelector('#icon-count').textContent = '아이콘 목록을 불러올 수 없습니다. catalog.json을 확인하세요.'
    }
  }
  mountExamples(content, enableCopy)
  for (const button of content.querySelectorAll('.docs-code-block__demo .uix-button[aria-label]')) {
    if (!button.closest('.uix-tooltip, .uix-dropdown, .uix-button-group, .uix-modal, .uix-popover')) addHint(button, button.getAttribute('aria-label'))
  }
  queueMicrotask(buildToc)
}

loadPage().catch(error => {
  console.error(error)
  content.textContent = '문서를 불러오지 못했습니다. 파일 경로와 HTTP 서버 연결을 확인하세요.'
}).finally(() => content.removeAttribute('aria-busy'))
