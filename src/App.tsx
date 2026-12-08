import { useEffect } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { Toaster } from './components/ui/sonner'
import { router } from './router'
import { adminRouteIds } from './routes'
import { subscribeAdminSessionExpired } from './state/auth-session'
import { queryClient } from './state/query-client'

export default function App() {
  useEffect(() => {
    const unsubscribe = subscribeAdminSessionExpired(() => {
      if (router.state.matches.some((match) => match.routeId === adminRouteIds.layout && match.status === 'success')) {
        void router.invalidate()
      }
    })
    function restorePage(event: PageTransitionEvent) {
      if (event.persisted) void router.invalidate()
    }
    window.addEventListener('pageshow', restorePage)
    return () => {
      unsubscribe()
      window.removeEventListener('pageshow', restorePage)
    }
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <Toaster />
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
