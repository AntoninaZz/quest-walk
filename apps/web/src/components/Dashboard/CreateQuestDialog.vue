<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import type { FormSubmitEvent } from '@primevue/forms'
import { createQuestSchema, type CreatedDto } from '@quest/shared'
import { useCreateQuest } from '@/api/quests'
import FieldError from '@/components/common/FieldError.vue'
import { RouteName } from '@/constants'
import useErrorToast from '@/composables/useErrorToast'
import type { CreateQuestFormValues } from '@/types/components/Dashboard'

const isVisible = ref(false)
const router = useRouter()
const { showError } = useErrorToast()
const { mutate: createQuest, isPending } = useCreateQuest()

const resolver = zodResolver(createQuestSchema)
const initialValues: CreateQuestFormValues = { title: '' }

function openEditor(quest: CreatedDto): void {
  void router.push({ name: RouteName.QuestEditor, params: { questId: quest.id } })
}

function onSubmit({ valid, values }: FormSubmitEvent): void {
  if (!valid || isPending.value) return
  createQuest(values as CreateQuestFormValues, { onSuccess: openEditor, onError: showError })
}

function open(): void {
  isVisible.value = true
}

defineExpose({ open })
</script>

<template>
  <Dialog v-model:visible="isVisible" :header="$t('dashboard.newQuest')" modal class="w-[min(28rem,calc(100vw-2rem))]">
    <Form v-slot="$form" :resolver :initial-values="initialValues" class="flex flex-col gap-4" @submit="onSubmit">
      <div class="flex flex-col gap-1">
        <label for="quest-title">{{ $t('dashboard.questTitle') }}</label>
        <InputText id="quest-title" name="title" autofocus fluid />
        <FieldError :state="$form.title" />
      </div>
      <div class="flex justify-end gap-2">
        <Button :label="$t('common.cancel')" severity="secondary" variant="text" @click="isVisible = false" />
        <Button type="submit" :label="$t('common.create')" :loading="isPending" :disabled="isPending" />
      </div>
    </Form>
  </Dialog>
</template>
