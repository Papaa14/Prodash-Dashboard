<script setup lang="ts">
import prodashLogo from '../assets/prodash.png'

defineProps<{
  collapsed?: boolean
}>()
</script>

<template>
  <UButton
    color="neutral"
    variant="ghost"
    block
    :square="collapsed"
    class="justify-start px-3 py-2 overflow-hidden"
  >
    <!-- Inner container acts as the 'cropping' window -->
    <div class="flex items-center justify-center w-full h-10 overflow-hidden pointer-events-none relative">
      <img
        :src="prodashLogo"
        alt="Prodash"
        class="max-w-none transition-all duration-300 ease-in-out"
        :class="[
          /* Expanded: Show the full horizontal logo */
          !collapsed
            ? 'h-48 w-[160%] translate-x-4'
            : '',
          /* Collapsed: Zoom in to show P */
          collapsed
            ? 'h-112.5 scale-[9] translate-x-[40%] translate-y-[-6%]'
            : ''
        ]"
      >
      <!-- P Avatar fallback -->
      <div
        v-if="collapsed"
        class="absolute flex items-center justify-center w-10 h-10 text-lg font-bold text-white  rounded-lg"
      >
        P
      </div>
    </div>
  </UButton>
</template>
