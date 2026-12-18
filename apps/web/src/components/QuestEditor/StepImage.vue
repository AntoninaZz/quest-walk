<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { FileUploadUploaderEvent } from 'primevue/fileupload'
import { useDeleteStepImage, useUploadStepImage } from '@/api/quests'
import useErrorToast from '@/composables/useErrorToast'
import type { StepImageProps } from '@/types/components/QuestEditor'
import compressImage from '@/utils/compressImage'

const props = defineProps<StepImageProps>()
const { t } = useI18n()
const { showError } = useErrorToast()
const questId = computed(() => props.questId)
const { mutateAsync: uploadImage } = useUploadStepImage(questId)
const { mutate: deleteImage, isPending: isDeleting } = useDeleteStepImage(questId)

const isUploading = ref(false)
const chooseButtonProps = computed(() => ({
  size: 'small',
  severity: 'secondary',
  variant: 'outlined',
  loading: isUploading.value
}))
const uploadLabel = computed(() => (props.step.imageUrl ? t('editor.replaceImage') : t('editor.uploadImage')))
const imageAlt = computed(() => t('editor.imageAlt', { position: props.step.position + 1 }))

async function onUpload(event: FileUploadUploaderEvent): Promise<void> {
  const [file] = Array.isArray(event.files) ? event.files : [event.files]
  if (!file || isUploading.value) return
  isUploading.value = true
  try {
    await uploadImage({ stepId: props.step.id, file: await compressImage(file) })
  } catch (error) {
    showError(error)
  } finally {
    isUploading.value = false
  }
}

function removeImage(): void {
  if (isDeleting.value) return
  deleteImage(props.step.id, { onError: showError })
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Image
      v-if="step.imageUrl"
      :src="step.imageUrl"
      :alt="imageAlt"
      preview
      image-class="h-16 w-24 rounded-md object-cover"
    />
    <FileUpload
      mode="basic"
      accept="image/*"
      custom-upload
      auto
      :choose-label="uploadLabel"
      :disabled="isUploading"
      :choose-button-props="chooseButtonProps"
      @uploader="onUpload"
    />
    <Button
      v-if="step.imageUrl"
      :label="$t('editor.removeImage')"
      icon="pi pi-times"
      size="small"
      severity="danger"
      variant="text"
      :loading="isDeleting"
      :disabled="isDeleting"
      @click="removeImage"
    />
  </div>
</template>
