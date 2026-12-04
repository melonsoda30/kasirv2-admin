import { Link } from '@tanstack/react-router'
import { paths } from '../routes'

export default function NotFoundPage() {
  return <section className="card empty">
    <h1>Halaman tidak ditemukan</h1>
    <Link className="button primary" to={paths.dashboard}>Buka Dashboard</Link>
  </section>
}
