import { artBudget, backdrop, imageBytes } from '@shared/artwork'
import type { Scene } from '@shared/model'
import type { Editor } from '../core/context'
import { scenery, sprite } from './canvas'
import { btn, esc } from './controls'

function position(scene: Scene, who: number) {
  const actor = scene.cast.find(a => a.who === who)
  if (!actor) return ''
  const sliders = [
    ['x', 'Vị trí ngang', 0, 100],
    ['y', 'Độ cao', 0, 85],
    ['size', 'Kích thước', 10, 125],
  ] as const
  return `<div class="controls">
    ${sliders.map(([key, label, min, max]) => `<label>${label}<output>${actor[key] ?? 0}%</output>
      <input data-field="range:${key}" type="range" min="${min}" max="${max}" value="${actor[key] ?? 0}"></label>`).join('')}
    <div class="pose-tools">
      ${btn('flip', null, 'Lật ngang', actor.flip ? 'soft' : 'border', '', 'aria-pressed="' + Boolean(actor.flip) + '"')}
      ${btn('front', null, 'Lên trước', 'border', '', scene.cast.at(-1) === actor ? 'disabled' : '')}
      ${btn('behind', null, 'Ra sau', 'border', '', scene.cast[0] === actor ? 'disabled' : '')}
    </div>
  </div>`
}

export function visualPanel(ctx: Editor, scene: Scene) {
  const used = Math.ceil(100 * imageBytes(ctx.doc.art) / artBudget)
  return `<div class="row art-heading"><strong>Phông nền</strong>${btn('place', 'add', 'Thêm nền', 'soft')}</div>
    <div class="bglist">${ctx.bgNames.map((label, i) =>
      `<button data-do="bg:${i}" title="${esc(label)}" aria-pressed="${scene.bg === i}" class="${scene.bg === i ? 'picked' : ''}">
        <span class="scenery bg${i}" ${scenery(ctx, i)}></span><span>${esc(label)}</span>
      </button>`).join('')}</div>
    ${backdrop(ctx.doc.art, scene.bg) ? btn('place:' + scene.bg, 'pen', 'Sửa phông nền đang chọn', 'border wide') : ''}
    <div class="row art-heading"><strong>Nhân vật</strong>${btn('character', 'add', 'Thêm nhân vật', 'soft')}</div>
    ${ctx.names.map((name, i) => {
      const on = scene.cast.some(a => a.who === i)
      const active = on && ctx.actor === i
      return `<div class="cast ${active ? 'picked' : ''}">
        <button data-do="person:${i}" title="${esc(name)}">
          <span class="avatar">${sprite(ctx, { x: 50, size: 150, who: i })}</span><span>${esc(name)}${ctx.doc.chapters && i < 2 ? '<small class="playable-label">Vai người chơi ' + (i + 1) + '</small>' : ''}</span>
        </button>
        ${btn('character:' + i, 'pen', '', '', 'Sửa nhân vật ' + name)}
        ${btn(on ? 'hide:' + i : 'person:' + i, on ? 'minus' : 'add', '', on ? '' : 'soft',
          on ? 'Ẩn ' + name + ' khỏi cảnh' : 'Thêm ' + name + ' vào cảnh')}
      </div>${active ? position(scene, i) : ''}`
    }).join('')}
    <small class="art-budget">Ảnh dùng chung trong truyện · Đã dùng ${used}% dung lượng</small>`
}
