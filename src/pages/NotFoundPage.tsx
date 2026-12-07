import { Button } from "../components/ui/button";
import { Link } from '@tanstack/react-router'
import { paths } from '../routes'

export default function NotFoundPage() {
  return <section className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm grid justify-items-center gap-2.5 px-3 py-11 whitespace-normal text-slate-600">
    <h1 className="text-2xl font-semibold tracking-tight">Halaman tidak ditemukan</h1>
    <Button asChild><Link to={paths.dashboard}>Buka Dashboard</Link></Button>
  </section>
}
