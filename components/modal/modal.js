import { activeElement, elementById } from '../core/dom.js'
import { register } from '../core/registry.js'
import { visit } from '../core/lifecycle.js'
import { transitions } from '../core/events.js'

const selector = 'dialog.uix-modal'
const instances = new WeakMap()

function connect(dialog) {
  if (instances.has(dialog)) return
  const changes = transitions(dialog, 'modal')
  const listeners = new AbortController()
  const on = (type, fn) => dialog.addEventListener(type, fn, { signal: listeners.signal })
  let opener
  let parent
  let pendingCloseEvents = 0

  function restore() {
    const target = opener
    opener = null
    const container = parent
    parent = null
    if (!target || dialog.open) return
    const current = activeElement(dialog)
    if (current && current !== document.body && !dialog.contains(current)) return
    const fallback = container?.closest('dialog[open], main, [role="main"]') ?? document.querySelector('main')
    if (target.isConnected && !target.disabled) target.focus({ preventScroll: true })
    else if (fallback?.isConnected) {
      const temporary = !fallback.hasAttribute('tabindex')
      if (temporary) fallback.tabIndex = -1
      fallback.focus({ preventScroll: true })
      if (temporary) {
        const clear = () => {
          if (fallback.getAttribute('tabindex') === '-1') fallback.removeAttribute('tabindex')
        }
        if (activeElement(fallback) === fallback) fallback.addEventListener('blur', clear, { once: true })
        else clear()
      }
    }
  }

  function open(event = null, trigger = activeElement(dialog)) {
    if (dialog.open) {
      changes.cancel()
      return dialog.matches(':modal')
    }
    return changes.run('open', 'open', { trigger }, () => {
      if (dialog.open || dialog.hidden) return false
      opener = trigger
      parent = trigger?.parentElement
      dialog.returnValue = ''
      dialog.showModal()
      return dialog.matches(':modal')
    }, event)
  }

  function close(value = '', event = null, reason = 'api', trigger = null) {
    if (!dialog.open) {
      changes.cancel()
      return true
    }
    const returnValue = String(value)
    return changes.run('close', 'close', { trigger, reason, returnValue }, () => {
      if (!dialog.open) return false
      pendingCloseEvents++
      dialog.close(returnValue)
      restore()
      return !dialog.open
    }, event, reason === 'cancel' ? 'system' : undefined)
  }

  function command(button, action, event) {
    if (event.defaultPrevented || button?.disabled) return
    if (action !== 'show-modal' && action !== 'request-close' && action !== 'close') return
    event.preventDefault()
    if (action === 'show-modal') open(event, button)
    else close(button?.value, event, 'command', button)
  }

  on('command', event => {
    if (event.target === dialog) command(event.source, event.command, event)
  })
  on('cancel', event => {
    if (event.target !== dialog || event.defaultPrevented || !event.cancelable) return
    event.preventDefault()
    if (dialog.getAttribute('closedby') !== 'none') close('', event, 'cancel')
  })
  on('close', event => {
    if (event.target !== dialog) return
    if (pendingCloseEvents) {
      pendingCloseEvents--
      return
    }
    if (dialog.open) return
    changes.cancel()
    restore()
  })
  on('submit', event => {
    const form = event.target
    if (event.defaultPrevented || form.closest('dialog') !== dialog) return
    const button = event.submitter
    const method = button?.hasAttribute('formmethod') ? button.formMethod : form.method
    if (method !== 'dialog') return
    event.preventDefault()
    close(button?.value, event, 'submit', button)
  })

  if (!('closedBy' in dialog)) {
    let pressedOutside = false
    function outside(event) {
      if (event.target !== dialog || dialog.getAttribute('closedby') !== 'any') return false
      const box = dialog.getBoundingClientRect()
      return event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom
    }
    on('pointerdown', event => {
      pressedOutside = event.button === 0 && outside(event) && !(dialog.showPopover && dialog.querySelector('[popover]:popover-open'))
    })
    on('pointerup', event => {
      if (pressedOutside && outside(event)) close('', event, 'backdrop')
      pressedOutside = false
    })
  }

  function refresh() {
    if (!dialog.open) restore()
  }
  function destroy() {
    listeners.abort()
    changes.dispose()
    if (dialog.open) dialog.close()
    restore()
    instances.delete(dialog)
  }
  const api = {
    open: () => open(),
    close: value => close(value),
    toggle: () => dialog.open ? close() : open(),
    refresh, destroy,
    get isOpen() { return dialog.open },
    get returnValue() { return dialog.returnValue }
  }
  instances.set(dialog, { api, command, refresh, destroy })
}

const definition = {
  selector, instances, connect, attributes: [],
  records(records, sync) {
    const roots = new Set()
    for (const record of records) {
      for (const node of [...record.addedNodes, ...record.removedNodes]) {
        visit(definition, node, element => roots.add(element))
      }
    }
    roots.forEach(sync)
  }
}
register(definition)

// 명령을 지원하지 않거나 삽입 직후 아직 연결되지 않은 경우도 첫 클릭을 처리합니다.
globalThis.document?.addEventListener('click', event => {
  const button = event.composedPath().find(node => node.matches?.('button[commandfor][command]'))
  if (!button || event.defaultPrevented) return
  const dialog = elementById(button, button.getAttribute('commandfor'))
  if (!dialog?.matches(selector)) return
  const action = button.getAttribute('command')
  if (!instances.has(dialog)) definition.sync(dialog)
  if (button.commandForElement === dialog && button.command === action) return
  instances.get(dialog)?.command(button, action, event)
})
