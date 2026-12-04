import { useId, useState } from 'react'

export function useFilterDisclosure() {
  const id = useId()
  const [open, setOpen] = useState(false)
  return { id, open, onToggle: () => setOpen((previous) => !previous) }
}
