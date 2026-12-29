import { pixels } from './dom.js'

const clamp = (value, low, high) => Math.max(low, Math.min(value, high))

// CSS 앵커를 기준으로 이동량을 계산하고 미지원 환경에는 뷰포트 좌표를 제공합니다.
export function positionFloating({ root, trigger, panel }, name) {
  const rect = trigger.getBoundingClientRect()
  const box = root.getBoundingClientRect()
  const width = document.documentElement.clientWidth
  const height = document.documentElement.clientHeight
  const style = getComputedStyle(panel)
  const gap = pixels(style, '--_' + name + '-gap')
  const edge = pixels(style, '--_' + name + '-edge')
  const rtl = style.direction === 'rtl'
  const px = (key, n) => panel.style.setProperty('--' + name + '-' + key, n + 'px')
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
  // 넓은 본문이 좌우 어느 쪽에도 들어가지 않으면 호출 버튼을 가리지 않도록 세로로 전환합니다.
  if (name === 'popover' && (side === 'left' || side === 'right') &&
      Math.max(room.left, room.right) < panel.offsetWidth + gap + edge) {
    side = room.bottom >= room.top ? 'bottom' : 'top'
  }
  const lateral = side === 'left' || side === 'right'
  const body = name === 'popover' && panel.querySelector(':scope > .body')
  const overflow = body ? body.scrollHeight - body.clientHeight : 0
  const required = lateral ? panel.offsetWidth : panel.scrollHeight + panel.offsetHeight - panel.clientHeight + overflow
  if (room[side] < required + gap + edge && room[opposite[side]] > room[side]) side = opposite[side]
  const limit = height - 2 * edge
  const space = room[side] - edge - gap
  px('room', lateral || space < pixels(style, '--_' + name + '-height') ? limit : Math.min(limit, space))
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
    panel.style.setProperty('--' + name + '-angle', { bottom: 45, left: 135, top: 225, right: 315 }[side] + 'deg')
  }
}
