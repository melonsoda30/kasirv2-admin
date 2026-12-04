import { useEffect } from 'react'
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { router } from './router'
import { paths } from './routes'
import { AdminApiError } from './state/admin-api'
import './App.css'

function handleSessionError(error: unknown) {
  if (!(error instanceof AdminApiError) || error.status !== 401) return
  if (router.state.location.pathname === paths.login) return
  queryClient.clear()
  void router.invalidate()
}

const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleSessionError }),
  mutationCache: new MutationCache({ onError: handleSessionError }),
  defaultOptions: { queries: { retry: false } },
})

export default function App() {
  useEffect(() => {
    function restorePage(event: PageTransitionEvent) {
      if (event.persisted) void router.invalidate()
    }
    window.addEventListener('pageshow', restorePage)
    return () => window.removeEventListener('pageshow', restorePage)
  }, [])

  return <QueryClientProvider client={queryClient}><RouterProvider router={router} /></QueryClientProvider>
}
