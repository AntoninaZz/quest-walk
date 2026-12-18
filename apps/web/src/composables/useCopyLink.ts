import { useI18n } from 'vue-i18n'
import questShareUrl from '@/utils/questShareUrl'
import useErrorToast from './useErrorToast'

export default function useCopyLink() {
  const { t } = useI18n()
  const { showError, showSuccess } = useErrorToast()

  async function copyQuestLink(slug: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(questShareUrl(slug))
      showSuccess(t('common.linkCopied'))
    } catch (error) {
      showError(error)
    }
  }

  return { copyQuestLink }
}
