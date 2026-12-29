export function emit(element, type, data = {}, cancelable = false) {
  const component = type.split(':')[0]
  return element.dispatchEvent(new CustomEvent(type, {
    bubbles: true, composed: true, cancelable,
    detail: { component, element, source: 'system', originalEvent: null, ...data }
  }))
}

// 대기 요청이 없을 때는 브라우저의 기본 이벤트와 같은 호출 스택에서 완료합니다.
export function transitions(element, component) {
  let current
  let disposed = false
  function cancel() {
    const task = current
    current = null
    task?.controller.abort()
  }

  function run(action, key, data, commit, event = null, source) {
    if (disposed || !element.isConnected) return false
    if (current?.key === key) return current.result ?? false
    cancel()
    const task = { key, controller: new AbortController() }
    current = task
    const { signal } = task.controller
    const promises = []
    const detail = {
      ...data, originalEvent: event,
      source: source ?? (!event ? 'api' : event.type.startsWith('key') || (event.type === 'click' && !event.detail) ? 'keyboard' : 'pointer')
    }
    let collecting = true
    function waitUntil(promise) {
      if (!collecting) throw new Error('waitUntil() must be called during event dispatch')
      promises.push(Promise.resolve(promise))
    }
    const allowed = emit(element, component + ':before' + action, { ...detail, signal, waitUntil }, true)
    collecting = false
    function fail(error) {
      if (current === task) {
        cancel()
        emit(element, component + ':error', { ...detail, action, error })
      }
      return false
    }
    function finish() {
      if (current !== task) return false
      try {
        if (!element.isConnected || commit() === false) {
          if (current === task) cancel()
          return false
        }
        if (current !== task) return false
        current = null
        emit(element, component + ':' + action, detail)
        return true
      } catch (error) {
        return fail(error)
      }
    }
    if (!allowed || signal.aborted) {
      if (current === task) cancel()
      Promise.allSettled(promises)
      return false
    }
    if (!promises.length) return finish()
    const aborted = new Promise(resolve => signal.addEventListener('abort', () => resolve(false), { once: true }))
    task.result = Promise.race([Promise.all(promises).then(finish, fail), aborted])
    return task.result
  }
  return { run, cancel, dispose() { disposed = true; cancel() } }
}
