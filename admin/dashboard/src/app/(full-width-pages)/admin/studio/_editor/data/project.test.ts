import { afterEach, describe, expect, it, vi } from 'vitest'
import { bookDocument } from '@shared/blue-chair/document'
import { loadProject } from './project'
import { createSaver } from './storage'

function staff(role = 'editor', status = 'draft') {
  return vi
    .fn()
    .mockResolvedValueOnce({ user: { role } })
    .mockResolvedValueOnce({ id: 'test', status, revision: 2, doc: bookDocument() })
}

afterEach(() => vi.unstubAllGlobals())

describe('Studio staff projects', () => {
  it.each([
    ['reviewer', 'draft'],
    ['admin', 'review'],
    ['editor', 'approved'],
    ['admin', 'published'],
  ])('does not start the editor for %s on a %s project', async (role, status) => {
    const request = staff(role, status)
    await expect(loadProject('test', request)).rejects.toThrow()
    expect(request.mock.calls.every((args) => args.length === 1)).toBe(true)
  })

  it('never falls back to the demo or writes on a failed load', async () => {
    const request = vi.fn().mockRejectedValueOnce(Object.assign(new Error(), { status: 401 }))
    await expect(loadProject('test', request)).rejects.toMatchObject({ status: 401 })
    expect(request.mock.calls).toEqual([['']])
  })

  it('waits for later edits before leaving and uses each new revision without touching the demo', async () => {
    const local = { getItem: vi.fn(), setItem: vi.fn() }
    vi.stubGlobal('localStorage', local)
    vi.stubGlobal('fetch', vi.fn())
    const request = staff('admin', 'changes')
    const { doc, project } = await loadProject('test', request)
    let finish!: (value: unknown) => void
    request
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finish = resolve
          }),
      )
      .mockResolvedValueOnce({ id: 'test', revision: 4 })
    const onStatus = vi.fn()
    const saver = createSaver(onStatus, project)
    doc.title = 'Một'
    saver.enqueue(doc)
    const first = saver.flush()
    doc.title = 'Hai'
    saver.enqueue(doc)
    const leaving = saver.flush()
    finish({ id: 'test', revision: 3 })
    await expect(first).resolves.toBe(true)
    await expect(leaving).resolves.toBe(true)
    expect(request.mock.calls.slice(2)).toEqual([
      ['/projects/test', 'PUT', { revision: 2, doc: { ...doc, title: 'Một' } }],
      ['/projects/test', 'PUT', { revision: 3, doc }],
    ])
    expect(project.revision).toBe(4)
    expect(onStatus).toHaveBeenLastCalledWith('saved')
    expect(fetch).not.toHaveBeenCalled()
    expect(local.setItem).not.toHaveBeenCalled()
    expect(local.getItem).not.toHaveBeenCalled()
  })

  it('blocks navigation and skips queued snapshots after a conflicting revision', async () => {
    const request = staff()
    const { doc, project } = await loadProject('test', request)
    request.mockRejectedValueOnce(Object.assign(new Error(), { status: 409 }))
    const onStatus = vi.fn()
    const saver = createSaver(onStatus, project)
    saver.enqueue(doc)
    const leaving = saver.flush()
    saver.enqueue({ ...doc, title: 'Đã sửa' })
    await expect(leaving).resolves.toBe(false)
    expect(onStatus).toHaveBeenLastCalledWith('error', expect.any(String), 409)
    expect(project.revision).toBe(2)
    expect(request).toHaveBeenCalledTimes(3)
  })
})
