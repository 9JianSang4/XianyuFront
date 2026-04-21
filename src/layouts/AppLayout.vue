<template>
  <div class="app-layout">
    <!-- 顶部导航 -->
    <header class="header">
      <div class="header-left">
        <div class="logo">
          <img src="https://tse3-mm.cn.bing.net/th/id/OIP-C.960vYCjrAh0hSB6Xj-LeoQAAAA?rs=1&pid=ImgDetMain" alt="logo" />
          <span class="brand">电子咸鱼商城</span>
        </div>
        <el-menu
          :default-active="$route.path"
          mode="horizontal"
          router
          class="nav-menu"
          :ellipsis="false"
        >
          <el-menu-item v-for="menu in menus" :key="menu.index" :index="menu.index">
            <el-icon><component :is="menu.icon" /></el-icon>
            <span>{{ menu.title }}</span>
          </el-menu-item>
        </el-menu>
      </div>
      <div class="header-right">
        <el-badge v-if="!userStore.isAdmin" :value="cartCount" :hidden="cartCount === 0" class="cart-badge">
          <el-button circle text @click="showCart = true">
            <el-icon :size="20"><ShoppingCart /></el-icon>
          </el-button>
        </el-badge>
        <el-dropdown trigger="click">
          <div class="user-trigger">
            <el-avatar :src="userStore.avatar || defaultAvatar" :size="32" />
            <span class="user-name">{{ userStore.name }}</span>
            <el-icon><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="goProfile">个人中心</el-dropdown-item>
              <el-dropdown-item divided @click="userStore.logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </header>

    <!-- 主内容 -->
    <main class="main">
      <router-view />
    </main>

    <CartDrawer v-model="showCart" @checkout="onCheckout" />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowDown, ShoppingCart } from '@element-plus/icons-vue'
import { useUserStore } from '../stores/user.js'
import { adminMenus, userMenus } from '../config/menu.js'
import CartDrawer from '../components/CartDrawer.vue'
import { getCart } from '../api/modules/cart.js'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const defaultAvatar = 'https://img.tukuppt.com/png_preview/00/17/38/KULV7Ua2R6.jpg!/fw/780'
const showCart = ref(false)
const cartCount = ref(0)

const menus = computed(() => {
  return userStore.isAdmin ? adminMenus : userMenus
})

const goProfile = () => {
  const path = userStore.isAdmin ? '/admin/profile' : '/user/profile'
  router.push(path)
}

const loadCartCount = async () => {
  if (userStore.isAdmin || !userStore.token) return
  try {
    const res = await getCart()
    const items = res.data?.data || []
    cartCount.value = items.reduce((sum, item) => sum + item.quantity, 0)
  } catch (e) {
    // ignore
  }
}

const onCheckout = () => {
  cartCount.value = 0
  router.push('/user/orders')
}

watch(() => userStore.token, loadCartCount, { immediate: true })
watch(showCart, (val) => {
  if (!val) loadCartCount()
})
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f4f8 0%, #e2e8f0 100%);
}

.header {
  height: 60px;
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.5);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 28px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 32px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.logo img {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  object-fit: cover;
}

.brand {
  font-size: 1.15rem;
  font-weight: 700;
  background: linear-gradient(135deg, #4f46e5, #06b6d4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav-menu {
  background: transparent !important;
  border-bottom: none !important;
}

.nav-menu :deep(.el-menu-item) {
  height: 60px;
  line-height: 60px;
  font-size: 14px;
  font-weight: 500;
  color: #475569;
  border-bottom: 2px solid transparent;
  transition: all 0.3s ease;
}

.nav-menu :deep(.el-menu-item.is-active) {
  color: #4f46e5;
  border-bottom-color: #4f46e5;
  font-weight: 600;
}

.nav-menu :deep(.el-menu-item:hover) {
  color: #4f46e5;
  background: rgba(79, 70, 229, 0.04);
}

.nav-menu :deep(.el-icon) {
  margin-right: 6px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.cart-badge {
  margin-right: 4px;
}

.user-trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 10px;
  transition: all 0.3s ease;
}

.user-trigger:hover {
  background: rgba(79, 70, 229, 0.06);
}

.user-name {
  font-size: 14px;
  color: #475569;
  font-weight: 500;
}

.main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 84px 24px 24px;
  min-height: 100vh;
}
</style>
