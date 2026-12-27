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
    append(nav, 'span', 'docs-label', `${group} (${entries.length})`)
    for (const [id, name] of entries) {
      const link = append(nav, 'a', 'docs-nav__item', name)
      link.href = '?page=' + encodeURIComponent(id)
      if (page === id) {
        currentPage = { group, name }
        link.setAttribute('aria-current', 'page')
      }
    }
  }

  return nav
}

let currentPage
const nav = createNavigation()
setupDrawer(nav, toc)

function buildToc() {
  const headings = [...content.querySelectorAll('h2, h3')]
  const links = headings.map((heading, i) => {
    heading.id ||= 'section-' + i
    const link = append(list, 'a', 'docs-toc__link', heading.textContent)
    link.classList.toggle('docs-toc__link--sub', heading.matches('h3'))
    link.href = '#' + encodeURIComponent(heading.id)
    heading.tabIndex = -1
    return link
  })
  toc.hidden = !links.length
  if (links.length) {
    const form = document.querySelector('#drawer form')
    const jump = document.createElement('button')
    jump.type = 'button'
    jump.className = 'el-button'
    jump.dataset.variant = 'ghost'
    const jumpLabel = document.createElement('span')
    jumpLabel.className = 'label'
    jumpLabel.textContent = '목차로 이동'
    jump.append(jumpLabel)
    jump.addEventListener('click', () => {
      const link = list.querySelector('[aria-current]') || links[0]
      link.focus({ preventScroll: true })
      link.scrollIntoView({ block: 'center' })
    })
    form.prepend(jump)
  }
  const header = document.querySelector('.docs-header')
  let active
  function update() {
    const top = header.offsetHeight + 32
    let index = 0
    headings.forEach((h, i) => {
      if (h.getBoundingClientRect().top <= top) index = i
    })
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) index = links.length - 1
    if (active === links[index]) return
    active?.removeAttribute('aria-current')
    active = links[index]
    active?.setAttribute('aria-current', 'location')
  }
  addEventListener('scroll', update, { passive: true })
  addEventListener('resize', update)
  const target = headings.find(h => '#' + encodeURIComponent(h.id) === location.hash)
  target?.scrollIntoView()
  update()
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
  // 저장소에 등록한 정적 문서만 삽입합니다.
  if (html.trim()) {
    content.insertAdjacentHTML('beforeend', html)
  } else {
    const header = append(content, 'hgroup', 'docs-content__header', '')
    append(header, 'h1', 'docs-content__title', currentPage.name)
    append(header, 'p', 'docs-desc', '작성 중인 문서입니다.')
  }
  document.title = (content.querySelector('h1')?.textContent || currentPage.name) + ' · YOUI'
  mountExamples(content)
  buildToc()
}

loadPage().catch(error => {
  console.error(error)
  content.textContent = '문서를 불러오지 못했습니다. 파일 경로와 HTTP 서버 연결을 확인하세요.'
}).finally(() => content.removeAttribute('aria-busy'))
