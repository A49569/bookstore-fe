<template>
  <div class="flex items-center justify-between bg-white px-4 py-3 rounded-lg shadow sm:px-6">
    <div class="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
      <div>
        <p class="text-sm text-gray-700">
          Hiển thị từ <span class="font-medium">{{ startItem }}</span>
          đến <span class="font-medium">{{ endItem }}</span>
          trong tổng số <span class="font-medium">{{ totalElements }}</span> kết quả
        </p>
      </div>
      <div>
        <nav class="isolate inline-flex -space-x-px rounded-md shadow-sm">
          <button
            @click="$emit('changePage', currentPage - 1)"
            :disabled="currentPage === 0"
            class="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
            :class="{ 'cursor-not-allowed opacity-50': currentPage === 0 }"
          >
            <span class="material-icons" style="font-size: 20px;">chevron_left</span>
          </button>
          <button
            v-for="page in displayedPages"
            :key="'page-' + page"
            @click="page !== '...' && $emit('changePage', page)"
            :class="[
              'relative inline-flex items-center px-4 py-2 text-sm font-semibold',
              page === currentPage
                ? 'z-10 bg-blue-600 text-white'
                : page === '...'
                  ? 'text-gray-400 cursor-default'
                  : 'text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 cursor-pointer'
            ]"
          >
            {{ page === '...' ? '...' : page + 1 }}
          </button>
          <button
            @click="$emit('changePage', currentPage + 1)"
            :disabled="currentPage >= totalPages - 1"
            class="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
            :class="{ 'cursor-not-allowed opacity-50': currentPage >= totalPages - 1 }"
          >
            <span class="material-icons" style="font-size: 20px;">chevron_right</span>
          </button>
        </nav>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  currentPage: { type: Number, required: true },
  totalPages: { type: Number, required: true },
  totalElements: { type: Number, required: true },
  pageSize: { type: Number, default: 10 }
})

defineEmits(['changePage'])

const startItem = computed(() => props.currentPage * props.pageSize + 1)
const endItem = computed(() => Math.min((props.currentPage + 1) * props.pageSize, props.totalElements))

const displayedPages = computed(() => {
  const pages = []
  const max = 5
  if (props.totalPages <= max) {
    for (let i = 0; i < props.totalPages; i++) pages.push(i)
  } else {
    pages.push(0)
    let start = Math.max(1, props.currentPage - 1)
    let end = Math.min(props.totalPages - 2, props.currentPage + 1)
    if (start > 1) pages.push('...')
    for (let i = start; i <= end; i++) pages.push(i)
    if (end < props.totalPages - 2) pages.push('...')
    pages.push(props.totalPages - 1)
  }
  return pages
})
</script>
