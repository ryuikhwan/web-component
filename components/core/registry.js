import { manage, visit, refresh } from './lifecycle.js'

const definitions = []
let observer
function dispatch(records) {
  for (const def of definitions) {
    const own = records.filter(record => {
      if (record.type === 'attributes') return def.attributes.includes(record.attributeName)
      if (record.type === 'characterData') return def.characterData
      return true
    })
    if (!own.length) continue
    try {
      def.records(own, def.sync)
    } catch (error) {
      console.error(def.selector, error)
    }
  }
}

export function register(def) {
  if (typeof document === 'undefined') return
  manage(def)
  definitions.push(def)
  if (!observer) {
    observer = new MutationObserver(dispatch)
    window.addEventListener('pageshow', event => { if (event.persisted) refresh() })
  }
  // 지연 import가 추가한 속성도 같은 관찰자에서 감시합니다.
  observer.observe(document.documentElement, {
    subtree: true, childList: true, attributes: true,
    characterData: definitions.some(d => d.characterData),
    attributeFilter: [...new Set(definitions.flatMap(d => d.attributes))]
  })
  visit(def, document, def.sync)
}
