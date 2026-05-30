<script setup lang="ts">
import type { Plan } from '~/types'
import { useProDashApi } from '~/composables/Prodash'

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'created'): void
}>()

const { getPlans, registerCompany } = useProDashApi()
const toast = useToast()

const isOpen = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v)
})

type Step = 1 | 2 | 3
const step = ref<Step>(1)
const loading = ref(false)
const plans = ref<Plan[]>([])
const errors = ref<Record<string, string[]>>({})

const form = reactive({
  companyName:     '',
  companyEmail:    '',
  companyPhone:    '',
  companyAddress:  '',
  adminName:       '',
  adminEmail:      '',
  adminPassword:   '',
  confirmPassword: '',
  plan_id:         null as number | null,
})

const steps = [
  { label: 'Company Profile', icon: 'i-lucide-building-2',   description: 'Basic company information' },
  { label: 'Plan & Admin',    icon: 'i-lucide-shield-check',  description: 'Choose a plan and set admin credentials' },
  { label: 'Review',          icon: 'i-lucide-clipboard-check', description: 'Confirm and submit' },
]

onMounted(async () => {
  const { data } = await getPlans()
  if (data) plans.value = data as Plan[]
})

watch(isOpen, (v) => {
  if (!v) {
    step.value = 1
    errors.value = {}
    Object.assign(form, {
      companyName: '', companyEmail: '', companyPhone: '', companyAddress: '',
      adminName: '', adminEmail: '', adminPassword: '', confirmPassword: '', plan_id: null
    })
  }
})

const selectedPlan = computed(() => plans.value.find(p => p.id === form.plan_id))

function fieldError(field: string) {
  return errors.value[field]?.[0]
}

function nextStep() {
  if (step.value === 2 && !form.plan_id) {
    toast.add({ title: 'Select a plan to continue', color: 'warning' })
    return
  }
  if (step.value < 3) step.value = (step.value + 1) as Step
}

function prevStep() {
  if (step.value > 1) step.value = (step.value - 1) as Step
}

async function submit() {
  loading.value = true
  errors.value = {}

  const { data, error } = await registerCompany({
    company_name:          form.companyName,
    email:                 form.companyEmail,
    phone:                 form.companyPhone,
    address:               form.companyAddress,
    name:                  form.adminName,
    plan_id:               form.plan_id,
    password:              form.adminPassword,
    password_confirmation: form.confirmPassword,
  })

  loading.value = false

  if (error) {
    if (error.errors) errors.value = error.errors
    toast.add({ title: error.message || 'Registration failed', color: 'error' })
    // Go back to the step with errors
    if (error.errors?.company_name || error.errors?.email || error.errors?.phone || error.errors?.address) {
      step.value = 1
    } else if (error.errors?.plan_id) {
      step.value = 2
    }
    return
  }

  if (data?.data?.token) {
    localStorage.setItem('prodash_auth_token', data.data.token)
  }

  toast.add({ title: data?.message || 'Company created!', color: 'success' })
  emit('created')
  isOpen.value = false
}
</script>

<template>
  <UModal
    v-model:open="isOpen"
    :close-on-escape="!loading"
    :close-on-outside-click="!loading"
  >
    <template #content>
      <div class="flex flex-col w-full max-w-2xl mx-auto bg-white dark:bg-[#111113] rounded-2xl overflow-hidden max-h-[90vh]">

        <!-- ── Modal Header ── -->
        <div class="px-6 pt-6 pb-4 border-b border-neutral-100 dark:border-white/5">
          <div class="flex items-center justify-between mb-5">
            <div>
              <h2 class="text-lg font-black dark:text-white">Add New Company</h2>
              <p class="text-xs text-neutral-500 mt-0.5">{{ steps[step - 1]?.description }}</p>
            </div>
            <UButton
              icon="i-lucide-x"
              color="neutral"
              variant="ghost"
              size="xs"
              :disabled="loading"
              @click="isOpen = false"
            />
          </div>

          <!-- Step progress bar -->
          <div class="flex items-center gap-0">
            <template v-for="(s, i) in steps" :key="i">
              <!-- Step pill -->
              <div class="flex items-center gap-2 min-w-0">
                <div
                  class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-300"
                  :class="step > i + 1
                    ? 'bg-primary-500 text-white'
                    : step === i + 1
                      ? 'bg-primary-500 text-white ring-4 ring-primary-500/20'
                      : 'bg-neutral-100 text-neutral-400 dark:bg-white/5 dark:text-neutral-600'"
                >
                  <UIcon v-if="step > i + 1" name="i-lucide-check" class="size-3.5" />
                  <span v-else>{{ i + 1 }}</span>
                </div>
                <span
                  class="text-xs font-semibold truncate hidden sm:block transition-colors"
                  :class="step === i + 1 ? 'text-neutral-800 dark:text-white' : 'text-neutral-400'"
                >
                  {{ s.label }}
                </span>
              </div>
              <!-- Connector line -->
              <div
                v-if="i < steps.length - 1"
                class="flex-1 mx-2 h-px transition-colors duration-300"
                :class="step > i + 1 ? 'bg-primary-500' : 'bg-neutral-200 dark:bg-white/10'"
              />
            </template>
          </div>
        </div>

        <!-- ── Scrollable Form Body ── -->
        <div class="flex-1 overflow-y-auto px-6 py-5">

          <!-- STEP 1: Company Info -->
          <div v-if="step === 1" class="space-y-4">
            <div class="space-y-1">
              <label class="text-xs font-semibold text-neutral-600 dark:text-neutral-400">Company Name *</label>
              <UInput
                v-model="form.companyName"
                placeholder="e.g. Acme Fiber Ltd"
                size="lg"
                :color="fieldError('company_name') ? 'error' : 'neutral'"
                class="w-full"
              />
              <p v-if="fieldError('company_name')" class="text-xs text-red-500">{{ fieldError('company_name') }}</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-semibold text-neutral-600 dark:text-neutral-400">Business Email *</label>
                <UInput
                  v-model="form.companyEmail"
                  type="email"
                  placeholder="billing@isp.com"
                  size="lg"
                  :color="fieldError('email') ? 'error' : 'neutral'"
                  class="w-full"
                />
                <p v-if="fieldError('email')" class="text-xs text-red-500">{{ fieldError('email') }}</p>
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold text-neutral-600 dark:text-neutral-400">Contact Phone *</label>
                <UInput
                  v-model="form.companyPhone"
                  placeholder="+254 7XX XXX XXX"
                  size="lg"
                  :color="fieldError('phone') ? 'error' : 'neutral'"
                  class="w-full"
                />
                <p v-if="fieldError('phone')" class="text-xs text-red-500">{{ fieldError('phone') }}</p>
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-semibold text-neutral-600 dark:text-neutral-400">Physical Address *</label>
              <UTextarea
                v-model="form.companyAddress"
                placeholder="HQ address — street, city, country"
                :rows="3"
                :color="fieldError('address') ? 'error' : 'neutral'"
                class="w-full"
              />
              <p v-if="fieldError('address')" class="text-xs text-red-500">{{ fieldError('address') }}</p>
            </div>
          </div>

          <!-- STEP 2: Plan + Admin -->
          <div v-if="step === 2" class="space-y-6">

            <!-- Plan selection -->
            <div class="space-y-3">
              <div>
                <p class="text-sm font-black dark:text-white">Choose a Plan</p>
                <p class="text-xs text-neutral-500">Select the subscription tier for this company.</p>
                <p v-if="fieldError('plan_id')" class="text-xs text-red-500 mt-1">{{ fieldError('plan_id') }}</p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  v-for="plan in plans"
                  :key="plan.id"
                  class="relative cursor-pointer rounded-xl border-2 p-4 transition-all"
                  :class="form.plan_id === plan.id
                    ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-500/10'
                    : 'border-neutral-200 dark:border-white/10 hover:border-primary-300'"
                  @click="form.plan_id = plan.id"
                >
                  <div v-if="form.plan_id === plan.id" class="absolute top-2.5 right-2.5">
                    <UIcon name="i-lucide-check-circle-2" class="size-4 text-primary-500" />
                  </div>
                  <p class="font-black text-sm dark:text-white">{{ plan.name }}</p>
                  <p class="text-xs text-neutral-500 mt-0.5 line-clamp-2">{{ plan.description }}</p>
                  <div class="mt-3 flex items-end justify-between">
                    <span class="text-lg font-black text-primary-500">Ksh {{ plan.price }}</span>
                    <span class="text-[10px] text-neutral-400 uppercase tracking-wider">{{ plan.max_clients }} clients</span>
                  </div>
                  <div v-if="plan.is_free_trial" class="mt-2">
                    <UBadge color="warning" variant="subtle" size="xs">{{ plan.trial_days }}-day free trial</UBadge>
                  </div>
                </div>
              </div>
            </div>

            <!-- Admin credentials -->
            <div class="space-y-3 pt-2 border-t border-neutral-100 dark:border-white/5">
              <div>
                <p class="text-sm font-black dark:text-white">Admin Credentials</p>
                <p class="text-xs text-neutral-500">This person will manage the company account.</p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="space-y-1">
                  <label class="text-xs font-semibold text-neutral-600 dark:text-neutral-400">Full Name</label>
                  <UInput v-model="form.adminName" placeholder="Jane Doe" size="lg" class="w-full" />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold text-neutral-600 dark:text-neutral-400">Admin Email</label>
                  <UInput v-model="form.adminEmail" type="email" placeholder="jane@acme.com" size="lg" class="w-full" />
                </div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="space-y-1">
                  <label class="text-xs font-semibold text-neutral-600 dark:text-neutral-400">Password</label>
                  <UInput v-model="form.adminPassword" type="password" placeholder="••••••••" size="lg" class="w-full" />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold text-neutral-600 dark:text-neutral-400">Confirm Password</label>
                  <UInput v-model="form.confirmPassword" type="password" placeholder="••••••••" size="lg" class="w-full" />
                </div>
              </div>
            </div>
          </div>

          <!-- STEP 3: Review -->
          <div v-if="step === 3" class="space-y-4">
            <div class="rounded-xl border border-neutral-100 dark:border-white/5 overflow-hidden">

              <!-- Company section -->
              <div class="px-5 py-3 bg-neutral-50 dark:bg-white/[0.03] border-b border-neutral-100 dark:border-white/5">
                <p class="text-[10px] font-bold uppercase tracking-widest text-primary-500">Company</p>
              </div>
              <div class="px-5 py-4 grid grid-cols-2 gap-y-3 text-sm">
                <div>
                  <p class="text-[11px] text-neutral-400 mb-0.5">Name</p>
                  <p class="font-bold dark:text-white">{{ form.companyName }}</p>
                </div>
                <div>
                  <p class="text-[11px] text-neutral-400 mb-0.5">Email</p>
                  <p class="font-bold dark:text-white truncate">{{ form.companyEmail }}</p>
                </div>
                <div>
                  <p class="text-[11px] text-neutral-400 mb-0.5">Phone</p>
                  <p class="font-bold dark:text-white">{{ form.companyPhone }}</p>
                </div>
                <div>
                  <p class="text-[11px] text-neutral-400 mb-0.5">Address</p>
                  <p class="font-bold dark:text-white line-clamp-2">{{ form.companyAddress }}</p>
                </div>
              </div>

              <!-- Plan section -->
              <div class="px-5 py-3 bg-neutral-50 dark:bg-white/[0.03] border-y border-neutral-100 dark:border-white/5">
                <p class="text-[10px] font-bold uppercase tracking-widest text-primary-500">Plan</p>
              </div>
              <div class="px-5 py-4 flex items-center justify-between">
                <div>
                  <p class="font-black dark:text-white">{{ selectedPlan?.name || '—' }}</p>
                  <p class="text-xs text-neutral-500 mt-0.5">{{ selectedPlan?.description }}</p>
                </div>
                <div class="text-right">
                  <p class="font-black text-primary-500">Ksh {{ selectedPlan?.price }}</p>
                  <p class="text-[10px] text-neutral-400">{{ selectedPlan?.max_clients }} clients</p>
                </div>
              </div>

              <!-- Admin section -->
              <div class="px-5 py-3 bg-neutral-50 dark:bg-white/[0.03] border-y border-neutral-100 dark:border-white/5">
                <p class="text-[10px] font-bold uppercase tracking-widest text-primary-500">Admin Account</p>
              </div>
              <div class="px-5 py-4 grid grid-cols-2 gap-y-3 text-sm">
                <div>
                  <p class="text-[11px] text-neutral-400 mb-0.5">Name</p>
                  <p class="font-bold dark:text-white">{{ form.adminName }}</p>
                </div>
                <div>
                  <p class="text-[11px] text-neutral-400 mb-0.5">Email</p>
                  <p class="font-bold dark:text-white truncate">{{ form.adminEmail }}</p>
                </div>
              </div>
            </div>
          </div>

        </div>

        <!-- ── Footer navigation ── -->
        <div class="shrink-0 border-t border-neutral-100 dark:border-white/5 px-6 py-4 flex items-center gap-3">
          <UButton
            v-if="step > 1"
            color="neutral"
            variant="soft"
            icon="i-lucide-arrow-left"
            :disabled="loading"
            @click="prevStep"
          >
            Back
          </UButton>

          <div class="flex-1" />

          <!-- Step dots -->
          <div class="flex gap-1.5">
            <span
              v-for="i in 3"
              :key="i"
              class="h-1.5 rounded-full transition-all duration-300"
              :class="step === i ? 'w-5 bg-primary-500' : 'w-1.5 bg-neutral-200 dark:bg-white/10'"
            />
          </div>

          <div class="flex-1" />

          <UButton
            v-if="step < 3"
            color="primary"
            trailing-icon="i-lucide-arrow-right"
            @click="nextStep"
          >
            Continue
          </UButton>

          <UButton
            v-else
            color="primary"
            icon="i-lucide-rocket"
            :loading="loading"
            :disabled="loading"
            @click="submit"
          >
            {{ loading ? 'Creating…' : 'Create Company' }}
          </UButton>
        </div>

      </div>
    </template>
  </UModal>
</template>