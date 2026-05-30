<script setup lang="ts">
import type { Tenant } from '~/types'
import { useProDashApi } from '~/composables/Prodash'

const { getTenants, toggleTenantStatus } = useProDashApi()
const toast = useToast()

const companies = ref<Tenant[]>([])
const loading = ref(true)
const search = ref('')

// Modal state
const showAdd = ref(false)
const showView = ref(false)
const activeTenant = ref<Tenant | null>(null)

async function refreshData() {
  loading.value = true
  try {
    const res = await getTenants()
    if (res?.data) {
      companies.value = res.data
    }
  } catch (e) {
    console.error('Fetch error:', e)
  } finally {
    loading.value = false
  }
}

onMounted(refreshData)

const filteredCompanies = computed(() => {
  if (!companies.value) return []
  const q = search.value.toLowerCase()
  return companies.value.filter(c =>
    c?.company_name?.toLowerCase().includes(q) ||
    c?.email?.toLowerCase().includes(q)
  )
})

function openView(company: Tenant) {
  activeTenant.value = company
  showView.value = true
}

async function handleStatusToggle(company: Tenant) {
  try {
    const response = await toggleTenantStatus(company.id, company.status)
    if (response?.success) {
      toast.add({ title: response.message as string, color: 'success' })
      refreshData()
    }
  } catch {
    toast.add({ title: 'Operation failed', color: 'error' })
  }
}

async function handleImpersonation(company: Tenant) {
  toast.add({ title: `Initiating session for ${company?.company_name}...`, color: 'primary' })
}
</script>

<template>
  <UDashboardPanel grow>
    <UDashboardNavbar title="Companies">
      <template #right>
        <UInput
          v-model="search"
          icon="i-lucide-search"
          placeholder="Search companies..."
          class="w-44 lg:w-60"
        />
        <UButton
          label="Add Company"
          icon="i-lucide-plus"
          color="primary"
          @click="showAdd = true"
        />
      </template>
    </UDashboardNavbar>

    <UDashboardPanelContent class="p-4 md:p-6">
      <!-- Loading Skeletons -->
      <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <USkeleton v-for="i in 8" :key="i" class="h-64 rounded-xl" />
      </div>

      <!-- Content Grid -->
      <div
        v-else-if="filteredCompanies.length > 0"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        <CompanyCard
          v-for="company in filteredCompanies"
          :key="company.id"
          :company="company"
          @login="handleImpersonation"
          @view="openView"
          @toggle-status="handleStatusToggle"
        />
      </div>

      <!-- Empty State -->
      <div v-else class="flex flex-col items-center justify-center py-24 text-center">
        <UIcon name="i-lucide-building-2" class="size-12 text-neutral-300 dark:text-neutral-600 mb-4" />
        <p class="text-base font-bold dark:text-white">No companies found</p>
        <UButton v-if="!search" label="Add Company" color="primary" class="mt-4" @click="showAdd = true" />
      </div>
    </UDashboardPanelContent>
  </UDashboardPanel>

  <!-- Guards: Only render if states exist -->
  <CompanyViewModal  
    v-model="showView"
    :tenant="activeTenant"
    @updated="refreshData"
  />

  <CompanyAddModal
    v-model="showAdd"
    @created="refreshData"
  />
</template>