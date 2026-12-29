// Each graph render owns its scroll area. Capturing on the pressed element
// keeps a normal click on a scene intact, even if the mouse moves a little.
export function bindGraphPan(zone: HTMLElement) {
  let press: { id: number; x: number; y: number; left: number; top: number } | undefined
  let dragged = false

  zone.addEventListener('pointerdown', e => {
    dragged = false
    if (e.pointerType !== 'mouse' || e.button !== 0 || !(e.target instanceof Element)) return
    if (e.target === zone && (e.offsetX >= zone.clientWidth || e.offsetY >= zone.clientHeight)) return

    press = { id: e.pointerId, x: e.clientX, y: e.clientY, left: zone.scrollLeft, top: zone.scrollTop }
    e.target.setPointerCapture(e.pointerId)
    zone.classList.add('panning')
  })

  zone.addEventListener('pointermove', e => {
    if (!press || e.pointerId !== press.id) return
    const dx = e.clientX - press.x
    const dy = e.clientY - press.y
    if (!dragged && Math.hypot(dx, dy) < 4) return
    dragged = true
    zone.scrollLeft = press.left - dx
    zone.scrollTop = press.top - dy
  })

  function stop(e: PointerEvent) {
    if (press?.id !== e.pointerId) return
    press = undefined
    zone.classList.remove('panning')
  }
  zone.addEventListener('pointerup', stop)
  zone.addEventListener('pointercancel', stop)
  zone.addEventListener('lostpointercapture', stop)
  zone.addEventListener('click', e => {
    if (!dragged || e.detail === 0) return
    dragged = false
    e.preventDefault()
    e.stopPropagation()
  }, true)
}
