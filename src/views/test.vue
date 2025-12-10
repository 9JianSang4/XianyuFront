<template>
  <div class="admin-container">
    <!-- 用户管理 -->
    <section class="admin-section">
      <h2><el-icon><User /></el-icon> 用户管理</h2>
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
            ></el-button>
            <el-tag v-else type="info">当前账号</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <!-- 货物管理 -->
    <section class="admin-section">
      <div class="section-header">
        <h2><el-icon><Box /></el-icon> 货物管理</h2>
        <el-button type="primary" @click="openProductDialog(null)" icon="Plus">添加货物</el-button>
      </div>

      <el-table :data="products" style="width: 100%" stripe>
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <!-- 图片列 -->
        <el-table-column label="图片" width="120">
          <template #default="scope">
            <el-image
                style="width: 80px; height: 80px"
                :src="scope.row.image_url"
                fit="cover"
                :preview-src-list="[scope.row.image_url]"
                :initial-index="0"
                preview-teleported
            >
              <template #error>
                <div class="image-error">
                  <el-icon><Picture /></el-icon>
                </div>
              </template>
            </el-image>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="名称"></el-table-column>
        <el-table-column prop="price" label="价格" width="120">
          <template #default="scope">
            ¥{{ parseFloat(scope.row.price || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button
                type="primary"
                size="small"
                @click="openProductDialog(scope.row)"
                icon="Edit"
            ></el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <!-- 订单管理 -->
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
                type="danger"
                size="small"
                @click="deleteOrder(scope.row.id)"
                icon="Delete"
            ></el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <!-- 货物添加/编辑弹窗 -->
    <el-dialog v-model="productDialogVisible" :title="currentProduct.id ? '修改货物' : '添加货物'">
      <el-form :model="currentProduct" label-width="100px">
        <el-form-item label="货物名称" prop="name" required>
          <el-input v-model="currentProduct.name" placeholder="请输入货物名称" />
        </el-form-item>
        <el-form-item label="价格" prop="price" required>
          <el-input-number
              v-model="currentProduct.price"
              :min="0.01"
              :precision="2"
              :step="0.1"
              controls-position="right"
          />
        </el-form-item>
        <!-- 图片上传区域 -->
        <el-form-item label="产品图片">
          <el-upload
              class="image-uploader"
              action="#"
              :show-file-list="false"
              :auto-upload="false"
              :on-change="handleImageChange"
          >
            <el-image
                v-if="currentProduct.image_url || imagePreview"
                :src="imagePreview || currentProduct.image_url"
                class="uploaded-image"
                fit="cover"
            />
            <el-icon v-else class="image-uploader-icon"><Plus /></el-icon>
          </el-upload>
          <div class="upload-actions">
            <el-input
                v-model="currentProduct.image_url"
                placeholder="或输入图片URL"
                class="image-url-input"
            />
            <el-button
                v-if="currentProduct.image_url || imagePreview"
                type="danger"
                size="small"
                @click="removeImage"
                icon="Delete"
            >移除</el-button>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="productDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveProduct">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import {
  ElMessage,
  ElMessageBox,
  ElIcon
} from 'element-plus';
import {
  User,
  Box,
  Tickets,
  Delete,
  Edit,
  Plus,
  Picture
} from '@element-plus/icons-vue';
import axios from 'axios';

// API基础URL
const API_BASE_URL = 'http://localhost:8080';

// 用户管理
const users = ref([]);
const currentAdminId = ref(localStorage.getItem('user_id'));

// 货物管理
const products = ref([]);
const productDialogVisible = ref(false);
const currentProduct = reactive({
  id: null,
  name: '',
  price: 0,
  image_url: ''
});
const imagePreview = ref(null);
const imageFile = ref(null);

// 订单管理
const orders = ref([]);

// ================= 用户管理方法 =================
const fetchUsers = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/users`);
    users.value = response.data;
  } catch (error) {
    ElMessage.error('获取用户列表失败: ' + error.message);
  }
};

const deleteUser = async (userId) => {
  try {
    await ElMessageBox.confirm('确定删除该用户? 此操作不可恢复', '警告', {
      type: 'warning',
      confirmButtonText: '确认删除',
      cancelButtonText: '取消'
    });

    await axios.delete(`${API_BASE_URL}/api/users/${userId}`);
    ElMessage.success('用户删除成功');
    fetchUsers();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除用户失败: ' + error.message);
    }
  }
};

// ================= 货物管理方法 =================
const fetchProducts = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/products`);
    products.value = response.data.data || response.data;
  } catch (error) {
    ElMessage.error('获取货物列表失败: ' + error.message);
  }
};

const openProductDialog = (product) => {
  if (product) {
    currentProduct.id = product.id;
    currentProduct.name = product.name;
    currentProduct.price = parseFloat(product.price);
    currentProduct.image_url = product.image_url || '';
  } else {
    currentProduct.id = null;
    currentProduct.name = '';
    currentProduct.price = 0;
    currentProduct.image_url = '';
  }

  imagePreview.value = null;
  imageFile.value = null;
  productDialogVisible.value = true;
};

// 处理图片选择
const handleImageChange = (file) => {
  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (!validTypes.includes(file.raw.type)) {
    ElMessage.error('只能上传图片文件 (JPEG, PNG, GIF, WebP)');
    return false;
  }

  const maxSize = 2 * 1024 * 1024;
  if (file.raw.size > maxSize) {
    ElMessage.error('图片大小不能超过2MB');
    return false;
  }

  imagePreview.value = URL.createObjectURL(file.raw);
  imageFile.value = file.raw;
  currentProduct.image_url = '';
};

// 移除图片
const removeImage = () => {
  currentProduct.image_url = '';
  imagePreview.value = null;
  imageFile.value = null;
};

// 上传图片到服务器
const uploadImage = async () => {
  if (!imageFile.value) return null;

  try {
    const formData = new FormData();
    formData.append('image', imageFile.value);

    const response = await axios.post(`${API_BASE_URL}/api/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    return response.data.url;
  } catch (error) {
    console.error('图片上传失败:', error);
    ElMessage.error('图片上传失败');
    return null;
  }
};

const saveProduct = async () => {
  try {
    // 验证必填字段
    if (!currentProduct.name.trim()) {
      ElMessage.warning('请输入货物名称');
      return;
    }

    if (currentProduct.price <= 0) {
      ElMessage.warning('价格必须大于0');
      return;
    }

    // 处理图片上传
    let imageUrl = currentProduct.image_url;
    if (imageFile.value) {
      imageUrl = await uploadImage();
      if (!imageUrl) return;
    }

    // 准备请求数据
    const payload = {
      name: currentProduct.name,
      price: currentProduct.price,
      image_url: imageUrl || null
    };

    if (currentProduct.id) {
      // 更新货物
      const response = await axios.put(
          `${API_BASE_URL}/api/products/${currentProduct.id}`,
          payload
      );

      if (response.data.code !== 200) {
        throw new Error(response.data.message || '更新失败');
      }

      ElMessage.success('货物更新成功');
    } else {
      // 添加货物
      const response = await axios.post(
          `${API_BASE_URL}/api/products`,
          payload
      );

      if (response.data.code !== 201) {
        throw new Error(response.data.message || '添加失败');
      }

      ElMessage.success('货物添加成功');
    }

    productDialogVisible.value = false;
    fetchProducts();
  } catch (error) {
    let errorMessage = '操作失败';

    if (error.response) {
      switch (error.response.status) {
        case 400:
          errorMessage = '请求数据不合法: ' + (error.response.data.message || '');
          break;
        case 409:
          errorMessage = '货物名称已存在';
          break;
        case 500:
          errorMessage = '服务器内部错误';
          break;
        default:
          errorMessage = `请求失败 (${error.response.status})`;
      }
    } else if (error.request) {
      errorMessage = '网络请求未响应';
    } else {
      errorMessage = error.message;
    }

    ElMessage.error(errorMessage);
    console.error('详细错误:', error);
  }
};

// ================= 订单管理方法 =================
const fetchOrders = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/orders`);
    orders.value = response.data.map((order, index) => ({
      ...order,
      id: order.id || order.order_id || index,
      created_at: new Date(order.created_at).toLocaleString()
    }));
  } catch (error) {
    ElMessage.error('获取订单列表失败: ' + error.message);
  }
};

const deleteOrder = async (orderId) => {
  try {
    await ElMessageBox.confirm('确定删除该订单?', '警告', {
      type: 'warning',
      confirmButtonText: '确认删除',
      cancelButtonText: '取消'
    });

    await axios.delete(`${API_BASE_URL}/api/orders/${orderId}`);
    ElMessage.success('订单删除成功');
    fetchOrders();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除订单失败: ' + error.message);
    }
  }
};

// 初始化数据
onMounted(() => {
  fetchUsers();
  fetchProducts();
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
