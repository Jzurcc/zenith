import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { ApiError, apiFetch } from '../../lib/apiClient'
import type { AuthenticatedUser, PractitionerRole } from './types'

export const AUTH_QUERY_KEY = ['auth', 'me'] as const

export const useCurrentUser = () =>
  useQuery<AuthenticatedUser | null, ApiError>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      try {
        return await apiFetch<AuthenticatedUser>('/api/v1/auth/me')
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          return null
        }
        throw err
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  })

export const useDemoLogin = () => {
  const queryClient = useQueryClient()

  return useMutation<AuthenticatedUser, ApiError, PractitionerRole>({
    mutationFn: (role) =>
      apiFetch<AuthenticatedUser>('/api/v1/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role }),
      }),
    onSuccess: (user) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, user)
    },
  })
}

export const useLogout = () => {
  const queryClient = useQueryClient()

  return useMutation<{ status: string }, ApiError, void>({
    mutationFn: () =>
      apiFetch<{ status: string }>('/api/v1/auth/logout', {
        method: 'POST',
      }),
    onSuccess: () => {
      queryClient.setQueryData(AUTH_QUERY_KEY, null)
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== 'auth' })
    },
  })
}
