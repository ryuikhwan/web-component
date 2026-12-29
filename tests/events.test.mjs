import test from 'node:test'
import assert from 'node:assert/strict'
import { transitions } from '../components/core/events.js'

function setup() {
  const root = Object.assign(new EventTarget(), { isConnected: true })
  const changes = transitions(root, 'tab')
  const selected = []
  const select = index => changes.run('change', index, { index }, () => selected.push(index))
  return { root, changes, selected, select }
}

test('sync cancellation leaves state unchanged and allows retry', () => {
  const { root, select, selected } = setup()
  root.addEventListener('tab:beforechange', e => e.preventDefault(), { once: true })
  assert.equal(select(1), false)
  assert.equal(select(1), true)
  assert.deepEqual(selected, [1])
})

test('duplicates share work and a newer request cancels stale work', async () => {
  const { root, select, selected } = setup()
  const work = Promise.withResolvers()
  let signal
  root.addEventListener('tab:beforechange', e => {
    signal = e.detail.signal
    e.detail.waitUntil(work.promise)
  }, { once: true })
  const first = select(0)
  assert.equal(select(0), first)
  assert.equal(select(1), true)
  assert.ok(signal.aborted)
  assert.equal(await first, false)
  work.resolve()
  await work.promise
  assert.deepEqual(selected, [1])
})

test('failure emits an error and disposal stops pending transitions', async () => {
  const { root, changes, select, selected } = setup()
  const error = new Error('failed')
  let received
  root.addEventListener('tab:error', e => { received = e.detail.error })
  root.addEventListener('tab:beforechange', e => e.detail.waitUntil(Promise.reject(error)), { once: true })
  assert.equal(await select(2), false)
  assert.equal(received, error)
  assert.equal(select(2), true)
  root.addEventListener('tab:beforechange', e => e.detail.waitUntil(Promise.resolve()))
  const pending = select(3)
  changes.dispose()
  assert.equal(await pending, false)
  assert.deepEqual(selected, [2])
})
