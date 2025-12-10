<template>
  <router-view></router-view>
  <div class="top-navbar">
    <div class="navbar-left">
      <div class="logo">
        <img src="https://tse3-mm.cn.bing.net/th/id/OIP-C.960vYCjrAh0hSB6Xj-LeoQAAAA?rs=1&pid=ImgDetMain" alt="Logo" class="logo-img">
        <span class="system-name">电子咸鱼商城</span>
      </div>
    </div>
    <div class="navbar-right">
      <el-dropdown trigger="click">
        <div class="user-info">
          <img src="https://ts1.tc.mm.bing.net/th/id/R-C.b422119f70cb72b8aa8b8bb110a158aa?rik=KG32pBAeoLOmgA&riu=http%3a%2f%2fp1.qhimg.com%2ft01abf47db4d34661c5.png&ehk=W6Z8FyL0DV8x6oxTFDxIbS0yYGHOUYilufHsCQNfxgQ%3d&risl=&pid=ImgRaw&r=0" class="alvter" size="small" />
          <span class="username" >{{ userName }}</span>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="enterUserCenter()" >个人中心</el-dropdown-item>
            <el-dropdown-item>账户设置</el-dropdown-item>
            <el-dropdown-item divided @click="logout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
  <div class="main-container">
    <div class="sidebar">
      <el-menu default-active="1" class="menu" background-color="#f5f7fa" text-color="#333" active-text-color="#409eff"
        router>
        <el-menu-item index="/UserCenter">
          <el-icon style="color: white;">
            <User />
          </el-icon>
          <span style="color:white;">用户中心</span>
        </el-menu-item>

        <el-menu-item index="/order">
          <el-icon style="color: white;">
            <Document />
          </el-icon>
          <span style="color: white;">订单管理</span>
        </el-menu-item>
      </el-menu>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { User, Document } from '@element-plus/icons-vue'

const router = useRouter()
const userName = ref('')

const loadUserName = () => {
  try {
    // 假设登录时保存的用户信息键为 'user'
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
    } else {
      console.warn('未找到用户数据')
      userName.value = '未登录用户'
    }
  } catch (error) {
    console.error('解析用户数据失败:', error)
    userName.value = '数据错误'
  }
}

onMounted(() => {
  loadUserName()
})

const enterUserCenter =()=>{
  router.push({name:'UserCenter'});
}

const logout = () => {
  ElMessageBox.confirm('确定要退出登录吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 清除用户信息
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // 跳转到登录页
    router.push({ name: 'Login' });
    ElMessage.success('已退出登录');
    userName.value = ''
  }).catch(() => {
    // 取消操作
  });
}
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* 顶部导航栏样式 */
.top-navbar {
  height: 60px;
  background-color: #3d6777;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

.navbar-left {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-img {
  height: 40px;
  width: 40px;
  border-radius: 50%;
}

.alvter {
  height: 40px;
  width: 40px;
  border-radius: 50%;
}

.system-name {
  font-size: 1.2rem;
  font-weight: bold;
  color: #d4d3d3;
}

.navbar-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  gap: 8px;
}

.username {
  font-size: 1.2rem;
  font-style: oblique;
  color: #ffffff;
}

/* 主容器 */
.main-container {
  display:flex;
  flex-wrap: wrap;
  gap: 20px;
}

/* 左侧菜单栏样式 */
.sidebar {
  flex: 0 0 220px;
  background:linear-gradient(135deg, #3ac7c7 40%, #b4bbb1 );
  border-right: 0px;
  height: calc(100vh - 60px);
  position: fixed;
  top: 60px;
  left: 0;
  bottom: 0;
  overflow-y: auto;
  z-index: 100;
}

.menu {
  border-right: none;
  background-color:#3ac7c7;
}

.menu .el-menu-item {
  height: 50px;
  line-height: 50px;
  font-size: 16px;
  margin: 5px 5px 0px 5px;
  border-radius: 4px;
}

.menu .el-menu-item:hover {
  background-color: #7a7a7a2a !important;
}

.menu .el-menu-item.is-active {
  background-color: #4b9fa5 !important;
  border-left: 3px solid #000000;
}
</style>