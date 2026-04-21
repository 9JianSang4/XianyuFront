import { Box, Tickets, User, ShoppingBag, UserFilled } from '@element-plus/icons-vue'

export const adminMenus = [
  { index: '/admin/welcome', title: '概览', icon: UserFilled },
  { index: '/admin/products', title: '货物管理', icon: Box },
  { index: '/admin/orders', title: '订单管理', icon: Tickets },
  { index: '/admin/users', title: '用户管理', icon: User }
]

export const userMenus = [
  { index: '/user/welcome', title: '概览', icon: UserFilled },
  { index: '/user/orders', title: '选购下单', icon: ShoppingBag },
  { index: '/user/profile', title: '个人中心', icon: User }
]
