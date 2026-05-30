<script setup lang="ts">
import logo from '~/assets/prodash.png'
import { useProDashApi } from '~/composables/Prodash'
import type { Plan } from '~/types' 

definePageMeta({
  layout: false
})

const { getPlans, registerCompany } = useProDashApi()
const router = useRouter()
const toast = useToast()

type RegisterStep = 1 | 2 | 3
const step = ref<RegisterStep>(1)
const loading = ref(false)
const plans = ref<Plan[]>([])

// Form State
const form = reactive({
  companyName: '',
  companyEmail: '',
  companyPhone: '',
  companyAddress: '',
  adminName: '',
  adminEmail: '',
  adminPassword: '',
  confirmPassword: '',
  plan_id: null as number | null
})

// Fetch plans on load
onMounted(async () => {
  const { data } = await getPlans()
  if (data) {
    plans.value = data as Plan[]    
  }
})

const selectedPlanName = computed(() => {
  return plans.value.find(p => p.id === form.plan_id)?.name || 'None selected'
})

function nextStep() {
  if (step.value === 2 && !form.plan_id) {
    toast.add({ 
      title: 'Plan Required', 
      description: 'Please select a subscription plan.', 
      color: 'error' // Changed from 'red'
    })
    return
  }
  if (step.value < 3) step.value = (step.value + 1) as RegisterStep
}

function previousStep() {
  if (step.value > 1) step.value = (step.value - 1) as RegisterStep
}

async function handleRegister() {
  loading.value = true
  
  const payload = {
    company_name: form.companyName,
    plan_id: form.plan_id,
    name: form.adminName,
    email: form.adminEmail,
    password: form.adminPassword,
    phone: form.companyPhone,
    address: form.companyAddress,
    password_confirmation: form.confirmPassword
  }

  const { data, error } = await registerCompany(payload)

  if (error || !data?.success) {
    loading.value = false
    toast.add({ 
      title: 'Registration Error', 
      description: error?.message || 'Check your details and try again.', 
      color: 'error' // Changed from 'red'
    })
    return
  }

  const token = data.data?.token

  if (token) {
    localStorage.setItem('prodash_auth_token', token)
  }

  toast.add({ 
    title: 'Success', 
    description: data.message, 
    color: 'success' // Changed from 'green'
  })
  
  await router.push('/dashboard')
}

useHead({
  title: 'ProDash | Company Registration'
})
</script>

<template>
  <div class="min-h-screen bg-neutral-50 px-6 py-10 transition-colors duration-300 dark:bg-[#0a0a0a]">
    <div class="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-7xl overflow-hidden rounded-[2.5rem] border border-neutral-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#111113] dark:shadow-black/40">
      
      <!-- Left Sidebar (Desktop Only) -->
      <section class="relative hidden w-[35%] flex-col justify-between border-r border-neutral-100 bg-orange-50/20 p-10 lg:flex dark:border-white/10 dark:bg-[radial-gradient(circle_at_top,rgba(249,115,22,0.18),transparent_55%)]">
        <UColorModeButton />
        <div>
          <NuxtLink to="/" class="group -ml-10 inline-block">
            <img :src="logo" alt="ProDash" class="h-44 w-auto object-contain">
          </NuxtLink>
          <div class="mt-4">
            <span class="text-xs font-bold uppercase tracking-[0.35em] text-orange-600 dark:text-orange-300">Onboarding</span>
            <h1 class="mt-4 text-4xl font-black leading-tight text-neutral-900 dark:text-white">Professional <br> ISP Engine.</h1>
            <p class="mt-5 text-lg leading-relaxed text-neutral-500 dark:text-gray-400">Complete the three steps to get your fiber network management system live.</p>
          </div>
        </div>
        <div class="space-y-3">
          <div v-for="(s, i) in ['Company Profile', 'Admin & Plan', 'Final Review']" :key="i" 
               class="flex items-center gap-4 rounded-2xl border p-4 transition-all"
               :class="step === i + 1 ? 'border-orange-500/50 bg-white dark:bg-white/5 shadow-sm' : 'border-transparent opacity-50'">
            <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 font-bold text-white">{{ i + 1 }}</div>
            <p class="font-bold text-neutral-900 dark:text-white">{{ s }}</p>
          </div>
        </div>
      </section>

      <!-- Main Form Section -->
      <section class="flex flex-1 flex-col items-center justify-center p-6 sm:p-12 bg-white dark:bg-transparent overflow-y-auto">
        <div class="w-full max-w-2xl py-8">
          
          <form class="space-y-8" @submit.prevent="handleRegister">
            
            <!-- STEP 1: COMPANY INFO -->
            <div v-if="step === 1" class="space-y-6">
              <h3 class="text-2xl font-black text-neutral-900 dark:text-white">Company Information</h3>
              <div class="space-y-4">
                <div class="space-y-2">
                  <label class="text-sm font-bold text-neutral-700 dark:text-gray-300 ml-1">Company Name</label>
                  <input v-model="form.companyName" type="text" placeholder="e.g. Acme Fiber" required class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white outline-none focus:ring-2 focus:ring-orange-500/20">
                </div>
                <div class="grid gap-6 md:grid-cols-2">
                  <div class="space-y-2">
                    <label class="text-sm font-bold text-neutral-700 dark:text-gray-300 ml-1">Business Email</label>
                    <input v-model="form.companyEmail" type="email" placeholder="billing@isp.com" required class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white outline-none">
                  </div>
                  <div class="space-y-2">
                    <label class="text-sm font-bold text-neutral-700 dark:text-gray-300 ml-1">Contact Phone</label>
                    <input v-model="form.companyPhone" type="tel" placeholder="+254..." required class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white outline-none">
                  </div>
                </div>
                <div class="space-y-2">
                  <label class="text-sm font-bold text-neutral-700 dark:text-gray-300 ml-1">Physical Address</label>
                  <textarea v-model="form.companyAddress" rows="2" placeholder="HQ Address" required class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white outline-none"></textarea>
                </div>
              </div>
              <button type="button" @click="nextStep" class="w-full rounded-2xl bg-orange-500 py-4 font-black text-white hover:bg-orange-600 transition-all">Continue</button>
            </div>

            <!-- STEP 2: ADMIN & PLAN SELECTION -->
            <div v-if="step === 2" class="space-y-8">
              <section class="space-y-4">
                <h3 class="text-2xl font-black text-neutral-900 dark:text-white">Admin Credentials</h3>
                <div class="grid gap-4 md:grid-cols-2">
                  <input v-model="form.adminName" type="text" placeholder="Full Name" required class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white outline-none">
                  <input v-model="form.adminEmail" type="email" placeholder="Admin Email" required class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white outline-none">
                </div>
                <input v-model="form.adminPassword" type="password" placeholder="Admin Password" required class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white outline-none">
                <input v-model="form.confirmPassword" type="password" placeholder="Confirm Password" required class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white outline-none">
              </section>

              <section class="space-y-4">
                <h3 class="text-2xl font-black text-neutral-900 dark:text-white">Choose Your Plan</h3>
                <div class="grid gap-4 sm:grid-cols-2">
                  <div 
                    v-for="plan in plans" 
                    :key="plan.id" 
                    @click="form.plan_id = plan.id"
                    class="cursor-pointer rounded-2xl border p-5 transition-all"
                    :class="form.plan_id === plan.id ? 'border-orange-500 bg-orange-50/50 dark:bg-orange-500/10' : 'border-neutral-200 dark:border-white/10 hover:border-orange-300'"
                  >
                    <div class="flex justify-between items-start">
                      <p class="font-black text-lg text-neutral-900 dark:text-white">{{ plan.name }}</p>
                      <span class="text-orange-600 font-bold text-sm">Ksh {{ plan.price }}</span>
                    </div>
                    <p class="text-xs text-neutral-500 mt-2">{{ plan.description }}</p>
                    <p class="text-[10px] uppercase font-bold text-neutral-400 mt-4 tracking-widest">Max {{ plan.max_clients }} Clients</p>
                  </div>
                </div>
              </section>

              <div class="flex gap-4">
                <button type="button" @click="previousStep" class="flex-1 rounded-2xl border border-neutral-200 py-4 font-bold dark:border-white/10">Back</button>
                <button type="button" @click="nextStep" class="flex-[2] rounded-2xl bg-orange-500 py-4 font-black text-white hover:bg-orange-600">Review Details</button>
              </div>
            </div>

            <!-- STEP 3: REVIEW -->
            <div v-if="step === 3" class="space-y-6">
              <h3 class="text-2xl font-black text-neutral-900 dark:text-white">Final Review</h3>
              <div class="rounded-[2rem] border border-neutral-100 bg-neutral-50/50 p-8 space-y-6 dark:border-white/5 dark:bg-white/5">
                <div class="grid grid-cols-2 gap-y-4 text-sm">
                  <div class="col-span-2 border-b border-neutral-200 dark:border-white/10 pb-2"><p class="text-[10px] font-bold uppercase text-orange-500">Company & Plan</p></div>
                  <div><p class="text-neutral-500">Name</p><p class="font-bold dark:text-white">{{ form.companyName }}</p></div>
                  <div><p class="text-neutral-500">Selected Plan</p><p class="font-bold text-orange-600">{{ selectedPlanName }}</p></div>
                  <div class="col-span-2 border-b border-neutral-200 dark:border-white/10 pb-2 mt-4"><p class="text-[10px] font-bold uppercase text-orange-500">Admin Account</p></div>
                  <div><p class="text-neutral-500">Admin</p><p class="font-bold dark:text-white">{{ form.adminName }}</p></div>
                  <div><p class="text-neutral-500">Email</p><p class="font-bold dark:text-white">{{ form.adminEmail }}</p></div>
                </div>
              </div>
              <div class="flex gap-4">
                <button type="button" @click="previousStep" class="flex-1 rounded-2xl border border-neutral-200 py-4 font-bold dark:border-white/10">Edit</button>
                <button type="submit" :disabled="loading" class="flex-[2] rounded-2xl bg-orange-500 py-4 font-black text-white shadow-xl shadow-orange-500/20 disabled:opacity-50">
                  <UIcon v-if="loading" name="i-heroicons-arrow-path" class="animate-spin mr-2" />
                  {{ loading ? 'Creating Account...' : 'Complete Registration' }}
                </button>
              </div>
            </div>

          </form>
        </div>
      </section>
    </div>
  </div>
</template>