<script setup lang="ts">
import { ref, watch } from 'vue'
import parseDecimalInput from '@/utils/parseDecimalInput'

// InputNumber takes only the locale's separator ("2.5" → 25 in uk-UA); this accepts "." and ",".
const model = defineModel<number | null>({ required: true })

const text = ref(model.value === null ? '' : String(model.value))

function onInput(event: Event): void {
  const input = event.target as HTMLInputElement
  const parsed = parseDecimalInput(input.value)
  input.value = parsed.text
  text.value = parsed.text
  model.value = parsed.value
}

watch(model, value => {
  if (parseDecimalInput(text.value).value !== value) text.value = value === null ? '' : String(value)
})
</script>

<template>
  <InputText :model-value="text" inputmode="decimal" autocomplete="off" fluid @input="onInput" />
</template>
