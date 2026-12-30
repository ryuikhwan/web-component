import { enhance } from '../core/form-control.js'

const day = 86400000
const iso = date => date.toISOString().slice(0, 10)
const parse = value => new Date(value + 'T00:00:00Z')
const today = () => {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

enhance('.uix-calendar', 'input[type="date"]', (root, input, on, change) => {
  const month = document.createElement('div')
  month.className = 'month'
  month.innerHTML = '<button type="button" aria-label="이전 달">−</button><strong aria-live="polite"></strong><button type="button" aria-label="다음 달">+</button><div class="days"></div>'
  root.append(month)
  const [prev, title, next, days] = month.children
  let cursor
  const dateText = new Intl.DateTimeFormat('ko', { dateStyle: 'full', timeZone: 'UTC' })
  const bound = (value, fallback) => {
    const date = parse(value)
    return Number.isFinite(+date) && iso(date) === value ? value : fallback
  }
  const minimum = () => bound(input.min, '0001-01-01')
  const maximum = () => bound(input.max, '9999-12-31')
  const clamp = value => value < minimum() ? minimum() : value > maximum() ? maximum() : value

  function draw(focus = false) {
    const first = parse(cursor.slice(0, 7) + '-01')
    const start = first.getUTCDay()
    const last = new Date(first)
    last.setUTCMonth(last.getUTCMonth() + 1, 0)
    const disabled = input.matches(':disabled')
    prev.disabled = disabled || iso(first) <= minimum()
    next.disabled = disabled || iso(last) >= maximum()
    title.textContent = first.getUTCFullYear() + '년 ' + (first.getUTCMonth() + 1) + '월'
    days.replaceChildren()
    for (const weekday of '일월화수목금토') {
      const label = document.createElement('span')
      label.textContent = weekday
      days.append(label)
    }
    const current = today()
    const probe = input.cloneNode()
    for (let n = 1; n <= last.getUTCDate(); n++) {
      const date = new Date(+first + (n - 1) * day)
      const value = iso(date)
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = n
      button.dataset.date = value
      probe.value = value
      button.disabled = disabled || !probe.validity.valid || input.readOnly
      button.tabIndex = -1
      button.setAttribute('aria-label', dateText.format(date))
      button.setAttribute('aria-pressed', String(value === input.value))
      if (value === current) button.setAttribute('aria-current', 'date')
      if (n === 1) button.style.gridColumnStart = start + 1
      days.append(button)
    }
    const active = days.querySelector('button:enabled[data-date="' + cursor + '"]') || days.querySelector('button:enabled')
    if (active) {
      active.tabIndex = 0
      if (focus) active.focus({ preventScroll: true })
    }
  }
  function move(delta) {
    const target = parse(cursor)
    target.setUTCMonth(target.getUTCMonth() + delta, 1)
    cursor = clamp(iso(target))
    draw()
  }
  on(prev, 'click', () => move(-1))
  on(next, 'click', () => move(1))
  on(days, 'click', event => {
    const value = event.target.dataset.date
    if (!value) return
    if (input.value !== value) {
      input.value = value
      change()
    }
    days.querySelector('button[aria-pressed="true"]')?.focus({ preventScroll: true })
  })
  on(days, 'keydown', event => {
    const rtl = getComputedStyle(root).direction === 'rtl'
    const delta = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
    if (!delta) return
    event.preventDefault()
    const date = parse(event.target.dataset.date)
    const probe = input.cloneNode()
    for (let i = 1; i <= 366; i++) {
      const value = iso(new Date(+date + delta * i * day))
      if (clamp(value) !== value || value < '0001-01-01' || value.startsWith('+')) break
      probe.value = value
      if (!probe.validity.valid) continue
      cursor = value
      draw(true)
      break
    }
  })
  function refresh() {
    cursor = clamp(input.value || today())
    draw()
  }
  return { refresh, destroy: () => month.remove() }
})
