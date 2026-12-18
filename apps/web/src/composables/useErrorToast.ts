import { useToast } from 'primevue/usetoast'
import { useI18n } from 'vue-i18n'
import { ErrorCode } from '@quest/shared'
import { ApiError } from '@/api'

const TOAST_LIFE_MS = 4000

export default function useErrorToast() {
  const toast = useToast()
  const { t } = useI18n()

  function errorMessage(error: unknown): string {
    const code = error instanceof ApiError ? error.code : ErrorCode.ServerError
    return t(`errors.${code}`)
  }

  function showError(error: unknown): void {
    console.error(error)
    toast.add({ severity: 'error', summary: errorMessage(error), life: TOAST_LIFE_MS })
  }

  function showSuccess(summary: string): void {
    toast.add({ severity: 'success', summary, life: TOAST_LIFE_MS })
  }

  return { errorMessage, showError, showSuccess }
}
