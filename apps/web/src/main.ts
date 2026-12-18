import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'
import PrimeVue from 'primevue/config'
import ConfirmationService from 'primevue/confirmationservice'
import ToastService from 'primevue/toastservice'
import Tooltip from 'primevue/tooltip'
import { DARK_MODE_CLASS } from '@/constants'
import i18n from '@/plugins/i18n'
import theme from '@/plugins/theme'
import queryClient from '@/plugins/queryClient'
import router from '@/router'
import usePreferencesStore from '@/stores/preferences'
import installQuestAccentStyles from '@/utils/questAccentStyles'
import App from './App.vue'

import 'primeicons/primeicons.css'
import '@/assets/styles.css'

const app = createApp(App)

app.use(createPinia())
usePreferencesStore().init()
// Same layer order as styles.css, so Tailwind utilities override PrimeVue and its preflight doesn't.
const cssLayer = { name: 'primeui', order: 'theme, base, primeui, components, utilities' }
app.use(PrimeVue, { theme: { preset: theme, options: { darkModeSelector: `.${DARK_MODE_CLASS}`, cssLayer } } })
app.use(ToastService)
app.use(ConfirmationService)
app.directive('tooltip', Tooltip)
app.use(VueQueryPlugin, { queryClient })
app.use(i18n)
app.use(router)
app.mount('#app')
installQuestAccentStyles()
