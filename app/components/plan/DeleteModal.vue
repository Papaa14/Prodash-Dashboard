<script setup lang="ts">
import type { Plan } from '~/types'

const props = defineProps<{
  modelValue: boolean
  plan: Plan | undefined // Changed from null to undefined to match TS expectations
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'deleted'): void
}>()

const { deletePlan } = useProDashApi()
const toast = useToast()
const loading = ref(false)

const isOpen = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v)
})

async function handleConfirmDelete() {
  if (!props.plan) return
  loading.value = true
  
  const response = await deletePlan(props.plan.id)
  
  if (response?.success) {
    toast.add({ title: 'Plan Removed', description: response.message, color: 'success' })
    emit('deleted') 
    isOpen.value = false
  } else {
    toast.add({ title: 'Delete Failed', description: response?.message || 'Error', color: 'error' })
  }
  loading.value = false
}
</script>

<template>
  <UModal 
  v-model:open="isOpen" 
  :ui="{ 
    content: 'shadow-none ring-0 bg-transparent p-0',
  }"
>
    <template #content>
      <div class="p-8 w-full max-w-md bg-white dark:bg-[#0b0b0d] rounded-[28px] border border-neutral-200 dark:border-white/10">
        <div class="flex flex-col items-center text-center">
          <div class="size-16 rounded-2xl bg-error-500/10 flex items-center justify-center mb-6">
            <UIcon name="i-lucide-trash-2" class="size-8 text-error-500" />
          </div>
          
          <h2 class="text-xl font-black dark:text-white">Delete Service Plan?</h2>
          <p class="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            Are you sure you want to remove <span class="font-bold text-neutral-900 dark:text-white">{{ plan?.name }}</span>? 
            This action cannot be undone.
          </p>
        </div>

        <div class="mt-8 flex gap-3">
          <UButton label="Cancel" color="neutral" variant="outline" class="flex-1 font-bold rounded-xl" @click="isOpen = false" />
          <UButton 
            label="Confirm Delete" 
            color="error" 
            class="flex-1 font-black rounded-xl" 
            :loading="loading"
            @click="handleConfirmDelete" 
          />
        </div>
      </div>
    </template>
  </UModal>
</template>