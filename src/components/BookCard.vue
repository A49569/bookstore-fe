<template>
  <div @click="goToDetail" class="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden group cursor-pointer">
    <!-- Ảnh sách và badge -->
    <div class="relative">
      <img :src="book.imageUrls[0]" :alt="book.name"
           class="w-full h-48 object-cover object-center group-hover:scale-105 transition-transform duration-300" />

      <!-- Product discount badge -->
      <div v-if="book.discount > 0"
           class="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-sm font-medium">
        -{{ book.discount }}%
      </div>

      <!-- VIP badge (top-left) -->
      <div v-if="vipDiscount > 0"
           class="absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-bold text-white"
           :class="vipBadgeClass">
        {{ userRole }} -{{ vipDiscount }}%
      </div>
    </div>

    <!-- Thông tin sách -->
    <div class="p-4">
      <h3 class="font-medium text-gray-800 mb-1 line-clamp-2 min-h-[48px] group-hover:text-blue-600 transition-colors">
        {{ book.name }}
      </h3>

      <p class="text-sm text-gray-600 mb-2">{{ book.author }}</p>

      <div class="flex items-center justify-between mb-3">
        <div class="flex items-center">
          <div class="flex items-center" v-if="book.reviewCount > 0">
            <span class="material-icons text-yellow-400 text-sm">star</span>
            <span class="text-sm ml-1 text-gray-700">{{ book.averageRating.toFixed(1) }}</span>
            <span class="text-sm text-gray-500 ml-1">({{ formatNumber(book.reviewCount) }})</span>
          </div>
          <div class="text-sm text-gray-500" v-else>Chưa có đánh giá</div>
          <span class="mx-2 text-gray-300">|</span>
          <span class="text-sm text-gray-500">Đã bán {{ formatNumber(book.soldCount) }}</span>
        </div>
      </div>

      <!-- Giá -->
      <div class="flex items-center justify-between">
        <div class="flex flex-col gap-0.5">
          <!-- VIP price (shown when user is VIP) -->
          <div v-if="vipDiscount > 0" class="flex items-center gap-2">
            <span class="text-lg font-bold" :class="vipPriceClass">
              {{ formatPrice(vipPrice) }}
            </span>
            <span class="text-xs font-semibold px-1.5 py-0.5 rounded" :class="vipBadgeClass">
              {{ userRole }}
            </span>
          </div>
          <!-- Regular / base price row -->
          <div class="flex items-center gap-2">
            <span class="text-base font-bold text-blue-600"
                  :class="{ 'line-through text-gray-400 text-sm font-normal': vipDiscount > 0 }">
              {{ formatPrice(book.realPrice) }}
            </span>
            <span v-if="book.discount > 0 && vipDiscount === 0"
                  class="text-sm text-gray-400 line-through">
              {{ formatPrice(book.price) }}
            </span>
          </div>
        </div>

        <button class="text-blue-600 hover:bg-blue-50 p-2 rounded-full transition-colors"
                @click.stop="$emit('addToCart', book)">
          <span class="material-icons">add_shopping_cart</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const props = defineProps({
  book: { type: Object, required: true }
});

defineEmits(['addToCart']);

// ── VIP helpers ──────────────────────────────────────────────
const userRole = computed(() => sessionStorage.getItem('userRole') || '');

const VIP_DISCOUNTS = { VIP1: 10, VIP2: 20, VIP3: 35 };
const VIP_PRICE_CLASSES  = { VIP1: 'text-emerald-600', VIP2: 'text-purple-600', VIP3: 'text-amber-600' };
const VIP_BADGE_CLASSES  = { VIP1: 'bg-emerald-500', VIP2: 'bg-purple-600', VIP3: 'bg-amber-500' };

const vipDiscount = computed(() => VIP_DISCOUNTS[userRole.value] ?? 0);
const vipPriceClass  = computed(() => VIP_PRICE_CLASSES[userRole.value]  ?? '');
const vipBadgeClass  = computed(() => VIP_BADGE_CLASSES[userRole.value]  ?? '');

const vipPrice = computed(() => {
  if (!vipDiscount.value) return props.book.realPrice;
  return Math.round(props.book.realPrice * (100 - vipDiscount.value) / 100);
});

// ── Formatters ───────────────────────────────────────────────
const formatNumber = (n) => new Intl.NumberFormat('vi-VN').format(n);
const formatPrice  = (p) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

const goToDetail = () => router.push({ name: 'product-detail', params: { id: props.book.productId } });
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
