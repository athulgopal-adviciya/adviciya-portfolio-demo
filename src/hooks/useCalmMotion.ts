'use client'

import { useSyncExternalStore } from 'react'

export type MotionMode = 'full' | 'calm'

const QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
}

const getSnapshot = (): MotionMode => (window.matchMedia(QUERY).matches ? 'calm' : 'full')
const getServerSnapshot = (): MotionMode => 'full'

/**
 * The single source for the motion branch. SSR renders 'full' and hydration
 * corrects it with no flash. No component calls matchMedia directly.
 *
 * 'calm' keeps every fade and colour transition and removes all movement; figures
 * render fully drawn and the video never plays.
 */
export function useCalmMotion(): MotionMode {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
