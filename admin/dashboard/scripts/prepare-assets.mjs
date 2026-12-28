import { cp } from 'node:fs/promises'

const from = new URL('../../../user/public/game/', import.meta.url)
const to = new URL('../public/game/', import.meta.url)
await cp(from, to, { recursive: true })
