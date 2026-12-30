import { register } from './registry.js'
import { visit } from './lifecycle.js'

// 원본 컨트롤 교체와 동적 삽입을 처리하고 생성된 UI 변경은 무시합니다.
export function enhance(selector, control, mount) {
  const instances = new WeakMap()
  const def = {
    selector, instances,
    attributes: ['disabled', 'readonly', 'required', 'min', 'max', 'step', 'value', 'multiple', 'selected', 'label', 'aria-invalid', 'aria-describedby'],
    connect(root) {
      const input = root.querySelector(':scope > ' + control)
      const previous = instances.get(root)
      if (previous && previous.input === input) return previous.refresh()
      previous?.destroy()
      instances.delete(root)
      if (!input) return
      const controller = new AbortController()
      const on = (node, type, listener, capture = false) => node.addEventListener(type, listener, { capture, signal: controller.signal })
      const change = () => {
        input.dispatchEvent(new Event('input', { bubbles: true, composed: true }))
        input.dispatchEvent(new Event('change', { bubbles: true }))
      }
      const entry = mount(root, input, on, change)
      on(input, 'input', entry.refresh)
      on(input, 'change', entry.refresh)
      // 사용자 클릭으로 시작된 reset은 마이크로태스크 이후에 기본값을 복원할 수 있습니다.
      on(root.getRootNode(), 'reset', event => {
        if (event.target === input.form) setTimeout(() => {
          if (controller.signal.aborted || event.defaultPrevented) return
          entry.api?.close?.()
          entry.refresh()
        }, 0)
      }, true)
      instances.set(root, {
        input, refresh: entry.refresh,
        api: Object.freeze({ refresh: entry.refresh, ...entry.api }),
        destroy() { controller.abort(); entry.destroy() }
      })
      entry.refresh()
    },
    records(records, sync) {
      const roots = new Set()
      const add = root => roots.add(root)
      for (const record of records) {
        const target = record.target
        if (target.matches?.('fieldset') && record.attributeName === 'disabled') visit(def, target, add)
        const root = target.closest?.(selector)
        if (root && (target === root || target.closest(control)?.parentElement === root)) add(root)
        for (const node of [...record.addedNodes, ...record.removedNodes]) visit(def, node, add)
      }
      roots.forEach(sync)
    }
  }
  register(def)
}
