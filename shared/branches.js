const letter = index => String.fromCharCode(65 + index)

export const edges = (s) =>
  s.type === 'choice' ? s.options.map((o) => o.to) : s.type === 'end' ? [] : [s.to]
export function validate(doc) {
  const list = () => doc.scenes,
    find = (id) => list().find((s) => s.id === id)
  const out = [],
    visited = new Set(),
    stack = [list()[0].id],
    end = new Set(
      list()
        .filter((s) => s.type === 'end')
        .map((s) => s.id),
    )
  while (stack.length) {
    let n = stack.pop()
    if (!visited.has(n) && find(n)) {
      visited.add(n)
      stack.push(...edges(find(n)))
    }
  }
  for (let k = 0; k < list().length; k++)
    list().forEach((s) => {
      if (edges(s).some((n) => end.has(n))) end.add(s.id)
    })
  for (const s of list()) {
    const fail = (msg, area) => out.push({ id: s.id, msg, area })
    if (!visited.has(s.id)) fail('Chưa có đường đi từ cảnh mở đầu.', 'map')
    if (!s.title.trim()) fail('Thiếu tên cảnh.', 'metadata')
    if (s.lines.some((l) => !l.text.trim())) fail('Còn lượt thoại trống.', 'voice')
    if (s.type === 'choice') {
      if (!s.question.trim()) fail('Chưa nhập câu hỏi.', 'links')
      if (s.options.length !== 3) fail('Bản thử 12 Giây cần 3 phương án.', 'links')
      s.options.forEach((o, i) => {
        if (!o.text.trim()) fail('Phương án ' + letter(i) + ' còn trống.', 'links')
      })
    }
    edges(s).forEach((n, i) => {
      if (!find(n))
        fail((s.type === 'choice' ? 'Phương án ' + letter(i) : 'Cảnh này') + ' chưa có cảnh đích.', 'links')
    })
    if (!end.has(s.id) && edges(s).every((n) => find(n))) fail('Không có đường đến phần suy ngẫm.', 'links')
  }
  if (doc.guide.some((x) => !x.trim()))
    out.push({ id: 0, msg: 'Hướng dẫn phụ huynh chưa đủ ba bước.', area: 'guide' })
  return out
}
