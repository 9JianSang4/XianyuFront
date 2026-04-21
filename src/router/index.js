import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user.js'

import Login from '../views/login.vue'
import AppLayout from '../layouts/AppLayout.vue'
import Dashboard from '../views/welcome.vue'
import Products from '../views/huowu.vue'
import Orders from '../views/dingdan.vue'
import Users from '../views/yonghu.vue'
import UserOrders from '../views/order.vue'
import Profile from '../views/UserCenter.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'Login', component: Login },
  {
    path: '/admin',
    component: AppLayout,
    meta: { requiresAuth: true, role: 'admin' },
    children: [
      { path: '', redirect: '/admin/welcome' },
      { path: 'welcome', name: 'AdminDashboard', component: Dashboard },
      { path: 'products', name: 'AdminProducts', component: Products },
      { path: 'orders', name: 'AdminOrders', component: Orders },
      { path: 'users', name: 'AdminUsers', component: Users },
      { path: 'profile', name: 'AdminProfile', component: Profile }
    ]
  },
  {
    path: '/user',
    component: AppLayout,
    meta: { requiresAuth: true, role: 'user' },
    children: [
      { path: '', redirect: '/user/welcome' },
      { path: 'welcome', name: 'UserDashboard', component: Dashboard },
      { path: 'orders', name: 'UserOrders', component: UserOrders },
      { path: 'profile', name: 'UserProfile', component: Profile }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  if (!to.meta.requiresAuth) return next()

  if (!userStore.isLoggedIn) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  const requiredRole = to.meta.role
  if (requiredRole && requiredRole !== userStore.role) {
    return next(userStore.isAdmin ? '/admin' : '/user')
  }

  next()
})

export default router
