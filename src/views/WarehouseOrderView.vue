<template>
  <div class="flex min-h-screen bg-gray-100">
    <AdminSideBar></AdminSideBar>

    <div class="flex-1 p-6 bg-gray-100 overflow-auto">
      <div class="mb-6">
        <h2 class="text-2xl font-semibold text-gray-800">Quản lý kho hàng</h2>
        <p class="text-sm text-gray-500 mt-1">Xử lý đơn hàng đã xác nhận và xuất kho</p>
      </div>

      <!-- Tabs -->
      <div class="mb-6 border-b border-gray-200">
        <nav class="-mb-px flex space-x-8">
          <button
            @click="activeTab = 'confirmed'"
            :class="[
              'py-3 px-1 border-b-2 font-medium text-sm transition-colors duration-200',
              activeTab === 'confirmed'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            ]"
          >
            <span class="material-icons align-middle mr-1" style="font-size: 18px;">inventory_2</span>
            Chờ xuất kho
            <span v-if="confirmedCount > 0" class="ml-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {{ confirmedCount }}
            </span>
          </button>
          <button
            @click="activeTab = 'history'"
            :class="[
              'py-3 px-1 border-b-2 font-medium text-sm transition-colors duration-200',
              activeTab === 'history'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            ]"
          >
            <span class="material-icons align-middle mr-1" style="font-size: 18px;">history</span>
            Lịch sử đơn hàng
          </button>
        </nav>
      </div>

      <!-- Loading state -->
      <div v-if="isLoading" class="text-center py-10">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        <p class="mt-2 text-gray-500">Đang tải dữ liệu...</p>
      </div>

      <!-- Error state -->
      <div v-else-if="errorMsg" class="bg-red-50 p-4 rounded-md">
        <p class="text-red-600">{{ errorMsg }}</p>
      </div>

      <!-- ===================== TAB: Chờ xuất kho ===================== -->
      <div v-else-if="activeTab === 'confirmed'">
        <div v-if="confirmedOrders.length === 0" class="text-center py-10 bg-white rounded-lg shadow">
          <span class="material-icons text-gray-300" style="font-size: 64px;">check_circle</span>
          <p class="mt-3 text-gray-500">Không có đơn hàng nào chờ xuất kho</p>
        </div>

        <div v-else class="space-y-4">
          <div
            v-for="order in confirmedOrders"
            :key="order.orderId"
            class="bg-white rounded-lg shadow hover:shadow-md transition-shadow duration-200"
          >
            <!-- Order header -->
            <div class="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div class="flex items-center space-x-4">
                <div>
                  <span class="text-lg font-semibold text-gray-800">#{{ order.orderId }}</span>
                  <span class="ml-3 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Đã xác nhận
                  </span>
                </div>
              </div>
              <div class="text-right">
                <div class="text-sm text-gray-500">{{ formatDate(order.orderDate) }}</div>
                <div class="text-lg font-bold text-gray-800">{{ formatPrice(order.totalAmount) }}</div>
              </div>
            </div>

            <!-- Shipping info -->
            <div class="px-6 py-3 bg-gray-50 flex items-center space-x-6 text-sm text-gray-600">
              <div class="flex items-center">
                <span class="material-icons mr-1" style="font-size: 16px;">person</span>
                {{ order.shippingName || 'N/A' }}
              </div>
              <div class="flex items-center">
                <span class="material-icons mr-1" style="font-size: 16px;">phone</span>
                {{ order.shippingPhone || 'N/A' }}
              </div>
              <div class="flex items-center">
                <span class="material-icons mr-1" style="font-size: 16px;">location_on</span>
                {{ order.shippingAddress || 'N/A' }}
              </div>
            </div>

            <!-- Product list -->
            <div class="px-6 py-4">
              <table class="w-full text-sm">
                <thead>
                  <tr class="text-gray-500 text-left">
                    <th class="pb-2 font-medium">Sản phẩm</th>
                    <th class="pb-2 font-medium text-center">Số lượng</th>
                    <th class="pb-2 font-medium text-right">Đơn giá</th>
                    <th class="pb-2 font-medium text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in order.orderDetails" :key="item.orderDetailId" class="border-t border-gray-50">
                    <td class="py-2">
                      <div class="flex items-center space-x-3">
                        <img
                          v-if="item.productImageUrl"
                          :src="item.productImageUrl"
                          :alt="item.productName"
                          class="w-10 h-10 rounded object-cover"
                        />
                        <div class="w-10 h-10 rounded bg-gray-200 flex items-center justify-center" v-else>
                          <span class="material-icons text-gray-400" style="font-size: 20px;">image</span>
                        </div>
                        <span class="text-gray-800">{{ item.productName }}</span>
                      </div>
                    </td>
                    <td class="py-2 text-center font-medium">{{ item.quantity }}</td>
                    <td class="py-2 text-right">{{ formatPrice(item.discountedPrice || item.originalPrice) }}</td>
                    <td class="py-2 text-right font-medium">{{ formatPrice((item.discountedPrice || item.originalPrice) * item.quantity) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Actions -->
            <div class="px-6 py-4 border-t border-gray-100 flex justify-end space-x-3">
              <button
                @click="openInvoice(order)"
                class="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
              >
                <span class="material-icons mr-1" style="font-size: 18px;">receipt_long</span>
                Xem hóa đơn
              </button>
              <button
                @click="exportOrder(order)"
                :disabled="exportingOrderId === order.orderId"
                class="inline-flex items-center px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span v-if="exportingOrderId === order.orderId" class="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                <span class="material-icons mr-1" style="font-size: 18px;" v-else>local_shipping</span>
                Xuất kho
              </button>
            </div>
          </div>
        </div>

        <!-- Pagination for confirmed -->
        <div v-if="confirmedOrders.length > 0" class="mt-4">
          <PaginationBar
            :currentPage="confirmedPage"
            :totalPages="confirmedTotalPages"
            :totalElements="confirmedCount"
            :pageSize="pageSize"
            @changePage="(p) => { confirmedPage = p; fetchConfirmedOrders() }"
          />
        </div>
      </div>

      <!-- ===================== TAB: Lịch sử đơn hàng ===================== -->
      <div v-else-if="activeTab === 'history'">
        <!-- Status filter -->
        <div class="mb-4 flex items-center space-x-2">
          <label class="text-sm font-medium text-gray-600">Lọc trạng thái:</label>
          <select
            v-model="historyStatusFilter"
            @change="historyPage = 0; fetchHistoryOrders()"
            class="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tất cả</option>
            <option value="PENDING">Chờ xử lý</option>
            <option value="CONFIRMED">Đã xác nhận</option>
            <option value="EXPORTED">Đã xuất kho</option>
            <option value="SHIPPED">Đang giao</option>
            <option value="DELIVERED">Đã giao</option>
            <option value="PAID">Đã thanh toán</option>
            <option value="CANCELLED">Đã hủy</option>
          </select>
        </div>

        <div v-if="historyOrders.length === 0" class="text-center py-10 bg-white rounded-lg shadow">
          <span class="material-icons text-gray-300" style="font-size: 64px;">inbox</span>
          <p class="mt-3 text-gray-500">Không có đơn hàng nào</p>
        </div>

        <div v-else class="bg-white rounded-lg shadow overflow-hidden">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mã ĐH</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Khách hàng</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày đặt</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tổng tiền</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-for="order in historyOrders" :key="order.orderId" class="hover:bg-gray-50">
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{{ order.orderId }}</td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900">{{ order.shippingName || 'N/A' }}</div>
                    <div class="text-xs text-gray-500">{{ order.shippingPhone }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{{ formatDate(order.orderDate) }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ formatPrice(order.totalAmount) }}</td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span :class="statusBadgeClass(order.status)" class="px-3 py-1 rounded-full text-xs font-medium">
                      {{ getStatusText(order.status) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm">
                    <button @click="openInvoice(order)" class="text-blue-600 hover:text-blue-900" title="Xem hóa đơn">
                      <span class="material-icons" style="font-size: 20px;">receipt_long</span>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Pagination for history -->
        <div v-if="historyOrders.length > 0" class="mt-4">
          <PaginationBar
            :currentPage="historyPage"
            :totalPages="historyTotalPages"
            :totalElements="historyTotalElements"
            :pageSize="pageSize"
            @changePage="(p) => { historyPage = p; fetchHistoryOrders() }"
          />
        </div>
      </div>
    </div>

    <!-- ===================== Invoice Modal ===================== -->
    <Teleport to="body">
      <div v-if="showInvoice" class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" @click.self="showInvoice = false">
        <div class="bg-white rounded-lg shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-auto" ref="invoiceRef">
          <!-- Invoice content -->
          <div class="p-8" id="invoice-content">
            <div class="text-center mb-6">
              <h3 class="text-2xl font-bold text-gray-800">HÓA ĐƠN XUẤT KHO</h3>
              <p class="text-sm text-gray-500 mt-1">Bookstore Management System</p>
            </div>

            <div class="border-t border-b border-gray-200 py-4 mb-6 flex justify-between text-sm">
              <div>
                <p><span class="font-medium text-gray-600">Mã đơn hàng:</span> #{{ invoiceOrder?.orderId }}</p>
                <p class="mt-1"><span class="font-medium text-gray-600">Ngày đặt:</span> {{ formatDate(invoiceOrder?.orderDate) }}</p>
                <p class="mt-1">
                  <span class="font-medium text-gray-600">Trạng thái:</span>
                  <span :class="statusBadgeClass(invoiceOrder?.status)" class="ml-1 px-2 py-0.5 rounded-full text-xs font-medium">
                    {{ getStatusText(invoiceOrder?.status) }}
                  </span>
                </p>
              </div>
              <div class="text-right">
                <p><span class="font-medium text-gray-600">Người nhận:</span> {{ invoiceOrder?.shippingName }}</p>
                <p class="mt-1"><span class="font-medium text-gray-600">SĐT:</span> {{ invoiceOrder?.shippingPhone }}</p>
                <p class="mt-1"><span class="font-medium text-gray-600">Địa chỉ:</span> {{ invoiceOrder?.shippingAddress }}</p>
              </div>
            </div>

            <table class="w-full text-sm mb-6">
              <thead>
                <tr class="bg-gray-50">
                  <th class="text-left py-2 px-3 font-medium text-gray-600">STT</th>
                  <th class="text-left py-2 px-3 font-medium text-gray-600">Sản phẩm</th>
                  <th class="text-center py-2 px-3 font-medium text-gray-600">SL</th>
                  <th class="text-right py-2 px-3 font-medium text-gray-600">Đơn giá</th>
                  <th class="text-right py-2 px-3 font-medium text-gray-600">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, idx) in invoiceOrder?.orderDetails" :key="item.orderDetailId" class="border-b border-gray-100">
                  <td class="py-2 px-3">{{ idx + 1 }}</td>
                  <td class="py-2 px-3">{{ item.productName }}</td>
                  <td class="py-2 px-3 text-center">{{ item.quantity }}</td>
                  <td class="py-2 px-3 text-right">{{ formatPrice(item.discountedPrice || item.originalPrice) }}</td>
                  <td class="py-2 px-3 text-right font-medium">{{ formatPrice((item.discountedPrice || item.originalPrice) * item.quantity) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr class="border-t-2 border-gray-300">
                  <td colspan="4" class="py-3 px-3 text-right font-bold text-gray-800 text-base">Tổng cộng:</td>
                  <td class="py-3 px-3 text-right font-bold text-blue-700 text-base">{{ formatPrice(invoiceOrder?.totalAmount) }}</td>
                </tr>
              </tfoot>
            </table>

            <div class="flex justify-between text-sm text-gray-400 mt-8 border-t border-gray-200 pt-4">
              <p>Ngày xuất: {{ new Date().toLocaleDateString('vi-VN') }}</p>
              <p>Nhân viên kho xác nhận</p>
            </div>
          </div>

          <!-- Modal actions -->
          <div class="px-8 py-4 bg-gray-50 rounded-b-lg flex justify-end space-x-3">
            <button
              @click="printInvoice"
              class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              <span class="material-icons mr-1" style="font-size: 18px;">print</span>
              In hóa đơn
            </button>
            <button
              @click="showInvoice = false"
              class="inline-flex items-center px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import AdminSideBar from '@/components/AdminSideBar.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import axios from 'axios'
import { useAuth } from '@/composables/useAuth'
import { useNotify } from '@/composables/notify'

const { getToken } = useAuth()
const { success: showSuccess, error: showError } = useNotify()

const activeTab = ref('confirmed')
const isLoading = ref(false)
const errorMsg = ref(null)
const pageSize = 10

// Confirmed orders state
const confirmedOrders = ref([])
const confirmedPage = ref(0)
const confirmedTotalPages = ref(0)
const confirmedCount = ref(0)

// History orders state
const historyOrders = ref([])
const historyPage = ref(0)
const historyTotalPages = ref(0)
const historyTotalElements = ref(0)
const historyStatusFilter = ref('')

// Export state
const exportingOrderId = ref(null)

// Invoice modal state
const showInvoice = ref(false)
const invoiceOrder = ref(null)
const invoiceRef = ref(null)

// ===== Helpers =====
const formatPrice = (price) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0)
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('vi-VN', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
  })
}

const getStatusText = (status) => {
  const map = {
    PENDING: 'Chờ xử lý',
    PROCESSING: 'Đang xử lý',
    CONFIRMED: 'Đã xác nhận',
    EXPORTED: 'Đã xuất kho',
    SHIPPED: 'Đang giao',
    DELIVERED: 'Đã giao',
    PAID: 'Đã thanh toán',
    CANCELLED: 'Đã hủy',
    PAYMENT_FAILED: 'TT thất bại'
  }
  return map[status] || status
}

const statusBadgeClass = (status) => {
  const map = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    PROCESSING: 'bg-blue-100 text-blue-800',
    CONFIRMED: 'bg-green-100 text-green-800',
    EXPORTED: 'bg-indigo-100 text-indigo-800',
    SHIPPED: 'bg-purple-100 text-purple-800',
    DELIVERED: 'bg-emerald-100 text-emerald-800',
    PAID: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
    PAYMENT_FAILED: 'bg-red-100 text-red-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

// ===== API calls =====
const authHeaders = () => ({
  Authorization: 'Bearer ' + getToken(),
  Accept: '*/*'
})

const fetchConfirmedOrders = async () => {
  try {
    isLoading.value = true
    errorMsg.value = null
    const res = await axios.get('http://localhost:8080/api/orders/warehouse/confirmed', {
      params: { page: confirmedPage.value, size: pageSize },
      headers: authHeaders()
    })
    const data = res.data.data
    confirmedOrders.value = data.content
    confirmedTotalPages.value = data.totalPages
    confirmedCount.value = data.totalElements
  } catch (e) {
    errorMsg.value = 'Lỗi tải đơn hàng chờ xuất kho'
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

const fetchHistoryOrders = async () => {
  try {
    isLoading.value = true
    errorMsg.value = null

    let url = 'http://localhost:8080/api/orders/admin/all'
    let params = { page: historyPage.value, size: pageSize }

    if (historyStatusFilter.value) {
      url = 'http://localhost:8080/api/orders/by-status'
      params.status = historyStatusFilter.value
    }

    const res = await axios.get(url, { params, headers: authHeaders() })
    const data = res.data.data
    historyOrders.value = data.content
    historyTotalPages.value = data.totalPages
    historyTotalElements.value = data.totalElements
  } catch (e) {
    errorMsg.value = 'Lỗi tải lịch sử đơn hàng'
    console.error(e)
  } finally {
    isLoading.value = false
  }
}

const exportOrder = async (order) => {
  if (!confirm(`Xác nhận xuất kho đơn hàng #${order.orderId}?\n\nKhách hàng: ${order.shippingName}\nTổng tiền: ${formatPrice(order.totalAmount)}`)) return

  exportingOrderId.value = order.orderId
  try {
    await axios.put(`http://localhost:8080/api/orders/${order.orderId}/export`, null, {
      headers: authHeaders()
    })
    showSuccess(`Đã xuất kho đơn hàng #${order.orderId} thành công`)
    // Auto open invoice after export
    openInvoiceForExported(order)
    fetchConfirmedOrders()
  } catch (e) {
    showError('Không thể xuất kho: ' + (e.response?.data?.message || e.message))
  } finally {
    exportingOrderId.value = null
  }
}

const openInvoice = (order) => {
  invoiceOrder.value = order
  showInvoice.value = true
}

const openInvoiceForExported = (order) => {
  // Show exported status on invoice
  invoiceOrder.value = { ...order, status: 'EXPORTED' }
  showInvoice.value = true
}

const printInvoice = () => {
  const content = document.getElementById('invoice-content')
  if (!content) return
  const win = window.open('', '_blank')
  win.document.write(`
    <html>
      <head>
        <title>Hóa đơn #${invoiceOrder.value?.orderId}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
          table { width: 100%; border-collapse: collapse; margin: 16px 0; }
          th, td { padding: 8px 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
          th { background: #f9fafb; font-weight: 600; }
          tfoot td { border-top: 2px solid #333; font-weight: bold; }
          h3 { text-align: center; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .meta { display: flex; justify-content: space-between; border-top: 1px solid #e5e7eb; border-bottom: 1px solid #e5e7eb; padding: 12px 0; margin-bottom: 16px; }
          .footer { display: flex; justify-content: space-between; margin-top: 24px; border-top: 1px solid #e5e7eb; padding-top: 12px; color: #999; font-size: 13px; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>${content.innerHTML}</body>
    </html>
  `)
  win.document.close()
  win.print()
}

// ===== Lifecycle =====
onMounted(() => {
  fetchConfirmedOrders()
  fetchHistoryOrders()
})
</script>
