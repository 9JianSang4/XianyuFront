<template>
  <div class="avatar-upload">
    <el-upload
      class="uploader"
      :action="action"
      :headers="headers"
      :show-file-list="false"
      :on-success="onSuccess"
      :on-error="onError"
      :before-upload="beforeUpload"
    >
      <img v-if="modelValue" :src="modelValue" class="avatar" />
      <div v-else class="placeholder">
        <el-icon :size="32"><User /></el-icon>
      </div>
      <div class="overlay">
        <el-icon :size="18"><Camera /></el-icon>
        <span>更换</span>
      </div>
    </el-upload>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { User, Camera } from '@element-plus/icons-vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  action: { type: String, default: 'http://localhost:8080/api/upload' }
})

const emit = defineEmits(['update:modelValue', 'success', 'error'])

const headers = computed(() => ({
  Authorization: `Bearer ${localStorage.getItem('token') || ''}`
}))

const onSuccess = (res) => {
  const url = res.url || res.image_url
  if (url) {
    emit('update:modelValue', url)
    emit('success', url)
  } else {
    emit('error', new Error('上传失败'))
  }
}

const onError = () => {
  emit('error', new Error('上传失败'))
}

const beforeUpload = (file) => {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isJpgOrPng) {
    import('element-plus').then(({ ElMessage }) => ElMessage.error('只支持 JPG/PNG'))
    return false
  }
  if (!isLt2M) {
    import('element-plus').then(({ ElMessage }) => ElMessage.error('图片不超过 2MB'))
    return false
  }
  return true
}
</script>

<style scoped>
.avatar-upload {
  display: inline-block;
}

.uploader {
  position: relative;
  cursor: pointer;
}

.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid rgba(79, 70, 229, 0.15);
  box-shadow: 0 4px 16px rgba(79, 70, 229, 0.1);
  transition: all 0.3s ease;
}

.placeholder {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: rgba(79, 70, 229, 0.06);
  border: 3px solid rgba(79, 70, 229, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4f46e5;
}

.overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 12px;
  gap: 4px;
  opacity: 0;
  transition: all 0.3s ease;
}

.uploader:hover .overlay {
  opacity: 1;
}

.uploader:hover .avatar {
  box-shadow: 0 4px 24px rgba(79, 70, 229, 0.2);
}
</style>
