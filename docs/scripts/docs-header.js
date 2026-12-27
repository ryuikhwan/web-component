const themeButton = document.querySelector('#theme')
function applyTheme(theme) {
  const dark = theme === 'dark'
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
  document.querySelector('.youi-orb').dataset.type = dark ? 'light' : 'dark'
  themeButton.querySelector('.el-icon').dataset.name = dark ? 'sun-line' : 'moon-line'
  themeButton.querySelector('.label').textContent = dark ? '라이트 모드' : '다크 모드'
}
let initialTheme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
try { initialTheme = localStorage.getItem('youi-theme') || initialTheme } catch {}
applyTheme(initialTheme)
themeButton.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  applyTheme(theme)
  try { localStorage.setItem('youi-theme', theme) } catch {}
})

// 같은 탐색 요소를 대화상자로 옮겨 모바일에서도 현재 위치를 유지합니다.
const drawer = document.querySelector('#drawer')
const menu = document.querySelector('#menu')
export function setupDrawer(sidebar, toc) {
  const layout = document.querySelector('.docs-layout')
  const mobile = matchMedia('(max-width: 960px)')
  function revealCurrent() {
    sidebar.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }

  function placeNavigation() {
    if (mobile.matches) drawer.append(sidebar, toc)
    else {
      drawer.close()
      layout.prepend(sidebar)
      layout.append(toc)
      revealCurrent()
    }
  }
  placeNavigation()
  mobile.addEventListener('change', placeNavigation)
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', 'true')
    drawer.showModal()
    revealCurrent()
  })
  drawer.addEventListener('close', () => menu.setAttribute('aria-expanded', 'false'))
  drawer.addEventListener('click', event => {
    if (event.target.closest('a') || event.clientX > drawer.getBoundingClientRect().right) drawer.close()
  })
}
