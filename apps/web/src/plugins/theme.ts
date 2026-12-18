import { definePreset } from '@primeuix/themes'
import Aura from '@primeuix/themes/aura'
import { QuestColor } from '@quest/shared'

export const DEFAULT_QUEST_COLOR = QuestColor.Emerald

const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const

export default definePreset(Aura, {
  semantic: {
    primary: Object.fromEntries(SHADES.map(shade => [shade, `{${DEFAULT_QUEST_COLOR}.${shade}}`]))
  }
})
