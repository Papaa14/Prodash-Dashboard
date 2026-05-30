<script setup lang="ts">
import logo from '~/assets/prodash.png'

definePageMeta({
  layout: false,
  middleware: [
    function () {
      if (process.client) {
        const token = localStorage.getItem('prodash_auth_token')
        if (token) {
          return navigateTo('/dashboard')
        }
      }
    }
  ]
})

useHead({
  title: 'ProDash | ISP Billing & Provisioning',
  meta: [
    {
      name: 'description',
      content: 'ProDash helps ISPs manage billing, provisioning, and customer operations from one dashboard.'
    }
  ]
})
</script>

<template>
  <!-- Main Container -->
  <div class="min-h-screen bg-white text-neutral-900 selection:bg-orange-500/30 dark:bg-[#0a0a0a] dark:text-white">
    <header class="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-8">
      <NuxtLink to="/" class="flex items-center gap-1">
        <img
          :src="logo"
          alt="ProDash"
          class="h-100 w-auto object-contain sm:h-20"
        >
        <div class="hidden sm:block">
          <p class="text-xl font-black tracking-tight">ProDash</p>
          <p class="text-[10px] uppercase tracking-[0.3em] text-neutral-500 dark:text-neutral-400">ISP platform</p>
        </div>
      </NuxtLink>

      <nav class="hidden items-center gap-8 text-sm font-medium text-neutral-600 dark:text-neutral-400 md:flex">
        <a href="#features" class="transition-colors hover:text-orange-500 dark:hover:text-white">Features</a>
        <a href="#how-it-works" class="transition-colors hover:text-orange-500 dark:hover:text-white">How it works</a>
        <a href="#contact" class="transition-colors hover:text-orange-500 dark:hover:text-white">Contact</a>
      </nav>

      <div class="flex items-center gap-3">
        <UColorModeButton />
        <NuxtLink
          to="/login"
          class="rounded-xl border border-neutral-200 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-neutral-50 dark:border-white/10 dark:hover:bg-white/5"
        >
          Login
        </NuxtLink>
        <NuxtLink
          to="/register"
          class="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 shadow-lg shadow-orange-500/20"
        >
          Self register
        </NuxtLink>
      </div>
    </header>

    <main class="scroll-smooth">
      <!-- Hero Section -->
      <section class="relative overflow-hidden">
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(249,115,22,0.08),transparent_55%)] dark:bg-[radial-gradient(circle_at_top,rgba(249,115,22,0.14),transparent_55%)]" />
        <div class="mx-auto grid max-w-7xl gap-14 px-6 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-24">
          <div class="relative z-10 flex flex-col justify-center">
            <span class="mb-5 inline-flex w-fit rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-orange-600 dark:text-orange-300">
              ProDash ISP solutions
            </span>
            <h1 class="max-w-3xl text-5xl font-black leading-tight tracking-tight text-neutral-900 dark:text-white md:text-7xl">
              Isp billing, <br class="hidden lg:block"> provisioning & ops.
            </h1>
            <p class="mt-6 max-w-2xl text-lg leading-8 text-neutral-600 dark:text-neutral-400 md:text-xl">
              From OLT to ONU. ProDash integrates GenieACS and MikroTik to give you total control over your xPON/GPON network and customer billing.
            </p>
          </div>

          <div class="relative z-10">
            <div class="rounded-[2.5rem] border border-neutral-200 bg-white p-8 shadow-2xl shadow-neutral-200 dark:border-white/10 dark:bg-[#141416] dark:shadow-black/60">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-1">
                  <div class="flex h-12 w-16 items-center justify-center rounded-xl bg-neutral-50 p-1 dark:bg-white/5">
                    <img :src="logo" alt="ProDash" class="h-10 w-auto object-contain">
                  </div>
                  <div class="ml-2">
                    <p class="text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                      Network Live
                    </p>
                    <p class="text-lg font-bold">
                      ISP Provisioning
                    </p>
                  </div>
                </div>
                <div class="rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-600 dark:text-orange-300">
                  Live
                </div>
              </div>
              <div class="mt-8 space-y-4">
                <div v-for="f in ['GPON/xPON OLT View', 'GenieACS Zero-Touch', 'PPPoE/Hotspot Services']" :key="f" class="rounded-2xl border border-neutral-100 bg-neutral-50/50 p-4 dark:border-white/5 dark:bg-white/5">
                  <p class="text-sm font-bold text-neutral-900 dark:text-white">
                    {{ f }}
                  </p>
                  <p class="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                    Automated workflows for your FTTH infrastructure.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Features Section -->
      <section id="features" class="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div class="grid gap-8 md:grid-cols-3">
          <article v-for="(item, index) in features" :key="index" class="group rounded-[2.5rem] border border-neutral-100 bg-white p-10 transition-all hover:border-orange-500/30 dark:border-white/10 dark:bg-white/5">
            <div class="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-600 dark:text-orange-400">
              <span class="text-2xl font-black">{{ item.letter }}</span>
            </div>
            <h2 class="text-2xl font-bold">
              {{ item.title }}
            </h2>
            <p class="mt-4 leading-relaxed text-neutral-600 dark:text-neutral-400">
              {{ item.desc }}
            </p>
          </article>
        </div>
      </section>

      <!-- How It Works Section -->
      <section id="how-it-works" class="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div class="rounded-[2.5rem] border border-neutral-200 bg-neutral-50/50 p-8 lg:p-16 dark:border-white/10 dark:bg-[#111113]">
          <div class="grid lg:grid-cols-2 gap-12">
            <div>
              <p class="text-sm font-bold uppercase tracking-widest text-orange-500">
                Workflow
              </p>
              <h2 class="mt-4 text-4xl font-black">
                Fast and reliable <br> ISP management.
              </h2>
              <p class="mt-6 text-neutral-600 dark:text-neutral-400 text-lg">
                ProDash is built to handle high-density fiber networks. From company onboarding to automatic ONU provisioning via GenieACS.
              </p>
            </div>
            <div class="grid gap-4">
              <div v-for="step in steps" :key="step.title" class="flex gap-4 p-4 rounded-2xl bg-white dark:bg-white/5 shadow-sm border border-neutral-100 dark:border-white/5">
                <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-white font-bold">
                  {{ step.id }}
                </div>
                <div>
                  <p class="font-bold">
                    {{ step.title }}
                  </p>
                  <p class="text-sm text-neutral-500">
                    {{ step.desc }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Contact Section -->
      <section id="contact" class="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div class="relative overflow-hidden rounded-[2.5rem] bg-neutral-900 p-8 text-center md:p-16 dark:bg-orange-500/10 border border-white/10">
          <div class="relative z-10">
            <h2 class="text-3xl font-black text-white md:text-5xl">
              Ready to automate your ISP?
            </h2>
            <p class="mx-auto mt-6 max-w-2xl text-lg text-neutral-400">
              Join other fiber providers using ProDash for clean connections and managed infrastructure.
            </p>
            <div class="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <NuxtLink to="/register" class="w-full sm:w-auto rounded-2xl bg-orange-500 px-8 py-4 font-bold text-white transition-transform hover:scale-105">Get Started Now</NuxtLink>
              <a href="mailto:amazonsq14@gmail.com?subject=ISP Support&body=Hello Prodash Team" class="w-full sm:w-auto rounded-2xl bg-white/10 px-8 py-4 font-bold text-white transition-colors hover:bg-white/20">Contact Support</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script lang="ts">
const features = [
  { letter: 'A', title: 'xPON/GPON Ready', desc: 'Monitor OLTs and ONUs in real-time with deep network visibility.' },
  { letter: 'B', title: 'GenieACS Integration', desc: 'Seamless TR-069 provisioning for zero-touch configuration.' },
  { letter: 'C', title: 'MikroTik Management', desc: 'Handle PPPoE,Hotspot, queues, and bandwidth management from one dashboard.' }
]

const steps = [
  { id: 1, title: 'Company Registration', desc: 'Self-register your company and setup administrative roles.' },
  { id: 2, title: 'Network Hook', desc: 'Connect your MikroTik and GenieACS instances to the engine.' },
  { id: 3, title: 'Go Live', desc: 'Onboard customers and start automated billing and monitoring.' }
]
</script>
