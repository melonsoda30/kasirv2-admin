import type { ComponentProps } from 'react'
import { Icon, type IconName } from './Icon'

export function SearchInput({ icon = 'search', ...props }: ComponentProps<'input'> & { icon?: IconName }) {
  return <span className="search-input"><Icon name={icon} size={17} /><input type="search" {...props} /></span>
}
