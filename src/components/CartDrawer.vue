<template>
  <el-drawer v-model="visible" title="购物车" size="380px" :with-header="true" class="cart-drawer">
    <div v-if="items.length === 0" class="empty">
      <el-empty description="购物车是空的" />
    </div>
    <div v-else class="cart-body">
      <div v-for="item in items" :key="item.product_id" class="cart-item">
        <el-image :src="item.image_url || item.product_image_url" fit="cover" class="item-img">
          <template #error>
            <div class="img-error"><el-icon><Picture /></el-icon></div>
          </template>
        </el-image>
        <div class="item-info">
          <div class="item-name">{{ item.product_name }}</div>
          <div class="item-price">¥{{ parseFloat(item.unit_price || item.product_price || 0).toFixed(2) }}</div>
        </div>
        <div class="item-ctrl">
          <el-input-number
            v-model="item.quantity"
            :min="1"
            :max="item.product_stock"
            :disabled="updating"
            size="small"
            @change="(val) => onQuantityChange(item, val)"
          />
          <el-button type="danger" link size="small" @click="remove(item.product_id)">
            <el-icon><Delete /></el-icon>
          </el-button>
        </div>
      </div>
    </div>

    <template #footer>
      <div v-if="items.length > 0" class="cart-footer">
        <div class="total">合计: <span class="amount">¥{{ total.toFixed(2) }}</span></div>
        <el-button type="primary" size="large" :loading="checkingOut" @click="checkout" class="checkout-btn">
          去结算
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Picture, Delete } from '@element-plus/icons-vue'
import { getCart, updateCartItem, removeFromCart, checkoutCart } from '../api/modules/cart.js'

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue', 'checkout'])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const items = ref([])
const loading = ref(false)
const updating = ref(false)
const checkingOut = ref(false)

const total = computed(() =>
  items.value.reduce((sum, item) => {
    const price = parseFloat(item.unit_price || item.product_price || 0)
    return sum + price * item.quantity
  }, 0)
)

const load = async () => {
  loading.value = true
  try {
    const res = await getCart()
    items.value = res.data || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

watch(visible, (val) => { if (val) load() })

const onQuantityChange = async (item, val) => {
  if (!val) return
  updating.value = true
  try {
    await updateCartItem(item.product_id, val)
    ElMessage.success('数量已更新')
  } catch (e) {
    ElMessage.error(e.response?.data?.message || '更新失败')
    load()
  } finally {
    updating.value = false
  }
}

const remove = async (productId) => {
  try {
    await removeFromCart(productId)
    items.value = items.value.filter(i => i.product_id !== productId)
    ElMessage.success('已移除')
  } catch (e) {
    ElMessage.error(e.response?.data?.message || '移除失败')
  }
}

const checkout = async () => {
  checkingOut.value = true
  try {
    const res = await checkoutCart()
    ElMessage.success('订单创建成功')
    items.value = []
    visible.value = false
    emit('checkout', res.data?.data)
  } catch (e) {
    ElMessage.error(e.response?.data?.message || '结算失败')
  } finally {
    checkingOut.value = false
  }
}
</script>

<style scoped>
.cart-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cart-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(248, 250, 252, 0.8);
  border-radius: 12px;
}

.item-img {
  width: 64px;
  height: 64px;
  border-radius: 10px;
  flex-shrink: 0;
  overflow: hidden;
}

.img-error {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f1f5f9;
  color: #94a3b8;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-size: 14px;
  color: #1e293b;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-price {
  font-size: 13px;
  color: #4f46e5;
  font-weight: 700;
  margin-top: 4px;
}

.item-ctrl {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.cart-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid rgba(0,0,0,0.05);
}

.total {
  font-size: 14px;
  color: #475569;
}

.amount {
  font-size: 1.3rem;
  font-weight: 700;
  color: #4f46e5;
}

.checkout-btn {
  width: 120px;
  height: 42px;
  border-radius: 10px;
}
</style>
