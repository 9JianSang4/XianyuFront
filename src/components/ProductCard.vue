<template>
  <div class="product-card">
    <div class="image-wrap">
      <el-image :src="product.image_url" fit="cover" class="image" :preview-src-list="[product.image_url]">
        <template #error>
          <div class="image-error">
            <el-icon :size="28"><Picture /></el-icon>
          </div>
        </template>
      </el-image>
      <div v-if="product.stock <= 0" class="stock-badge out">缺货</div>
      <div v-else-if="product.stock < 10" class="stock-badge low">仅剩{{ product.stock }}件</div>
    </div>
    <div class="info">
      <h3 class="name">{{ product.name }}</h3>
      <p class="price">¥{{ parseFloat(product.price || 0).toFixed(2) }}</p>
      <p class="stock-text" :class="{ out: product.stock <= 0 }">
        {{ product.stock > 0 ? `库存: ${product.stock}件` : '暂时缺货' }}
      </p>
    </div>
    <div class="actions">
      <slot :product="product" />
      <el-button
        v-if="showCart"
        type="primary"
        size="small"
        :disabled="product.stock <= 0 || adding"
        :loading="adding"
        @click="addToCart"
      >
        <el-icon><ShoppingCart /></el-icon> 加入购物车
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Picture, ShoppingCart } from '@element-plus/icons-vue'
import { addToCart as apiAddToCart } from '../api/modules/cart.js'

const props = defineProps({
  product: { type: Object, required: true },
  showCart: { type: Boolean, default: true }
})

const adding = ref(false)

const addToCart = async () => {
  if (props.product.stock <= 0) return
  adding.value = true
  try {
    await apiAddToCart(props.product.id, 1)
    props.product.stock--
    ElMessage.success('已加入购物车')
  } catch (e) {
    ElMessage.error(e.response?.data?.message || '添加失败')
  } finally {
    adding.value = false
  }
}
</script>

<style scoped>
.product-card {
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.07);
  overflow: hidden;
  transition: all 0.3s ease;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 48px rgba(31, 38, 135, 0.12);
}

.image-wrap {
  height: 180px;
  overflow: hidden;
  position: relative;
}

.image {
  width: 100%;
  height: 100%;
  transition: transform 0.4s ease;
}

.product-card:hover .image {
  transform: scale(1.05);
}

.image-error {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f1f5f9;
  color: #94a3b8;
}

.stock-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
}

.stock-badge.low {
  background: rgba(245, 158, 11, 0.9);
}

.stock-badge.out {
  background: rgba(239, 68, 68, 0.9);
}

.info {
  padding: 16px 16px 8px;
  text-align: center;
}

.name {
  margin: 0 0 8px;
  font-size: 1.05em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #1e293b;
}

.price {
  font-weight: 700;
  color: #4f46e5;
  font-size: 1.15rem;
  margin: 0 0 4px;
}

.stock-text {
  font-size: 12px;
  color: #64748b;
  margin: 0;
}

.stock-text.out {
  color: #ef4444;
}

.actions {
  padding: 0 16px 16px;
  display: flex;
  gap: 8px;
  justify-content: center;
}
</style>
