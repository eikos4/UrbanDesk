export type AnnouncementPriority = 'info' | 'urgent'

export interface PollOption {
  id: string
  text: string
  votes: number
}

export interface CommunityStats {
  announcements: number
  activePolls: number
  messagesToday: number
  pinnedCount: number
}

export interface Announcement {
  id: string
  title: string
  body: string
  priority: AnnouncementPriority
  pinned: boolean
  authorId: string
  authorName: string
  createdAt: string
}

export interface CreateAnnouncementInput {
  title: string
  body: string
  priority?: AnnouncementPriority
  pinned?: boolean
}

export interface UpdateAnnouncementInput {
  title?: string
  body?: string
  priority?: AnnouncementPriority
  pinned?: boolean
}

export interface Poll {
  id: string
  question: string
  options: PollOption[]
  endsAt: string | null
  authorId: string
  authorName: string
  totalVotes: number
  userVotedOptionId: string | null
  isOpen: boolean
  createdAt: string
}

export interface CreatePollInput {
  question: string
  options: string[]
  endsAt?: string | null
}

export interface VotePollInput {
  optionId: string
}

export interface ChatMessage {
  id: string
  message: string
  channel: string
  authorId: string
  authorName: string
  unitNumber: string | null
  createdAt: string
}

export interface CreateMessageInput {
  message: string
  channel?: string
}

export interface CommunityScope {
  role: 'building' | 'resident'
  buildingId: string
  userId: string
  name: string
}
