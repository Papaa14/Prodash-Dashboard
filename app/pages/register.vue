<script setup lang="ts">
import logo from '~/assets/prodash.png'

definePageMeta({
  layout: false
})

type RegisterStep = 1 | 2 | 3

interface RegistrationPayload {
  companyName: string
  companyEmail: string
  companyPhone: string
  companyAddress: string
  adminName: string
  adminEmail: string
  adminPassword: string
}

const router = useRouter()
const step = ref<RegisterStep>(1)

// Removed hardcoded values - starting with empty fields
const form = reactive<RegistrationPayload>({
  companyName: '',
  companyEmail: '',
  companyPhone: '',
  companyAddress: '',
  adminName: '',
  adminEmail: '',
  adminPassword: ''
})

function nextStep() {
  if (step.value < 3) {
    step.value = (step.value + 1) as RegisterStep
  }
}

function previousStep() {
  if (step.value > 1) {
    step.value = (step.value - 1) as RegisterStep
  }
}

async function handleRegister() {
  // Logic for final submission
  await router.push('/dashboard')
}

useHead({
  title: 'ProDash | Company Registration',
  meta: [
    {
      name: 'description',
      content: 'Register your company and admin account for ProDash.'
    }
  ]
})
</script>

<template>
  <!-- Main Container: Light/Dark Mode enabled -->
  <div class="min-h-screen bg-neutral-50 px-6 py-10 transition-colors duration-300 dark:bg-[#0a0a0a]">
    <div class="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-7xl overflow-hidden rounded-[2.5rem] border border-neutral-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#111113] dark:shadow-black/40">
      <!-- Left Sidebar Info (Hidden on Mobile) -->
      <section class="relative hidden w-[35%] flex-col justify-between border-r border-neutral-100 bg-orange-50/20 p-10 lg:flex dark:border-white/10 dark:bg-[radial-gradient(circle_at_top,rgba(249,115,22,0.18),transparent_55%)]">
        <div class="flex items-center justify-between">
          <UColorModeButton />
        </div>

        <div>
          <NuxtLink to="/" class="group -ml-8 inline-block">
            <img :src="logo" alt="ProDash"   class="h-100 w-auto object-contain transition-transform group-hover:scale-105">
          </NuxtLink>
          <div class="mt-4">
            <span class="text-xs font-bold uppercase tracking-[0.35em] text-orange-600 dark:text-orange-300">
              Onboarding
            </span>
            <h1 class="mt-4 text-4xl font-black leading-tight text-neutral-900 dark:text-white">
              Launch your ISP <br> in minutes.
            </h1>
            <p class="mt-5 text-lg leading-relaxed text-neutral-500 dark:text-gray-400">
              ProDash is designed for professional fiber providers. Capture your company identity and set up your master admin account.
            </p>
          </div>
        </div>

        <!-- Step Indicators in Sidebar -->
        <div class="space-y-3">
          <div
            v-for="(s, i) in ['Company Profile', 'Admin Setup', 'Final Review']"
            :key="i"
            class="flex items-center gap-4 rounded-2xl border p-4 transition-all"
            :class="step === i + 1 ? 'border-orange-500/50 bg-white dark:bg-white/5 shadow-sm' : 'border-transparent opacity-50'"
          >
            <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 font-bold text-white">
              {{ i + 1 }}
            </div>
            <p class="font-bold text-neutral-900 dark:text-white">
              {{ s }}
            </p>
          </div>
        </div>
      </section>

      <!-- Right Form Section -->
      <section class="flex flex-1 flex-col items-center justify-center p-6 sm:p-12 bg-white dark:bg-transparent">
        <div class="w-full max-w-2xl">
          <!-- Mobile Header -->
          <div class="mb-10 text-center lg:hidden">
            <img :src="logo" alt="ProDash" class="mx-auto h-20 w-auto object-contain">
            <h2 class="mt-4 text-3xl font-black text-neutral-900 dark:text-white">
              Company Registration
            </h2>
          </div>

          <!-- Step Content -->
          <form class="space-y-8" @submit.prevent="handleRegister">
            <!-- STEP 1: COMPANY INFO -->
            <div v-if="step === 1" class="space-y-6">
              <h3 class="text-2xl font-black text-neutral-900 dark:text-white">
                Company Information
              </h3>

              <div class="space-y-2">
                <label class="text-sm font-bold text-neutral-700 dark:text-gray-300 ml-1">Company Name</label>
                <input
                  v-model="form.companyName"
                  type="text"
                  placeholder="e.g. FiberConnect Ltd"
                  required
                  class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 outline-none focus:border-orange-500/60 focus:ring-4 focus:ring-orange-500/5 dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white"
                >
              </div>

              <div class="grid gap-6 md:grid-cols-2">
                <div class="space-y-2">
                  <label class="text-sm font-bold text-neutral-700 dark:text-gray-300 ml-1">Business Email</label>
                  <input
                    v-model="form.companyEmail"
                    type="email"
                    placeholder="billing@isp.com"
                    required
                    class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 outline-none focus:border-orange-500/60 focus:ring-4 focus:ring-orange-500/5 dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white"
                  >
                </div>
                <div class="space-y-2">
                  <label class="text-sm font-bold text-neutral-700 dark:text-gray-300 ml-1">Contact Phone</label>
                  <input
                    v-model="form.companyPhone"
                    type="tel"
                    placeholder="+1 234 567 890"
                    required
                    class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 outline-none focus:border-orange-500/60 focus:ring-4 focus:ring-orange-500/5 dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white"
                  >
                </div>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-bold text-neutral-700 dark:text-gray-300 ml-1">Physical Address</label>
                <textarea
                  v-model="form.companyAddress"
                  rows="3"
                  placeholder="Street, City, Country"
                  required
                  class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 outline-none focus:border-orange-500/60 focus:ring-4 focus:ring-orange-500/5 dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white"
                />
              </div>

              <button type="button" class="w-full rounded-2xl bg-orange-500 py-4 font-black text-white transition-all hover:bg-orange-600" @click="nextStep">
                Continue to Admin Setup
              </button>
            </div>

            <!-- STEP 2: ADMIN INFO -->
            <div v-if="step === 2" class="space-y-6">
              <h3 class="text-2xl font-black text-neutral-900 dark:text-white">
                Admin Credentials
              </h3>

              <div class="space-y-2">
                <label class="text-sm font-bold text-neutral-700 dark:text-gray-300 ml-1">Full Administrator Name</label>
                <input
                  v-model="form.adminName"
                  type="text"
                  placeholder="John Doe"
                  required
                  class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 outline-none dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white"
                >
              </div>

              <div class="space-y-2">
                <label class="text-sm font-bold text-neutral-700 dark:text-gray-300 ml-1">Admin Email Access</label>
                <input
                  v-model="form.adminEmail"
                  type="email"
                  placeholder="admin@isp.com"
                  required
                  class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 outline-none dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white"
                >
              </div>

              <div class="space-y-2">
                <label class="text-sm font-bold text-neutral-700 dark:text-gray-300 ml-1">Secure Password</label>
                <input
                  v-model="form.adminPassword"
                  type="password"
                  placeholder="••••••••"
                  required
                  class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 outline-none dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white"
                >
              </div>

              <div class="flex gap-4">
                <button type="button" class="flex-1 rounded-2xl border border-neutral-200 py-4 font-bold text-neutral-600 dark:border-white/10 dark:text-gray-400" @click="previousStep">
                  Back
                </button>
                <button type="button" class="flex-2 rounded-2xl bg-orange-500 py-4 font-black text-white hover:bg-orange-600" @click="nextStep">
                  Review Details
                </button>
              </div>
            </div>

            <!-- STEP 3: REVIEW & COMBINATION ENTRIES -->
            <div v-if="step === 3" class="space-y-6">
              <h3 class="text-2xl font-black text-neutral-900 dark:text-white">
                Final Review
              </h3>

              <div class="rounded-4xl border border-neutral-100 bg-neutral-50/50 p-8 space-y-6 dark:border-white/5 dark:bg-white/5">
                <!-- Readable Combined Summary -->
                <div class="grid grid-cols-2 gap-y-6 text-sm">
                  <div class="col-span-2 border-b border-neutral-200 dark:border-white/10 pb-2">
                    <p class="font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest text-[10px]">
                      Company Profile
                    </p>
                  </div>
                  <div>
                    <p class="text-neutral-500">
                      Company Name
                    </p>
                    <p class="font-bold dark:text-white">
                      {{ form.companyName || 'Not set' }}
                    </p>
                  </div>
                  <div>
                    <p class="text-neutral-500">
                      Business Phone
                    </p>
                    <p class="font-bold dark:text-white">
                      {{ form.companyPhone || 'Not set' }}
                    </p>
                  </div>
                  <div class="col-span-2">
                    <p class="text-neutral-500">
                      Address
                    </p>
                    <p class="font-bold dark:text-white">
                      {{ form.companyAddress || 'Not set' }}
                    </p>
                  </div>

                  <div class="col-span-2 border-b border-neutral-200 dark:border-white/10 pb-2 mt-4">
                    <p class="font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest text-[10px]">
                      Master Admin Account
                    </p>
                  </div>
                  <div>
                    <p class="text-neutral-500">
                      Admin Name
                    </p>
                    <p class="font-bold dark:text-white">
                      {{ form.adminName || 'Not set' }}
                    </p>
                  </div>
                  <div>
                    <p class="text-neutral-500">
                      Admin Login
                    </p>
                    <p class="font-bold dark:text-white">
                      {{ form.adminEmail || 'Not set' }}
                    </p>
                  </div>
                </div>
              </div>

              <div class="flex gap-4">
                <button type="button" class="flex-1 rounded-2xl border border-neutral-200 py-4 font-bold text-neutral-600 dark:border-white/10 dark:text-gray-400" @click="previousStep">
                  Edit Details
                </button>
                <button type="submit" class="flex-2 rounded-2xl bg-orange-500 py-4 font-black text-white hover:bg-orange-600 shadow-xl shadow-orange-500/20">
                  Complete Registration
                </button>
              </div>
            </div>
          </form>

          <p class="mt-10 text-center text-sm text-neutral-500 dark:text-gray-400">
            Already have an account?
            <NuxtLink to="/login" class="font-bold text-orange-600 hover:underline dark:text-orange-400">Login to ProDash</NuxtLink>
          </p>
        </div>
      </section>
    </div>
  </div>
</template>
