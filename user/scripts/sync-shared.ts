// Run only in a checkout containing both repositories. Both Next apps build
// from the committed snapshot without accessing the NestJS working tree.
import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { bookNames } from '../../../be/shared/model.ts'
import { samples } from '../../../be/shared/stories/index.ts'
import { original, story } from '../../../be/shared/stories/blue-chair.ts'

const source = fileURLToPath(new URL('../../../be/shared/', import.meta.url))
const target = fileURLToPath(new URL('../src/shared/', import.meta.url))
const verify = process.argv.includes('--check')
const marker = '// Generated from be/shared by npm run shared:sync.\n'
const files = new Map<string, string>()

// The browser needs the engine, not the authors' scene builders.
for (const name of await readdir(source)) {
  if (name.endsWith('.ts')) files.set(name, await readFile(join(source, name), 'utf8'))
}

// Generate compact, ready-to-play JSON with a separate line per scene.
function addStory(id: string, data: unknown) {
  const name = 'stories/' + id + '.json'
  if (!/^[a-z0-9-]+$/.test(id) || files.has(name)) throw Error('Mã kịch bản trùng hoặc không hợp lệ: ' + id)
  files.set(name, JSON.stringify(data).replaceAll('{"id":', '\n  {"id":') + '\n')
}

addStory(original.id, story)
files.set('stories/blue-chair.ts', [
  "import type { Book } from '../model.ts'",
  "import data from './" + original.id + ".json'",
  'export const story = data as Book',
].join('\n') + '\n')

const catalog = samples.map(({ id, doc, summary, topic, revision }) => {
  addStory(id, doc)
  return { id, title: doc.title, summary, topic, cover: doc.scenes[0].bg, chapterCount: doc.chapters!.length,
    roleNames: Object.values(bookNames(doc.casting)), revision }
})
files.set('stories/index.ts', [
  "import type { StudioDoc } from '../model.ts'",
  'export const original = ' + JSON.stringify(original) + ' as const',
  "const unavailable = () => Promise.reject(new Error('Chỉ xem thử mẫu trong chế độ phát triển.'))",
  'export const samples = [',
  ...catalog.map(c => '  { ...(' + JSON.stringify(c) + ' as const), load: process.env.NODE_ENV === "production" ? unavailable : () => import(\'./' + c.id + '.json\').then(m => m.default as StudioDoc) },'),
  '] as const',
].join('\n') + '\n')

const changed: string[] = []
const existing = new Set((await readdir(target, { recursive: true })).filter(p => /\.(ts|json)$/.test(p)).map(p => p.replaceAll('\\', '/')))
for (const name of new Set([...files.keys(), ...existing])) {
  const dest = join(target, name)
  const old = existing.has(name) ? (await readFile(dest, 'utf8')).replaceAll('\r\n', '\n') : ''
  const contents = files.get(name)
  const json = name.endsWith('.json')
  if (json && contents === undefined) continue
  if (!json && old && !old.startsWith(marker)) {
    if (contents !== undefined) throw Error('Tệp không do shared:sync tạo: ' + name)
    continue
  }
  const expected = contents === undefined ? '' : (json ? '' : marker) + contents.replaceAll('\r\n', '\n')
  if (old === expected) continue
  changed.push(name)
  if (verify) continue
  if (contents === undefined) await unlink(dest)
  else {
    await mkdir(dirname(dest), { recursive: true })
    await writeFile(dest, expected)
  }
}
if (verify && changed.length) throw Error('Cần chạy npm run shared:sync cho ' + changed.join(', '))
console.log(files.size + ' tệp · ' + changed.length + ' thay đổi')
