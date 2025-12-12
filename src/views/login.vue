<template>
  <div class="login-container">
     <div class="left-panel">
      <div class="welcome-content">
        <h1>电子咸鱼商城</h1>
        <p>高效 · 安全 · 便捷</p>
      </div>
    </div>
    <div class="right-panel">
    <el-card class="login-card" shadow="hover">
      <!-- 登录/注册/修改密码切换 -->
      <div class="tab-header">
        <span
            :class="{ active: activeTab === 'login' }"
            @click="switchTab('login')"
        >登录</span>
        <span
            :class="{ active: activeTab === 'register' }"
            @click="switchTab('register')"
        >注册</span>
        <span
            :class="{ active: activeTab === 'changePassword' }"
            @click="switchTab('changePassword')"
        >修改密码</span>
      </div>

      <!-- 登录表单 -->
      <el-form
          v-if="activeTab === 'login'"
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          label-position="top"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              clearable
          />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              show-password
          />
        </el-form-item>

        <el-button
            type="primary"
            @click="handleLogin"
            :loading="loading.login"
            class="submit-btn"
        >登录</el-button>
      </el-form>

      <!-- 注册表单 -->
      <el-form
          v-else-if="activeTab === 'register'"
          ref="registerFormRef"
          :model="registerForm"
          :rules="registerRules"
          label-position="top"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
              v-model="registerForm.username"
              placeholder="请输入用户名"
              clearable
          />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
              v-model="registerForm.password"
              type="password"
              placeholder="至少6位字符"
              show-password
          />
        </el-form-item>

        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
              v-model="registerForm.confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              show-password
          />
        </el-form-item>

        <el-button
            type="success"
            @click="handleRegister"
            :loading="loading.register"
            class="submit-btn"
        >注册</el-button>
      </el-form>

      <!-- 修改密码表单 -->
      <el-form
          v-else
          ref="changePasswordFormRef"
          :model="changePasswordForm"
          :rules="changePasswordRules"
          label-position="top"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
              v-model="changePasswordForm.username"
              placeholder="请输入用户名"
              clearable
          />
        </el-form-item>

        <el-form-item label="原密码" prop="oldPassword">
          <el-input
              v-model="changePasswordForm.oldPassword"
              type="password"
              placeholder="请输入原密码"
              show-password
          />
        </el-form-item>

        <el-form-item label="新密码" prop="newPassword">
          <el-input
              v-model="changePasswordForm.newPassword"
              type="password"
              placeholder="请输入新密码"
              show-password
          />
        </el-form-item>

        <el-form-item label="确认新密码" prop="confirmNewPassword">
          <el-input
              v-model="changePasswordForm.confirmNewPassword"
              type="password"
              placeholder="请再次输入新密码"
              show-password
          />
        </el-form-item>

        <el-button
            type="warning"
            @click="handleChangePassword"
            :loading="loading.changePassword"
            class="submit-btn"
        >修改密码</el-button>
      </el-form>
    </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'
import { useRouter } from 'vue-router'
const router = useRouter();

// 设置请求拦截器，确保每次请求都携带token
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
}, error => {
  return Promise.reject(error)
})

// 设置API基础URL（根据您的服务器配置）
const API_BASE_URL = 'http://localhost:8080'

// 当前激活的选项卡 (login/register/changePassword)
const activeTab = ref('login')
const switchTab = (tab) => {
  activeTab.value = tab
}

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: ''
})

// 注册表单数据
const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: ''
})

// 修改密码表单数据
const changePasswordForm = reactive({
  username: '',
  oldPassword: '',
  newPassword: '',
  confirmNewPassword: ''
})

// 加载状态
const loading = reactive({
  login: false,
  register: false,
  changePassword: false
})

// 表单引用
const loginFormRef = ref(null)
const registerFormRef = ref(null)
const changePasswordFormRef = ref(null)

// 登录验证规则
const loginRules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少为6位', trigger: 'blur' }
  ]
})

// 注册验证规则
const registerRules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在3-20个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少为6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
})

// 修改密码验证规则
const changePasswordRules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少为6位', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少为6位', trigger: 'blur' }
  ],
  confirmNewPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== changePasswordForm.newPassword) {
          callback(new Error('两次输入的新密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
})

// 处理登录
const handleLogin = async () => {
  try {
    // 表单验证
    await loginFormRef.value.validate()
    loading.login = true

    // 调用登录API
    const response = await axios.post(`${API_BASE_URL}/api/login`, {
      name: loginForm.username,
      password: loginForm.password
    })

    if (response.data.code === 200) {
      ElMessage.success('登录成功')
      // 存储用户信息和token
      localStorage.setItem('user', JSON.stringify(response.data.user))
      localStorage.setItem('token', response.data.token) // 保存token
      if (response.data.user.is_admin) {
        router.push({ name: 'AdminPage' }) // 管理员跳转
      } else {
        router.push({ name: 'UserPage' }) // 普通用户跳转60
      }
    } else {
      ElMessage.error(response.data.message || '登录失败')
    }
  } catch (error) {
    console.error('登录错误:', error)
    if (error.response) {
      ElMessage.error(error.response.data.message || '登录失败')
    } else {
      ElMessage.error('登录发生错误')
    }
  } finally {
    loading.login = false
  }
}

// 处理注册
const handleRegister = async () => {
  try {
    // 表单验证
    await registerFormRef.value.validate()
    loading.register = true

    // 调用注册API
    const response = await axios.post(`${API_BASE_URL}/api/users`, {
      name: registerForm.username,
      password: registerForm.password
    })

    if (response.status === 201) {
      ElMessage.success('注册成功')

      // 自动切换到登录表单
      activeTab.value = 'login'

      // 自动填充用户名
      loginForm.username = registerForm.username
    } else {
      ElMessage.error(response.data.message || '注册失败')
    }
  } catch (error) {
    console.error('注册错误:', error)
    if (error.response) {
      if (error.response.status === 409) {
        ElMessage.error('用户名已被注册')
      } else {
        ElMessage.error(error.response.data.message || '注册失败')
      }
    } else {
      ElMessage.error('注册发生错误')
    }
  } finally {
    loading.register = false
  }
}

// 处理修改密码
const handleChangePassword = async () => {
  try {
    // 表单验证
    await changePasswordFormRef.value.validate()
    loading.changePassword = true

    // 首先验证用户名和旧密码是否正确
    const loginResponse = await axios.post(`${API_BASE_URL}/api/login`, {
      name: changePasswordForm.username,
      password: changePasswordForm.oldPassword
    })

    if (loginResponse.data.code !== 200) {
      ElMessage.error('用户名或原密码错误')
      return
    }

    // 调用修改密码API
    const response = await axios.put(`${API_BASE_URL}/api/password/change`, {
      name: changePasswordForm.username,
      oldPassword: changePasswordForm.oldPassword,
      newPassword: changePasswordForm.newPassword 
    })

    if (response.data.code === 200) {
      ElMessage.success('密码修改成功')

      // 自动切换到登录表单
      activeTab.value = 'login'

      // 自动填充用户名
      loginForm.username = changePasswordForm.username
    } else {
      ElMessage.error(response.data.message || '密码修改失败')
    }
  } catch (error) {
    console.error('修改密码错误:', error)
    if (error.response) {
      // 根据错误状态码提供更具体的错误信息
      if (error.response.status === 401) {
        ElMessage.error('用户名或原密码错误')
      } else {
        ElMessage.error(error.response.data.message || '密码修改失败')
      }
    } else {
      ElMessage.error('密码修改发生错误')
    }
  } finally {
    loading.changePassword = false
  }
}
</script>

<style scoped>
.login-container {
  display:flex;
  height: 100vh;
  width: 100%;
}

.left-panel {
  flex: 0 0 70%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #6a11cb 20%, #2575fc 100%);
  position: relative;
  overflow: hidden;
}

.left-panel::before {
  content: "";
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
  z-index: 1;
}

.welcome-content {
  text-align: center;
  color: white;
  z-index: 2;
  padding: 30px;
  max-width: 80%;
}

.welcome-content h1 {
  font-size: 2.8rem;
  margin-bottom: 20px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  font-weight: 600;
}

.welcome-content p {
  font-size: 1.5rem;
  line-height: 1.8;
  margin-bottom: 15px;
  opacity: 0.9;
}

/* 右侧面板 (30%) */
.right-panel {
  flex: 0 0 30%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f7fa;
  padding: 40px;
}

.login-card {
  width: 100%;
  max-width: 400px;
  padding: 30px;
  border-radius: 12px;
  background-color: white;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
}

.tab-header {
  display: flex;
  margin-bottom: 25px;
  border-bottom: 1px solid #eee;
}

.tab-header span {
  flex: 1;
  text-align: center;
  padding: 12px 0;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
  color: #999;
  transition: all 0.3s;
}

.tab-header span.active {
  color: #409eff;
  border-bottom: 2px solid #409eff;
}

.submit-btn {
  width: 100%;
  margin-top: 15px;
  height: 42px;
  font-size: 16px;
}

@media (max-width: 1200px) {
  .welcome-content h1 {
    font-size: 2.2rem;
  }
  
  .welcome-content p {
    font-size: 1.2rem;
  }
}

@media (max-width: 992px) {
  .login-container {
    flex-direction: column;
  }
  
  .left-panel, .right-panel {
    flex: 1;
    width: 100%;
  }
  
  .left-panel {
    padding: 40px 20px;
    min-height: 40vh;
  }
  
  .right-panel {
    min-height: 60vh;
    padding: 20px 15px;
  }
}
</style>