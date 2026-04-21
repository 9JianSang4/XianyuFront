<template>
  <div class="dashboard">
    <!-- 欢迎语 -->
    <div class="welcome-banner animate-fade-in-up">
      <h1>欢迎回来，{{ userStore.name }}</h1>
      <p>{{ userStore.isAdmin ? '管理员控制台' : '用户控制台' }}</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-row">
      <div
        v-for="(stat, i) in stats"
        :key="stat.label"
        class="stat-card animate-fade-in-up"
        :style="{ animationDelay: (0.05 + i * 0.08) + 's' }"
      >
        <div class="stat-icon" :style="{ background: stat.bg }">
          <el-icon :size="28" color="#fff"><component :is="stat.icon" /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stat.display }}</div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
      </div>
    </div>

    <!-- 快捷入口 -->
    <div class="quick-access animate-fade-in-up" :style="{ animationDelay: '0.35s' }">
      <h3>快捷入口</h3>
      <div class="quick-grid">
        <div
          v-for="(item, i) in quickItems"
          :key="item.path"
          class="quick-item animate-fade-in-up"
          :style="{ animationDelay: (0.4 + i * 0.06) + 's' }"
          @click="$router.push(item.path)"
        >
          <el-icon :size="24" :color="item.color"><component :is="item.icon" /></el-icon>
          <span>{{ item.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Box, Tickets, User, ShoppingBag, Monitor } from '@element-plus/icons-vue'
import { useUserStore } from '../stores/user.js'
import { getProducts } from '../api/modules/product.js'
import { getOrders } from '../api/modules/order.js'
import { getUsers } from '../api/modules/user.js'

const userStore = useUserStore()

const stats = ref([
  { label: '商品总数', value: 0, display: 0, icon: Box, bg: 'linear-gradient(135deg, #4f46e5, #6366f1)' },
  { label: '订单总数', value: 0, display: 0, icon: Tickets, bg: 'linear-gradient(135deg, #06b6d4, #22d3ee)' },
  { label: '用户总数', value: 0, display: 0, icon: User, bg: 'linear-gradient(135deg, #10b981, #34d399)' }
])

const quickItems = userStore.isAdmin
  ? [
      { label: '货物管理', path: '/admin/products', icon: Box, color: '#4f46e5' },
      { label: '订单管理', path: '/admin/orders', icon: Tickets, color: '#06b6d4' },
      { label: '用户管理', path: '/admin/users', icon: User, color: '#10b981' },
      { label: '个人中心', path: '/admin/profile', icon: Monitor, color: '#f59e0b' }
    ]
  : [
      { label: '选购下单', path: '/user/orders', icon: ShoppingBag, color: '#4f46e5' },
      { label: '个人中心', path: '/user/profile', icon: Monitor, color: '#06b6d4' }
    ]

const countUp = (stat, target, duration = 900) => {
  const startTime = performance.now()
  const tick = (now) => {
    const elapsed = now - startTime
    const progress = Math.min(elapsed / duration, 1)
    const ease = 1 - Math.pow(1 - progress, 3)
    stat.display = Math.round(target * ease)
    if (progress < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

onMounted(async () => {
  try {
    const [productsRes, ordersRes, usersRes] = await Promise.all([
      getProducts().catch(() => ({ data: [] })),
      getOrders().catch(() => ({ data: [] })),
      getUsers().catch(() => ({ data: [] }))
    ])
    const targets = [
      (productsRes.data || []).length,
      (ordersRes.data || []).length,
      (usersRes.data || []).length
    ]
    stats.value.forEach((stat, i) => {
      stat.value = targets[i]
      setTimeout(() => countUp(stat, targets[i]), 400 + i * 120)
    })
  } catch (e) {
    console.error(e)
  }
})
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
}

.welcome-banner {
  margin-bottom: 24px;
}

.welcome-banner h1 {
  margin: 0;
  font-size: 1.8rem;
  font-weight: 700;
  color: #1e293b;
}

.welcome-banner p {
  margin: 6px 0 0;
  color: #64748b;
  font-size: 1rem;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  margin-bottom: 28px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.07);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 40px rgba(31, 38, 135, 0.12);
}

.stat-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-value {
  font-size: 1.6rem;
  font-weight: 700;
  color: #1e293b;
}

.stat-label {
  font-size: 0.9rem;
  color: #64748b;
  margin-top: 2px;
}

.quick-access h3 {
  margin: 0 0 16px;
  font-size: 1.1rem;
  color: #1e293b;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
}

.quick-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 24px;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.07);
  cursor: pointer;
  transition: all 0.3s ease;
}

.quick-item:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 40px rgba(31, 38, 135, 0.12);
}

.quick-item span {
  font-size: 0.95rem;
  color: #475569;
  font-weight: 500;
}
</style>
