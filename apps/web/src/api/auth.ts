import type { ChangePasswordInput, LoginInput, RegisterInput, UpdateProfileInput, UserDto } from '@quest/shared'
import { api } from './index'

export const fetchMe = () => api.get<UserDto | null>('/auth/me')
export const login = (input: LoginInput) => api.post<UserDto>('/auth/login', input)
export const register = (input: RegisterInput) => api.post<UserDto>('/auth/register', input)
export const updateProfile = (input: UpdateProfileInput) => api.put<UserDto>('/auth/me', input)
export const changePassword = (input: ChangePasswordInput) => api.put<void>('/auth/me/password', input)
export const logout = () => api.post<void>('/auth/logout')
