import { activeElement, elementById, pixels } from '../core/dom.js'
import { register } from '../core/registry.js'
import { emit, transitions } from '../core/events.js'

const native = typeof globalThis.HTMLElement?.prototype.showPopover === 'function'
const instances = new WeakMap()
const opened = new Set()
let sequence = 0

function identify(element) {
  if (!element.id || elementById(element, element.id) !== element) {
    do element.id = 'uix-dropdown-' + ++sequence
    while (elementById(element, element.id) !== element)
  }
  return element.id
}

const pending = new Map()
const disabled = element => element.matches(':disabled, [aria-disabled="true"], [data-loading], [hidden]')
const isOpen = panel => native ? panel.matches(':popover-open') : panel.hasAttribute('data-expanded')
const clamp = (value, low, high) => Math.max(low, Math.min(value, high))

// CSS 앵커를 기준으로 이동량을 계산하고 미지원 환경에는 뷰포트 좌표를 제공합니다.
function position({ root, trigger, panel }) {
  if (!isOpen(panel)) return
  const rect = trigger.getBoundingClientRect()
  const box = root.getBoundingClientRect()
  const width = document.documentElement.clientWidth
  const height = document.documentElement.clientHeight
  const style = getComputedStyle(panel)
  const gap = pixels(style, '--_dropdown-gap')
  const edge = pixels(style, '--_dropdown-edge')
  const rtl = style.direction === 'rtl'
  const px = (key, n) => panel.style.setProperty('--dropdown-' + key, n + 'px')
  px('trigger-width', rect.width)
  px('full-width', box.width)
  const area = root.dataset.width === 'full' ? box : rect
  const room = {
    top: area.top, bottom: height - area.bottom,
    left: area.left, right: width - area.right
  }
  const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }
  let side = root.dataset.position
  if (side === 'start') side = rtl ? 'right' : 'left'
  if (side === 'end') side = rtl ? 'left' : 'right'
  if (!Object.hasOwn(room, side)) side = 'bottom'
  const lateral = side === 'left' || side === 'right'
  const required = lateral ? panel.offsetWidth : panel.scrollHeight + panel.offsetHeight - panel.clientHeight
  if (room[side] < required + gap + edge && room[opposite[side]] > room[side]) side = opposite[side]
  const limit = height - 2 * edge
  const space = room[side] - edge - gap
  px('room', lateral || space < pixels(style, '--_dropdown-height') ? limit : Math.min(limit, space))
  const w = panel.offsetWidth
  const h = panel.offsetHeight
  const align = root.dataset.align
  const fraction = align === 'center' ? 0.5 : align === 'end' ? 1 : 0
  let x = area.left + (area.width - w) * (rtl ? 1 - fraction : fraction)
  let y = area.top + (area.height - h) * fraction
  if (lateral) x = side === 'left' ? area.left - w - gap : area.right + gap
  else y = side === 'top' ? area.top - h - gap : area.bottom + gap
  x = clamp(x, edge, width - edge - w)
  y = clamp(y, edge, height - edge - h)
  px('x', x)
  px('y', y)
  px('base-x', rect.left)
  px('base-y', rect.top)
  px('offset-x', x - rect.left)
  px('offset-y', y - rect.top)
  panel.dataset.side = side
  if (root.hasAttribute('data-arrow')) {
    const inset = parseFloat(style.borderTopLeftRadius)
    px('arrow-x', lateral ? x + (side === 'left' ? w : 0) : clamp(rect.left + rect.width / 2, x + inset, x + w - inset))
    px('arrow-y', lateral ? clamp(rect.top + rect.height / 2, y + inset, y + h - inset) : y + (side === 'top' ? h : 0))
    panel.style.setProperty('--dropdown-angle', { bottom: 45, left: 135, top: 225, right: 315 }[side] + 'deg')
  }
}

function connect(root, trigger, panel) {
  const controller = new AbortController()
  const on = (node, event, handler, capture = false) =>
    node.addEventListener(event, handler, { signal: controller.signal, capture })
  const changes = transitions(root, 'dropdown')
  let internal = false
  const entry = { root, trigger, panel, update, refresh: update, destroy, close,
    api: Object.freeze({
      open: () => open(),
      close: () => close(),
      toggle: () => isOpen(panel) ? close() : open()
    })
  }
  const resize = new ResizeObserver(() => position(entry))
  const menu = () => root.dataset.type === 'menu'
  const manual = () => root.dataset.close === 'manual'
  const own = el => el.closest('.uix-dropdown') === root
  const items = () => [...panel.querySelectorAll('.item')].filter(el => own(el) && !disabled(el) && el.getClientRects().length)
  let timer, searchTimer, search = '', preview = false
  const anchor = '--uix-dropdown-' + ++sequence
  const oldPosition = panel.style.positionAnchor
  const names = (trigger.style.anchorName || '').split(',').map(name => name.trim()).filter(Boolean)
  if (!names.includes(anchor)) names.push(anchor)
  trigger.style.anchorName = names.join(', ')
  panel.style.positionAnchor = anchor
  trigger.setAttribute('aria-controls', identify(panel))
  if (native) trigger.setAttribute('popovertarget', panel.id)
  else panel.removeAttribute('popover')

  function update() {
    if (native) {
      const mode = manual() ? 'manual' : 'auto'
      if (panel.popover !== mode) panel.popover = mode
    }
    if (menu()) {
      trigger.setAttribute('aria-haspopup', 'menu')
      panel.setAttribute('role', 'menu')
      if (!panel.hasAttribute('aria-label') && panel.getAttribute('aria-labelledby') !== identify(trigger)) panel.setAttribute('aria-labelledby', identify(trigger))
    } else if (panel.getAttribute('role') === 'menu') {
      trigger.removeAttribute('aria-haspopup')
      panel.removeAttribute('role')
      panel.removeAttribute('aria-labelledby')
    }
    const check = root.hasAttribute('data-check')
    for (const el of panel.querySelectorAll(':scope > li:not(.divider), .item')) {
      if (!own(el)) continue
      if (menu()) {
        const action = el.classList.contains('item')
        if (action && check) {
          const on = el.getAttribute('aria-checked') === 'true' || (el.hasAttribute('aria-current') && el.getAttribute('aria-current') !== 'false')
          if (el.getAttribute('role') !== 'menuitemradio') el.setAttribute('role', 'menuitemradio')
          if (el.getAttribute('aria-checked') !== String(on)) el.setAttribute('aria-checked', String(on))
          if (on && el.getAttribute('aria-current') !== 'true') el.setAttribute('aria-current', 'true')
          else if (!on && el.getAttribute('aria-current') === 'true') el.removeAttribute('aria-current')
        } else {
          const role = action ? 'menuitem' : 'none'
          if (el.getAttribute('role') !== role) el.setAttribute('role', role)
          if (action && el.hasAttribute('aria-checked')) el.removeAttribute('aria-checked')
        }
        if (action) el.tabIndex = -1
      } else if (['menuitem', 'menuitemradio', 'none'].includes(el.getAttribute('role'))) {
        if (el.getAttribute('role') === 'menuitemradio') el.removeAttribute('aria-checked')
        el.removeAttribute('role')
        el.removeAttribute('tabindex')
      }
    }
    if (disabled(trigger) || root.hidden || panel.hidden) forceClose()
    sync()
  }

  function sync() {
    if (controller.signal.aborted) return
    const wasOpen = opened.has(entry)
    const open = isOpen(panel)
    trigger.setAttribute('aria-expanded', String(open))
    panel.toggleAttribute('data-expanded', open)
    if (open) {
      if (!opened.has(entry)) {
        opened.add(entry)
        for (const el of [root, panel, trigger]) resize.observe(el)
      }
      position(entry)
    } else {
      opened.delete(entry)
      resize.disconnect()
      preview = false
      search = ''
    }
    if (!internal && wasOpen !== open) {
      changes.cancel()
      emit(root, open ? 'dropdown:open' : 'dropdown:close', { trigger, panel })
    }
  }

  function open(index = 0, hover = false, event = null) {
    if (controller.signal.aborted || disabled(trigger) || root.hidden || panel.hidden) return false
    clearTimeout(timer)
    if (isOpen(panel)) {
      changes.cancel()
      preview = hover
      if (menu() && !hover) items().at(index)?.focus()
      return true
    }
    const result = changes.run('open', 'open', { trigger, panel }, () => {
      if (!panel.isConnected || !trigger.isConnected || disabled(trigger) || root.hidden || panel.hidden) return false
      preview = hover
      internal = true
      try {
        if (native) panel.showPopover()
        else panel.setAttribute('data-expanded', '')
        sync()
      } finally { internal = false }
      if (menu() && !hover && isOpen(panel)) items().at(index)?.focus()
      return isOpen(panel)
    }, event)
    if (result instanceof Promise && pending.get(entry) !== result) {
      pending.set(entry, result)
      result.then(() => {
        if (pending.get(entry) === result) pending.delete(entry)
      })
    }
    return result
  }

  function hide(restore) {
    if (native) panel.hidePopover()
    else panel.removeAttribute('data-expanded')
    sync()
    if (restore && trigger.isConnected && !disabled(trigger)) trigger.focus({ preventScroll: true })
    return !isOpen(panel)
  }

  function forceClose() {
    changes.cancel()
    clearTimeout(timer)
    if (isOpen(panel)) hide(false)
  }

  function close(restore = false, event = null, source) {
    clearTimeout(timer)
    if (!isOpen(panel)) {
      changes.cancel()
      return true
    }
    return changes.run('close', 'close', { trigger, panel }, () => {
      internal = true
      try { return hide(restore) } finally { internal = false }
    }, event, source)
  }

  on(panel, 'beforetoggle', event => {
    if (event.newState === 'open' && disabled(trigger)) event.preventDefault()
    queueMicrotask(sync)
  })
  on(panel, 'toggle', sync)
  on(trigger, 'click', event => {
    event.preventDefault()
    if (isOpen(panel) && !preview) close(true, event)
    else open(0, false, event)
  })
  on(trigger, 'keydown', event => {
    if (menu() && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault()
      open(event.key === 'ArrowDown' ? 0 : -1, false, event)
    }
  })
  on(panel, 'click', event => {
    const action = event.target.closest('.item')
    if (!action || !own(action)) return
    if (disabled(action)) {
      event.preventDefault()
      event.stopImmediatePropagation()
      return
    }
    if (action.hasAttribute('data-keep-open') || ['outside', 'manual'].includes(root.dataset.close)) return
    queueMicrotask(() => {
      if (!event.defaultPrevented) close(panel.contains(activeElement(root)) || activeElement(root) === root.getRootNode().body, event)
    })
  }, true)
  on(panel, 'keydown', event => {
    if (!menu() || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'Tab') {
      close(true, event)
      return
    }
    const list = items()
    if (!list.length) return
    const i = list.indexOf(activeElement(root))
    const moves = { ArrowDown: (i + 1) % list.length, ArrowUp: (i + list.length - 1) % list.length, Home: 0, End: list.length - 1 }
    if (Object.hasOwn(moves, event.key)) {
      event.preventDefault()
      list[moves[event.key]].focus()
    } else if (event.key === ' ' && event.target.matches('a.item')) {
      event.preventDefault()
      event.target.click()
    } else if (event.key.length === 1 && event.key !== ' ' && !event.isComposing) {
      clearTimeout(searchTimer)
      search += event.key.toLocaleLowerCase()
      searchTimer = setTimeout(() => { search = '' }, 600)
      const ordered = list.slice(i + 1).concat(list.slice(0, i + 1))
      ordered.find(el => (el.getAttribute('aria-label') || el.textContent).trim().toLocaleLowerCase().startsWith(search))?.focus()
    }
  })
  on(trigger, 'pointerenter', event => {
    if (root.dataset.trigger !== 'hover' || event.pointerType !== 'mouse') return
    clearTimeout(timer)
    if (!isOpen(panel)) timer = setTimeout(() => open(0, true, event), 150)
  })
  on(panel, 'pointerenter', () => clearTimeout(timer))
  for (const node of [trigger, panel]) {
    on(node, 'pointerleave', () => {
      clearTimeout(timer)
      if ((preview || pending.has(entry)) && !manual()) timer = setTimeout(() => {
        if (!root.matches(':focus-within')) close()
      }, 300)
    })
  }
  on(root, 'focusout', event => {
    if (root.contains(event.relatedTarget)) return
    setTimeout(() => {
      if (!manual() && !root.contains(activeElement(root)) && !panel.matches(':hover')) close()
    }, 0)
  })

  function destroy() {
    pending.delete(entry)
    changes.dispose()
    internal = true
    forceClose()
    clearTimeout(searchTimer)
    controller.abort()
    resize.disconnect()
    opened.delete(entry)
    trigger.style.anchorName = (trigger.style.anchorName || '').split(',').map(name => name.trim()).filter(name => name && name !== anchor).join(', ')
    panel.style.positionAnchor = oldPosition
    for (const name of ['aria-expanded', 'aria-controls', 'popovertarget', 'aria-haspopup']) trigger.removeAttribute(name)
  }
  update()
  return entry
}

function registerRoot(root) {
  const trigger = root.hasAttribute('data-native') ? null : root.querySelector(':scope > button, :scope > .uix-button-group > button[data-dropdown-trigger]')
  const panel = root.querySelector(':scope > .content')
  const previous = instances.get(root)
  if (previous && previous.trigger === trigger && previous.panel === panel && root.isConnected) return previous.update()
  previous?.destroy()
  instances.delete(root)
  if (root.isConnected && trigger && panel) instances.set(root, connect(root, trigger, panel))
}

function records(records, syncRoot) {
  const roots = new Set()
  for (const record of records) {
    if (record.attributeName === 'dir') schedule()
    const root = record.target.closest?.('.uix-dropdown')
    if (root) roots.add(root)
    for (const node of [...record.addedNodes, ...record.removedNodes]) {
      if (node.matches?.('.uix-dropdown')) roots.add(node)
      node.querySelectorAll?.('.uix-dropdown').forEach(el => roots.add(el))
    }
  }
  roots.forEach(syncRoot)
}

register({
  selector: '.uix-dropdown',
  attributes: ['data-position', 'data-align', 'data-width', 'data-size', 'data-type', 'data-close',
    'data-native', 'data-full-size', 'data-dropdown-trigger', 'data-arrow', 'data-check', 'aria-current', 'aria-checked', 'disabled', 'aria-disabled', 'data-loading', 'hidden', 'dir'],
  records,
  instances, connect: registerRoot
})

globalThis.document?.addEventListener('pointerdown', event => {
  for (const entry of pending.keys()) {
    if (!event.composedPath().includes(entry.root)) entry.close(false, event)
  }
  for (const entry of opened) {
    if (entry.root.dataset.close !== 'manual' && !event.composedPath().includes(entry.root)) entry.close(false, event)
  }
}, true)
globalThis.document?.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.defaultPrevented) return
  for (const entry of pending.keys()) entry.close(false, event)
  const last = [...opened].at(-1)
  if (!last) return
  event.preventDefault()
  last.close(last.root.contains(activeElement(last.root)), event)
})
let frame
function schedule() {
  if (!opened.size || frame) return
  frame = requestAnimationFrame(() => {
    frame = null
    opened.forEach(position)
  })
}
globalThis.window?.addEventListener('resize', schedule)
globalThis.window?.addEventListener('scroll', schedule, true)
