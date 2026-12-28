// 컴포넌트는 selector와 변경 처리만 등록합니다. 문서 관찰은 한 번만 연결합니다.
const definitions = []
let observer

export function treeOf(node) {
  return node.getRootNode()
}

export function activeElement(node) {
  return treeOf(node).activeElement
}

export function elementById(node, id) {
  if (!id) return null
  const tree = treeOf(node)
  return typeof tree.getElementById === 'function' ? tree.getElementById(id) : null
}

export function register(definition) {
  definitions.push(definition)
  definition.start()
  // 모든 모듈이 등록을 마친 뒤에 관찰 속성 목록을 확정합니다.
  queueMicrotask(observe)
}

function observe() {
  if (observer) return
  const attributes = new Set()
  let characterData = false
  for (const definition of definitions) {
    for (const name of definition.attributes) attributes.add(name)
    if (definition.characterData) characterData = true
  }
  observer = new MutationObserver(records => {
    for (const definition of definitions) {
      // 다른 컴포넌트가 구독하는 속성 변경은 넘기지 않습니다.
      const own = records.filter(record => {
        if (record.type === 'attributes') return definition.attributes.includes(record.attributeName)
        if (record.type === 'characterData') return Boolean(definition.characterData)
        return true
      })
      if (own.length) definition.records(own)
    }
  })
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    characterData,
    attributeFilter: [...attributes]
  })
}
