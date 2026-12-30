import { useState } from 'react'

/**
 * Holds a value while it is being dragged, so that the page can follow along
 * without a navigation for every step. `save` gets the value that was let go.
 */
export const useDraft = <T>(saved: T, save: (value: T) => Promise<void>) => {
  const [draft, setDraft] = useState<{ value: T } | null>(null)

  const commit = async (value: T) => {
    const committed = { value }
    setDraft(committed)
    await save(value)
    // Keep a newer value, from someone who has already started dragging again.
    setDraft((current) => (current === committed ? null : current))
  }

  return {
    value: draft ? draft.value : saved,
    change: (value: T) => setDraft({ value }),
    commit,
  }
}
