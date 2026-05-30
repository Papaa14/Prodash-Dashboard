<script setup lang="ts">
import type { Plan } from '~/types'

const { getPlans } = useProDashApi()
const plans = ref<Plan[]>([])
const loading = ref(true)

const isModalOpen = ref(false)
const selectedPlan = ref<Plan | undefined>(undefined) 
const isDeleteModalOpen = ref(false)
const planToDelete = ref<Plan | undefined>(undefined) 

async function refreshPlans() {
  loading.value = true
  const { data } = await getPlans()
  if (data) plans.value = data
  loading.value = false
}

onMounted(refreshPlans)

function openCreateModal() {
  selectedPlan.value = undefined
  isModalOpen.value = true
}

function openEditModal(plan: Plan) {
  selectedPlan.value = plan
  isModalOpen.value = true
}

function openDeleteModal(plan: Plan) {
  planToDelete.value = plan
  isDeleteModalOpen.value = true
}

useHead({ title: 'ProDash | Service Plans' })
</script>

<template>
  <UDashboardPanel grow>
    <UDashboardNavbar title="Service Plans">
      <template #right>
        <UButton label="New Plan" icon="i-lucide-plus" color="primary" class="rounded-xl px-6" @click="openCreateModal" />
      </template>
    </UDashboardNavbar>

    <!-- 
      1. Removed mx-auto to stop centering the content.
      2. Set a more reasonable max-width or remove it for a 'full' feel.
    -->
    <div class="p-4 lg:p-8 overflow-y-auto h-full">
       <div class="w-full"> <!-- Removed mx-auto and max-w-1600 -->
          
        <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <USkeleton v-for="i in 4" :key="i" class="h-[400px] w-full rounded-[2rem]" />
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
          <PlanViewModal
            v-for="plan in plans" 
            :key="plan.id" 
            :plan="plan" 
            @edit="openEditModal" 
            @delete="openDeleteModal"
          />
        </div>

        <!-- Modals -->
        <PlanAddModal v-model="isModalOpen" :plan="selectedPlan" @saved="refreshPlans" />
        <PlanDeleteModal v-model="isDeleteModalOpen" :plan="planToDelete" @deleted="refreshPlans" />
      </div>
    </div>
  </UDashboardPanel>
</template>