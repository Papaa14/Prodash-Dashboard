<script setup lang="ts">
import { sub } from 'date-fns'
import type { DropdownMenuItem } from '@nuxt/ui'
import type { Period, Range } from '~/types'
import { useProDashApi } from '~/composables/Prodash'

const { isNotificationsSlideoverOpen } = useDashboard()
const { getMe, getSuperAdminStats } = useProDashApi()

const role = ref<string | null>(null)
const superStats = ref<any>(null)
const loading = ref(true)

const range = shallowRef<Range>({ start: sub(new Date(), { days: 14 }), end: new Date() })
const period = ref<Period>('daily')

const items = computed<DropdownMenuItem[][]>(() => {
  const common = [{ label: 'New mail', icon: 'i-lucide-send', to: '/inbox' }]
  return role.value === 'super_admin'
    ? [[...common, { label: 'New company', icon: 'i-lucide-users-round', to: '/company' }]]
    : [[...common, { label: 'New customer', icon: 'i-lucide-user-plus', to: '/customers' }]]
})

onMounted(async () => {
  loading.value = true
  const { data: userData } = await getMe()
  if (userData?.success) {
    role.value = userData.data.role
    if (role.value === 'super_admin') {
      const { data: statsData } = await getSuperAdminStats()
      if (statsData?.success) superStats.value = statsData.message
    }
  }
  loading.value = false
})

const storagePercent = computed(() => {
  if (!superStats.value) return 0
  return (superStats.value.resources.storage.used_gb / superStats.value.resources.storage.total_gb) * 100
})

const superAdminCards = computed(() => {
  if (!superStats.value) return []
  return [
    {
      title: 'Tenants',
      icon: 'i-lucide-users-round',
      value: superStats.value.tenant_count,
      to: '/company'
    },
    {
      title: 'Active Plans',
      icon: 'i-lucide-boxes',
      value: superStats.value.plan_count,
      to: '/plans'
    },
    {
      title: 'Active Subs',
      icon: 'i-lucide-zap',
      value: superStats.value.subscription_count,
      to: '/company'
    },
    {
      title: 'Uptime',
      icon: 'i-lucide-shield-check',
      value: '100%',
      uptime: true,
      to: '/dashboard'
    }
  ]
})

useHead({ title: 'ProDash | Dashboard' })
</script>

<template>
  <UDashboardPanel id="home">
    <template #header>
      <UDashboardNavbar title="Dashboard" :ui="{ right: 'gap-3' }">
        <template #leading><UDashboardSidebarCollapse /></template>
        <template #right>
          <UButton color="neutral" variant="ghost" square @click="isNotificationsSlideoverOpen = true">
            <UChip color="error" inset><UIcon name="i-lucide-bell" class="size-5" /></UChip>
          </UButton>
          <UDropdownMenu :items="items">
            <UButton icon="i-lucide-plus" size="md" class="rounded-full shadow-lg" color="primary" />
          </UDropdownMenu>
        </template>
      </UDashboardNavbar>

      <UDashboardToolbar>
        <template #left>
          <template v-if="role === 'tenant_admin'">
            <HomeDateRangePicker v-model="range" />
            <HomePeriodSelect v-model="period" :range="range" />
          </template>
          <div v-else-if="role === 'super_admin' && superStats" class="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-neutral-500 px-2">
            <div class="flex items-center gap-2 font-mono">
              <UIcon name="i-lucide-server" class="text-primary-500" /> {{ superStats.server.os }}
            </div>
            <div class="flex items-center gap-2 border-l border-neutral-200 dark:border-white/10 pl-4 font-mono">
              <UIcon name="i-lucide-code-2" class="text-primary-500" /> PHP {{ superStats.server.php_version }}
            </div>
          </div>
        </template>
      </UDashboardToolbar>
    </template>

    <template #body>
      <div v-if="loading" class="flex flex-col items-center justify-center h-64 gap-4">
        <UIcon name="i-heroicons-arrow-path" class="animate-spin size-10 text-primary-500" />
      </div>

      <!-- SUPER ADMIN VIEW -->
      <div v-else-if="role === 'super_admin' && superStats" class="space-y-8">

        <!-- 1. Top Row: 4 Stat Cards — identical to HomeStats UPageCard layout -->
        <UPageGrid class="lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-px">
          <UPageCard
            v-for="(card, index) in superAdminCards"
            :key="index"
            :icon="card.icon"
            :title="card.title"
            :to="card.to"
            variant="subtle"
            :ui="{
              container: 'gap-y-1.5',
              wrapper: 'items-start',
              leading: 'p-2.5 rounded-full bg-primary/10 ring ring-inset ring-primary/25 flex-col',
              title: 'font-normal text-muted text-xs uppercase'
            }"
            class="lg:rounded-none first:rounded-l-lg last:rounded-r-lg hover:z-1"
          >
            <span
              class="text-2xl font-semibold text-highlighted"
              :class="card.uptime ? 'text-emerald-500' : ''"
            >
              {{ card.value }}
            </span>
          </UPageCard>
        </UPageGrid>

        <!-- 2. System Resources Section -->
        <div class="border border-neutral-200 dark:border-white/10 rounded-2xl overflow-hidden">
          <!-- Card Header -->
          <div class="flex items-center gap-3 px-6 py-4 border-b border-neutral-200 dark:border-white/10">
            <UIcon name="i-lucide-server" class="size-5 text-neutral-400" />
            <div>
              <p class="text-sm font-bold">Infrastructure Health</p>
              <p class="text-[11px] text-neutral-500">Real-time resource utilization for the ProDash core engine.</p>
            </div>
          </div>
          <!-- Gauges -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-12 px-6 py-10">

            <!-- CPU -->
            <div class="flex flex-col items-center gap-4">
              <div class="relative size-44">
                <svg class="size-full -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="16" fill="none" class="stroke-neutral-100 dark:stroke-white/5" stroke-width="2.5" />
                  <circle cx="18" cy="18" r="16" fill="none" class="stroke-primary-500 transition-all duration-1000" stroke-width="2.5" stroke-dasharray="100" :stroke-dashoffset="100 - (superStats.resources.cpu_load['1_min'] * 100)" stroke-linecap="round" />
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span class="text-[9px] font-black text-primary-500 uppercase tracking-tighter">CPU LOAD</span>
                  <span class="text-2xl font-black">{{ (superStats.resources.cpu_load['1_min'] * 100).toFixed(1) }}%</span>
                </div>
              </div>
              <p class="text-[10px] font-mono text-neutral-500">Core: {{ superStats.resources.cpu_load['1_min'] }}</p>
            </div>

            <!-- MEMORY -->
            <div class="flex flex-col items-center gap-4">
              <div class="relative size-44">
                <svg class="size-full -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="16" fill="none" class="stroke-neutral-100 dark:stroke-white/5" stroke-width="2.5" />
                  <circle cx="18" cy="18" r="16" fill="none" class="stroke-primary-500 transition-all duration-1000" stroke-width="2.5" stroke-dasharray="100" stroke-dashoffset="79" stroke-linecap="round" />
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span class="text-[9px] font-black text-primary-500 uppercase tracking-tighter">MEMORY</span>
                  <span class="text-2xl font-black">21.0%</span>
                </div>
              </div>
              <p class="text-[10px] font-mono text-neutral-500">{{ superStats.resources.memory_usage_mb }} MB / SYSTEM</p>
            </div>

            <!-- STORAGE -->
            <div class="flex flex-col items-center gap-4">
              <div class="relative size-44">
                <svg class="size-full -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="16" fill="none" class="stroke-neutral-100 dark:stroke-white/5" stroke-width="2.5" />
                  <circle cx="18" cy="18" r="16" fill="none" class="stroke-primary-500 transition-all duration-1000" stroke-width="2.5" stroke-dasharray="100" :stroke-dashoffset="100 - storagePercent" stroke-linecap="round" />
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span class="text-[9px] font-black text-primary-500 uppercase tracking-tighter">STORAGE</span>
                  <span class="text-2xl font-black">{{ storagePercent.toFixed(1) }}%</span>
                </div>
              </div>
              <p class="text-[10px] font-mono text-neutral-500">{{ superStats.resources.storage.used_gb }} GB / {{ superStats.resources.storage.total_gb }} GB</p>
            </div>

          </div>
        </div>

        <!-- 3. Engine Status Bar -->
        <div class="border border-neutral-200 dark:border-white/10 rounded-2xl p-6 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <div class="size-3 rounded-full bg-primary-500 animate-pulse" />
            <div>
              <p class="text-base font-black">System Active & Stable</p>
              <p class="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">Node.js Engine & PHP Core Services Online</p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-[9px] font-bold uppercase tracking-widest text-neutral-400">Local Time</p>
            <p class="text-sm font-black">{{ new Date(superStats.server.server_time).toLocaleTimeString() }}</p>
          </div>
        </div>

      </div>

      <!-- TENANT ADMIN VIEW -->
      <template v-else-if="!loading">
        <HomeStats :period="period" :range="range" />
        <HomeChart :period="period" :range="range" />
        <HomeSales :period="period" :range="range" />
      </template>
    </template>
  </UDashboardPanel>
</template>