const root = document.documentElement
const navigation = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'])
const textField = 'textarea, [contenteditable]:not([contenteditable="false"]), input:not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="image"])'

document.addEventListener('pointerdown', () => {
  root.setAttribute('data-pointer-focus', '')
}, true)

document.addEventListener('keydown', event => {
  if (!root.hasAttribute('data-pointer-focus')) return
  const editing = event.target instanceof Element && event.target.matches(textField)
  if (event.key === 'Tab' || (navigation.has(event.key) && !editing)) {
    root.removeAttribute('data-pointer-focus')
  }
}, true)
