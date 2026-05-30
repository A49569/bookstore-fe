import { ref } from 'vue'
import axios from 'axios'

const isMaintenance = ref(false)
const maintenanceMessage = ref('')
const maintenanceStartTime = ref(null)
let pollingInterval = null

export const useMaintenance = () => {

  const checkMaintenance = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/maintenance/status')
      isMaintenance.value = res.data.maintenance
      maintenanceMessage.value = res.data.message || 'Hệ thống đang được bảo trì. Vui lòng quay lại sau.'
      maintenanceStartTime.value = res.data.startTime
    } catch (e) {
      // Nếu không kết nối được server, KHÔNG thay đổi trạng thái hiện tại.
      // Không nên chặn người dùng chỉ vì mạng bị lỗi tạm thời.
      console.error('Không thể kiểm tra trạng thái bảo trì:', e)
    }
  }

  const startPolling = (intervalMs = 30000) => {
    // Check ngay lập tức
    checkMaintenance()
    // Sau đó poll định kỳ
    if (pollingInterval) clearInterval(pollingInterval)
    pollingInterval = setInterval(checkMaintenance, intervalMs)
  }

  const stopPolling = () => {
    if (pollingInterval) {
      clearInterval(pollingInterval)
      pollingInterval = null
    }
  }

  const enableMaintenance = async (token, message) => {
    try {
      const params = message ? `?message=${encodeURIComponent(message)}` : ''
      await axios.post(`http://localhost:8080/api/maintenance/enable${params}`, null, {
        headers: { Authorization: `Bearer ${token}`, Accept: '*/*' }
      })
      isMaintenance.value = true
      maintenanceMessage.value = message || 'Hệ thống đang được bảo trì. Vui lòng quay lại sau.'
      return true
    } catch (e) {
      console.error('Không thể bật bảo trì:', e)
      return false
    }
  }

  const disableMaintenance = async (token) => {
    try {
      await axios.post('http://localhost:8080/api/maintenance/disable', null, {
        headers: { Authorization: `Bearer ${token}`, Accept: '*/*' }
      })
      isMaintenance.value = false
      return true
    } catch (e) {
      console.error('Không thể tắt bảo trì:', e)
      return false
    }
  }

  return {
    isMaintenance,
    maintenanceMessage,
    maintenanceStartTime,
    checkMaintenance,
    startPolling,
    stopPolling,
    enableMaintenance,
    disableMaintenance
  }
}
