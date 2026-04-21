<template>
  <div class="page">
    <PageHeader title="用户管理" :icon="User" class="animate-fade-in-up" />
    <div class="animate-fade-in-up" :style="{ animationDelay: '0.1s' }">
      <DataTable :columns="columns" :data="users" :loading="loading">
        <template #actions="{ row }">
          <el-button
            v-if="row.id !== currentId"
            type="danger"
            size="small"
            @click="remove(row.id)"
          >删除</el-button>
          <el-tag v-else type="info">当前</el-tag>
        </template>
      </DataTable>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { User } from '@element-plus/icons-vue'
import PageHeader from '../components/PageHeader.vue'
import DataTable from '../components/DataTable.vue'
import { getUsers, deleteUser } from '../api/modules/user.js'
import { useUserStore } from '../stores/user.js'

const userStore = useUserStore()
const users = ref([])
const loading = ref(false)
const currentId = ref(userStore.id)

const columns = [
  { prop: 'id', label: 'ID', width: 80 },
  { prop: 'name', label: '用户名' }
]

const fetch = async () => {
  loading.value = true
  try {
    const res = await getUsers()
    users.value = res.data || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const remove = async (id) => {
  try {
    await ElMessageBox.confirm('确定删除该用户？', '提示', { type: 'warning' })
    await deleteUser(id)
    ElMessage.success('删除成功')
    fetch()
  } catch (e) {
    if (e !== 'cancel') console.error(e)
  }
}

onMounted(fetch)
</script>

<style scoped>
.page {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
