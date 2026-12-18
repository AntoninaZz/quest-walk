export interface FieldIssue {
  message?: string
}

export interface FieldState {
  invalid?: boolean
  value?: unknown
  error?: FieldIssue | null
  errors?: FieldIssue[]
}

export interface FieldErrorProps {
  state?: FieldState
}
