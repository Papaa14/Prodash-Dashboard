<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const toast = useToast()

const open = ref(false)

const links = [[{
  label: 'Dashboard',
  icon: 'i-lucide-house',
  to: '/',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Companies',
  icon: 'i-lucide-users-round',
  to: '/companies',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Plans',
  icon: 'i-lucide-boxes',
  to: '/plans',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Orders',
  icon: 'i-lucide-shopping-cart',
  to: '/orders',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Permissions',
  icon: 'i-lucide-shield',
  to: '/permissions',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Settings',
  icon: 'i-lucide-settings',
  to: '/settings',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'CRM',
  to: '/settings',
  icon: 'i-lucide-package',
  defaultOpen: true,
  type: 'trigger',
  children: [{
    label: 'Customers',
    icon: 'i-lucide-users',
    to: '/customers',
    onSelect: () => {
      open.value = false
    }
  }, {
    label: 'Vouchers',
    icon: 'i-lucide-ticket',
    to: '/vouchers',
    onSelect: () => {
      open.value = false
    }
  }, {
    label: 'Tickets',
    icon: 'i-lucide-tickets',
    to: '/tickets',
    onSelect: () => {
      open.value = false
    }
  }]
}, {
  label: 'Messages',
  icon: 'i-lucide-messages-square',
  to: '/inbox',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Reports',
  icon: 'i-lucide-chart-line',
  defaultOpen: true,
  type: 'trigger',
  children: [{
    label: 'Transactions',
    icon: 'i-lucide-credit-card',
    to: '/transactions',
    onSelect: () => {
      open.value = false
    }
  }, {
    label: 'Invoices',
    icon: 'i-lucide-file-text',
    to: '/invoices',
    onSelect: () => {
      open.value = false
    }
  }]
}, {
  label: 'Packages',
  icon: 'i-lucide-package',
  to: '/packages',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Sites',
  icon: 'i-lucide-router',
  to: '/sites',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'OLTs FTTH',
  icon: 'i-lucide-server',
  to: '/olt-ftth',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'GenieAcs',
  icon: 'i-lucide-radio',
  to: '/genieacs',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'License',
  icon: 'i-lucide-shield',
  to: '/license',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'System-Users',
  icon: 'i-lucide-users',
  to: '/system-users',
  onSelect: () => {
    open.value = false
  }
}]] satisfies NavigationMenuItem[][]

onMounted(async () => {
  const cookie = useCookie('cookie-consent')
  if (cookie.value === 'accepted') {
    return
  }

  toast.add({
    title: 'We use first-party cookies to enhance your experience on our website.',
    duration: 0,
    close: false,
    actions: [{
      label: 'Accept',
      color: 'neutral',
      variant: 'outline',
      onClick: () => {
        cookie.value = 'accepted'
      }
    }, {
      label: 'Opt out',
      color: 'neutral',
      variant: 'ghost'
    }]
  })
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

        <UNavigationMenu
          :collapsed="collapsed"
          :items="links[0]"
          orientation="vertical"
          tooltip
          popover
        />

        <UNavigationMenu
          :collapsed="collapsed"
          :items="links[1]"
          orientation="vertical"
          tooltip
          class="mt-auto"
        />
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
