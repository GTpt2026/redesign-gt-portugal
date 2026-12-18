'use client'

import { useEffect } from 'react'
import { captureAttribution } from '@/lib/attribution'

/** Remembers how the visitor arrived (see lib/attribution.js). Renders nothing. */
export default function AttributionTracker() {
  useEffect(() => { captureAttribution() }, [])
  return null
}
