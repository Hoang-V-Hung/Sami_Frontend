'use client'

import { staffRequest, staffHeaders, signInAgain } from '@/lib/staff'
import { useEffect, useState } from 'react'
import { Player } from '@game/Player'
import { useSettings } from '@game/ui/useSettings'
import { setVoiceSession } from '@/voice/player'
import type { Script } from '@game/story/progress'
import { valid } from '@shared/schema'
import type { Project } from '@/components/workspace/model'

export default function StudioPreview() {
  const [script, setScript] = useState<Script>()
  const [failed, fail] = useState(false)
  const prefs = useSettings()
  useEffect(() => {
    let active = true
    setVoiceSession(staffHeaders)
    async function load() {
      const params = new URLSearchParams(location.search)
      const id = params.get('preview')
      if (id && !/^[\w-]+$/.test(id)) throw Error()
      const doc = id ? (await staffRequest<Project>('/projects/' + id)).doc : await staffRequest('/sandbox')
      if (!valid(doc)) throw Error()
      if (active) setScript({ doc, published: false, projectId: id ?? undefined })
    }
    load().catch((error) => {
      if (!active) return
      if (error.status === 401) signInAgain()
      else fail(true)
    })
    return () => {
      active = false
      setVoiceSession(() => ({}))
    }
  }, [])
  function quit() {
    const id = script?.doc && script.projectId
    location.assign(id ? '/admin?project=' + encodeURIComponent(id) : '/admin/studio')
  }
  return (
    <>
      <a className="skip" href="#main">
        Đến nội dung chính
      </a>
      <div id="root">
        {script ? (
          <Player source={script} prefs={prefs} quit={quit} />
        ) : (
          <div className="waiting" role="status">
            {failed ? <a href="/admin">Chưa mở được kịch bản. Về quản trị</a> : 'Đang mở Dấu Chân…'}
          </div>
        )}
      </div>
    </>
  )
}
