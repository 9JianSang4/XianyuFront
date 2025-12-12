<template>
  <section class="admin-section">
    <h2>
      <el-icon>
        <User />
      </el-icon> 用户管理
    </h2>
    <el-table :data="users" style="width: 100%" stripe>
      <el-table-column prop="id" label="ID" width="80"></el-table-column>
      <el-table-column prop="name" label="用户名"></el-table-column>
      <el-table-column label="操作" width="120">
        <template #default="scope">
          <el-button 
            v-if="scope.row.id !== currentAdminId" 
            type="danger" 
            size="small"
            @click="deleteUser(scope.row.id)" 
            icon="Delete"
          >
          </el-button>
          <el-tag v-else type="info">当前账号</el-tag>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 添加分页组件 -->
    <el-pagination
      v-model:current-page="pagination.currentPage"
      v-model:page-size="pagination.pageSize"
      :page-sizes="[5, 10, 20, 50]"
      :total="pagination.total"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      style="margin-top: 20px; justify-content: center;"
    />
  </section>
</template>

<script lang="ts" setup>
import type { TabsInstance } from 'element-plus'
const tabPosition = ref<TabsInstance['tabPosition']>('left')
import { ref, reactive, onMounted } from 'vue'
import {
  ElMessage,
  ElMessageBox,
  ElIcon
} from 'element-plus'
import {
  User,
  Box,
  Tickets,
  Delete,
  Edit,
  Plus
} from '@element-plus/icons-vue'
import axios from 'axios'

// API基础URL
const API_BASE_URL = 'http://localhost:8080'

// 用户管理
const users = ref([])
const currentAdminId = ref(localStorage.getItem('user_id'))

// 分页相关数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const fetchUsers = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/users`)
    const filteredUsers = response.data.filter((user: any) => user.id !== 11)
    pagination.total = filteredUsers.length
    
    // 前端分页实现
    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    users.value = filteredUsers.slice(start, end)
  } catch (error: any) {
    ElMessage.error('获取用户列表失败: ' + error.message)
  }
}

const deleteUser = async (userId: number) => {
  try {
    await ElMessageBox.confirm('确定删除该用户? 此操作不可恢复', '警告', {
      type: 'warning',
      confirmButtonText: '确认删除',
      cancelButtonText: '取消'
    })

    await axios.delete(`${API_BASE_URL}/api/users/${userId}`)
    ElMessage.success('用户删除成功')
    fetchUsers()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除用户失败: ' + error.message)
    }
  }
}

// 分页相关方法
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  pagination.currentPage = 1
  fetchUsers()
}

const handleCurrentChange = (val: number) => {
  pagination.currentPage = val
  fetchUsers()
}

onMounted(() => {
  fetchUsers()
})
</script>

<style scoped>
.admin-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.admin-section {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  padding: 25px;
  transition: all 0.3s ease;
}

.admin-section:hover {
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #2c3e50;
  font-size: 1.4em;
  padding-bottom: 12px;
  margin-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.el-table {
  margin-top: 15px;
  border-radius: 6px;
  overflow: hidden;
}

/* 图片上传样式 */
.image-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 180px;
  height: 180px;
  transition: all 0.3s ease;
  background-color: #fafafa;
}

.image-uploader:hover {
  border-color: #409eff;
  background-color: #f5f7fa;
}

.image-uploader-icon {
  font-size: 32px;
  color: #8c939d;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.uploaded-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-actions {
  margin-top: 15px;
  display: flex;
  gap: 10px;
  align-items: center;
}

.image-url-input {
  flex: 1;
}

.image-error {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  color: #909399;
}

.image-error .el-icon {
  font-size: 28px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .admin-container {
    padding: 10px;
  }

  .admin-section {
    padding: 15px;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .image-uploader {
    width: 150px;
    height: 150px;
  }
}
</style>