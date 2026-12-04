import type { ReactNode } from 'react'
import { Icon } from './Icon'

export function Table({ columns, children, footer }: { columns: string[]; children: ReactNode; footer?: ReactNode }) {
  return <div className="table-shell"><div className="table-scroll"><table><thead><tr>{columns.map((column, index) => <th key={index} scope="col" className={['Nilai', 'Nominal'].includes(column) ? 'numeric-heading' : undefined}>{column || <span className="sr-only">Aksi</span>}</th>)}</tr></thead><tbody>{children}</tbody></table></div>{footer && <div className="table-footer">{footer}</div>}</div>
}

export function EmptyRow({ columns, children = 'Tidak ada data yang cocok.' }: { columns: number; children?: ReactNode }) {
  return <tr><td colSpan={columns}><div className="empty"><Icon name="search" size={24} />{children}</div></td></tr>
}
