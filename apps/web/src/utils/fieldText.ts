import type { FieldState } from '@/types/components/FieldError'

// PrimeVue Form exposes field values only inside the template slot, typed as unknown.
export default function fieldText(state: FieldState | undefined): string {
  return typeof state?.value === 'string' ? state.value : ''
}
