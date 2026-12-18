import type { Ref } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type { AdminUserDto, ResetPasswordResultDto, SettingsDto, SettingsInput } from '@quest/shared'
import { api } from './index'

const ADMIN_KEY = 'admin'

export function useSettings() {
  return useQuery({
    queryKey: [ADMIN_KEY, 'settings'],
    queryFn: () => api.get<SettingsDto>('/admin/settings')
  })
}

export function useUpdateSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: SettingsInput) => api.put<SettingsDto>('/admin/settings', input),
    onSuccess: settings => queryClient.setQueryData([ADMIN_KEY, 'settings'], settings)
  })
}

export function useUsers(search: Ref<string>) {
  return useQuery({
    queryKey: [ADMIN_KEY, 'users', search],
    queryFn: () => api.get<AdminUserDto[]>(`/admin/users?search=${encodeURIComponent(search.value)}`)
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (userId: string) => api.post<ResetPasswordResultDto>(`/admin/users/${userId}/reset-password`)
  })
}
