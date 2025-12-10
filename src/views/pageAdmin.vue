<template>
  <div class="common-layout">
    <el-container>
      <el-header class="header">
        <div class="logo">
          <img src="https://tse3-mm.cn.bing.net/th/id/OIP-C.960vYCjrAh0hSB6Xj-LeoQAAAA?rs=1&pid=ImgDetMain" alt="Logo" class="logo-img">
          <span class="logo-text">电子咸鱼商城</span>
        </div>
        <div align="right">
          <el-dropdown>
            <span class="el-dropdown-link">
              <div class="demo-type">
                <el-avatar img src="https://img.tukuppt.com/png_preview/00/17/38/KULV7Ua2R6.jpg!/fw/780"></el-avatar>
              </div>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-container>
        <el-aside width="200px" class="aside" height="100%">
          <el-menu :default-active="activeIndex" class="el-menu-vertical-demo" background-color="#308ca0"
            text-color="#fff" active-text-color="#ffd04b">
            <el-menu-item index="1" @click="goPage('huowu')">
              <el-icon><icon-menu /></el-icon>
              <span>货物管理</span>
            </el-menu-item>
            <el-menu-item index="2" @click="goPage('dingdan')">
              <el-icon><icon-menu /></el-icon>
              <span>订单管理</span>
            </el-menu-item>
            <el-menu-item index="3" @click="goPage('yonghu')">
              <el-icon><icon-menu /></el-icon>
              <span>用户管理</span>
            </el-menu-item>
          </el-menu>
        </el-aside>
         <el-main>
           <router-view></router-view>
         </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessageBox, ElMessage } from 'element-plus';

const router = useRouter();
const activeIndex = ref('1');

// 退出登录功能
const logout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    router.push('/login');
    ElMessage.success('退出登录成功');
  }).catch(() => {
    // 用户取消操作
  });
};

</script>
<script>
export default {
  methods: {
    goPage(path) {
      this.$router.push({ path });
    }
  }
};

</script>

<style scoped>

.el-aside {
  background:linear-gradient(135deg, #3ac7c7 40%, #b4bbb1 );
  width: 200px !important;
  min-height: 100vh !important;
  display: block !important;
  position: relative !important; /* 确保定位正常 */
  z-index: 10 !important;
}

/* 重置菜单样式 */
.el-menu {
  background-color: transparent !important; /* 让侧边栏背景色透出 */
}

.header {
  background-color: #308ca0;
  display: flex; /* 使用 flexbox 布局 */
  justify-content: space-between; /* 两端对齐 */
  align-items: center; /* 垂直居中对齐 */
  height: 60px; /* 设置 header 的高度 */
  padding: 0 20px; /* 设置左右内边距 */
}

.logo {
  display: flex; /* 使用 flexbox 布局 */
  align-items: center; /* 垂直居中对齐 */
  gap: 10px;
}

.logo-img {
  height: 40px;
  width: 40px;
  border-radius: 50%;
}
.logo-text {
  font-size: 1.2rem;
  font-weight: bold;
  color: #d4d3d3;
}

.admin-dropdown {
  display: flex; /* 使用 flexbox 布局 */
  align-items: center; /* 垂直居中对齐 */
}
</style>