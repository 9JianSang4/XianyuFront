<template>
  <div class="container">
    <div v-if="loading" class="loading">加载中...</div>
    <div v-else-if="error" class="error">{{ error }}</div>
    <div v-else class="user-card">
      <!-- 头像展示 -->
      <div class="avatar-container">
        <img 
          :src="avatar" 
          alt="用户头像" 
          class="avatar"
      </div>

      <!-- 用户信息 -->
      <div class="user-name">
          <span class="label">用户名：</span>
          <span class="value">{{ userName }}</span>
      </div>
      <div class="user-name">
        <span class="label">角色：</span>
        <span class="value">普通用户</span>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'

const userName = ref('')
const avatar = ref('https://ts1.tc.mm.bing.net/th/id/R-C.b422119f70cb72b8aa8b8bb110a158aa?rik=KG32pBAeoLOmgA&riu=http%3a%2f%2fp1.qhimg.com%2ft01abf47db4d34661c5.png&ehk=W6Z8FyL0DV8x6oxTFDxIbS0yYGHOUYilufHsCQNfxgQ%3d&risl=&pid=ImgRaw&r=0')
const loading = ref(true)
const error = ref('')
const loadUserData = () => {
  try {
    loading.value = true
    error.value = ''

    // 从 localStorage 获取用户数据
    const userData = localStorage.getItem('user')
    
    if (userData) {
      const user = JSON.parse(userData)
      
      // 确保用户对象有 name 属性
      if (user && user.name) {
        userName.value = user.name
      } else {
        console.warn('用户数据缺少 name 属性:', user)
        userName.value = '未命名用户'
      }
    loading.value = false
  } 
}  catch (err) {
    console.error('解析用户数据失败:', err)
    error.value = '加载用户信息失败: ' + err.message
    loading.value = false
  }
}

onMounted(() => {
  loadUserData()
})

</script>

<style scoped>

.container {
  width: 50%;
  display: flex;
  margin: 70px 10px 10px 330px;
  justify-content: flex-end;
}

.user-card {
  display: flex;
  margin:50px 3px 10px 20px;
  flex-direction: column; 
  align-items: center; 
  background:linear-gradient(135deg, #53bdcf 30%, #ffffff 100%);
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 30px;
  max-width: 600px;
  width: 100%; /* 占满可用宽度 */
}

.avatar-container {
  margin-bottom: 20px;
}

.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  background-color: #f0f2f5;
  border: 2px solid #ebeef5;
}


.user-name {
  display: flex;
  flex-direction: column; /* 用户名垂直排列 */
  align-items: center; /* 水平居中 */
  margin-top: 10px;
}

.label {
  font-weight: bold;
  color: #606266;
  margin-bottom: 5px;
}

.value {
  color: #303133;
  margin-right: 15px;
}

.toggle-btn {
  background: #409eff;
  color: white;
  border: none;
  padding: 5px 10px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: background 0.3s;
}

.toggle-btn:hover {
  background: #66b1ff;
}

.loading, .error {
  text-align: center;
  font-size: 18px;
  padding: 40px;
}
</style>