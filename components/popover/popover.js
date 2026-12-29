import { positionFloating } from '../core/floating.js'
import { activeElement, elementById } from '../core/dom.js'
import { register } from '../core/registry.js'
import { emit, transitions } from '../core/events.js'

const native = typeof globalThis.HTMLElement?.prototype.showPopover === 'function'
const instances = new WeakMap()
const opened = new Set()
let sequence = 0

function identify(element) {
  if (!element.id || elementById(element, element.id) !== element) {
    do element.id = 'uix-popover-' + ++sequence
    while (elementById(element, element.id) !== element)
  }
  return element.id
}

const disabled = element => element.matches(':disabled, [aria-disabled="true"], [data-loading], [hidden]')
const isOpen = panel => native ? panel.matches(':popover-open') : panel.hasAttribute('data-expanded')
function position(entry) {
  if (isOpen(entry.panel)) positionFloating(entry, 'popover')
}

function connect(root, trigger, panel) {
  const controller = new AbortController()
  const on = (node, event, handler, capture = false) =>
    node.addEventListener(event, handler, { signal: controller.signal, capture })
  const changes = transitions(root, 'popover')
  let internal = false
  const entry = {
    root, trigger, panel, update, refresh: update, destroy,
    api: Object.freeze({ open: () => setOpen(true), close: () => setOpen(false), toggle: () => setOpen(!isOpen(panel)) })
  }
  const resize = new ResizeObserver(() => position(entry))
  const saved = new Map()
  function assign(node, key, value) {
    if (!saved.has(node)) saved.set(node, new Map())
    const attrs = saved.get(node)
    if (!attrs.has(key)) attrs.set(key, node.getAttribute(key))
    if (node.getAttribute(key) === value) return
    if (value === null) node.removeAttribute(key)
    else node.setAttribute(key, value)
  }
  const label = !panel.hasAttribute('aria-label') && !panel.hasAttribute('aria-labelledby')
  const describe = !panel.hasAttribute('aria-describedby')
  assign(trigger, 'aria-controls', identify(panel))
  assign(trigger, 'aria-haspopup', 'dialog')
  assign(trigger, 'aria-expanded', 'false')
  assign(panel, 'role', 'dialog')
  assign(panel, 'tabindex', '-1')
  assign(panel, 'popover', native ? 'auto' : null)
  if (native) assign(trigger, 'popovertarget', panel.id)

  function update() {
    const title = panel.querySelector(':scope > .header > .title')
    const description = panel.querySelector(':scope > .header > .description')
    if (label) assign(panel, 'aria-labelledby', identify(title || trigger))
    if (describe) assign(panel, 'aria-describedby', description ? identify(description) : null)
    if (disabled(trigger) || root.hidden || panel.hidden) {
      changes.cancel()
      if (isOpen(panel)) hide()
    }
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
    }
    if (!internal && wasOpen !== open) {
      changes.cancel()
      emit(root, open ? 'popover:open' : 'popover:close', { trigger, panel })
    }
  }

  function hide() {
    if (native) panel.hidePopover()
    else panel.removeAttribute('data-expanded')
  }

  function setOpen(open, event = null, restore = true) {
    if (open === isOpen(panel)) {
      changes.cancel()
      return true
    }
    const action = open ? 'open' : 'close'
    return changes.run(action, action, { trigger, panel }, () => {
      internal = true
      try {
        if (open) {
          if (disabled(trigger) || root.hidden || panel.hidden) return false
          if (native) panel.showPopover({ source: trigger })
          else panel.setAttribute('data-expanded', '')
        } else hide()
        sync()
        if (isOpen(panel) !== open) return false
        if (open && !panel.contains(activeElement(root))) {
          const initial = panel.querySelector('[autofocus]:not(:disabled)') || panel
          initial.focus({ preventScroll: true })
        } else if (!open && restore) trigger.focus({ preventScroll: true })
        return true
      } finally {
        internal = false
      }
    }, event)
  }

  on(trigger, 'click', event => {
    if (event.defaultPrevented) return
    event.preventDefault()
    setOpen(!isOpen(panel), event)
  })
  on(panel, 'click', event => {
    const button = event.target.closest('button.close, button[data-popover-close]')
    if (button?.closest('.uix-popover') !== root || event.defaultPrevented || disabled(button)) return
    if (button.hasAttribute('data-popover-close') || button.parentElement.matches('.header') && button.parentElement.parentElement === panel) {
      setOpen(false, event)
    }
  })
  on(panel, 'beforetoggle', event => {
    if (event.newState === 'open' && disabled(trigger)) event.preventDefault()
    queueMicrotask(sync)
  })
  on(panel, 'toggle', sync)
  if (!native) {
    on(root.ownerDocument, 'pointerdown', event => {
      if (!event.composedPath().includes(root)) setOpen(false, event, false)
    }, true)
    on(root.ownerDocument, 'keydown', event => {
      if (event.key === 'Escape' && !event.defaultPrevented && [...opened].at(-1) === entry) {
        event.preventDefault()
        setOpen(false, event)
      }
    })
  }

  function destroy() {
    changes.dispose()
    controller.abort()
    resize.disconnect()
    opened.delete(entry)
    if (isOpen(panel)) hide()
    panel.removeAttribute('data-expanded')
    for (const [node, attributes] of saved) {
      for (const [key, value] of attributes) assign(node, key, value)
    }
  }
  update()
  return entry
}

function registerRoot(root) {
  const trigger = root.querySelector(':scope > button')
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
    const root = record.target.closest?.('.uix-popover')
    if (root) roots.add(root)
    for (const node of [...record.addedNodes, ...record.removedNodes]) {
      if (node.matches?.('.uix-popover')) roots.add(node)
      node.querySelectorAll?.('.uix-popover').forEach(el => roots.add(el))
    }
  }
  roots.forEach(syncRoot)
}

register({
  selector: '.uix-popover',
  attributes: ['data-position', 'data-align', 'data-arrow', 'disabled', 'aria-disabled', 'data-loading', 'hidden', 'dir'],
  records, instances, connect: registerRoot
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
