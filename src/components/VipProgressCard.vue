<template>
  <!-- Show for all logged-in users, not just VIPs -->
  <div v-if="vipStatus" class="rounded-xl p-5 mb-6" :class="cardClass">
    <!-- Header row -->
    <div class="flex items-center justify-between mb-3">
      <div class="flex items-center gap-2">
        <span class="text-xl">{{ tierEmoji }}</span>
        <div>
          <p class="text-xs font-medium opacity-70">Hạng thành viên</p>
          <p class="font-bold text-base leading-tight">
            {{ tierLabel }}
            <span v-if="vipStatus.discountPercent > 0"
                  class="ml-1 text-xs font-semibold opacity-80">
              (-{{ vipStatus.discountPercent }}% mọi đơn)
            </span>
          </p>
        </div>
      </div>
      <div class="text-right">
        <p class="text-xs opacity-70">Tổng chi tiêu đã xác nhận</p>
        <p class="font-bold text-sm">{{ formatPrice(vipStatus.totalSpend) }}</p>
      </div>
    </div>

    <!-- Progress bar (shown for all non-max tiers) -->
    <div v-if="!vipStatus.isMaxTier">
      <div class="flex justify-between text-xs opacity-75 mb-1">
        <span>{{ tierLabel }}</span>
        <span>{{ nextTierLabel }} — còn {{ formatPrice(remaining) }}</span>
      </div>
      <div class="h-2.5 rounded-full bg-black/10 overflow-hidden">
        <div
          class="h-full rounded-full transition-all duration-700"
          :class="progressBarClass"
          :style="{ width: Math.max(2, vipStatus.progressPercent) + '%' }"
        ></div>
      </div>
      <p class="text-xs opacity-60 mt-1 text-right">
        {{ vipStatus.progressPercent }}% đến {{ nextTierLabel }}
      </p>
    </div>

    <!-- Max tier message -->
    <div v-else class="text-sm font-medium opacity-80 flex items-center gap-1.5">
      <span>🏆</span>
      <span>Bạn đang ở hạng cao nhất! Hưởng giảm 35% toàn bộ đơn hàng.</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';

const vipStatus = ref(null);

const TIER_CONFIG = {
  VIP3: { label: 'VIP 3', emoji: '💎', card: 'bg-amber-50 text-amber-900',    bar: 'bg-amber-500' },
  VIP2: { label: 'VIP 2', emoji: '🥇', card: 'bg-violet-50 text-violet-900',  bar: 'bg-violet-500' },
  VIP1: { label: 'VIP 1', emoji: '⭐', card: 'bg-emerald-50 text-emerald-900', bar: 'bg-emerald-500' },
};
// Show regular users a neutral card nudging them toward VIP1
const DEFAULT_CONFIG = {
  label: 'Thành viên',
  emoji: '👤',
  card:  'bg-blue-50 text-blue-900',
  bar:   'bg-blue-500',
};

const config        = computed(() => TIER_CONFIG[vipStatus.value?.currentRole] ?? DEFAULT_CONFIG);
const tierLabel     = computed(() => config.value.label);
const tierEmoji     = computed(() => config.value.emoji);
const cardClass     = computed(() => config.value.card);
const progressBarClass = computed(() => config.value.bar);

const nextTierLabel = computed(() => TIER_CONFIG[vipStatus.value?.nextRole]?.label ?? 'VIP 1');
const remaining = computed(() => {
  if (!vipStatus.value) return 0;
  return Math.max(0, vipStatus.value.nextTier - vipStatus.value.totalSpend);
});

const formatPrice = (n) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

const fetchStatus = async () => {
  const token = sessionStorage.getItem('accessToken');
  if (!token) return;
  try {
    const res  = await fetch('http://localhost:8080/api/users/vip-status', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) vipStatus.value = data.data;
  } catch (e) {
    // silently skip — progress bar is non-critical
  }
};

// Expose refresh() so parent pages can call it after an order is placed
defineExpose({ refresh: fetchStatus });

onMounted(fetchStatus);
</script>
