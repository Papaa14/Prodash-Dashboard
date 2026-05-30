<script setup lang="ts">
import type { Plan } from '~/types'

interface CycleOption {
  label: string
  value: string
}

const props = defineProps<{
  modelValue: boolean
  plan: Plan | undefined
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'saved'): void
}>()

const { createPlan, updatePlan } = useProDashApi()
const toast = useToast()
const cycleOpen = ref(false)

const isOpen = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v)
})

const loading = ref(false)

const form = reactive({
  name: '',
  description: '',
  price: '0',
  billing_cycle: 'monthly',
  max_clients: 10,
  is_free_trial: false,
  is_active: true
})

const cycleOptions: CycleOption[] = [
  { label: 'Monthly', value: 'monthly' },
  { label: 'Yearly', value: 'yearly' },
  { label: 'Lifetime', value: 'lifetime' }
]

watch(() => props.plan, (newPlan) => {
  if (newPlan) {
    Object.assign(form, newPlan)
  } else {
    Object.assign(form, {
      name: '',
      description: '',
      price: '0',
      billing_cycle: 'monthly',
      max_clients: 10,
      is_free_trial: false,
      is_active: true
    })
  }
}, { immediate: true })

async function handleSave() {
  loading.value = true
  const response = props.plan?.id
    ? await updatePlan(props.plan.id, form)
    : await createPlan(form)

  if (response?.success) {
    toast.add({ title: 'Success', description: response.message, color: 'success' })
    emit('saved')
    isOpen.value = false
  } else {
    toast.add({ title: 'Error', description: 'Please verify all fields', color: 'error' })
  }
  loading.value = false
}
</script>

<template>
  <UModal v-model:open="isOpen" :ui="{ content: 'max-w-2xl bg-transparent shadow-none' }">
    <template #content>
      <div
        class="w-full bg-white dark:bg-[#0b0b0d] rounded-[28px] border border-neutral-200 dark:border-white/10 overflow-hidden"
        style="box-shadow: none !important"
      >
        <!-- Header -->
        <div class="px-8 pt-8 pb-6 border-b border-neutral-200/70 dark:border-white/5 flex justify-between items-start">
          <div>
            <h2 class="text-2xl font-black tracking-tight dark:text-white">
              {{ plan ? 'Update Plan' : 'Create Plan' }}
            </h2>
            <p class="mt-1 text-[11px] uppercase tracking-[0.25em] text-neutral-500 font-bold">
              {{ plan ? 'Edit your service plan details' : 'Define a new service offering' }}
            </p>
          </div>
          <UButton icon="i-lucide-x" color="neutral" variant="ghost" class="rounded-full" @click="isOpen = false" />
        </div>

        <!-- Body -->
        <form class="px-8 py-7 space-y-6" @submit.prevent="handleSave">
          <UFormField label="Plan Identifier">
            <UInput
              v-model="form.name"
              size="xl"
              icon="i-lucide-tag"
              placeholder="e.g. Starter Home Fiber"
              required
              class="w-full"
              :ui="{ base: 'rounded-2xl ring-neutral-200 dark:ring-white/10 focus:ring-primary-500' }"
            />
          </UFormField>

          <UFormField label="Service Description">
            <UInput
              v-model="form.description"
              size="xl"
              placeholder="Describe bandwidth, speed, and included features..."
              required
              class="w-full"
              :ui="{ base: 'rounded-2xl ring-neutral-200 dark:ring-white/10 focus:ring-primary-500' }"
            />
          </UFormField>

          <div class="grid grid-cols-2 gap-5">
            <UFormField label="Monthly Rate">
              <UInput
                v-model="form.price"
                type="number"
                step="0.01"
                size="xl"
                leading-icon="i-lucide-banknote"
                required
                :ui="{ base: 'rounded-2xl' }"
              >
                <template #trailing>
                  <span class="pr-2 text-xs font-bold text-neutral-400">KES</span>
                </template>
              </UInput>
            </UFormField>

            <UFormField label="Max Clients">
              <UInput
                v-model="form.max_clients"
                type="number"
                size="xl"
                leading-icon="i-lucide-users"
                required
                :ui="{ base: 'rounded-2xl' }"
              />
            </UFormField>
          </div>

          <UFormField label="Renewal Frequency">
  <div class="relative w-full" v-click-outside="() => cycleOpen = false">
    <!-- Trigger -->
    <button
      type="button"
      class="w-full flex items-center justify-between rounded-2xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-white/[0.03] px-4 py-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
      @click="cycleOpen = !cycleOpen"
    >
      <span>{{ cycleOptions.find(o => o.value === form.billing_cycle)?.label }}</span>
      <UIcon
        name="i-lucide-chevron-down"
        class="size-4 text-neutral-400 transition-transform"
        :class="{ 'rotate-180': cycleOpen }"
      />
    </button>

    <!-- Dropdown -->
    <div
      v-if="cycleOpen"
      class="absolute z-50 mt-2 w-full rounded-2xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#0b0b0d] overflow-hidden shadow-lg"
    >
      <button
        v-for="option in cycleOptions"
        :key="option.value"
        type="button"
        class="w-full flex items-center justify-between px-4 py-3 text-sm transition-colors"
        :class="form.billing_cycle === option.value
          ? 'bg-primary-500/10 text-primary-500 font-semibold'
          : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-white/5'"
        @click="form.billing_cycle = option.value; cycleOpen = false"
      >
        {{ option.label }}
        <UIcon
          v-if="form.billing_cycle === option.value"
          name="i-lucide-check"
          class="size-4 text-primary-500"
        />
      </button>
    </div>
  </div>
</UFormField>
          <div class="p-5 rounded-3xl bg-neutral-50 dark:bg-white/[0.03] border border-neutral-200 dark:border-white/10">
            <UCheckbox v-model="form.is_free_trial" label="Include 14-Day Free Trial" color="primary" />
          </div>

          <!-- Footer -->
          <div class="flex justify-end gap-4 border-t border-neutral-100 dark:border-white/5 pt-6">
            <UButton label="Discard" color="neutral" variant="ghost" class="font-bold" @click="isOpen = false" />
            <UButton
              type="submit"
              :loading="loading"
              :label="plan ? 'Commit Updates' : 'Publish Plan'"
              size="xl"
              color="primary"
              class="rounded-2xl px-10 font-black"
            />
          </div>
        </form>
      </div>
    </template>
  </UModal>
</template>