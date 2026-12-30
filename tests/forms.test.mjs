import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { navigation } from '../docs/scripts/navigation.js'

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8')

test('form examples link labels and descriptions to unique controls in the same snippet', async () => {
  const css = await read('components/component.css')
  for (const [file, name, hasSpec] of navigation['Data input']) {
    assert.ok(hasSpec, name)
    assert.ok(css.includes('./' + file + '/' + file + '.css'), name)
    const page = await read('docs/components/' + file + '.html')
    const spec = await read('components/' + file + '/' + file + '.md')
    const examples = [...page.matchAll(/<code class="language-html">([\s\S]*?)<\/code>/g)]
    assert.ok(examples.length, name)
    const ids = new Set()
    for (const [, snippet] of examples) {
      const html = snippet.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')
      assert.ok(spec.includes(html), name + ' Markdown example differs')
      const local = new Set()
      for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) {
        assert.ok(!ids.has(id), name + ' duplicate ID ' + id)
        ids.add(id)
        local.add(id)
      }
      for (const [, refs] of html.matchAll(/(?:for|list|aria-describedby|aria-labelledby)="([^"]+)"/g)) {
        for (const ref of refs.split(' ')) assert.ok(local.has(ref), name + ' missing ' + ref)
      }
      assert.doesNotMatch(html, /<(?:fieldset|div)[^>]*tabindex=/)
    }
  }
})
