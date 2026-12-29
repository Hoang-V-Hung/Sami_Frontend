export const sessionKey = 'sami.session'
export function sessionToken() {
  return typeof sessionStorage === 'undefined' ? undefined : sessionStorage.getItem(sessionKey) ?? undefined
}
