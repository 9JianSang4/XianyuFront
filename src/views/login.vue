<template>
  <div class="login-page">
    <div class="login-card">
      <div class="brand">
        <img src="https://tse3-mm.cn.bing.net/th/id/OIP-C.960vYCjrAh0hSB6Xj-LeoQAAAA?rs=1&pid=ImgDetMain" alt="logo" />
        <h1>电子咸鱼商城</h1>
        <p>二手交易平台</p>
      </div>

      <div class="tabs">
        <span
          v-for="tab in tabs"
          :key="tab.key"
          :class="{ active: activeTab === tab.key }"
          @click="activeTab = tab.key"
        >{{ tab.label }}</span>
      </div>

      <!-- 登录 -->
      <el-form
        v-if="activeTab === 'login'"
        ref="loginRef"
        :model="form"
        :rules="rules"
        label-position="top"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" clearable />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-button type="primary" :loading="loading" @click="handleLogin" class="submit-btn">登录</el-button>
      </el-form>

      <!-- 注册 -->
      <el-form
        v-else
        ref="registerRef"
        :model="form"
        :rules="rules"
        label-position="top"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="3-20 个字符" clearable />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="至少 6 位" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="form.confirmPassword" type="password" placeholder="再次输入密码" show-password />
        </el-form-item>
        <el-button type="primary" :loading="loading" @click="handleRegister" class="submit-btn">注册</el-button>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user.js'
import { login as apiLogin, register as apiRegister } from '../api/modules/auth.js'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('login')
const loading = ref(false)
const loginRef = ref()
const registerRef = ref()

const tabs = [
  { key: 'login', label: '登录' },
  { key: 'register', label: '注册' }
]

const form = reactive({
  username: '',
  password: '',
  confirmPassword: ''
})

const validateConfirm = (rule, value, callback) => {
  if (value !== form.password) callback(new Error('两次密码不一致'))
  else callback()
}

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }, { min: 3, max: 20, message: '3-20 个字符', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }, { min: 6, message: '至少 6 位', trigger: 'blur' }],
  confirmPassword: [{ required: true, message: '请确认密码', trigger: 'blur' }, { validator: validateConfirm, trigger: 'blur' }]
}

const handleLogin = async () => {
  const valid = await loginRef.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    const res = await apiLogin(form.username, form.password)
    const { user, token } = res.data
    userStore.setUser(user, token)
    ElMessage.success('登录成功')
    router.push(user.is_admin ? '/admin' : '/user')
  } catch (e) {
    // 错误由拦截器处理
  } finally {
    loading.value = false
  }
}

const handleRegister = async () => {
  const valid = await registerRef.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    await apiRegister(form.username, form.password)
    ElMessage.success('注册成功')
    activeTab.value = 'login'
  } catch (e) {
    // 错误由拦截器处理
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f0f4f8 0%, #e0e7ef 50%, #dbeafe 100%);
  padding: 20px;
}

.login-card {
  width: 100%;
  max-width: 420px;
  padding: 40px 36px;
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(31, 38, 135, 0.1);
}

.brand {
  text-align: center;
  margin-bottom: 28px;
}

.brand img {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  margin-bottom: 12px;
}

.brand h1 {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 700;
  background: linear-gradient(135deg, #4f46e5, #06b6d4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.brand p {
  margin: 6px 0 0;
  color: #94a3b8;
  font-size: 0.95rem;
}

.tabs {
  display: flex;
  margin-bottom: 24px;
  border-bottom: 1px solid rgba(203, 213, 225, 0.4);
}

.tabs span {
  flex: 1;
  text-align: center;
  padding: 12px 0;
  cursor: pointer;
  font-size: 15px;
  color: #94a3b8;
  position: relative;
  transition: all 0.3s;
}

.tabs span.active {
  color: #4f46e5;
  font-weight: 600;
}

.tabs span.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 50%;
  transform: translateX(-50%);
  width: 40%;
  height: 2px;
  background: linear-gradient(90deg, #4f46e5, #06b6d4);
  border-radius: 1px;
}

.submit-btn {
  width: 100%;
  height: 44px;
  font-size: 15px;
  margin-top: 8px;
}

:deep(.el-form-item__label) {
  color: #475569 !important;
  font-weight: 500;
}
</style>
