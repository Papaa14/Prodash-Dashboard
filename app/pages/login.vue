<script setup lang="ts">
import logo from '~/assets/prodash.png'
import { useProDashApi } from '~/composables/Prodash'

definePageMeta({
    layout: false
})

const { login } = useProDashApi()
const router = useRouter()
const toast = useToast()

const loading = ref(false)
const email = ref('')
const isPasswordVisible = ref(false)
const password = ref('')

async function handleLogin() {
    loading.value = true

    const payload = {
        email: email.value,
        password: password.value
    }

    const { data, error } = await login(payload)

    
    if (error || !data?.success) {
        loading.value = false
        toast.add({
            title: 'Authentication Failed',
            description: error?.error || data?.error || 'Please check your email and password.',
            color: 'error'
        })
        return
    }

   
    const token = data.data?.token
    if (token) {
        localStorage.setItem('prodash_auth_token', token)
    }

    toast.add({
        title: 'Welcome Back',
        description: data.message || 'Login successful',
        color: 'success'
    })

    await router.push('/dashboard')
}

useHead({
    title: 'ProDash | Login',
    meta: [{
        name: 'description',
        content: 'Sign in to the ProDash dashboard.'
    }]
})
</script>

<template>
    <div class="min-h-screen bg-neutral-50 px-6 py-10 transition-colors duration-300 dark:bg-[#0a0a0a]">
        <div class="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-6xl overflow-hidden rounded-[2.5rem] border border-neutral-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#111113] dark:shadow-black/40">
    
            <!-- Left Info Pane -->
            <section class="relative hidden flex-1 flex-col justify-between border-r border-neutral-100 bg-orange-50/30 p-10 lg:flex dark:border-white/10 dark:bg-[radial-gradient(circle_at_top,rgba(249,115,22,0.18),transparent_55%)]">
                <div class="flex items-center justify-between">
                    <UColorModeButton />
                </div>
    
                <div class="flex flex-col">
                    <NuxtLink to="/" class="group -ml-12 inline-block">
                        <img :src="logo" alt="ProDash" class="h-56 w-auto object-contain transition-transform group-hover:scale-105">
                    </NuxtLink>
    
                    <div class="mt-2 max-w-xl">
                        <span class="text-xs font-bold uppercase tracking-[0.35em] text-orange-600 dark:text-orange-300">Welcome back</span>
                        <h1 class="mt-4 text-5xl font-black leading-tight text-neutral-900 dark:text-white">
                            Sign in and get <br> back to work.
                        </h1>
                        <p class="mt-5 max-w-md text-lg leading-relaxed text-neutral-500 dark:text-gray-400">
                            Manage billing, provisioning, and network operations from your centralized ISP dashboard.
                        </p>
                    </div>
                </div>
    
                <div class="grid gap-4 sm:grid-cols-2">
                    <div class="rounded-3xl border border-neutral-200 bg-white/50 p-5 backdrop-blur-sm dark:border-white/10 dark:bg-white/5">
                        <p class="text-sm font-bold text-neutral-900 dark:text-white">Fast access</p>
                        <p class="mt-2 text-xs text-neutral-500 dark:text-gray-400">Enterprise auth enabled.</p>
                    </div>
                    <div class="rounded-3xl border border-neutral-200 bg-white/50 p-5 backdrop-blur-sm dark:border-white/10 dark:bg-white/5">
                        <p class="text-sm font-bold text-neutral-900 dark:text-white">Secure Ops</p>
                        <p class="mt-2 text-xs text-neutral-500 dark:text-gray-400">Encrypted data flows.</p>
                    </div>
                </div>
            </section>
    
            <!-- Right Form Pane -->
            <section class="flex flex-1 items-center justify-center p-6 sm:p-12 bg-white dark:bg-transparent">
                <div class="w-full max-w-md">
                    <div class="mb-10 text-center lg:text-left">
                        <div class="mb-6 inline-flex rounded-3xl border border-neutral-200 bg-neutral-50 p-2 lg:hidden dark:border-white/10 dark:bg-white/5">
                            <img :src="logo" alt="ProDash" class="h-16 w-16 object-contain">
                        </div>
                        <h2 class="text-3xl font-black tracking-tight text-neutral-900 dark:text-white">Log in to your account</h2>
                        <p class="mt-3 text-sm text-neutral-500 dark:text-gray-400">Enter your credentials.</p>
                    </div>
    
                    <form class="space-y-6" @submit.prevent="handleLogin">
                        <div class="space-y-2">
                            <label for="email" class="text-sm font-bold text-neutral-700 dark:text-gray-300 ml-1">Email address</label>
                            <input id="email" v-model="email" type="email" required placeholder="admin@prodash.com" class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 text-neutral-900 outline-none transition focus:border-orange-500/60 focus:ring-4 focus:ring-orange-500/10 dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white">
                        </div>
    
                        <div class="space-y-2">
                            <label for="password" class="text-sm font-bold text-neutral-700 dark:text-gray-300 ml-1">Password</label>
                            <!-- FIXED: Added relative wrapper for toggle button -->
                            <div class="relative">
                                <input id="password" v-model="password" :type="isPasswordVisible ? 'text' : 'password'" required placeholder="••••••••" class="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-4 pr-12 text-neutral-900 outline-none transition focus:border-orange-500/60 focus:ring-4 focus:ring-orange-500/10 dark:border-white/10 dark:bg-[#1a1a1d] dark:text-white">
                                <button type="button" class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-500 transition-colors" @click="isPasswordVisible = !isPasswordVisible">
                                    <UIcon :name="isPasswordVisible ? 'i-heroicons-eye-slash' : 'i-heroicons-eye'" class="w-5 h-5" />
                                </button>
                            </div>
                        </div>
    
                        <div class="flex items-center justify-between px-1">
                            <label class="flex items-center gap-2 text-sm text-neutral-500 dark:text-gray-400 cursor-pointer">
                                <input type="checkbox" class="h-4 w-4 rounded border-neutral-300 text-orange-500 focus:ring-orange-500 dark:border-white/10 dark:bg-[#1a1a1d]">
                                Remember me
                            </label>
                            <a href="#" class="text-sm font-bold text-orange-600 hover:text-orange-500 dark:text-orange-400">Need help?</a>
                        </div>
    
                        <button type="submit" :disabled="loading" class="w-full rounded-2xl bg-orange-500 px-6 py-4 text-base font-bold text-white shadow-lg shadow-orange-500/20 transition-all hover:bg-orange-600 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                            <UIcon v-if="loading" name="i-heroicons-arrow-path" class="animate-spin" />
                            {{ loading ? 'Signing in...' : 'Log in' }}
                        </button>
                    </form>
    
                    <p class="mt-10 text-center text-sm text-neutral-500 dark:text-gray-400">
                        Don’t have a company account?
                        <NuxtLink to="/register" class="font-bold text-orange-600 hover:underline dark:text-orange-400">Self register</NuxtLink>
                    </p>
                </div>
            </section>
        </div>
    </div>
</template>