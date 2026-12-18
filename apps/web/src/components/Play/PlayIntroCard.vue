<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { LIMITS } from '@quest/shared'
import { useStartPlay } from '@/api/play'
import { RouteName, StorageKey } from '@/constants'
import useErrorToast from '@/composables/useErrorToast'
import type { PlayIntroCardProps } from '@/types/components/Play'
import { readStorage, writeStorage } from '@/utils/storage'

const props = defineProps<PlayIntroCardProps>()
const router = useRouter()
const { t } = useI18n()
const { showError } = useErrorToast()
const { mutate: startPlay, isPending } = useStartPlay(computed(() => props.quest.slug))

const nickname = ref(readStorage(StorageKey.Nickname) ?? '')

const hasActivePlay = computed(() => props.quest.activePlayId !== null)
const startButton = computed(() =>
  hasActivePlay.value
    ? { label: t('play.restart'), severity: 'secondary', variant: 'outlined' }
    : { label: t('play.start'), severity: undefined, variant: undefined }
)

function openPlay(playId: string): void {
  void router.push({ name: RouteName.Play, params: { playId } })
}

function start(): void {
  if (isPending.value) return
  const value = nickname.value.trim()
  writeStorage(StorageKey.Nickname, value)
  startPlay({ nickname: value }, { onSuccess: play => openPlay(play.id), onError: showError })
}
</script>

<template>
  <Card class="mx-auto max-w-xl">
    <template #title>
      <h1 class="text-2xl font-bold">{{ quest.title }}</h1>
    </template>
    <template #subtitle>
      <span class="flex flex-wrap gap-x-4 gap-y-1">
        <span class="inline-flex items-center gap-1">
          <i class="pi pi-user" />
          {{ $t('play.author', { name: quest.authorName }) }}
        </span>
        <span class="inline-flex items-center gap-1">
          <i class="pi pi-flag" />
          {{ $t('play.stepCount', quest.stepCount) }}
        </span>
      </span>
    </template>
    <template #content>
      <p v-if="quest.description" class="text-surface-600 dark:text-surface-300">{{ quest.description }}</p>
      <p v-if="quest.introText" class="mt-4 text-lg whitespace-pre-line">{{ quest.introText }}</p>
      <form class="mt-6 flex flex-col gap-3" @submit.prevent="start">
        <div class="flex flex-col gap-1">
          <label for="nickname">{{ $t('play.nickname') }}</label>
          <InputText
            id="nickname"
            v-model="nickname"
            :placeholder="$t('play.nicknamePlaceholder')"
            :maxlength="LIMITS.nicknameMax"
            autocomplete="nickname"
            size="large"
            fluid
          />
        </div>
        <Button
          v-if="quest.activePlayId"
          :label="$t('play.continue')"
          icon="pi pi-play"
          size="large"
          fluid
          @click="openPlay(quest.activePlayId)"
        />
        <Button
          type="submit"
          v-bind="startButton"
          icon="pi pi-flag"
          size="large"
          :loading="isPending"
          :disabled="isPending"
          fluid
        />
      </form>
    </template>
  </Card>
</template>
