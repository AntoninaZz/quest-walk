type Context = Record<string, unknown>

function serializeError(error: unknown) {
  if (error instanceof Error) return { name: error.name, message: error.message, stack: error.stack }
  return { message: String(error) }
}

// Structured JSON lines are indexed by Workers Logs.
export const logger = {
  info(message: string, context: Context = {}) {
    console.log(JSON.stringify({ level: 'info', message, ...context }))
  },
  error(error: unknown, message: string, context: Context = {}) {
    console.error(JSON.stringify({ level: 'error', message, error: serializeError(error), ...context }))
  }
}
