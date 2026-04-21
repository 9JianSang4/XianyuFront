<template>
  <div class="page">
    <PageHeader title="选购下单" :icon="ShoppingBag" class="animate-fade-in-up" />

    <div class="product-grid">
      <div
        v-for="(p, i) in products"
        :key="p.id"
        class="animate-fade-in-up"
        :style="{ animationDelay: (0.05 + i * 0.05) + 's' }"
      >
        <ProductCard :product="p" :show-cart="true" />
      </div>
    </div>

    <!-- 加盟合作浮动按钮 -->
    <el-button class="fab animate-fade-in-up" :style="{ animationDelay: '0.4s' }" type="primary" circle @click="joinVisible = true">
      <el-icon><Connection /></el-icon>
    </el-button>

    <el-dialog v-model="joinVisible" title="加盟合作" width="420px">
      <div class="join-info">
        <p><strong>加盟链接:</strong> <a href="https://www.imau.edu.cn" target="_blank">https://www.imau.edu.cn</a></p>
        <p><strong>联系电话:</strong> 15147635299 (马经理)</p>
        <p><strong>邮箱:</strong> likedoyou@163.com</p>
        <p><strong>微信:</strong> Mck</p>
      </div>
      <template #footer>
        <el-button type="primary" @click="joinVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ShoppingBag, Connection } from '@element-plus/icons-vue'
import PageHeader from '../components/PageHeader.vue'
import ProductCard from '../components/ProductCard.vue'
import { getProducts } from '../api/modules/product.js'

const products = ref([])
const joinVisible = ref(false)

const fetch = async () => {
  try {
    const res = await getProducts()
    products.value = (res.data || []).map(p => ({ ...p, price: parseFloat(p.price) || 0 }))
  } catch (e) {
    console.error(e)
  }
}

onMounted(fetch)
</script>

<style scoped>
.page {
  max-width: 1200px;
  margin: 0 auto;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
}

.fab {
  position: fixed;
  bottom: 32px;
  right: 32px;
  width: 56px;
  height: 56px;
  font-size: 22px;
  z-index: 100;
  box-shadow: 0 4px 16px rgba(79, 70, 229, 0.3);
  transition: all 0.3s ease;
}

.fab:hover {
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 8px 24px rgba(79, 70, 229, 0.4);
}

.join-info p {
  margin: 10px 0;
  color: #475569;
}

.join-info a {
  color: #4f46e5;
  text-decoration: none;
}
</style>
