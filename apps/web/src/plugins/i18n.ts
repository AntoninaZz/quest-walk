import { createI18n } from 'vue-i18n'
import { AppLocale } from '@/constants'
import en, { type MessageSchema } from '@/i18n/en'
import uk from '@/i18n/uk'

const ukPlural = new Intl.PluralRules(AppLocale.Uk)

// Message order: zero | one | few | many.
function ukrainianPluralIndex(count: number): number {
  if (count === 0) return 0
  switch (ukPlural.select(count)) {
    case 'one':
      return 1
    case 'few':
      return 2
    default:
      return 3
  }
}

const i18n = createI18n<[MessageSchema], AppLocale, false>({
  legacy: false,
  locale: AppLocale.En,
  fallbackLocale: AppLocale.En,
  messages: { [AppLocale.En]: en, [AppLocale.Uk]: uk },
  pluralRules: { [AppLocale.Uk]: ukrainianPluralIndex }
})

export default i18n
