import { activity, type ActivityItem } from '../../activity'
import { Icon } from './Icon'

export function Timeline({ items = activity }: { items?: ActivityItem[] }) {
  return <ul className="timeline">{items.map((item) => <li key={item.title}>
    <span className={'activity-icon ' + item.tone}><Icon name={item.icon} size={17} /></span>
    <div><strong>{item.title}</strong><div className="secondary">{item.detail}</div><div className="muted">{item.time}</div></div>
  </li>)}</ul>
}
