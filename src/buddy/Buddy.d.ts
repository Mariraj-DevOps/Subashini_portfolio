import type { FC } from 'react'

export interface BuddyMessages {
  sections: Record<string, { say: string; emotion?: string }>
  idle: string[]
  poke: string[]
  drag: string[]
  bye: string[]
  run?: string[]
  hop?: string[]
  fall?: string[]
  fly?: string[]
  plane?: string[]
  rocket?: string[]
  dive?: string[]
  dance?: string[]
  laugh?: string[]
  back?: string[]
  ask?: string
  yes?: string
}

declare const Buddy: FC<{ who?: 'mari' | 'candy'; messages: BuddyMessages }>
export default Buddy
export function preloadBuddy(who: 'mari' | 'candy'): void
