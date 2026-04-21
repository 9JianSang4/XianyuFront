<template>
  <div class="profile-page">
    <!-- 头部卡片 -->
    <div class="profile-header">
      <AvatarUpload v-model="avatar" @success="onAvatarSuccess" />
      <h2>{{ userStore.name }}</h2>
      <el-tag :type="userStore.isAdmin ? 'primary' : 'success'" size="large" round>
        {{ userStore.isAdmin ? '管理员' : '普通用户' }}
      </el-tag>
    </div>

    <!-- Tab 内容 -->
    <div class="profile-body">
      <el-tabs v-model="activeTab">
        <!-- 基本信息 -->
        <el-tab-pane label="基本信息" name="info">
          <div class="info-grid">
            <div class="info-item">
              <div class="info-label">用户名</div>
              <div class="info-value">{{ userStore.name }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">角色</div>
              <div class="info-value">{{ userStore.isAdmin ? '管理员' : '普通用户' }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">用户ID</div>
              <div class="info-value">{{ userStore.id }}</div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 我的订单（仅普通用户） -->
        <el-tab-pane v-if="!userStore.isAdmin" label="我的订单" name="orders">
          <div v-if="orderLoading" class="loading-wrap">
            <el-skeleton :rows="3" animated />
          </div>
          <div v-else-if="orders.length === 0" class="empty-wrap">
            <el-empty description="暂无订单" />
          </div>
          <div v-else class="order-list">
            <div v-for="order in orders" :key="order.id" class="order-card">
              <div class="order-header">
                <span class="order-id">订单 #{{ order.id }}</span>
                <el-tag :type="statusType(order.status)" size="small">{{ statusLabel(order.status) }}</el-tag>
              </div>
              <div class="order-items">
                <div v-for="item in order.items" :key="item.product_id" class="order-item-row">
                  <el-image v-if="item.image_url" :src="item.image_url" fit="cover" class="order-item-img" />
                  <div class="order-item-info">
                    <div class="order-item-name">{{ item.product_name }}</div>
                    <div class="order-item-meta">¥{{ parseFloat(item.unit_price || 0).toFixed(2) }} x {{ item.quantity }}</div>
                  </div>
                </div>
              </div>
              <div class="order-footer">
                <span class="order-time">{{ order.created_at ? new Date(order.created_at).toLocaleString() : '' }}</span>
                <span class="order-total">合计: ¥{{ parseFloat(order.total_price || 0).toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 修改密码 -->
        <el-tab-pane label="修改密码" name="password">
          <el-form ref="pwdRef" :model="pwdForm" :rules="pwdRules" label-position="top" class="pwd-form">
            <el-form-item label="原密码" prop="oldPassword">
              <el-input v-model="pwdForm.oldPassword" type="password" placeholder="请输入原密码" show-password />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input v-model="pwdForm.newPassword" type="password" placeholder="至少6位" show-password />
            </el-form-item>
            <el-form-item label="确认新密码" prop="confirmPassword">
              <el-input v-model="pwdForm.confirmPassword" type="password" placeholder="再次输入" show-password />
            </el-form-item>
            <el-button type="primary" :loading="loading" @click="changePwd" class="submit-btn">确认修改</el-button>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user.js'
import { changePassword } from '../api/modules/auth.js'
import { getOrders } from '../api/modules/order.js'
import AvatarUpload from '../components/AvatarUpload.vue'

const userStore = useUserStore()
const activeTab = ref('info')
const avatar = ref(userStore.avatar)
const loading = ref(false)
const pwdRef = ref()

const orders = ref([])
const orderLoading = ref(false)

const statusMap = {
  pending: { label: '待处理', type: 'warning' },
  confirmed: { label: '已确认', type: 'primary' },
  shipped: { label: '已发货', type: 'info' },
  completed: { label: '已完成', type: 'success' },
  cancelled: { label: '已取消', type: 'danger' }
}

const statusLabel = (s) => statusMap[s]?.label || s
const statusType = (s) => statusMap[s]?.type || 'info'

const pwdForm = reactive({ oldPassword: '', newPassword: '', confirmPassword: '' })

const pwdRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [{ required: true, message: '请输入新密码', trigger: 'blur' }, { min: 6, message: '至少6位', trigger: 'blur' }],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: (rule, val, cb) => val === pwdForm.newPassword ? cb() : cb(new Error('两次密码不一致')), trigger: 'blur' }
  ]
}

const onAvatarSuccess = (url) => {
  userStore.updateAvatar(url)
  ElMessage.success('头像更新成功')
}

const changePwd = async () => {
  const ok = await pwdRef.value?.validate().catch(() => false)
  if (!ok) return
  loading.value = true
  try {
    await changePassword(pwdForm.oldPassword, pwdForm.newPassword)
    ElMessage.success('密码修改成功')
    pwdForm.oldPassword = ''
    pwdForm.newPassword = ''
    pwdForm.confirmPassword = ''
    activeTab.value = 'info'
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const loadOrders = async () => {
  if (userStore.isAdmin) return
  orderLoading.value = true
  try {
    const res = await getOrders()
    orders.value = res.data || []
  } catch (e) {
    console.error(e)
  } finally {
    orderLoading.value = false
  }
}

watch(activeTab, (val) => {
  if (val === 'orders') loadOrders()
})

onMounted(() => {
  if (activeTab.value === 'orders') loadOrders()
})
</script>

<style scoped>
.profile-page {
  max-width: 700px;
  margin: 0 auto;
}

.profile-header {
  text-align: center;
  padding: 36px;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.07);
  margin-bottom: 20px;
}

.profile-header h2 {
  margin: 16px 0 10px;
  font-size: 1.4rem;
  color: #1e293b;
}

.profile-body {
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.07);
  padding: 24px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
}

.info-item {
  padding: 16px;
  background: rgba(248, 250, 252, 0.8);
  border-radius: 12px;
}

.info-label {
  font-size: 13px;
  color: #94a3b8;
  margin-bottom: 6px;
}

.info-value {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

.pwd-form {
  max-width: 400px;
  margin: 0 auto;
}

.submit-btn {
  width: 100%;
  height: 44px;
}

.loading-wrap, .empty-wrap {
  padding: 20px 0;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-card {
  background: rgba(248, 250, 252, 0.8);
  border-radius: 14px;
  padding: 16px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(0,0,0,0.04);
}

.order-id {
  font-weight: 600;
  color: #1e293b;
}

.order-items {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 12px;
}

.order-item-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.order-item-img {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  flex-shrink: 0;
}

.order-item-info {
  flex: 1;
}

.order-item-name {
  font-size: 14px;
  color: #1e293b;
  font-weight: 500;
}

.order-item-meta {
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  border-top: 1px solid rgba(0,0,0,0.04);
}

.order-time {
  font-size: 12px;
  color: #94a3b8;
}

.order-total {
  font-size: 14px;
  font-weight: 700;
  color: #4f46e5;
}
</style>
