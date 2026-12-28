'use client'

import { staffRequest, staffHeaders, signInAgain } from '@/lib/staff'
import { useEffect, useState } from 'react'
import { Player } from '@game/Player'
import { useSettings } from '@game/ui/useSettings'
import { setVoiceSession } from '@/voice/player'
import type { Script } from '@shared/progress'
import { playable } from '@shared/chapters'
import { storyCard, type StoryCard } from '@game/library/stories'
import { valid } from '@shared/schema'
import type { Project } from '@/components/workspace/model'

export default function StudioPreview() {
  const [script, setScript] = useState<Script>()
  const [card, show] = useState<StoryCard>()
  const [failed, fail] = useState(false)
  const prefs = useSettings()
  useEffect(() => {
    let active = true
    setVoiceSession(staffHeaders)
    async function load() {
      const params = new URLSearchParams(location.search)
      const id = params.get('preview')
      if (id && !/^[\w-]+$/.test(id)) throw Error()
      const project = id ? await staffRequest<Project>('/projects/' + id) : undefined
      const doc = project?.doc ?? await staffRequest('/sandbox')
      if (!valid(doc)) throw Error()
      if (active) show(storyCard({
        id: project?.id ?? 'preview', title: doc.title, summary: project?.summary ?? 'Bản xem thử Studio',
        education: project?.education, topic: project?.topic, chapterCount: doc.chapters?.length,
        sceneCount: doc.scenes.length, cover: doc.scenes[0].bg,
      }))
      if (active) setScript(playable(doc, project?.summary ?? 'Bản xem thử Studio', false, id ?? undefined))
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
    const id = script?.projectId
    location.assign(id ? '/admin?project=' + encodeURIComponent(id) : '/admin/studio')
  }
  return (
    <>
      <a className="skip" href="#main">
        Đến nội dung chính
      </a>
      <div id="root">
        {script && card ? (
          <Player card={card} send={async () => undefined} source={script} prefs={prefs} quit={quit} />
        ) : (
          <div className="waiting" role="status">
            {failed ? <a href="/admin">Chưa mở được kịch bản. Về quản trị</a> : 'Đang mở Dấu Chân…'}
          </div>
        )}
      </div>
    </>
  )
}
