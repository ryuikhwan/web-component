import { activeElement, elementById, treeOf } from '../core/dom.js'
import { register } from '../core/registry.js'
import { emit, transitions } from '../core/events.js'

let sequence = 0
const instances = new WeakMap()
const owners = new WeakSet()
const authoredPanelTab = new WeakMap()
const available = tab => tab && !tab.matches(':disabled, [hidden], [aria-disabled="true"]')
const tabStopSelector = 'a[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]'

function panelHasTabStop(panel) {
  for (const el of panel.querySelectorAll(tabStopSelector)) {
    if (el.matches(':disabled, [aria-disabled="true"]')) continue
    const tabindex = el.getAttribute('tabindex')
    if (tabindex !== null && Number(tabindex) < 0) continue
    const hidden = el.closest('[hidden], [inert]')
    if (hidden && hidden !== panel && panel.contains(hidden)) continue
    return true
  }
  return false
}

function syncPanelTab(panel) {
  if (!authoredPanelTab.has(panel)) authoredPanelTab.set(panel, panel.hasAttribute('tabindex'))
  if (authoredPanelTab.get(panel)) return
  if (panelHasTabStop(panel)) panel.removeAttribute('tabindex')
  else panel.tabIndex = 0
}

function scrollLabel(root, step) {
  const custom = root.getAttribute(step < 0 ? 'data-label-previous' : 'data-label-next')
  if (custom) return custom
  const lang = (root.closest('[lang]') || document.documentElement).getAttribute('lang') || ''
  if (lang.toLowerCase().startsWith('ko')) return step < 0 ? '이전 탭 보기' : '다음 탭 보기'
  return step < 0 ? 'Previous tabs' : 'Next tabs'
}

function identify(node) {
  // 복제본이 원본보다 앞에 삽입돼도 기존 연결을 유지합니다.
  const tree = treeOf(node)
  if (!node.id || (!owners.has(node) && tree.querySelectorAll('#' + CSS.escape(node.id)).length > 1)) {
    let id
    do { id = 'uix-tab-' + ++sequence } while (elementById(node, id))
    node.id = id
  }
  owners.add(node)
  return node.id
}

function connect(root, list, content) {
  root.querySelectorAll(':scope > button[data-step]').forEach(button => button.remove())
  const controller = new AbortController()
  const on = (node, type, fn) => node.addEventListener(type, fn, { signal: controller.signal })
  const vertical = () => root.dataset.orientation === 'vertical'
  const rtl = () => list.matches(':dir(rtl)')
  let tabs = [], panels = [], links = new Map(), selected, frame, indicatorReady = false
  let controls = []
  const enabled = tab => !controller.signal.aborted && available(tab) && links.has(tab)

  function schedule() {
    if (!frame) frame = requestAnimationFrame(layout)
  }
  const resize = new ResizeObserver(schedule)

  function scroll(distance) {
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
    list.scrollBy({
      top: vertical() ? distance : 0,
      left: vertical() ? 0 : distance * (rtl() ? -1 : 1),
      behavior: smooth ? 'smooth' : 'instant'
    })
  }

  function reveal(tab) {
    if (!tab || root.dataset.overflow === 'wrap') return
    const box = list.getBoundingClientRect()
    const item = tab.getBoundingClientRect()
    const start = vertical() ? item.top - box.top : rtl() ? box.right - item.right : item.left - box.left
    const size = vertical() ? box.height : box.width
    const end = start + (vertical() ? item.height : item.width)
    const margin = Math.min(size / 8, 16)
    if (start < margin) scroll(start - margin)
    else if (end > size - margin) scroll(end - size + margin)
  }

  function control(step) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'uix-button'
    button.dataset.step = step
    button.dataset.variant = 'text'
    button.dataset.color = 'neutral'
    button.dataset.iconOnly = ''
    button.dataset.shape = 'circle'
    button.setAttribute('aria-label', scrollLabel(root, step))
    const icon = document.createElement('span')
    icon.className = 'uix-icon'
    icon.dataset.iconLibrary = 'origin'
    icon.setAttribute('aria-hidden', 'true')
    button.append(icon)
    button.hidden = true
    button.addEventListener('click', () => {
      const size = vertical() ? list.clientHeight : list.clientWidth
      const limit = (vertical() ? list.scrollHeight : list.scrollWidth) - size
      const offset = vertical() ? list.scrollTop : Math.abs(list.scrollLeft)
      if (step < 0 && offset <= 1) scroll(limit)
      else if (step > 0 && offset >= limit - 1) scroll(-limit)
      else scroll(step * size * 0.8)
    })
    if (step < 0) list.before(button)
    else list.after(button)
    return button
  }

  function layout() {
    frame = null
    const v = vertical()
    const wrap = root.dataset.overflow === 'wrap'
    const size = v ? 'clientHeight' : 'clientWidth'
    const length = v ? 'scrollHeight' : 'scrollWidth'
    // 컨트롤이 차지한 공간을 포함해 양쪽 버튼을 제거해도 넘치는지 판단합니다.
    const room = list[size] + (v ? 0 : controls.reduce((sum, b) => sum + b.offsetWidth, 0))
    const overflow = !wrap && list[length] > room + 1
    const changed = controls.some(button => button.hidden === overflow)
    for (const button of controls) {
      const label = scrollLabel(root, Number(button.dataset.step))
      if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label)
      button.hidden = !overflow
      const prev = button.dataset.step === '-1'
      const direction = v ? (prev ? 'up' : 'down') : (prev !== rtl() ? 'left' : 'right')
      button.firstElementChild.dataset.name = 'arrow-' + direction + '-s-line'
    }
    const offset = v ? list.scrollTop : Math.abs(list.scrollLeft)
    const before = !wrap && offset > 1
    const after = !wrap && list[length] - list[size] - offset > 1
    list.toggleAttribute('data-before', before)
    list.toggleAttribute('data-after', after)
    if (changed) reveal(selected)
    if (root.dataset.variant !== 'line') return
    if (!selected || !list[size]) {
      indicatorReady = false
      list.style.removeProperty('--tab-width')
      list.style.removeProperty('--tab-height-active')
      return
    }
    const box = list.getBoundingClientRect()
    const item = selected.getBoundingClientRect()
    const x = (rtl() ? box.right - item.right : item.left - box.left) + Math.abs(list.scrollLeft)
    const y = item.top - box.top + list.scrollTop
    list.toggleAttribute('data-slide', indicatorReady)
    indicatorReady = true
    const stroke = parseFloat(getComputedStyle(list).getPropertyValue('--stroke-md')) || 2
    list.style.setProperty('--tab-x', (v && root.dataset.position !== 'end' ? x + item.width - stroke : x) + 'px')
    list.style.setProperty('--tab-y', (v ? y : y + item.height - stroke) + 'px')
    list.style.setProperty('--tab-width', item.width + 'px')
    list.style.setProperty('--tab-height-active', item.height + 'px')
  }

  function render(active) {
    selected = active
    for (const tab of tabs) {
      const state = String(tab === active)
      if (tab.getAttribute('aria-selected') !== state) tab.setAttribute('aria-selected', state)
      tab.tabIndex = tab === active ? 0 : -1
    }
    for (const panel of panels) {
      const hide = panel !== links.get(active)
      if (panel.hidden !== hide) panel.hidden = hide
    }
    schedule()
  }

  const changes = transitions(root, 'tab')
  function select(tab, event, source) {
    if (!enabled(tab)) return false
    if (selected === tab) {
      changes.cancel()
      render(tab)
      reveal(tab)
      return true
    }
    const detail = { previousTab: selected, previousIndex: tabs.indexOf(selected), index: tabs.indexOf(tab), tab, panel: links.get(tab) }
    return changes.run('change', tab, detail, () => {
      if (!enabled(tab) || tab.parentElement !== list || links.get(tab) !== detail.panel || detail.panel.parentElement !== content) return false
      render(tab)
      reveal(tab)
    }, event, source)
  }

  function move(step) {
    const choices = tabs.filter(enabled)
    return select(choices[(choices.indexOf(selected) + step + choices.length) % choices.length])
  }

  function update() {
    const oldIndex = tabs.indexOf(selected)
    const old = selected
    list.setAttribute('role', 'tablist')
    list.setAttribute('aria-orientation', vertical() ? 'vertical' : 'horizontal')
    tabs = [...list.querySelectorAll(':scope > button')]
    panels = [...content.children]
    resize.disconnect()
    resize.observe(list)
    resize.observe(root)
    const previous = links
    links = new Map()
    const unused = new Set(panels)
    for (const panel of panels) {
      panel.setAttribute('role', 'tabpanel')
      syncPanelTab(panel)
    }
    for (const tab of tabs) {
      tab.type = 'button'
      tab.setAttribute('role', 'tab')
      resize.observe(tab)
      const label = tab.querySelector(':scope > .label')
      if (label) label.dataset.measure = label.textContent
      const id = tab.getAttribute('aria-controls')
      const panel = panels.find(p => p.id === id) || previous.get(tab)
      if (unused.delete(panel)) links.set(tab, panel)
    }
    for (const tab of tabs) {
      const panel = links.get(tab) || unused.values().next().value
      if (!panel) continue
      unused.delete(panel)
      links.set(tab, panel)
      tab.setAttribute('aria-controls', identify(panel))
      panel.setAttribute('aria-labelledby', identify(tab))
    }
    if (root.hasAttribute('data-controls') && !controls.length) controls = [-1, 1].map(control)
    if (!root.hasAttribute('data-controls') && controls.length) {
      controls.forEach(b => b.remove())
      controls = []
    }
    const active = tabs.find(t => enabled(t) && t.getAttribute('aria-selected') === 'true')
      || tabs.slice(Math.max(oldIndex, 0)).find(enabled) || tabs.filter(enabled).at(-1)
    render(active)
    if (active !== old) {
      reveal(active)
      if (old && active) {
        if (activeElement(root) === old || (focused === old && activeElement(root) === treeOf(root).body)) active.focus({ preventScroll: true })
        changes.cancel()
        emit(root, 'tab:change', { previousTab: old, previousIndex: oldIndex, index: tabs.indexOf(active), tab: active, panel: links.get(active) })
      }
    }
  }

  let focused
  on(list, 'focusin', event => { focused = event.target })
  on(list, 'focusout', () => {
    setTimeout(() => {
      if (!controller.signal.aborted && !list.contains(activeElement(root))) {
        focused = null
        tabs.forEach(tab => { tab.tabIndex = tab === selected ? 0 : -1 })
      }
    })
  })
  on(list, 'click', event => select(event.target.closest('button'), event))
  on(list, 'keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const choices = tabs.filter(enabled)
    const i = choices.indexOf(event.target)
    if (i < 0) return
    const next = vertical() ? 'ArrowDown' : rtl() ? 'ArrowLeft' : 'ArrowRight'
    const prev = vertical() ? 'ArrowUp' : rtl() ? 'ArrowRight' : 'ArrowLeft'
    const index = { Home: 0, End: choices.length - 1, [next]: (i + 1) % choices.length, [prev]: (i + choices.length - 1) % choices.length }[event.key]
    if (index === undefined) return
    event.preventDefault()
    const target = choices[index]
    if (root.dataset.activation !== 'manual') select(target, event)
    tabs.forEach(tab => { tab.tabIndex = tab === target ? 0 : -1 })
    target.focus({ preventScroll: true })
    reveal(target)
  })
  on(list, 'scroll', schedule)
  update()
  function request(tab) {
    select(tab, null, 'attribute')
    if (tab !== selected) render(selected)
  }
  function destroy() {
    changes.dispose()
    controller.abort()
    resize.disconnect()
    cancelAnimationFrame(frame)
    controls.forEach(b => b.remove())
  }
  const api = Object.freeze({
    select: index => select(tabs[index]),
    next: () => move(1),
    previous: () => move(-1),
    get index() { return tabs.indexOf(selected) }
  })
  return { api, refresh: update, list, content, update, request, isSelected: tab => tab === selected, destroy }
}

function registerRoot(root) {
  const list = root.querySelector(':scope > .list')
  const content = root.querySelector(':scope > .content')
  const prior = instances.get(root)
  if (prior && root.isConnected && prior.list === list && prior.content === content) return prior.update()
  prior?.destroy()
  instances.delete(root)
  if (root.isConnected && list && content) instances.set(root, connect(root, list, content))
}

function records(records, syncRoot) {
  const roots = new Set()
  for (const record of records) {
    const node = record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement : record.target
    if (!node) continue
    if (node.matches?.('.uix-tab > .list > button > .label')) {
      node.dataset.measure = node.textContent
      continue
    }
    const root = node.closest?.('.uix-tab')
    if (record.attributeName === 'aria-selected' && node.matches('.uix-tab > .list > button[aria-selected="true"]')) {
      const entry = instances.get(root)
      if (entry && !entry.isSelected(node)) entry.request(node)
    }
    if (root && record.attributeName !== 'aria-selected' && (node === root || node.parentElement === root || node.parentElement?.matches('.uix-tab > .list'))) {
      if (!node.hasAttribute('data-step')) roots.add(root)
    }
    if (record.attributeName === 'dir' || record.attributeName === 'lang') node.querySelectorAll('.uix-tab').forEach(el => roots.add(el))
    if (root && (record.attributeName === 'data-label-previous' || record.attributeName === 'data-label-next')) roots.add(root)
    for (const child of [...record.addedNodes, ...record.removedNodes]) {
      if (child.matches?.('.uix-tab')) roots.add(child)
      child.querySelectorAll?.('.uix-tab').forEach(el => roots.add(el))
    }
  }
  roots.forEach(syncRoot)
}

register({
  selector: '.uix-tab',
  characterData: true,
  attributes: ['aria-selected', 'dir', 'lang', 'disabled', 'aria-disabled', 'hidden', 'data-controls', 'data-orientation', 'data-position', 'data-overflow', 'data-variant', 'data-align', 'data-equal', 'data-label-previous', 'data-label-next'],
  records,
  instances, connect: registerRoot
})
