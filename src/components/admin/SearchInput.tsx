import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { Search, type LucideIcon } from 'lucide-react'
import { cn } from '../ui/utils'

export function SearchInput({
  icon: SearchIcon = Search,
  className,
  value,
  onChange,
  onSearch,
  ...props
}: ComponentProps<'input'> & {
  icon?: LucideIcon
  onSearch?: (value: string) => void
}) {
  const [draft, setDraft] = useState<{ base: typeof value; text: string }>()
  const timer = useRef<number>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [value])

  return <span className="inline-flex min-h-9 min-w-0 items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-4 text-slate-400 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
    <SearchIcon size={17} className="shrink-0" strokeWidth={1.8} aria-hidden="true" />
    <input
      type="search"
      className={cn("min-w-0 w-0 flex-1 border-0 bg-transparent p-0 text-sm text-slate-900 focus:outline-none focus:shadow-none", className)}
      value={onSearch && draft && draft.base === value ? draft.text : value}
      onChange={(event) => {
        onChange?.(event)
        if (!onSearch) return
        const text = event.currentTarget.value
        setDraft({ base: value, text })
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => {
          setDraft(undefined)
          onSearch(text)
        }, 250)
      }}
      {...props}
    />
  </span>
}
