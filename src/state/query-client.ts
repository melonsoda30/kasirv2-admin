import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
})

export function clearAdminData() {
  queryClient.removeQueries({ queryKey: ['admin'] })
  queryClient.getMutationCache().clear()
}
