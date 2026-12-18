import { ref } from 'vue'
import { defineStore } from 'pinia'
import { Settings } from 'luxon'
import { z } from 'zod'
import { AppLocale, DARK_MODE_CLASS, StorageKey, ThemeMode } from '@/constants'
import i18n from '@/plugins/i18n'
import { readStorage, writeStorage } from '@/utils/storage'

function initialTheme(): ThemeMode {
  const stored = readStorage(StorageKey.Theme)
  if (stored === ThemeMode.Dark || stored === ThemeMode.Light) return stored
  return matchMedia('(prefers-color-scheme: dark)').matches ? ThemeMode.Dark : ThemeMode.Light
}

function initialLocale(): AppLocale {
  const stored = readStorage(StorageKey.Locale)
  if (stored === AppLocale.En || stored === AppLocale.Uk) return stored
  return navigator.language.toLowerCase().startsWith(AppLocale.Uk) ? AppLocale.Uk : AppLocale.En
}

function applyLocale(locale: AppLocale): void {
  i18n.global.locale.value = locale
  document.documentElement.lang = locale
  Settings.defaultLocale = locale
  z.config(locale === AppLocale.Uk ? z.locales.uk() : z.locales.en())
}

export default defineStore('preferences', () => {
  const theme = ref<ThemeMode>(initialTheme())
  const locale = ref<AppLocale>(initialLocale())

  function init(): void {
    document.documentElement.classList.toggle(DARK_MODE_CLASS, theme.value === ThemeMode.Dark)
    applyLocale(locale.value)
  }

  function toggleTheme(): void {
    theme.value = theme.value === ThemeMode.Dark ? ThemeMode.Light : ThemeMode.Dark
    document.documentElement.classList.toggle(DARK_MODE_CLASS, theme.value === ThemeMode.Dark)
    writeStorage(StorageKey.Theme, theme.value)
  }

  function setLocale(value: AppLocale): void {
    locale.value = value
    applyLocale(value)
    writeStorage(StorageKey.Locale, value)
  }

  return { theme, locale, init, toggleTheme, setLocale }
})
