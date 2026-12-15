import type { FC } from 'react'
import type { BuddyMessages } from './Buddy'

declare const BuddyHost: FC<{ who?: 'mari' | 'candy'; messages: BuddyMessages }>
export default BuddyHost
