<script setup lang="ts">
import type { Tenant, Plan } from '~/types'
import { useProDashApi } from '~/composables/Prodash'

const props = defineProps<{
  modelValue: boolean
  tenant: Tenant | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'updated'): void
}>()

const { getPlans, getAuthHeaders } = useProDashApi()
const config = useRuntimeConfig()
const toast = useToast()

const isOpen = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v)
})

// Local editable copy
const form = reactive({
  company_name: '',
  email: '',
  phone: '',
  address: '',
  plan_id: null as number | null,
  status: 'active' as string,
})

const plans = ref<Plan[]>([])
const saving = ref(false)
const errors = ref<Record<string, string[]>>({})

// Status options matching TenantStatus type
const statusOptions = [
  { label: 'Active',    value: 'active',    color: 'text-green-500' },
  { label: 'Trial',     value: 'trial',     color: 'text-yellow-500' },
  { label: 'Suspended', value: 'suspended', color: 'text-red-500' },
  { label: 'Expired',   value: 'expired',   color: 'text-neutral-400' },
]

const statusColor = computed(() => {
  const map: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
    active: 'success', trial: 'warning', suspended: 'error', expired: 'neutral'
  }
  return map[form.status] ?? 'neutral'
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

// Populate form when tenant changes
watch(() => props.tenant, (t) => {
  if (!t) return
  form.company_name = t.company_name
  form.email        = t.email
  form.phone        = t.phone
  form.address      = t.address
  form.plan_id      = t.plan_id
  form.status       = t.status
  errors.value      = {}
}, { immediate: true })

onMounted(async () => {
  const { data } = await getPlans()
  if (data) plans.value = data as Plan[]
})

const selectedPlan = computed(() => plans.value.find(p => p.id === form.plan_id))

const avatarUrl = computed(() => {
  if (props.tenant?.logo) return props.tenant.logo
  const name = encodeURIComponent(form.company_name || '?')
  return `https://ui-avatars.com/api/?name=${name}&background=f97316&color=fff&size=128`
})

async function save() {
  if (!props.tenant) return
  saving.value = true
  errors.value = {}

  try {
    const data = await $fetch<any>(
      `${config.public.apiBase}/tenants/${props.tenant.id}`,
      {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: {
          company_name: form.company_name,
          email:        form.email,
          phone:        form.phone,
          address:      form.address,
          plan_id:      form.plan_id,
          status:       form.status,
        }
      }
    )
    toast.add({ title: data?.message || 'Tenant updated', color: 'success' })
    emit('updated')
    isOpen.value = false
  } catch (err: any) {
    const body = err?.data
    if (body?.errors) {
      errors.value = body.errors
      toast.add({ title: body.message || 'Validation error', color: 'error' })
    } else {
      toast.add({ title: 'Update failed', color: 'error' })
    }
  } finally {
    saving.value = false
  }
}

function fieldError(field: string) {
  return errors.value[field]?.[0]
}
</script>

<template>
  <USlideover
    v-model:open="isOpen"
    side="right"
  >
    <template #content>
      <div v-if="tenant" class="flex flex-col h-full w-full max-w-md overflow-hidden bg-white dark:bg-[#111113]">

        <!-- ── Accent Header ── -->
        <div
          class="h-1 w-full shrink-0 transition-colors duration-300"
          :style="{ background: accentVar }"
        />

        <!-- ── Cover + Avatar ── -->
        <div class="relative">
          <!-- Cover gradient -->
          <div
            class="h-28 w-full"
            :style="{
              background: `linear-gradient(135deg, ${accentVar} 0%, transparent 100%)`,
              opacity: 0.15
            }"
          />
          <div
            class="absolute inset-0 h-28"
            :style="{ background: `linear-gradient(135deg, ${accentVar}, transparent)`, opacity: 0.12 }"
          />

          <!-- Avatar -->
          <div class="absolute -bottom-6 left-5">
            <div class="relative">
              <img
                :src="avatarUrl"
                :alt="form.company_name"
                class="h-14 w-14 rounded-2xl ring-4 ring-white dark:ring-[#111113] object-cover"
              />
              <span
                class="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-white dark:border-[#111113]"
                :style="{ background: accentVar }"
              />
            </div>
          </div>

          <!-- Close button -->
          <UButton
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            size="xs"
            class="absolute top-3 right-3"
            @click="isOpen = false"
          />
        </div>

        <!-- ── Company name + status badge ── -->
        <div class="mt-9 px-5 pb-3 border-b border-neutral-100 dark:border-white/5">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <h2 class="text-base font-black truncate dark:text-white leading-tight">
                {{ form.company_name || 'Unnamed Company' }}
              </h2>
              <p class="text-xs text-neutral-500 truncate mt-0.5">{{ form.email }}</p>
            </div>
            <UBadge :color="statusColor" variant="subtle" size="xs" class="capitalize shrink-0 mt-0.5">
              {{ form.status }}
            </UBadge>
          </div>

          <!-- Quick meta row -->
          <div class="mt-3 flex flex-wrap gap-3 text-[11px] text-neutral-500">
            <span class="flex items-center gap-1">
              <UIcon name="i-lucide-phone" class="size-3 text-primary-400" />
              {{ tenant?.phone || '—' }}
            </span>
            <span class="flex items-center gap-1">
              <UIcon name="i-lucide-map-pin" class="size-3 text-primary-400" />
              {{ tenant?.address || '—' }}
            </span>
            <span class="flex items-center gap-1">
              <UIcon name="i-lucide-calendar" class="size-3 text-primary-400" />
              Ends: {{ tenant?.trial_ends_at || 'Never' }}
            </span>
          </div>
        </div>

        <!-- ── Scrollable form body ── -->
        <div class="flex-1 overflow-y-auto px-5 py-4 space-y-5">

          <!-- Section: Company -->
          <div class="space-y-3">
            <p class="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Company Details</p>

            <div class="space-y-1">
              <label class="text-xs font-semibold text-neutral-600 dark:text-neutral-400">Company Name</label>
              <UInput
                v-model="form.company_name"
                placeholder="Acme Fiber Ltd"
                :color="fieldError('company_name') ? 'error' : 'neutral'"
                class="w-full"
              />
              <p v-if="fieldError('company_name')" class="text-xs text-red-500 mt-0.5">{{ fieldError('company_name') }}</p>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div class="space-y-1">
                <label class="text-xs font-semibold text-neutral-600 dark:text-neutral-400">Email</label>
                <UInput
                  v-model="form.email"
                  type="email"
                  placeholder="admin@acme.com"
                  :color="fieldError('email') ? 'error' : 'neutral'"
                  class="w-full"
                />
                <p v-if="fieldError('email')" class="text-xs text-red-500 mt-0.5">{{ fieldError('email') }}</p>
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold text-neutral-600 dark:text-neutral-400">Phone</label>
                <UInput
                  v-model="form.phone"
                  placeholder="+254..."
                  :color="fieldError('phone') ? 'error' : 'neutral'"
                  class="w-full"
                />
                <p v-if="fieldError('phone')" class="text-xs text-red-500 mt-0.5">{{ fieldError('phone') }}</p>
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-semibold text-neutral-600 dark:text-neutral-400">Address</label>
              <UTextarea
                v-model="form.address"
                placeholder="Physical address"
                :rows="2"
                :color="fieldError('address') ? 'error' : 'neutral'"
                class="w-full"
              />
              <p v-if="fieldError('address')" class="text-xs text-red-500 mt-0.5">{{ fieldError('address') }}</p>
            </div>
          </div>

          <!-- Section: Plan -->
          <div class="space-y-3">
            <p class="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Subscription Plan</p>
            <p v-if="fieldError('plan_id')" class="text-xs text-red-500 -mt-1">{{ fieldError('plan_id') }}</p>

            <div class="grid grid-cols-1 gap-2">
              <div
                v-for="plan in plans"
                :key="plan.id"
                class="flex items-center justify-between cursor-pointer rounded-xl border px-4 py-3 transition-all"
                :class="form.plan_id === plan.id
                  ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-500/10'
                  : 'border-neutral-200 dark:border-white/10 hover:border-primary-300'"
                @click="form.plan_id = plan.id"
              >
                <div class="min-w-0">
                  <p class="text-sm font-bold dark:text-white truncate">{{ plan.name }}</p>
                  <p class="text-[10px] text-neutral-500 truncate">{{ plan.description }}</p>
                </div>
                <div class="text-right shrink-0 ml-3">
                  <p class="text-sm font-bold text-primary-500">Ksh {{ plan.price }}</p>
                  <p class="text-[10px] text-neutral-400">{{ plan.max_clients }} clients</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Section: Status -->
          <div class="space-y-3">
            <p class="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Account Status</p>
            <p v-if="fieldError('status')" class="text-xs text-red-500 -mt-1">{{ fieldError('status') }}</p>

            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="s in statusOptions"
                :key="s.value"
                type="button"
                class="rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all text-left"
                :class="form.status === s.value
                  ? 'border-[--btn-accent] bg-[--btn-accent]/10 text-[--btn-accent]'
                  : 'border-neutral-200 dark:border-white/10 text-neutral-500 hover:border-neutral-300'"
                :style="{ '--btn-accent': accentVar }"
                @click="form.status = s.value"
              >
                <span class="flex items-center gap-2">
                  <span class="h-2 w-2 rounded-full shrink-0" :class="s.color.replace('text-', 'bg-')" />
                  {{ s.label }}
                </span>
              </button>
            </div>
          </div>

        </div>

        <!-- ── Footer actions ── -->
        <div class="shrink-0 border-t border-neutral-100 dark:border-white/5 p-4 flex gap-3">
          <UButton
            color="neutral"
            variant="soft"
            class="flex-1"
            @click="isOpen = false"
          >
            Cancel
          </UButton>
          <UButton
            color="primary"
            class="flex-[2]"
            :loading="saving"
            :disabled="saving"
            @click="save"
          >
            {{ saving ? 'Saving…' : 'Save Changes' }}
          </UButton>
        </div>

      </div>
    </template>
  </USlideover>
</template>