import { enhance } from '../core/form-control.js'
import { positionFloating } from '../core/floating.js'

let sequence = 0
enhance('.uix-combobox', 'select', (root, select, on, change) => {
  const trigger = document.createElement('input')
  const panel = document.createElement('div')
  const summary = document.createElement('div')
  const native = typeof panel.showPopover === 'function'
  const hidden = select.hidden
  const id = 'uix-options-' + ++sequence
  trigger.className = 'uix-input'
  trigger.autocomplete = 'off'
  trigger.placeholder = root.dataset.placeholder || '검색 또는 선택'
  trigger.setAttribute('role', 'combobox')
  trigger.setAttribute('aria-autocomplete', 'list')
  trigger.setAttribute('aria-controls', id)
  trigger.setAttribute('aria-expanded', 'false')
  panel.id = id
  panel.className = 'options'
  panel.setAttribute('role', 'listbox')
  if (native) panel.popover = 'auto'
  else panel.hidden = true
  summary.className = 'selection'
  summary.setAttribute('role', 'status')
  root.append(trigger, summary, panel)
  select.hidden = true
  for (const label of select.labels) {
    on(label, 'click', event => {
      if (!root.contains(event.target)) {
        event.preventDefault()
        trigger.focus()
      }
    })
  }
  let active, query = '', expanded = false
  const position = () => {
    if (expanded) positionFloating({ root, trigger, panel }, 'combobox')
  }
  const watcher = new ResizeObserver(position)
  function display() {
    const text = Array.from(select.selectedOptions, option => option.label).join(', ')
    summary.textContent = select.multiple ? text : ''
    if (!expanded) trigger.value = select.multiple ? '' : text
  }
  function highlight(item) {
    active?.removeAttribute('data-active')
    active = item
    if (!item) return trigger.removeAttribute('aria-activedescendant')
    item.dataset.active = ''
    trigger.setAttribute('aria-activedescendant', item.id)
    if (item.offsetTop < panel.scrollTop) panel.scrollTop = item.offsetTop
    else if (item.offsetTop + item.offsetHeight > panel.scrollTop + panel.clientHeight) {
      panel.scrollTop = item.offsetTop + item.offsetHeight - panel.clientHeight
    }
  }
  function render() {
    const old = active?.dataset.index
    const fragment = document.createDocumentFragment()
    for (const option of select.options) {
      if (option.hidden || option.parentElement.matches('optgroup[hidden]') || !option.label.toLocaleLowerCase().includes(query.toLocaleLowerCase())) continue
      const item = document.createElement('div')
      item.id = id + '-' + option.index
      item.dataset.index = option.index
      item.textContent = option.label
      item.setAttribute('role', 'option')
      item.setAttribute('aria-selected', String(option.selected))
      if (option.matches(':disabled')) item.setAttribute('aria-disabled', 'true')
      fragment.append(item)
    }
    if (!fragment.childElementCount) {
      const empty = document.createElement('div')
      empty.textContent = root.dataset.empty || '검색 결과가 없습니다.'
      empty.setAttribute('role', 'status')
      fragment.append(empty)
    }
    panel.replaceChildren(fragment)
    position()
    const choices = [...panel.querySelectorAll('[role="option"]:not([aria-disabled])')]
    highlight(choices.find(item => item.dataset.index === old) || choices.find(item => item.getAttribute('aria-selected') === 'true') || choices[0])
  }
  function close() {
    if (!expanded) return
    expanded = false
    query = ''
    highlight(null)
    watcher.disconnect()
    trigger.setAttribute('aria-expanded', 'false')
    if (native && panel.matches(':popover-open')) panel.hidePopover()
    if (!native) panel.hidden = true
    display()
  }
  function open() {
    if (expanded || trigger.disabled || !trigger.isConnected || !root.getClientRects().length) return
    if (native) panel.showPopover({ source: trigger })
    else panel.hidden = false
    expanded = true
    trigger.setAttribute('aria-expanded', 'true')
    watcher.observe(trigger)
    watcher.observe(panel)
    render()
    if (!query) trigger.select()
  }
  function choose(item) {
    if (!item || item.hasAttribute('aria-disabled')) return
    const option = select.options[item.dataset.index]
    if (!option || option.matches(':disabled')) return
    const changed = select.multiple || !option.selected
    option.selected = select.multiple ? !option.selected : true
    if (!select.multiple) close()
    if (changed) change()
    trigger.focus({ preventScroll: true })
  }
  function refresh() {
    trigger.disabled = select.matches(':disabled')
    if (trigger.disabled) close()
    const name = select.getAttribute('aria-label') || Array.from(select.labels, label => label.textContent.trim()).join(' ') || trigger.placeholder
    for (const element of [trigger, panel]) element.setAttribute('aria-label', name)
    for (const key of ['aria-labelledby', 'aria-describedby', 'aria-invalid']) {
      if (select.hasAttribute(key)) trigger.setAttribute(key, select.getAttribute(key))
      else trigger.removeAttribute(key)
    }
    trigger.setAttribute('aria-required', String(select.required))
    panel.setAttribute('aria-multiselectable', String(select.multiple))
    display()
    if (expanded) render()
  }
  on(trigger, 'focus', () => trigger.select())
  on(trigger, 'click', open)
  on(trigger, 'input', event => {
    event.stopPropagation()
    query = trigger.value
    if (expanded) render()
    else open()
  })
  on(trigger, 'change', event => event.stopPropagation())
  on(trigger, 'blur', close)
  if (!native) on(root.ownerDocument, 'pointerdown', event => {
    if (!event.composedPath().includes(root)) close()
  }, true)
  on(trigger, 'keydown', event => {
    if (event.isComposing) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!expanded) return open()
      const items = [...panel.querySelectorAll('[role="option"]:not([aria-disabled])')]
      const step = event.key === 'ArrowDown' ? 1 : -1
      highlight(items[(items.indexOf(active) + step + items.length) % items.length])
    } else if (expanded && ['Enter', 'Escape'].includes(event.key)) {
      event.preventDefault()
      event.stopPropagation()
      if (event.key === 'Enter') choose(active)
      else close()
    }
  })
  on(panel, 'mousedown', event => event.preventDefault())
  on(panel, 'click', event => choose(event.target.closest('[role="option"]')))
  on(panel, 'toggle', () => { if (native && !panel.matches(':popover-open')) close() })
  on(select, 'invalid', event => {
    event.preventDefault()
    trigger.setAttribute('aria-invalid', 'true')
    trigger.focus()
  })
  on(window, 'scroll', position, true)
  on(window, 'resize', position)
  return {
    refresh, api: { open() { trigger.focus(); open() }, close },
    destroy() {
      close()
      select.hidden = hidden
      trigger.remove()
      summary.remove()
      panel.remove()
    }
  }
})
