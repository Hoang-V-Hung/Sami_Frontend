import { bindGraphPan } from '../actions/graphPan'
import { list, find, seq } from '../core/selection'
import { destinations } from '@shared/branches'
import { esc, letter } from './controls'
import { thumb } from './canvas'
import { badge } from './sidebar'
import { type Editor } from '../core/context'
import { type Scene } from '@shared/model'

export function graph(ctx: Editor, reset = false) {
  const previous = !reset && ctx.$('.graphscroll')
  const drawing = previous && previous.querySelector('svg')?.getBoundingClientRect()
  const viewport = previous && previous.getBoundingClientRect()
  // Keep the same point in the middle of the viewport when zooming.
  const focus = drawing && viewport && drawing.width && drawing.height ? {
    x: (viewport.left + previous.clientWidth / 2 - drawing.left) / drawing.width,
    y: (viewport.top + previous.clientHeight / 2 - drawing.top) / drawing.height,
  } : null
  const box = ctx.$('#desk'),
    lev = new Map<number, number>(),
    queue = [[list(ctx)[0].id, 0]]
  while (queue.length) {
    const [n, l] = queue.shift()!
    if (!find(ctx, n) || lev.has(n)) continue
    lev.set(n, l)
    destinations(ctx.doc, find(ctx, n)!).forEach((t) => queue.push([t, l + 1]))
  }
  const isolated = Math.max(...lev.values()) + 1
  list(ctx).forEach((s) => {
    if (!lev.has(s.id)) lev.set(s.id, isolated)
  })
  const cols: Scene[][] = []
  for (const s of list(ctx)) (cols[lev.get(s.id)!] ??= []).push(s)
  const rows = Math.max(...cols.map((c) => c.length)),
    W = cols.length * 220 - 32,
    H = rows * 178 + 50,
    pts = new Map<number, { x: number; y: number }>()
  cols.forEach((col, i) =>
    col.forEach((s, j) => pts.set(s.id, { x: 12 + i * 220, y: 28 + ((rows - col.length) / 2 + j) * 178 })),
  )
  let paths = '',
    nodes = ''
  list(ctx).forEach((s) => {
    let { x, y } = pts.get(s.id)!,
      a = x + 154,
      b = y + 62
    nodes += `<button style="top:${y}px;left:${x}px" class="node ${s.id === ctx.id ? 'here' : ''}" data-do="scene:${s.id}" title="${esc(s.title)}">${thumb(ctx, s)}<strong>${seq(ctx, s.id)} · ${esc(s.title)}</strong>${badge(s)}</button>`
    const targets = destinations(ctx.doc, s)
    targets.forEach((n, j) => {
      const sourceY = b + (j - (targets.length - 1) / 2) * 22,
        loc = pts.get(n),
        color = loc ? (s.type === 'choice' ? ['#7456e4', '#17987d', '#df894a'][j % 3] : '#9b9fb7') : '#cf4958'
      let path = 'M' + a + ' ' + sourceY
      if (loc) {
        const z = loc.y + 62
        if (loc.x > a)
          path += ' C' + (a + 38) + ' ' + sourceY + ' ' + (loc.x - 38) + ' ' + z + ' ' + loc.x + ' ' + z
        else
          path +=
            ' Q' +
            (a + 26) +
            ' ' +
            sourceY +
            ' ' +
            (a + 26) +
            ' ' +
            (y - 15) +
            ' H' +
            (loc.x - 10) +
            ' V' +
            z +
            ' H' +
            loc.x
        paths += `<path d="${path}" fill="none" stroke="${color}" stroke-width="2.2"/><path d="M${loc.x - 7} ${z - 5}l7 5-7 5" fill="${color}"/>`
      }
      if (s.type === 'choice' || !loc)
        paths += `<circle fill="${color}" cx="${a + 12}" cy="${sourceY}" r="10"/><text x="${a + 12}" y="${sourceY + 4}" text-anchor="middle" fill="white" font-weight="bold" font-size="12">${loc ? letter(j) : '!'}<title>${esc(s.options[j]?.text)}</title></text>`
    })
  })
  box.className = 'graph'
  box.innerHTML = `<div class="graphlabel"><strong>Luồng câu chuyện</strong><span>Kéo để di chuyển sơ đồ · Bấm vào cảnh để biên tập</span></div><div class="graphscroll"><div class="mapwrap"><div class="mapcanvas"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${paths}</svg>${nodes}</div></div></div>`
  const zone = ctx.$('.graphscroll')
  const w = zone.clientWidth
  const h = zone.clientHeight
  const scale = Math.max(0.62, Math.min(1.2, (w - 36) / W, (h - 32) / H)) * ctx.zoom
  const width = W * scale
  const height = H * scale
  // Let the user pan past the outermost nodes, including on small maps.
  const left = Math.max(w / 2, w - width / 2 - 24)
  const top = Math.max(h / 2, h - height / 2 - 24)
  ctx.$('.mapwrap').style.cssText = `width:${width + 2 * left}px;height:${height + 2 * top}px;`
  ctx.$('.mapcanvas').style.cssText = `left:${left}px;top:${top}px;transform:scale(${scale})`
  zone.scrollLeft = left + (focus ? focus.x * width : Math.min(w, width) / 2) - w / 2
  zone.scrollTop = top + (focus?.y ?? 0.5) * height - h / 2
  bindGraphPan(zone)
}
