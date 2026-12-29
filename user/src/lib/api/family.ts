import { sessionToken } from './session'
import type { Access, Action, Household } from '@shared/family'
import { request } from './game'

export const signIn = (mode: 'login' | 'register' | 'recover', form: Record<string, string | boolean>) =>
  request<Access>(mode === 'login' ? 'login' : 'family/' + mode, form, 'POST')
export const logout = (token: string) => request('family/logout', {}, 'POST', token)
export const loadFamily = (token: string) => request<Household>('family', undefined, 'GET', token)
export async function changeFamily(token: string, action: Action) {
  if (action.action === 'child') {
    const { identity, password, name, age, guardian } = action
    return request<Household>('family/children', { identity, password, name, age, guardian }, 'POST', token)
  }
  const result = await request<Household | { ended: true }>('family', action, 'PUT', token)
  return 'ended' in result ? null : result
}

export function familyRequest<T>(path: string, method = 'GET', body?: unknown) {
  return request<T>('family/' + path, body, method, sessionToken())
}
