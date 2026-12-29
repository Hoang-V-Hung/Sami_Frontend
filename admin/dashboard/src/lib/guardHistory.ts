// A history traversal can unmount a form before popstate reaches its listener.
// Use the earlier, cancellable navigation event when the browser supports it.
export function guardHistory(canLeave: () => boolean) {
  const url = location.pathname + location.search
  const state = history.state
  let approved = false
  function onNavigate(event: NavigateEvent) {
    approved = false
    if (event.navigationType !== 'traverse' || !event.destination.sameDocument || !event.cancelable) return
    const target = new URL(event.destination.url)
    if (target.pathname + target.search === url) return
    approved = canLeave()
    if (!approved) event.preventDefault()
  }
  function onHistory(event: PopStateEvent) {
    if (approved || location.pathname + location.search === url || canLeave()) return
    event.stopImmediatePropagation()
    history.pushState(state, '', url)
  }
  window.navigation?.addEventListener('navigate', onNavigate, true)
  window.addEventListener('popstate', onHistory, true)
  return () => {
    window.navigation?.removeEventListener('navigate', onNavigate, true)
    window.removeEventListener('popstate', onHistory, true)
  }
}
