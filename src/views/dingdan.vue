<template>
  <section class="admin-section">
    <h2><el-icon><Tickets /></el-icon> 订单管理</h2>
    <el-table :data="orders" style="width: 100%" stripe>
      <el-table-column prop="id" label="订单ID" width="100"></el-table-column>
      <el-table-column prop="product_name" label="商品名称"></el-table-column>
      <el-table-column prop="quantity" label="数量" width="80"></el-table-column>
      <el-table-column prop="user_id" label="用户ID" width="120"></el-table-column>
      <el-table-column prop="created_at" label="下单时间"></el-table-column>
      <el-table-column label="操作" width="120">
        <template #default="scope">
          <el-button
            type="success"
            size="small"
            @click="deleteOrder(scope.row.id)"
          >处理订单</el-button>
        </template>
      </el-table-column>
    </el-table>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Tickets, Picture } from '@element-plus/icons-vue';
import axios from 'axios';

// API基础URL
const API_BASE_URL = 'http://localhost:8080';

const orders = ref([]);

const fetchOrders = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/orders`);
    console.log('获取到的订单数据:', response.data); // 打印数据以检查
    orders.value = response.data.map((order, index) => ({
      ...order,
      id: order.id || order.order_id || index,
      created_at: new Date(order.created_at).toLocaleString()
    }));

    // 打印每个订单的图片链接
    orders.value.forEach((order, index) => {
      console.log(`订单 ${index + 1} 的图片链接:`, order.image);
    });
  } catch (error) {
    ElMessage.error('获取订单列表失败: ' + error.message);
  }
};

const deleteOrder = async (orderId) => {
  try {
    await ElMessageBox.confirm('确定发送该订单上的货物?', '警告', {
      type: 'warning',
      confirmButtonText: '确认',
      cancelButtonText: '取消'
    });

    await axios.delete(`${API_BASE_URL}/api/orders/${orderId}`);
    ElMessage.success('商品发送成功');
    fetchOrders();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('商品发送失败: ' + error.message);
    }
  }
};

onMounted(() => {
  fetchOrders();
});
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
}

.image-error {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.image-error span {
  margin-left: 5px;
}
</style>