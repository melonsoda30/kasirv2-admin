import type { ComponentProps } from 'react'
import { Icon } from './Icon'

export function Select({ children, ...props }: ComponentProps<'select'>) {
  return <span className="select"><select {...props}>{children}</select><Icon name="down" size={16} /></span>
}
