<template>
  <div class="page">
    <PageHeader title="货物管理" :icon="Box" class="animate-fade-in-up">
      <el-button type="primary" @click="openDialog()"><el-icon><Plus /></el-icon>添加货物</el-button>
    </PageHeader>

    <div class="product-grid">
      <div
        v-for="(p, i) in products"
        :key="p.id"
        class="animate-fade-in-up"
        :style="{ animationDelay: (0.05 + i * 0.05) + 's' }"
      >
        <ProductCard :product="p" :show-cart="false">
          <template #default="{ product }">
            <el-button size="small" type="primary" @click="openDialog(product)">编辑</el-button>
          </template>
        </ProductCard>
      </div>
    </div>

    <el-dialog v-model="visible" :title="form.id ? '编辑货物' : '添加货物'" width="500px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称" required>
          <el-input v-model="form.name" placeholder="货物名称" />
        </el-form-item>
        <el-form-item label="价格" required>
          <el-input-number v-model="form.price" :min="0.01" :precision="2" :step="0.1" />
        </el-form-item>
        <el-form-item label="库存" required>
          <el-input-number v-model="form.stock" :min="0" :precision="0" :step="1" />
        </el-form-item>
        <el-form-item label="图片">
          <el-upload class="img-uploader" action="#" :auto-upload="false" :show-file-list="false" :on-change="onImgChange">
            <img v-if="preview || form.image_url" :src="preview || form.image_url" class="preview" />
            <div v-else class="placeholder"><el-icon :size="28"><Plus /></el-icon></div>
          </el-upload>
          <div class="img-actions">
            <el-input v-model="form.image_url" placeholder="或输入图片URL" />
            <el-button v-if="preview || form.image_url" type="danger" size="small" @click="clearImg"><el-icon><Delete /></el-icon></el-button>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Box, Plus, Delete } from '@element-plus/icons-vue'
import PageHeader from '../components/PageHeader.vue'
import ProductCard from '../components/ProductCard.vue'
import { getProducts, createProduct, updateProduct } from '../api/modules/product.js'
import { uploadImage } from '../api/modules/upload.js'

const products = ref([])
const loading = ref(false)
const visible = ref(false)
const preview = ref(null)
const imgFile = ref(null)

const form = reactive({ id: null, name: '', price: 0, stock: 0, image_url: '' })

const fetch = async () => {
  loading.value = true
  try {
    const res = await getProducts()
    products.value = res.data || []
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

const openDialog = (product) => {
  if (product) {
    Object.assign(form, { ...product, price: parseFloat(product.price), stock: product.stock || 0 })
  } else {
    Object.assign(form, { id: null, name: '', price: 0, stock: 0, image_url: '' })
  }
  preview.value = null
  imgFile.value = null
  visible.value = true
}

const onImgChange = (file) => {
  const ok = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.raw.type)
  if (!ok) { ElMessage.error('仅支持图片'); return false }
  if (file.raw.size > 2 * 1024 * 1024) { ElMessage.error('不超过2MB'); return false }
  preview.value = URL.createObjectURL(file.raw)
  imgFile.value = file.raw
  form.image_url = ''
}

const clearImg = () => {
  preview.value = null
  imgFile.value = null
  form.image_url = ''
}

const save = async () => {
  if (!form.name.trim()) { ElMessage.warning('请输入名称'); return }
  if (form.price <= 0) { ElMessage.warning('价格必须大于0'); return }

  let url = form.image_url
  if (imgFile.value) {
    try {
      const res = await uploadImage(imgFile.value)
      url = res.data?.url || res.data?.image_url
    } catch (e) { return }
  }

  const payload = { name: form.name, price: parseFloat(form.price.toFixed(2)), stock: form.stock, image_url: url }

  try {
    if (form.id) {
      await updateProduct(form.id, payload)
      ElMessage.success('更新成功')
    } else {
      await createProduct(payload)
      ElMessage.success('添加成功')
    }
    visible.value = false
    fetch()
  } catch (e) {
    console.error(e)
  }
}

onMounted(fetch)
</script>

<style scoped>
.page {
  max-width: 1200px;
  margin: 0 auto;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
}

.img-uploader {
  width: 160px;
  height: 160px;
  border: 1px dashed rgba(79, 70, 229, 0.25);
  border-radius: 12px;
  cursor: pointer;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(248, 250, 252, 0.6);
}

.img-uploader:hover {
  border-color: #4f46e5;
}

.preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.placeholder {
  color: #94a3b8;
}

.img-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
  align-items: center;
}
</style>
