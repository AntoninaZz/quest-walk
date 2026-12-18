import { QuestColor } from '@quest/shared'

// Literal class names so Tailwind can see them at build time.
export default function questColorSwatch(color: QuestColor): string {
  switch (color) {
    case QuestColor.Emerald:
      return 'bg-emerald-500'
    case QuestColor.Teal:
      return 'bg-teal-500'
    case QuestColor.Sky:
      return 'bg-sky-500'
    case QuestColor.Blue:
      return 'bg-blue-500'
    case QuestColor.Indigo:
      return 'bg-indigo-500'
    case QuestColor.Violet:
      return 'bg-violet-500'
    case QuestColor.Pink:
      return 'bg-pink-500'
    case QuestColor.Rose:
      return 'bg-rose-500'
    case QuestColor.Orange:
      return 'bg-orange-500'
    case QuestColor.Amber:
      return 'bg-amber-500'
  }
}
