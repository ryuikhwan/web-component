// 스타일을 읽기 전에 저장된 설정을 복원해 첫 화면의 색상 전환을 막습니다.
(() => {
  const root = document.documentElement
  const system = matchMedia('(prefers-color-scheme: dark)')
  let preference = 'system'
  let theme = 'default'
  try {
    const saved = localStorage.getItem('youi-theme')
    const mode = localStorage.getItem('youi-mode') || saved
    if (['system', 'light', 'dark'].includes(mode)) preference = mode
    if (saved === 'ocean') theme = saved
    if (saved === 'light' || saved === 'dark') {
      localStorage.setItem('youi-mode', preference)
      localStorage.setItem('youi-theme', theme)
    }
  } catch { /* 저장소를 사용할 수 없어도 현재 페이지에서는 전환할 수 있습니다. */ }

  function apply() {
    root.dataset.theme = theme
    root.dataset.mode = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference
    if (!document.body) return
    const dark = root.dataset.mode === 'dark'
    document.querySelector('.youi-orb').dataset.type = dark ? 'light' : 'dark'
    document.querySelector('#mode .uix-icon').dataset.name = dark ? 'moon-line' : 'sun-line'
    for (const [key, value] of [['mode', preference], ['theme', theme]]) {
      const trigger = document.getElementById(key)
      const panel = trigger.nextElementSibling
      for (const item of panel.querySelectorAll('.item')) {
        const selected = item.value === value
        item.setAttribute('aria-current', String(selected))
        if (!selected) continue
        const label = item.textContent.trim()
        if (key === 'theme') trigger.querySelector('.label').textContent = label
        const resolved = value === 'system' ? (dark ? ' (다크)' : ' (라이트)') : ''
        trigger.setAttribute('aria-label', panel.getAttribute('aria-label') + ' · ' + label + resolved)
      }
    }
  }

  apply()
  document.addEventListener('DOMContentLoaded', () => {
    apply()
    for (const key of ['mode', 'theme']) {
      const panel = document.getElementById(key).nextElementSibling
      panel.addEventListener('click', event => {
        const item = event.target.closest('.item')
        if (!item) return
        if (key === 'mode') preference = item.value
        else theme = item.value
        apply()
        try { localStorage.setItem('youi-' + key, item.value) } catch {}
      })
    }
    system.addEventListener('change', () => {
      if (preference === 'system') apply()
    })
  })
})()
