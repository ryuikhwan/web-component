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

export function resolve(target) {
  return typeof target === 'string' ? document.querySelector(target) : target
}

// 위치 계산에 쓰는 길이 토큰은 px 또는 문서 루트 기준 rem입니다.
export function pixels(style, name) {
  const value = style.getPropertyValue(name).trim()
  return parseFloat(value) * (value.endsWith('rem') ? parseFloat(getComputedStyle(document.documentElement).fontSize) : 1)
}
