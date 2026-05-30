<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { useProDashApi } from '~/composables/Prodash'

const { getMe } = useProDashApi()
const toast = useToast()
const open = ref(false)
const userRole = ref<string | null>(null) 

onMounted(async () => {
  const { data } = await getMe()
  if (data?.success) {
    userRole.value = data.data.role
  }


  const cookie = useCookie('cookie-consent')
  if (cookie.value === 'accepted') return

  toast.add({
    title: 'We use first-party cookies to enhance your experience.',
    duration: 0,
    close: false,
    actions: [
      { label: 'Accept', color: 'neutral', variant: 'outline', onClick: () => { cookie.value = 'accepted' } },
      { label: 'Opt out', color: 'neutral', variant: 'ghost' }
    ]
  })
})


const closeSidebar = () => { open.value = false }


const filteredLinks = computed<NavigationMenuItem[][]>(() => {
  const items: NavigationMenuItem[] = []


  items.push({
    label: 'Dashboard',
    icon: 'i-lucide-house',
    to: '/dashboard',
    onSelect: closeSidebar
  })

  // SUPER ADMIN ONLY: System Management
  if (userRole.value === 'super_admin') {
    items.push(
      { label: 'Companies', icon: 'i-lucide-users-round', to: '/company', onSelect: closeSidebar },
      { label: 'Plans', icon: 'i-lucide-boxes', to: '/plans', onSelect: closeSidebar },
      { label: 'Orders', icon: 'i-lucide-shopping-cart', to: '/orders', onSelect: closeSidebar },
      { label: 'Permissions', icon: 'i-lucide-shield', to: '/permissions', onSelect: closeSidebar }
    )
  }

  // TENANT ADMIN ONLY: ISP Operations
  if (userRole.value === 'tenant_admin') {
    items.push(
      {
        label: 'CRM',
        icon: 'i-lucide-package',
        defaultOpen: true,
        type: 'trigger',
        children: [
          { label: 'Customers', icon: 'i-lucide-users', to: '/customers', onSelect: closeSidebar },
          { label: 'Vouchers', icon: 'i-lucide-ticket', to: '/vouchers', onSelect: closeSidebar },
          { label: 'Tickets', icon: 'i-lucide-tickets', to: '/tickets', onSelect: closeSidebar }
        ]
      },
      { label: 'Messages', icon: 'i-lucide-messages-square', to: '/inbox', onSelect: closeSidebar },
      {
        label: 'Reports',
        icon: 'i-lucide-chart-line',
        defaultOpen: true,
        type: 'trigger',
        children: [
          { label: 'Transactions', icon: 'i-lucide-credit-card', to: '/transactions', onSelect: closeSidebar },
          { label: 'Invoices', icon: 'i-lucide-file-text', to: '/invoices', onSelect: closeSidebar }
        ]
      },
      { label: 'Packages', icon: 'i-lucide-package', to: '/packages', onSelect: closeSidebar },
      { label: 'Sites', icon: 'i-lucide-router', to: '/sites', onSelect: closeSidebar },
      { label: 'OLTs FTTH', icon: 'i-lucide-server', to: '/olt-ftth', onSelect: closeSidebar },
      { label: 'GenieAcs', icon: 'i-lucide-radio', to: '/genieacs', onSelect: closeSidebar },
      { label: 'License', icon: 'i-lucide-shield', to: '/license', onSelect: closeSidebar },
      { label: 'System-Users', icon: 'i-lucide-users', to: '/system-users', onSelect: closeSidebar }
    )
  }


  return [items]
})
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      id="default"
      v-model:open="open"
      collapsible
      resizable
      class="bg-elevated/25"
      :ui="{ footer: 'lg:border-t lg:border-default' }"
    >
      <template #header="{ collapsed }">
        <TeamsMenu :collapsed="collapsed" />
      </template>

      <template #default="{ collapsed }">
        <UDashboardSearchButton :collapsed="collapsed" class="bg-transparent ring-default" />

        <!-- Use the filtered computed links here -->
        <UNavigationMenu
          v-if="userRole" 
          :collapsed="collapsed"
          :items="filteredLinks[0]"
          orientation="vertical"
          tooltip
          popover
        />
        
        <!-- Loading state for navigation if role hasn't fetched yet -->
        <div v-else class="p-4 space-y-4">
          <USkeleton class="h-8 w-full" v-for="i in 5" :key="i" />
        </div>
      </template>

      <template #footer="{ collapsed }">
        <UserMenu :collapsed="collapsed" />
      </template>
    </UDashboardSidebar>

    <UDashboardSearch :groups="[]" />
    <slot />
    <NotificationsSlideover />
  </UDashboardGroup>
</template>