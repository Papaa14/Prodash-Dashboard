import type { Plan, AuthUser, ApiResponse,Tenant, TenantStatus} from '~/types'

export const useProDashApi = () => {
  const config = useRuntimeConfig()

  const getAuthHeaders = () => {
    const token = localStorage.getItem('prodash_auth_token')
    return {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    }
  }

  // 1. Define the getMe function
  const getMe = async () => {
    try {
      const data = await $fetch<ApiResponse<AuthUser>>(`${config.public.apiBase}/me`, {
        method: 'GET',
        headers: getAuthHeaders()
      })
      return { data, error: null }
    } catch (err: any) {
      return {
        data: null,
        error: err.data || { message: 'Failed to fetch profile' }
      }
    }
  }

   const getSuperAdminStats = async () => {
    try {
      const response: any = await $fetch(`${config.public.apiBase}/super-admins`, {
        method: 'GET',
        headers: getAuthHeaders()
      })
      return { data: response, error: null }
    } catch (err: any) {
      return { data: null, error: err.data }
    }
  }

  const getPlans = async () => {
    try {
      const data = await $fetch<Plan[]>(`${config.public.apiBase}/plans`)
      return { data, error: null }
    } catch (err: any) {
      return { data: null, error: err.data }
    }
  }

  const getTenants = async () => {
    return await $fetch<ApiResponse<Tenant[]>>(`${config.public.apiBase}/tenants`, {
      headers: getAuthHeaders()
    })
  }

   const toggleTenantStatus = async (id: number, currentStatus: TenantStatus) => {
    const action = currentStatus === 'suspended' ? 'activate' : 'suspend'
    return await $fetch<ApiResponse<string>>(`${config.public.apiBase}/tenants/${id}/${action}`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    })
  }

  const registerCompany = async (payload: any) => {
    try {
      const data = await $fetch<ApiResponse<{ token: string }>>(`${config.public.apiBase}/register`, {
        method: 'POST',
        body: payload
      })
      return { data, error: null }
    } catch (err: any) {
      return { data: null, error: err.data }
    }
  }

  const login = async (payload: any) => {
    try {
      const data = await $fetch<ApiResponse<{ token: string }>>(`${config.public.apiBase}/login`, {
        method: 'POST',
        body: payload
      })
      return { data, error: null }
    } catch (err: any) {
      return { data: null, error: err.data }
    }
  }

  const createPlan = async (payload: Partial<Plan>) => {
  return await $fetch<ApiResponse<Plan>>(`${config.public.apiBase}/plans`, {
    method: 'POST',
    body: payload,
    headers: getAuthHeaders()
  })
}

const updatePlan = async (id: number, payload: Partial<Plan>) => {
  return await $fetch<ApiResponse<Plan>>(`${config.public.apiBase}/plans/${id}`, {
    method: 'PUT',
    body: payload,
    headers: getAuthHeaders()
  })
}

const deletePlan = async (id: number) => {
  return await $fetch<ApiResponse<Plan>>(`${config.public.apiBase}/plans/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  })
}

  // 2. IMPORTANT: Return getMe here so it's accessible in components
  return {
    getAuthHeaders,
    getMe,
    getSuperAdminStats,
    getPlans,
    registerCompany,
    getTenants,
    toggleTenantStatus,
    createPlan,
    updatePlan,
    deletePlan,
    login
  }
}