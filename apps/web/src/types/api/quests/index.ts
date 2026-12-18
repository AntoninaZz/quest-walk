import type { StepInput } from '@quest/shared'

export interface SaveStepVariables {
  stepId: string | null
  input: StepInput
}

export interface StepImageVariables {
  stepId: string
  file: Blob
}
