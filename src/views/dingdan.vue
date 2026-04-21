<template>
  <div class="page">
    <PageHeader title="订单管理" :icon="Tickets" class="animate-fade-in-up" />

    <div class="animate-fade-in-up" :style="{ animationDelay: '0.08s' }">
      <el-tabs v-model="statusFilter" @tab-change="applyFilter">
        <el-tab-pane label="全部" name="all" />
        <el-tab-pane label="待处理" name="pending" />
        <el-tab-pane label="已确认" name="confirmed" />
        <el-tab-pane label="已发货" name="shipped" />
        <el-tab-pane label="已完成" name="completed" />
      </el-tabs>
    </div>

    <div class="animate-fade-in-up" :style="{ animationDelay: '0.15s' }">
      <DataTable :columns="columns" :data="filteredOrders" :loading="loading">
        <template #status="{ row }">
          <el-tag :type="statusType(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
        </template>
        <template #items="{ row }">
          <div class="items-list">
            <div v-for="item in row.items" :key="item.product_id" class="item-tag">
              <el-image v-if="item.image_url" :src="item.image_url" fit="cover" class="item-img" />
              {{ item.product_name }} x{{ item.quantity }}
            </div>
          </div>
        </template>
        <template #total_price="{ row }">
          <span class="price">¥{{ parseFloat(row.total_price || 0).toFixed(2) }}</span>
        </template>
        <template #actions="{ row }">
          <el-dropdown size="small" @command="(cmd) => updateStatus(row, cmd)">
            <el-button size="small" type="primary" plain>更新状态</el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="pending">设为待处理</el-dropdown-item>
                <el-dropdown-item command="confirmed">设为已确认</el-dropdown-item>
                <el-dropdown-item command="shipped">设为已发货</el-dropdown-item>
                <el-dropdown-item command="completed">设为已完成</el-dropdown-item>
                <el-dropdown-item divided command="cancelled" class="danger-item">取消订单</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button type="danger" size="small" @click="remove(row.id)">删除</el-button>
        </template>
      </DataTable>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Tickets } from '@element-plus/icons-vue'
import PageHeader from '../components/PageHeader.vue'
import DataTable from '../components/DataTable.vue'
import { getOrders, updateOrderStatus, deleteOrder } from '../api/modules/order.js'

const orders = ref([])
const loading = ref(false)
const statusFilter = ref('all')

const statusMap = {
  pending: { label: '待处理', type: 'warning' },
  confirmed: { label: '已确认', type: 'primary' },
  shipped: { label: '已发货', type: 'info' },
  completed: { label: '已完成', type: 'success' },
  cancelled: { label: '已取消', type: 'danger' }
}

const statusLabel = (s) => statusMap[s]?.label || s
const statusType = (s) => statusMap[s]?.type || 'info'

const filteredOrders = computed(() => {
  if (statusFilter.value === 'all') return orders.value
  return orders.value.filter(o => o.status === statusFilter.value)
})

const columns = [
  { prop: 'id', label: '订单ID', width: 80 },
  { prop: 'user_name', label: '用户', width: 120 },
  { prop: 'status', label: '状态', slot: 'status' },
  { prop: 'items', label: '商品', slot: 'items' },
  { prop: 'total_price', label: '金额', slot: 'total_price', width: 120 },
  {
    prop: 'created_at',
    label: '下单时间',
    formatter: (v) => v ? new Date(v).toLocaleString() : '-',
    width: 170
  }
]

const fetch = async () => {
  loading.value = true
  try {
    const res = await getOrders()
    orders.value = res.data || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const applyFilter = () => {
  // tabs 切换自动触发
}

const updateStatus = async (row, status) => {
  try {
    await updateOrderStatus(row.id, status)
    ElMessage.success('状态已更新')
    fetch()
  } catch (e) {
    ElMessage.error(e.response?.data?.message || '更新失败')
  }
}

const remove = async (id) => {
  try {
    await ElMessageBox.confirm('确定删除该订单？', '提示', { type: 'warning' })
    await deleteOrder(id)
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

.items-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-tag {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #475569;
}

.item-img {
  width: 28px;
  height: 28px;
  border-radius: 4px;
}

.price {
  font-weight: 700;
  color: #4f46e5;
}

.danger-item {
  color: #ef4444;
}
</style>
