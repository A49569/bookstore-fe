<script setup>
import { RouterView } from 'vue-router'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Header from './components/HeaderComponent.vue'
import FooterComponent from './components/FooterComponent.vue'
import MaintenanceOverlay from './components/MaintenanceOverlay.vue'
import { useMaintenance } from './composables/useMaintenance'

const { isMaintenance, maintenanceMessage, startPolling, stopPolling } = useMaintenance()
const route = useRoute()
const router = useRouter()

const STAFF_ROLES = ['ADMIN', 'IT', 'SALES', 'WAREHOUSE', 'ACCOUNTANT']

// Dùng ref thay vì đọc sessionStorage trực tiếp trong computed
// để Vue có thể track thay đổi sau khi login/logout
const userRole = ref(sessionStorage.getItem('userRole'))

// Cập nhật userRole mỗi khi route thay đổi (sau redirect login → home/admin)
watch(route, () => {
  userRole.value = sessionStorage.getItem('userRole')
})

const isStaff = computed(() => STAFF_ROLES.includes(userRole.value))

// Chỉ trang /login được miễn overlay — để ai cũng có thể đăng nhập.
// Sau khi login:
//   - Staff  → redirect /admin* → isStaff = true  → không bị overlay
//   - User   → redirect /      → isStaff = false  → bị overlay như mong muốn
// /admin* không cần exempt vì isStaff đã cover rồi.
const isLoginPage = computed(() => route.path === '/login')

const showMaintenanceOverlay = computed(() => {
  return isMaintenance.value && !isStaff.value && !isLoginPage.value
})

onMounted(() => {
  startPolling(30000)
})

onUnmounted(() => {
  stopPolling()
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-gray-100">
    <Header></Header>

    <!-- Banner cảnh báo bảo trì cho staff -->
    <div
      v-if="isMaintenance && isStaff"
      class="bg-amber-500 text-amber-950 text-center py-2 px-4 text-sm font-medium flex items-center justify-center gap-2"
    >
      <span class="material-icons" style="font-size: 18px;">engineering</span>
      <span>Hệ thống đang ở chế độ bảo trì — người dùng không thể truy cập.</span>
    </div>

    <main class="flex-1 container mx-auto px-6 py-4">
      <RouterView />
    </main>
    <FooterComponent></FooterComponent>
  </div>

  <!-- Full-screen overlay cho user thường -->
  <MaintenanceOverlay :show="showMaintenanceOverlay" :message="maintenanceMessage" />
</template>

<style scoped>
</style>
