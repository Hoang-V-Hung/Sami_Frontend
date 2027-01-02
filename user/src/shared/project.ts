// Generated from be/shared by npm run shared:sync.
import type { Assessment, Scope } from './review.ts'
import type { Education } from './lessons.ts'
import type { StudioDoc } from './model.ts'
import type { Topic } from './topics.ts'

export type Stage = 'draft' | 'changes' | 'review' | 'approved' | 'published'

export interface StoryInfo {
  title: string
  summary: string
  topic?: Topic
  topicTitle?: string
  education?: Education
}

export interface Published extends StoryInfo {
  id: string
  revision?: number
  sceneCount?: number
  chapterCount?: number
  roleNames?: readonly string[]
  cover?: number
  coverImage?: string
  customArt?: boolean
}

export interface ProjectRow extends Published {
  id: string
  status: Stage
  revision: number
  note: string
  updatedAt: string
  reviewed?: Scope[]
  sceneCount: number
}

export interface Project extends ProjectRow {
  assessment?: Assessment
  doc: StudioDoc
  history: Array<{ at: string; actor: string; action: string; note: string }>
}

export interface Report {
  id: string
  reason: string
  story?: string
  createdAt: string
  resolved: boolean
  assigned?: string
  decision?: 'review' | 'urgent' | 'safe'
  decidedAt?: string
}
