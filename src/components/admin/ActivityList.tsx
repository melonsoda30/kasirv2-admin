import type { ActivityItem } from '../../activity'
import { Icon } from './Icon'

export function ActivityList({ items }: { items: (ActivityItem & { id?: number })[] }) {
  return <ul className="activity-list" role="list">
    {items.map(({ id, icon, tone, title, detail, time }) => <li key={id ?? title}>
      <span className={'activity-icon ' + tone}><Icon name={icon} size={17} /></span>
      <div>
        <strong>{title}</strong>
        <p className="secondary">{detail}</p>
      </div>
      <span className="muted activity-list-time">{time}</span>
    </li>)}
  </ul>
}
