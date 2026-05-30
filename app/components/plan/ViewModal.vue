<script setup lang="ts">
import type { Plan } from '~/types'

const props = defineProps<{
  plan: Plan
}>()

defineEmits(['edit', 'delete'])

const formattedPrice = computed(() => {
  const p = parseFloat(props.plan.price)
  return p === 0 ? 'Free' : new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0
  }).format(p)
})

const statusColor = computed(() => props.plan.is_active ? 'success' : 'neutral')
</script>

<template>
  <div
    class="flex flex-col rounded-3xl border bg-white dark:bg-[#111113] transition-all duration-300 group"
    :class="plan.is_active
      ? 'border-primary-500/30 dark:border-primary-500/20'
      : 'border-neutral-200 dark:border-white/10'"
  >
    <!-- Header -->
    <div class="flex items-start justify-between p-6 pb-4">
      <div class="size-11 rounded-2xl bg-primary-500/10 border border-primary-500/10 flex items-center justify-center">
        <UIcon name="i-lucide-boxes" class="size-5 text-primary-500" />
      </div>
      <UBadge
        :color="statusColor"
        variant="subtle"
        size="xs"
        class="font-bold uppercase tracking-widest"
      >
        {{ plan.is_active ? 'Active' : 'Draft' }}
      </UBadge>
    </div>

    <!-- Name & Description -->
    <div class="px-6 pb-5">
      <h3 class="text-lg font-bold capitalize tracking-tight dark:text-white">
        {{ plan.name }}
      </h3>
      <p class="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed line-clamp-2">
        {{ plan.description }}
      </p>
    </div>

    <!-- Price -->
    <div class="mx-6 rounded-2xl bg-neutral-50 dark:bg-white/[0.03] border border-neutral-100 dark:border-white/5 px-5 py-4">
      <div class="flex items-baseline gap-2">
        <span class="text-3xl font-black text-primary-500">{{ formattedPrice }}</span>
        <span
          v-if="parseFloat(plan.price) > 0"
          class="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400"
        >
          / {{ plan.billing_cycle }}
        </span>
      </div>
    </div>

    <!-- Meta -->
    <div class="flex flex-col gap-3 px-6 py-5">
      <div class="flex items-center gap-3">
        <div class="size-8 rounded-xl bg-neutral-100 dark:bg-white/5 flex items-center justify-center">
          <UIcon name="i-lucide-users" class="size-3.5 text-primary-500" />
        </div>
        <span class="text-xs font-semibold uppercase tracking-widest text-neutral-600 dark:text-neutral-300">
          {{ plan.max_clients }} Max Clients
        </span>
      </div>

      <div class="flex items-center gap-3">
        <div class="size-8 rounded-xl bg-neutral-100 dark:bg-white/5 flex items-center justify-center">
          <UIcon name="i-lucide-shield-check" class="size-3.5 text-primary-500" />
        </div>
        <span class="text-xs font-semibold uppercase tracking-widest text-neutral-600 dark:text-neutral-300">
          {{ plan.is_free_trial ? `${plan.trial_days ?? 14} Day Trial` : 'Full Integration' }}
        </span>
      </div>
    </div>

   
<div class="flex items-center gap-2 px-6 pb-6 mt-auto">
  <UButton
    icon="i-lucide-edit-3"
    label="Edit"
    color="neutral"
    variant="soft"
    class="flex-1 rounded-xl justify-center"
    @click="$emit('edit', plan)"
  />
  <UButton
    icon="i-lucide-trash-2"
    color="error"
    variant="soft"
    class="flex-1 rounded-xl justify-center"
    @click="$emit('delete', plan)"
  />
</div>
  </div>
</template>