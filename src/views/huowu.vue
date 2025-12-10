<template>
  <div class="admin-container">
    <div class="admin-section">
      <div class="section-header">
        <h2><el-icon><Box /></el-icon> 货物管理</h2>
        <el-button type="primary" @click="openProductDialog(null)" icon="Plus">添加货物</el-button>
      </div>
      <!-- 添加滚动容器 -->
      <div class="scrollable-content">
        <div v-loading="loading" class="product-grid">
          <el-card v-for="product in products" :key="product.id" class="product-item">
            <div class="grid-image-container">
              <el-image :src="product.image_url" fit="cover" class="product-thumbnail" :preview-src-list="[product.image_url]">
                <template #error>
                  <div class="image-error">
                    <el-icon><Picture /></el-icon>
                    <span>加载失败</span>
                  </div>
                </template>
              </el-image>
            </div>
            <div class="grid-product-info">
              <h3 class="product-name">{{ product.name }}</h3>
              <p class="product-price">¥{{ parseFloat(product.price || 0).toFixed(2) }}</p>
            </div>
            <el-button class="select-btn" size="small" type="success" @click="openProductDialog(product)" style="color:white">
              编辑货物
            </el-button>
          </el-card>
        </div>
      </div>
    </div>
    <el-dialog v-model="productDialogVisible" :title="currentProduct.id ? '修改货物' : '添加货物'">
      <el-form :model="currentProduct" label-width="100px">
        <el-form-item label="货物名称" prop="name" required>
          <el-input v-model="currentProduct.name" placeholder="请输入货物名称" />
        </el-form-item>
        <el-form-item label="价格" prop="price" required>
          <el-input-number v-model="currentProduct.price" :min="0.01" :precision="2" :step="0.1" controls-position="right" />
        </el-form-item>
        <!-- 图片上传区域 -->
        <el-form-item label="产品图片">
          <el-upload class="image-uploader" action="#" :show-file-list="false" :auto-upload="false" :on-change="handleImageChange">
            <el-image v-if="currentProduct.image_url || imagePreview" :src="imagePreview || currentProduct.image_url" class="uploaded-image" fit="cover" />
            <el-icon v-else class="image-uploader-icon"><Plus /></el-icon>
          </el-upload>
          <div class="upload-actions">
            <el-input v-model="currentProduct.image_url" placeholder="或输入图片URL" class="image-url-input" />
            <el-button v-if="currentProduct.image_url || imagePreview" type="danger" size="small" @click="removeImage" icon="Delete">移除</el-button>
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
const loading = ref(true);

const fetchProducts = async () => {
  try {
    loading.value = true;
    const response = await axios.get(`${API_BASE_URL}/api/products`);
    products.value = response.data.data || response.data;
  } catch (error) {
    ElMessage.error('获取货物列表失败: ' + error.message);
  } finally {
    loading.value = false;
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

const handleImageChange = (file) => {
  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (validTypes.includes(file.raw.type)) {
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.value = e.target.result;
    };
    reader.readAsDataURL(file.raw);
    imageFile.value = file.raw;
  } else {
    ElMessage.error('请上传有效的图片文件 (JPEG, PNG, GIF, WEBP)');
  }
};

const removeImage = () => {
  imagePreview.value = null;
  imageFile.value = null;
  currentProduct.image_url = '';
};

const uploadImage = async () => {
  try {
    const formData = new FormData();
    formData.append('image', imageFile.value);
    const response = await axios.post(`${API_BASE_URL}/api/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data.image_url;
  } catch (error) {
    ElMessage.error('图片上传失败: ' + error.message);
    return null;
  }
};

const saveProduct = async () => {
  let imageUrl = currentProduct.image_url;

  if (imageFile.value) {
    imageUrl = await uploadImage();
    if (!imageUrl) return;
  }

  // 校验 image_url 是否有效
  if (!imageUrl) {
    ElMessage.warning('请上传或输入有效的图片 URL');
    return;
  }

  const payload = {
    name: currentProduct.name,
    price: currentProduct.price,
    image_url: imageUrl
  };

  try {
    if (currentProduct.id) {
      // 更新货物
      const response = await axios.put(
        `${API_BASE_URL}/api/products/${currentProduct.id}`,
        payload
      );

      if (response.data.code !== 200) {
        throw new Error(response.data.message || '更新失败');
      }
    } else {
      // 添加货物
      const response = await axios.post(
        `${API_BASE_URL}/api/products`,
        payload
      );

      if (response.data.code !== 201) {
        throw new Error(response.data.message || '添加失败');
      }
    }

    ElMessage.success(currentProduct.id ? '货物更新成功' : '货物添加成功');
    productDialogVisible.value = false;
    fetchProducts();
  } catch (error) {
    ElMessage.error(error.message);
  }
};

onMounted(() => {
  fetchProducts();
});
</script>

<style scoped>
/* 滚动条美化 */
.scrollable-content::-webkit-scrollbar {
  width: 6px;
}

.scrollable-content::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.scrollable-content::-webkit-scrollbar-thumb {
  background: #2c4e92;
  border-radius: 4px;
}

.scrollable-content::-webkit-scrollbar-thumb:hover {
  background: #a8acb5;
}

.scrollable-content {
  max-height: 77vh; /* 设置滚动区域高度 */
  overflow-y: auto; /* 启用垂直滚动 */
  margin-top: 15px; /* 与标题区域的间距 */
  padding-right: 5px; /* 防止滚动条覆盖内容 */
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 25px;
  margin-top: 25px;
}

.product-item {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.07);
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.product-item:hover {
  transform: translateY(-5px) scale(1.02);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.12);
}

.grid-image-container {
  height: 180px;
  overflow: hidden;
  border-radius: 8px 8px 0 0;
  position: relative;
}

.grid-product-info {
  padding: 12px;
  text-align: center;
}

.product-name {
  margin: 8px 0;
  font-size: 1.1em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-price {
  font-weight: 700;
  color: #e6a23c;
  font-size: 1.2rem;
  position: relative;
  display: inline-block;
  padding: 0 10px;
}

.select-btn {
  width: 100%;
  margin-top: 8px;
  background-color: #51869e;
  border: none;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .product-grid {
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  }
}

/* 其他样式保持不变 */
.admin-container {
  padding: 20px;
  max-width: 100%;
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
</style>