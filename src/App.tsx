import { useEffect } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { router } from './router'
import { paths } from './routes'
import { AdminApiError } from './state/admin-api'
import { clearAdminData, queryClient } from './state/query-client'

function handleSessionError(error: unknown) {
  if (!(error instanceof AdminApiError) || error.status !== 401) return
  if (router.state.location.pathname === paths.login) return
  clearAdminData()
  void router.invalidate()
}

export default function App() {
  useEffect(() => {
    const unsubscribeQueries = queryClient.getQueryCache().subscribe((event) => {
      if (event.type === 'updated' && event.action.type === 'error') handleSessionError(event.action.error)
    })
    const unsubscribeMutations = queryClient.getMutationCache().subscribe((event) => {
      if (event.type === 'updated' && event.action.type === 'error') handleSessionError(event.action.error)
    })
    function restorePage(event: PageTransitionEvent) {
      if (event.persisted) void router.invalidate()
    }
    window.addEventListener('pageshow', restorePage)
    return () => {
      unsubscribeQueries()
      unsubscribeMutations()
      window.removeEventListener('pageshow', restorePage)
    }
  }, [])

  return <QueryClientProvider client={queryClient}><RouterProvider router={router} /></QueryClientProvider>
}
