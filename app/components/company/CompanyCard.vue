<script setup lang="ts">
import type { Tenant } from '~/types'
import type { DropdownMenuItem } from '@nuxt/ui'

const props = defineProps<{
  company: Tenant
}>()

const emit = defineEmits<{
  (e: 'login', company: Tenant): void
  (e: 'view', company: Tenant): void
  (e: 'toggleStatus', company: Tenant): void
}>()

const statusColor = computed(() => {
  const map: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
    active:    'success',
    trial:     'warning',
    suspended: 'error',
    expired:   'neutral',
  }
  return map[props.company.status] ?? 'neutral'
})

const accentVar = computed(() => {
  const map: Record<string, string> = {
    success: 'var(--color-success-500)',
    warning: 'var(--color-warning-500)',
    error:   'var(--color-error-500)',
    neutral: 'var(--color-neutral-400)',
  }
  return map[statusColor.value]
})

const mobileActions = computed<DropdownMenuItem[][]>(() => [[
  {
    label: 'Login as Company',
    icon: 'i-lucide-external-link',
    onSelect: () => emit('login', props.company),
  },
  {
    label: 'View Details',
    icon: 'i-lucide-eye',
    onSelect: () => emit('view', props.company),
  },
  {
    label: props.company.status === 'suspended' ? 'Activate Company' : 'Suspend Company',
    icon: props.company.status === 'suspended' ? 'i-lucide-check-circle' : 'i-lucide-ban',
    onSelect: () => emit('toggleStatus', props.company),
  },
]])
</script>

<template>
  <div
    class="flex flex-col overflow-hidden rounded-xl bg-white border transition-colors duration-200 dark:bg-white/5"
    :style="{ borderColor: accentVar }"
  >
    <!-- Status accent bar -->
    <div class="h-0.5 w-full shrink-0" :style="{ background: accentVar }" />

    <div class="flex flex-col flex-1 p-4 gap-3">

      <!-- Top Row -->
      <div class="flex items-start justify-between gap-2">
        <div class="flex items-center gap-3 min-w-0">
          <UAvatar
            :src="company.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(company.company_name)}&background=f97316&color=fff`"
            :alt="company.company_name"
            size="md"
            class="shrink-0 ring-2 ring-white dark:ring-white/10"
          />
          <div class="min-w-0">
            <h3 class="text-sm font-bold capitalize leading-tight truncate dark:text-white">
              {{ company.company_name }}
            </h3>
            <p class="text-xs text-neutral-500 truncate mt-0.5">{{ company.email }}</p>
          </div>
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          <UBadge :color="statusColor" variant="subtle" size="xs" class="capitalize hidden sm:inline-flex">
            {{ company.status }}
          </UBadge>
          <div class="sm:hidden">
            <UDropdownMenu :items="mobileActions" :content="{ align: 'end' }">
              <UButton icon="i-lucide-ellipsis-vertical" color="neutral" variant="ghost" size="xs" />
            </UDropdownMenu>
          </div>
        </div>
      </div>

      <!-- Plan & Voucher -->
      <div class="grid grid-cols-2 gap-2 border-y border-neutral-100 py-3 dark:border-white/5">
        <div>
          <p class="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-0.5">Current Plan</p>
          <p class="text-sm font-bold text-primary-500 truncate">{{ company.plan.name }}</p>
        </div>
        <div>
          <p class="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-0.5">Voucher Prefix</p>
          <p class="text-sm font-bold dark:text-neutral-200 truncate">{{ company.voucher_prefix }}</p>
        </div>
      </div>

      <!-- Metadata -->
      <div class="space-y-1.5 flex-1">
        <div class="flex items-center gap-1.5 text-[11px] text-neutral-500">
          <UIcon name="i-lucide-map-pin" class="size-3 shrink-0 text-primary-400" />
          <span class="truncate">{{ company.address }}</span>
        </div>
        <div class="flex items-center gap-1.5 text-[11px] text-neutral-500">
          <UIcon name="i-lucide-calendar" class="size-3 shrink-0 text-primary-400" />
          <span class="truncate">Ends: {{ company.trial_ends_at || 'Never' }}</span>
        </div>
      </div>

      <!-- Action buttons (sm+) -->
      <div class="hidden sm:grid grid-cols-3 gap-2 mt-auto">
        <UTooltip text="Login as Company">
          <UButton icon="i-lucide-external-link" color="primary" variant="soft" block size="sm" class="rounded-lg" @click="$emit('login', company)" />
        </UTooltip>
        <UTooltip text="View Details">
          <UButton icon="i-lucide-eye" color="neutral" variant="soft" block size="sm" class="rounded-lg" @click="$emit('view', company)" />
        </UTooltip>
        <UTooltip :text="company.status === 'suspended' ? 'Activate' : 'Suspend'">
          <UButton
            :icon="company.status === 'suspended' ? 'i-lucide-check-circle' : 'i-lucide-ban'"
            :color="company.status === 'suspended' ? 'success' : 'error'"
            variant="soft" block size="sm" class="rounded-lg"
            @click="$emit('toggleStatus', company)"
          />
        </UTooltip>
      </div>

    </div>
  </div>
</template>