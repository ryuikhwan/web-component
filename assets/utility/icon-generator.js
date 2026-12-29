// 저장소 루트에서 node assets/utility/icon-generator.js 실행
const fs = require('node:fs')
const path = require('node:path')
const root = path.join(__dirname, '../icons/library')
const libraries = {
  origin: { folder: 'origin', includeAll: true },
  remix: {
    folder: 'remixIcon',
    selected: ['sun-line', 'moon-line', 'menu-line', 'close-line', 'expand-left-right-line',
      'file-copy-line', 'add-line', 'search-line', 'check-line', 'notification-3-line']
  }
}

function collect(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) collect(file, files)
    else if (entry.isFile() && entry.name.endsWith('.svg')) files.push(file)
  }
  return files
}

const catalog = []
for (const [library, { folder, selected = [], includeAll }] of Object.entries(libraries)) {
  const dir = path.join(root, folder)
  const icons = new Map()
  const categories = new Map()
  for (const file of collect(dir).sort()) {
    const name = path.basename(file, '.svg')
    if (icons.has(name)) throw Error('중복 아이콘 이름 ' + name)
    const category = path.dirname(path.relative(dir, file)).split(path.sep).join(' / ')
    const group = category === '.' ? 'General' : category
    if (!categories.has(group)) categories.set(group, [])
    categories.get(group).push(name)
    const url = path.relative(dir, file).split(path.sep).map(encodeURIComponent).join('/')
    const selector = '.uix-icon[data-icon-library=' + JSON.stringify(library) + '][data-name=' + JSON.stringify(name) + ']'
    icons.set(name, selector + ' { mask-image: url("./' + url + '"); }')
  }
  if (!icons.size) throw Error('SVG 파일 없음 ' + folder)
  for (const name of selected) if (!icons.has(name)) throw Error('등록되지 않은 아이콘 ' + name)
  function write(suffix, rules) {
    fs.writeFileSync(path.join(dir, library + suffix + '.css'),
      '/* assets/utility/icon-generator.js 자동 생성 */\n' + rules.join('\n') + '\n')
  }
  write('', [...icons.values()])
  write('-selected', includeAll ? [...icons.values()] : [...new Set(selected)].map(name => icons.get(name)))
  catalog.push({ library, folder, categories: Object.fromEntries(categories) })
  console.log(library, icons.size, '개')
}

// 문서에서는 CSS 규칙을 다시 파싱하지 않고 파일명과 카테고리를 읽습니다.
fs.writeFileSync(path.join(root, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n')
