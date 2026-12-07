export interface VSCodeExtensionItem {
  id: string
  name: string
  publisher: string
  publisherId?: string
  verified?: boolean
  description: string
  version: string
  categories?: string[]
  iconUrl?: string | null
  packCount?: number
  activationMs?: number
  downloadCount?: number
  rating?: number
  installed?: boolean
  enabled?: boolean
  recommended?: boolean
  readme?: string
  walkthroughs?: {
    id: string
    title: string
    description: string
    steps: { id: string; title: string; description: string }[]
  }[]
  source?: string
}
