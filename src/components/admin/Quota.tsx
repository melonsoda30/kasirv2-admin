export function Quota({ used, limit, bar = false }: { used: number; limit: number; bar?: boolean }) {
  const ratio = limit ? used / limit : Number(used > 0) * 2
  const tone = ratio > 1 ? 'danger' : ratio >= .8 ? 'warning' : 'normal'
  return <span className="quota"><span className="mono">{used} / {limit || '—'}</span>{bar && <span className="quota-track"><span className={tone} style={{ width: Math.min(100, ratio * 100) + '%' }} /></span>}</span>
}
