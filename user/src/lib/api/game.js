async function request(path, body, method = 'GET') {
  const response = await fetch('/api/' + path, {
    method,
    ...(body && { body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }),
    signal: AbortSignal.timeout(8000),
    keepalive: method === 'PUT',
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error)
  return result
}

export const getStory = () => request('story')
export const listPublished = () => request('published')
export const getPublished = (id) => request('published/' + encodeURIComponent(id))
export const report = (reason) => request('reports', { reason }, 'POST')
export const loginDemo = (identity, password) => request('login', { identity, password }, 'POST')

// Serialize edits to the one demo household. Never send in-game choices, dialogue or quiz answers.
let pending = Promise.resolve()
export async function loadFamily() {
  await pending
  return request('family')
}
export function syncFamily({ consent, shared, invited, done, notifications, familyDone, feedback }, onError) {
  const flags = { consent, shared, invited, done, notifications, familyDone, feedback }
  pending = pending.then(() => request('family', flags, 'PUT')).catch(onError)
}
