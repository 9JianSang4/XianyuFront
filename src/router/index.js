import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/login.vue'
import dingdan from '../views/dingdan.vue'
import huowu from '../views/huowu.vue'
import welcome from '@/views/welcome.vue'
import yonghu from '../views/yonghu.vue'
import order from '../views/order.vue'
import admin from '../views/pageAdmin.vue'
import UserCenter from '../views/UserCenter.vue'
import UserPage from '../views/pageUser.vue'
import welcome1 from '@/views/welcome1.vue'

const routes = [
    {
        path: '/',
        redirect: '/login'
    },
    {
        path: '/login',
        name: 'Login',
        component: Login
    },
    {
        path: '/user',
        redirect:'/welcome1',
        name: 'UserPage',
        component: UserPage,
        meta: { requiresAuth: true, role: 'user' },
        children: [
            {
                path: '/welcome1',
                name: 'welcome1',
                component: welcome1
            },
            {
                path: '/order',
                name: 'order',
                component:order
            },
            {
                path: '/usercenter',
                name: 'UserCenter',
                component: UserCenter
            }
        ]
    },
    {
        path: '/admin',
        redirect:'/welcome',
        name: 'AdminPage',
        component: admin,
        meta: { requiresAuth: true, role: 'admin' },
        children: [
            {
                path: '/welcome',
                name: 'welcome',
                component: welcome
            },
            {
                path: '/dingdan',
                name: 'dingdan',
                component: dingdan
            },
            {
                path: '/huowu',
                name: 'huowu',
                component: huowu
            },
            {
                path: '/yonghu',
                name: 'yonghu',
                component: yonghu
            }
        ]

    },

]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 路由守卫 - 权限控制
router.beforeEach((to, from, next) => {
    // 不需要认证的页面直接放行
    if (!to.meta.requiresAuth) return next()

    // 获取用户信息
    const user = JSON.parse(localStorage.getItem('user'))

    // 用户未登录，重定向到登录页
    if (!user) {
        return next({
            path: '/login',
            query: { redirect: to.fullPath }
        })
    }

    // 检查用户角色是否满足路由要求
    const requiredRole = to.meta.role
    const userRole = user.is_admin ? 'admin' : 'user'

    if (requiredRole === userRole) {
        next() // 角色匹配，允许访问
    } else {
        // 角色不匹配，重定向到对应角色的首页
        const redirectPath = user.is_admin ? '/admin' : '/user'
        next(redirectPath)
    }
})

export default router