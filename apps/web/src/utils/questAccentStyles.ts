import { QuestColor } from '@quest/shared'
import { DARK_MODE_CLASS } from '@/constants'

// PrimeVue resolves every design token on :root, so changing the primary palette there recolors the whole app.
// Instead, each `[data-quest-accent]` element re-declares the primary palette and every token derived from it,
// which makes only that subtree (a quest page) use the quest's color.

type Declarations = Map<string, string>

const STYLE_ELEMENT_ID = 'quest-accent-scopes'
const ROOT_SELECTOR = ':root, :host'
const DARK_SELECTOR = `.${DARK_MODE_CLASS}`
const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
const PALETTE_VAR = /^--p-primary-\d+$/
const VAR_REFERENCE = /var\((--[\w-]+)/g

function declarationsFor(selector: string, root: Declarations, dark: Declarations): Declarations | null {
  if (selector === ROOT_SELECTOR) return root
  if (selector === DARK_SELECTOR) return dark
  return null
}

function collectTokens(): { root: Declarations; dark: Declarations } {
  const root: Declarations = new Map()
  const dark: Declarations = new Map()

  function visit(rules: CSSRuleList): void {
    for (const rule of rules) {
      if (rule instanceof CSSGroupingRule) {
        visit(rule.cssRules)
        continue
      }
      if (!(rule instanceof CSSStyleRule)) continue
      const target = declarationsFor(rule.selectorText, root, dark)
      if (!target) continue
      for (const name of rule.style) {
        if (name.startsWith('--p-')) target.set(name, rule.style.getPropertyValue(name).trim())
      }
    }
  }

  for (const sheet of document.styleSheets) {
    const owner = sheet.ownerNode
    if (owner instanceof HTMLStyleElement && owner.id !== STYLE_ELEMENT_ID) visit(sheet.cssRules)
  }
  return { root, dark }
}

// Tokens that reference the primary palette directly or through other tokens.
function primaryDependents(sources: Declarations[]): Set<string> {
  const dependents = new Set<string>()
  let isGrowing = true
  while (isGrowing) {
    isGrowing = false
    for (const declarations of sources) {
      for (const [name, value] of declarations) {
        if (dependents.has(name)) continue
        const references = [...value.matchAll(VAR_REFERENCE)].map(match => match[1] ?? '')
        if (PALETTE_VAR.test(name) || references.some(ref => PALETTE_VAR.test(ref) || dependents.has(ref))) {
          dependents.add(name)
          isGrowing = true
        }
      }
    }
  }
  return dependents
}

function renderRule(selector: string, lines: string[]): string {
  return lines.length ? `${selector}{${lines.join(';')}}` : ''
}

function renderStyles(): string {
  const { root, dark } = collectTokens()
  const dependents = primaryDependents([root, dark])
  const redeclare = (declarations: Declarations) =>
    [...declarations]
      .filter(([name]) => dependents.has(name) && !PALETTE_VAR.test(name))
      .map(([name, value]) => `${name}:${value}`)
  const rootLines = redeclare(root)
  const darkLines = redeclare(dark)

  return Object.values(QuestColor)
    .map(color => {
      const scope = `[data-quest-accent="${color}"]`
      const palette = SHADES.map(shade => `--p-primary-${shade}:var(--p-${color}-${shade})`)
      return renderRule(scope, [...palette, ...rootLines]) + renderRule(`${DARK_SELECTOR} ${scope}`, darkLines)
    })
    .join('\n')
}

function styleElement(): HTMLStyleElement {
  const existing = document.getElementById(STYLE_ELEMENT_ID)
  if (existing instanceof HTMLStyleElement) return existing
  const element = document.createElement('style')
  element.id = STYLE_ELEMENT_ID
  document.head.append(element)
  return element
}

function refresh(): void {
  const css = renderStyles()
  const element = styleElement()
  if (element.textContent !== css) element.textContent = css
}

// PrimeVue injects component tokens lazily (on first use), so the scopes are rebuilt whenever its styles change.
export default function installQuestAccentStyles(): void {
  refresh()
  let isScheduled = false
  const observer = new MutationObserver(mutations => {
    const element = styleElement()
    const isOwnChange = mutations.every(mutation => element === mutation.target || element.contains(mutation.target))
    if (isOwnChange || isScheduled) return
    isScheduled = true
    queueMicrotask(() => {
      isScheduled = false
      refresh()
    })
  })
  observer.observe(document.head, { childList: true, subtree: true, characterData: true })
}
