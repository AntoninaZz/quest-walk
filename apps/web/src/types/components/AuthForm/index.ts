import type { LoginInput, RegisterFormInput } from '@quest/shared'

export interface AuthFormProps {
  isSignUp: boolean
}

export type AuthFormValues = LoginInput & Partial<Pick<RegisterFormInput, 'name' | 'confirmPassword'>>
