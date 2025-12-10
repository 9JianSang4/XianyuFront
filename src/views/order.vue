<template>
  <div class="container">
    <!-- 货物列表表格 -->
    <el-card class="product-card">
      <div class="header">
        <div class="header-content">
          <h2>货物列表</h2>
          <el-button type="primary" @click="showOrderModal" :disabled="!selectedProduct">
            查看当前订单
          </el-button>
        </div>
      </div>
      <div class="scrollable-content">
        <div v-loading="loading" class="product-grid">
          <el-card v-for="product in products" :key="product.id" class="product-item">
            <div class="grid-image-container">
              <el-image :src="product.image_url" fit="cover" class="product-thumbnail"
                :preview-src-list="[product.image_url]">
                <template #error>
                  <div class="image-error">
                    <el-icon>
                      <Picture />
                    </el-icon>
                    <span>加载失败</span>
                  </div>
                </template>
              </el-image>
            </div>

            <div class="grid-product-info">
              <h3 class="product-name">{{ product.name }}</h3>
              <p class="product-price">¥{{ product.price.toFixed(2) }}</p>
            </div>
            <el-button class="select-btn" size="small" type="success" @click="selectProduct(product)" style="color:white"
              :disabled="selectedProduct && selectedProduct.id === product.id">
              {{ selectedProduct && selectedProduct.id === product.id ? '已选择' : '选择货物' }}
            </el-button>
          </el-card>
        </div>
      </div>
    </el-card>

    <!-- 订单模态框 -->
    <el-dialog v-model="orderModalVisible" title="当前订单" width="800px" :close-on-click-modal="false">
      <div v-if="selectedProduct" class="order-details">
        <div class="product-display">
          <!-- 添加大图展示 -->
          <div class="product-image-container">
            <el-image :src="selectedProduct.image_url" fit="cover" class="product-image"
              :preview-src-list="[selectedProduct.image_url]">
              <template #error>
                <div class="image-error">
                  <el-icon>
                    <Picture />
                  </el-icon>
                  <span>图片加载失败</span>
                </div>
              </template>
            </el-image>
          </div>

          <div class="product-info">
            <h3>{{ selectedProduct.name }}</h3>
            <p>单价: ¥{{ selectedProduct.price.toFixed(2) }}</p>
          </div>
        </div>

        <div class="quantity-control">
          <label>数量:</label>
          <el-input-number v-model="orderQuantity" :min="1" :max="100" size="large" />
          <p class="hint">最大数量: 100</p>
        </div>

        <div class="order-summary">
          <p>小计: <span class="subtotal">¥{{ subtotal.toFixed(2) }}</span></p>
          <p class="total">总计: <span class="total-amount">¥{{ subtotal.toFixed(2) }}</span></p>
        </div>
      </div>
      <div v-else class="empty-order">
        <el-empty description="当前没有选择任何货物" />
      </div>

      <template #footer>
        <el-button @click="orderModalVisible = false">取消</el-button>
        <el-button type="primary" @click="submitOrder" :disabled="!selectedProduct || orderQuantity < 1">
          提交订单
        </el-button>
      </template>
    </el-dialog>

    <!-- 加盟合作模态框 -->
    <el-button class="join-button" style="color: aqua;" type="success" circle @click="showJoinModal = true">
      <el-icon >
        <Connection />
      </el-icon>
    </el-button>
    <el-dialog v-model="showJoinModal" title="加盟合作" width="500px" custom-class="join-dialog">
      <div class="join-content">
        <div class="join-section">
          <h3><el-icon>
              <Link />
            </el-icon> 加盟链接</h3>
          <el-link type="primary" href="https://www.imau.edu.cn" target="_blank">
            https://www.imau.edu.cn
          </el-link>
        </div>

        <div class="join-section">
          <h3><el-icon>
              <Phone />
            </el-icon> 联系电话</h3>
          <p class="contact-info">15147635299 (马经理)</p>
        </div>

        <div class="join-section">
          <h3><el-icon>
              <Message />
            </el-icon> 其他联系方式</h3>
          <p class="contact-info">邮箱：likedoyou@163.com</p>
          <p class="contact-info">微信：Mck</p>
        </div>
      </div>

      <template #footer>
        <el-button type="primary" @click="showJoinModal = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Picture, Loading } from '@element-plus/icons-vue'
import axios from 'axios'
import { Connection, Link, Phone, Message } from '@element-plus/icons-vue'

const API_BASE_URL = 'http://localhost:8080'
const showJoinModal = ref(false)

// 货物数据
const products = ref([])
const loading = ref(true)
const selectedProduct = ref(null)
const orderQuantity = ref(1)
const orderModalVisible = ref(false)

// 计算小计
const subtotal = computed(() => {
  if (!selectedProduct.value) return 0
  return parseFloat(selectedProduct.value.price) * orderQuantity.value
})

// 获取货物列表
const fetchProducts = async () => {
  try {
    loading.value = true

    // 实际API调用 - 修复点1：正确处理响应结构
    const response = await axios.get(`${API_BASE_URL}/api/products`)

    // 验证响应结构
    if (response.data && response.data.code === 200 && Array.isArray(response.data.data)) {
      // 修复点2：转换价格字符串为数字
      products.value = response.data.data.map(product => ({
        ...product,
        // 确保价格是数字类型
        price: parseFloat(product.price) || 0
      }))

      console.log("货物数据加载完成:", products.value)
    } else {
      throw new Error('API返回的数据格式无效')
    }
  } catch (error) {
    console.error('获取货物列表失败:', error)
    const errorMsg = error.response?.data?.message || error.message
    ElMessage.error(`获取货物列表失败: ${errorMsg}`)

    // 使用模拟数据作为备选（添加图片URL）
    products.value = [
      { id: 1, name: '笔记本电脑', price: 5999.99, image_url: 'https://via.placeholder.com/150' },
      { id: 2, name: '智能手机', price: 3999.50, image_url: 'https://via.placeholder.com/150' },
      { id: 3, name: '蓝牙耳机', price: 799.00, image_url: 'https://via.placeholder.com/150' }
    ].map(p => ({ ...p, price: parseFloat(p.price) }))

    ElMessage.warning('已使用模拟数据')
  } finally {
    loading.value = false
  }
}

// 选择货物
const selectProduct = (product) => {
  selectedProduct.value = product
  orderQuantity.value = 1 // 重置数量
  ElMessage.success(`已选择 ${product.name}`)
}

// 显示订单模态框
const showOrderModal = () => {
  if (!selectedProduct.value) {
    ElMessage.warning('请先选择货物')
    return
  }
  orderModalVisible.value = true
}

// 提交订单
const submitOrder = async () => {
  try {
    // 确认对话框
    await ElMessageBox.confirm(
      `确定要提交 ${orderQuantity.value} 件 ${selectedProduct.value.name} 的订单吗?`,
      '确认订单',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 准备订单数据 - 修复点3：确保价格是数字
    const orderData = {
      product_id: selectedProduct.value.id,
      quantity: orderQuantity.value,
      price: parseFloat(selectedProduct.value.price)
    }

    // 提交订单
    const response = await axios.post(`${API_BASE_URL}/api/orders`, orderData)

    if (response.status === 201 || (response.data && response.data.code === 201)) {
      ElMessage.success('订单提交成功！')
      // 重置选择
      selectedProduct.value = null
      orderModalVisible.value = false
    } else {
      throw new Error(response.data?.message || '订单提交失败')
    }

  } catch (error) {
    if (error !== 'cancel') {
      console.error('订单提交失败:', error)
      const errorMsg = error.response?.data?.message || error.message
      ElMessage.error(`订单提交失败: ${errorMsg}`)
    }
  }
}

// 组件挂载时获取货物数据
onMounted(() => {
  fetchProducts()
})
</script>

<style scoped>
/* 调整容器高度 */
.container {
  background-color:rgb(255, 255, 255); 
  max-width: 100%;
  max-height: 100%;
  margin: 63px 14px 10px 0px;
  /* 减小顶部外边距 */
}

.product-card {
  background:linear-gradient(135deg, #53bdcf 30%, #ffffff 100%);
  border-radius: 17px;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.08);
  border: none;
  margin-left: 18vh;
  overflow: hidden;
}

.header {
  margin-bottom: 25px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content h2 {
  font-size: 1.8rem;
  color: #ffffff;
  font-weight: 600;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
}

.order-button {
  background: linear-gradient(135deg, #642e2e 30%, #337ecc 0%);
  border: none;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(50, 50, 93, 0.11);
  transition: all 0.3s ease;
}

.order-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 7px 14px rgba(50, 50, 93, 0.1);
}

.scrollable-content {
    max-height: 77vh;
  /* 设置滚动区域高度 */
  overflow-y: auto;
  /* 启用垂直滚动 */
  margin-top: 15px;
  /* 与标题区域的间距 */
  padding-right: 5px;
  /* 防止滚动条覆盖内容 */
}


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
  border:none;
}

.join-button {
  position: fixed;
  bottom: 40px;
  right: 40px;
  width: 60px;
  height: 60px;
  font-size: 24px;
  z-index: 1000;
  border:none;
  background: linear-gradient(135deg, #3ac7c7, #b4bbb1);
  box-shadow: 0 4px 12px rgb(93, 147, 156);
  transition: all 0.3s ease;
}

.join-button:hover {
  transform: translateY(-5px) scale(1.1);
  box-shadow: 0 6px 16px rgba(103, 194, 58, 0.5);
}

/* 新增的加盟弹窗内容样式 */
.join-content {
  padding: 10px 20px;
}

.join-section {
  margin-bottom: 25px;
}

.join-section h3 {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #2c3e50;
  margin-bottom: 15px;
  padding-bottom: 8px;
  border-bottom: 1px solid #eee;
}

.contact-info {
  margin: 8px 0;
  font-size: 16px;
  color: #606266;
}

.join-dialog .el-dialog__header {
  background: linear-gradient(135deg, #f8f9fa, #e9ecef);
  border-bottom: 1px solid #eee;
}

.join-dialog .el-dialog__title {
  color: #2c3e50;
  font-weight: 600;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .product-grid {
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  }

  .header-content {
    flex-direction: column;
    align-items: flex-start;
  }

  .order-button {
    margin-left: 0;
    margin-top: 10px;
    width: 100%;
  }
}
</style>