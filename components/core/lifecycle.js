import { resolve } from './dom.js'
import { emit } from './events.js'

const definitions = []
const paused = new WeakSet()

export function manage(definition) {
  definitions.push(definition)
  definition.sync = element => {
    try {
      if (paused.has(element) || !element.isConnected || !element.matches(definition.selector)) {
        release(definition, element)
      } else {
        definition.connect(element)
      }
    } catch (error) {
      emit(element, 'ui:error', { error, action: 'connect' })
      console.error(error)
    }
  }
}

function release(definition, element) {
  const entry = definition.instances.get(element)
  definition.instances.delete(element)
  entry?.destroy()
}

export function visit(definition, scope, callback) {
  if (scope?.matches?.(definition.selector)) callback(scope)
  scope?.querySelectorAll?.(definition.selector).forEach(callback)
}

function apply(target, action) {
  const scope = resolve(target)
  for (const def of definitions) {
    visit(def, scope, element => {
      try {
        if (action === 'refresh') {
          def.instances.get(element)?.refresh()
          return
        }
        if (action === 'destroy' || action === 'reset') {
          paused.add(element)
          release(def, element)
        }
        if (action !== 'destroy') {
          paused.delete(element)
          def.sync(element)
        }
      } catch (error) {
        emit(element, 'ui:error', { action, error })
        console.error(error)
      }
    })
  }
}

export const init = (target = document) => apply(target, 'init')
export const refresh = (target = document) => apply(target, 'refresh')
export const destroy = (target = document) => apply(target, 'destroy')
export const reset = (target = document) => apply(target, 'reset')

function lookup(target, create) {
  const element = resolve(target)
  const def = definitions.find(d => element?.matches?.(d.selector))
  if (!def || !element.isConnected) return null
  if (create) {
    paused.delete(element)
    def.sync(element)
  }
  return def.instances.get(element)?.api ?? null
}

export const getInstance = target => lookup(target, false)
export const getOrCreateInstance = target => lookup(target, true)
