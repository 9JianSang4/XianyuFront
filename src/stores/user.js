import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import router from '../router'

export const useUserStore = defineStore('user', () => {
  // State
  const id = ref(null)
  const name = ref('')
  const isAdmin = ref(false)
  const avatar = ref('')
  const token = ref('')

  // Getters
  const isLoggedIn = computed(() => !!token.value)
  const role = computed(() => (isAdmin.value ? 'admin' : 'user'))

  // Actions
  function setUser(userData, userToken) {
    id.value = userData.id ?? null
    name.value = userData.name ?? ''
    isAdmin.value = userData.is_admin ?? false
    avatar.value = userData.avatar ?? ''
    token.value = userToken ?? ''

    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('token', token.value)
  }

  function updateAvatar(url) {
    avatar.value = url
    const stored = JSON.parse(localStorage.getItem('user') || '{}')
    stored.avatar = url
    localStorage.setItem('user', JSON.stringify(stored))
  }

  function loadFromStorage() {
    try {
      const stored = localStorage.getItem('user')
      const storedToken = localStorage.getItem('token')
      if (stored && storedToken) {
        const user = JSON.parse(stored)
        id.value = user.id ?? null
        name.value = user.name ?? ''
        isAdmin.value = user.is_admin ?? false
        avatar.value = user.avatar ?? ''
        token.value = storedToken
      }
    } catch (e) {
      console.error('加载用户信息失败:', e)
    }
  }

  function logout() {
    id.value = null
    name.value = ''
    isAdmin.value = false
    avatar.value = ''
    token.value = ''
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    router.push('/login')
  }

  return {
    id, name, isAdmin, avatar, token,
    isLoggedIn, role,
    setUser, updateAvatar, loadFromStorage, logout
  }
})
