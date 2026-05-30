<template>
  <Teleport to="body">
    <Transition name="maintenance-fade">
      <div v-if="show" class="maintenance-overlay">
        <div class="maintenance-content">
          <!-- Animated gear icon -->
          <div class="maintenance-icon">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="gear-spin" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>
            </svg>
          </div>

          <h1 class="maintenance-title">Hệ thống đang bảo trì</h1>
          
          <p class="maintenance-message">{{ message }}</p>

          <div class="maintenance-divider"></div>

          <p class="maintenance-sub">
            Chúng tôi đang nâng cấp hệ thống để phục vụ bạn tốt hơn.<br/>
            Vui lòng quay lại sau ít phút.
          </p>

          <!-- Progress dots animation -->
          <div class="maintenance-dots">
            <span class="dot dot-1"></span>
            <span class="dot dot-2"></span>
            <span class="dot dot-3"></span>
          </div>

          <!-- Admin login hint -->
          <div class="maintenance-admin-hint">
            <a href="/login" class="admin-login-link">Đăng nhập quản trị</a>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
defineProps({
  show: { type: Boolean, default: false },
  message: { type: String, default: 'Hệ thống đang được bảo trì. Vui lòng quay lại sau.' }
})
</script>

<style scoped>
.maintenance-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
  overflow: hidden;
}

/* Subtle animated background pattern */
.maintenance-overlay::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: 
    radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.08) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(139, 92, 246, 0.06) 0%, transparent 50%),
    radial-gradient(circle at 50% 80%, rgba(14, 165, 233, 0.06) 0%, transparent 50%);
  animation: bgPulse 8s ease-in-out infinite alternate;
}

@keyframes bgPulse {
  0% { opacity: 0.5; }
  100% { opacity: 1; }
}

.maintenance-content {
  position: relative;
  text-align: center;
  max-width: 520px;
  padding: 48px 40px;
}

.maintenance-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 32px;
  color: #3b82f6;
}

.gear-spin {
  width: 100%;
  height: 100%;
  animation: spin 6s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.maintenance-title {
  font-size: 28px;
  font-weight: 700;
  color: #f1f5f9;
  margin-bottom: 16px;
  letter-spacing: -0.02em;
}

.maintenance-message {
  font-size: 16px;
  color: #94a3b8;
  line-height: 1.6;
  margin-bottom: 24px;
}

.maintenance-divider {
  width: 60px;
  height: 3px;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6);
  border-radius: 2px;
  margin: 0 auto 24px;
}

.maintenance-sub {
  font-size: 14px;
  color: #64748b;
  line-height: 1.7;
  margin-bottom: 32px;
}

.maintenance-dots {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #3b82f6;
  animation: bounce 1.4s ease-in-out infinite;
}

.dot-1 { animation-delay: 0s; }
.dot-2 { animation-delay: 0.2s; }
.dot-3 { animation-delay: 0.4s; }

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0.6);
    opacity: 0.4;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

.maintenance-admin-hint {
  margin-top: 24px;
}

.admin-login-link {
  font-size: 12px;
  color: #334155;
  text-decoration: none;
  padding: 6px 12px;
  border: 1px solid #1e293b;
  border-radius: 6px;
  transition: color 0.2s, border-color 0.2s;
}

.admin-login-link:hover {
  color: #64748b;
  border-color: #334155;
}

/* Transition */
.maintenance-fade-enter-active {
  transition: opacity 0.5s ease;
}
.maintenance-fade-leave-active {
  transition: opacity 0.3s ease;
}
.maintenance-fade-enter-from,
.maintenance-fade-leave-to {
  opacity: 0;
}
</style>
