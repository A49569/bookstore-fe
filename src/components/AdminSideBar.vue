<template>
  <div class="w-64 bg-gray-900 text-gray-100 min-h-screen">
    <!-- Header -->
    <div class="px-6 py-8 border-b border-gray-800">
      <div class="flex items-center space-x-3">
        <span class="material-icons text-3xl text-blue-500">admin_panel_settings</span>
        <h1 class="text-xl font-bold tracking-wider">ADMIN PANEL</h1>
      </div>
      <!-- Role badge -->
      <div class="mt-2">
        <span class="text-xs px-2 py-1 rounded-full font-semibold" :class="roleBadgeClass">
          {{ roleLabel }}
        </span>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="px-4 py-6">
      <!-- Dashboard - visible to: ADMIN, IT, ACCOUNTANT -->
      <RouterLink
        v-if="canSeeDashboard"
        to="/admin"
        class="flex items-center px-4 py-3 mb-2 rounded-lg transition-colors duration-200"
        :class="[$route.path === '/admin' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white']"
      >
        <span class="material-icons mr-3">dashboard</span>
        <span class="font-medium">Dashboard</span>
      </RouterLink>

      <!-- Quản lý người dùng - visible to: ADMIN, IT -->
      <RouterLink
        v-if="canSeeUsers"
        to="/admin/users"
        class="flex items-center px-4 py-3 mb-2 rounded-lg transition-colors duration-200"
        :class="[$route.path === '/admin/users' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white']"
      >
        <span class="material-icons mr-3">group</span>
        <span class="font-medium">Quản lý người dùng</span>
      </RouterLink>

      <!-- Quản lý sách - visible to: ADMIN, IT, WAREHOUSE -->
      <RouterLink
        v-if="canSeeProducts"
        to="/admin/products"
        class="flex items-center px-4 py-3 mb-2 rounded-lg transition-colors duration-200"
        :class="[$route.path === '/admin/products' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white']"
      >
        <span class="material-icons mr-3">menu_book</span>
        <span class="font-medium">Quản lý sách</span>
      </RouterLink>

      <!-- Quản lý đơn hàng - visible to: ADMIN, IT, SALES -->
      <RouterLink
        v-if="canSeeOrders"
        to="/admin/orders"
        class="flex items-center px-4 py-3 mb-2 rounded-lg transition-colors duration-200"
        :class="[$route.path === '/admin/orders' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white']"
      >
        <span class="material-icons mr-3">shopping_cart</span>
        <span class="font-medium">Quản lý đơn hàng</span>
      </RouterLink>

      <!-- Xuất kho - visible to: ADMIN, IT, WAREHOUSE -->
      <RouterLink
        v-if="canSeeWarehouse"
        to="/admin/warehouse-orders"
        class="flex items-center px-4 py-3 mb-2 rounded-lg transition-colors duration-200"
        :class="[$route.path === '/admin/warehouse-orders' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white']"
      >
        <span class="material-icons mr-3">inventory_2</span>
        <span class="font-medium">Xuất kho</span>
      </RouterLink>
    </nav>

    <!-- Maintenance toggle - only ADMIN, IT -->
    <div v-if="canToggleMaintenance" class="px-4 mt-auto border-t border-gray-800 pt-4 pb-6">
      <div class="px-4 py-3 rounded-lg" :class="isMaintenance ? 'bg-amber-900/40' : 'bg-gray-800'">
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center text-sm font-medium" :class="isMaintenance ? 'text-amber-400' : 'text-gray-400'">
            <span class="material-icons mr-2" style="font-size: 18px;">engineering</span>
            Bảo trì
          </div>
          <!-- Toggle switch -->
          <button
            @click="toggleMaintenance"
            :disabled="isTogglingMaintenance"
            class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none"
            :class="isMaintenance ? 'bg-amber-500' : 'bg-gray-600'"
          >
            <span
              class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200"
              :class="isMaintenance ? 'translate-x-6' : 'translate-x-1'"
            ></span>
          </button>
        </div>
        <p class="text-xs" :class="isMaintenance ? 'text-amber-400/70' : 'text-gray-500'">
          {{ isMaintenance ? 'Hệ thống đang bảo trì' : 'Hệ thống hoạt động bình thường' }}
        </p>

        <!-- Custom message input khi bật -->
        <div v-if="showMessageInput" class="mt-3">
          <input
            v-model="maintenanceMsg"
            type="text"
            placeholder="Nhập thông báo bảo trì..."
            class="w-full px-3 py-1.5 bg-gray-900 border border-gray-700 rounded text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-amber-500"
            @keyup.enter="confirmEnable"
          />
          <div class="flex gap-2 mt-2">
            <button
              @click="confirmEnable"
              class="flex-1 px-2 py-1 bg-amber-600 text-white text-xs rounded hover:bg-amber-700 transition-colors"
            >
              Bật bảo trì
            </button>
            <button
              @click="showMessageInput = false"
              class="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded hover:bg-gray-600 transition-colors"
            >
              Hủy
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue';
import { useAuth } from '@/composables/useAuth';
import { useMaintenance } from '@/composables/useMaintenance';

const { role, getToken } = useAuth();
const { isMaintenance, checkMaintenance, enableMaintenance, disableMaintenance } = useMaintenance();

const currentRole = computed(() => role.value || sessionStorage.getItem('userRole') || '');

// Permission computed properties
const canSeeDashboard = computed(() =>
  ['ADMIN', 'IT', 'SALES'].includes(currentRole.value)
);
const canSeeUsers = computed(() =>
  ['ADMIN', 'IT'].includes(currentRole.value)
);
const canSeeProducts = computed(() =>
  ['ADMIN', 'IT', 'WAREHOUSE'].includes(currentRole.value)
);
const canSeeOrders = computed(() =>
  ['ADMIN', 'IT', 'SALES'].includes(currentRole.value)
);
const canSeeWarehouse = computed(() =>
  ['ADMIN', 'IT', 'WAREHOUSE'].includes(currentRole.value)
);
const canToggleMaintenance = computed(() =>
  ['ADMIN', 'IT'].includes(currentRole.value)
);

// Maintenance toggle state
const isTogglingMaintenance = ref(false);
const showMessageInput = ref(false);
const maintenanceMsg = ref('');

const toggleMaintenance = async () => {
  if (isMaintenance.value) {
    // Tắt bảo trì
    isTogglingMaintenance.value = true;
    await disableMaintenance(getToken());
    isTogglingMaintenance.value = false;
  } else {
    // Hiện input nhập thông báo
    showMessageInput.value = true;
    maintenanceMsg.value = '';
  }
};

const confirmEnable = async () => {
  isTogglingMaintenance.value = true;
  const msg = maintenanceMsg.value.trim() || 'Hệ thống đang được bảo trì. Vui lòng quay lại sau.';
  await enableMaintenance(getToken(), msg);
  showMessageInput.value = false;
  isTogglingMaintenance.value = false;
};

onMounted(() => {
  checkMaintenance();
});

// Role display label
const roleLabel = computed(() => {
  const labels = {
    ADMIN: 'Quản trị viên',
    IT: 'IT',
    SALES: 'Nhân viên',
    WAREHOUSE: 'Kho',
    USER: 'Người dùng',
  };
  return labels[currentRole.value] || currentRole.value;
});

// Badge color per role
const roleBadgeClass = computed(() => {
  const colors = {
    ADMIN: 'bg-red-700 text-red-100',
    IT: 'bg-purple-700 text-purple-100',
    SALES: 'bg-yellow-700 text-yellow-100',
    WAREHOUSE: 'bg-blue-700 text-blue-100',
  };
  return colors[currentRole.value] || 'bg-gray-700 text-gray-100';
});
</script>
