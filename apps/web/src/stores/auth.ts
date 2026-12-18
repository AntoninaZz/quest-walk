import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { UserRole, type LoginInput, type RegisterInput, type UpdateProfileInput, type UserDto } from '@quest/shared'
import * as authApi from '@/api/auth'
import queryClient from '@/plugins/queryClient'

export default defineStore('auth', () => {
  const user = ref<UserDto | null>(null)
  let restored: Promise<void> | null = null

  const isSignedIn = computed(() => user.value !== null)
  const isSuperadmin = computed(() => user.value?.role === UserRole.Superadmin)

  async function fetchUser(): Promise<void> {
    user.value = await authApi.fetchMe()
  }

  // The router guard awaits this once per page load; a failed attempt is retried on the next navigation.
  function restore(): Promise<void> {
    restored ??= fetchUser().catch(error => {
      restored = null
      throw error
    })
    return restored
  }

  async function login(input: LoginInput): Promise<void> {
    user.value = await authApi.login(input)
  }

  async function register(input: RegisterInput): Promise<void> {
    user.value = await authApi.register(input)
  }

  async function updateProfile(input: UpdateProfileInput): Promise<void> {
    user.value = await authApi.updateProfile(input)
  }

  async function logout(): Promise<void> {
    await authApi.logout()
    user.value = null
    queryClient.clear()
  }

  return { user, isSignedIn, isSuperadmin, restore, login, register, updateProfile, logout }
})
