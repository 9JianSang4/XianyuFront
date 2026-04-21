<template>
  <div class="page-header">
    <div class="title-wrap">
      <el-icon v-if="icon" :size="22"><component :is="icon" /></el-icon>
      <h2>{{ title }}</h2>
    </div>
    <div class="actions" v-if="$slots.default">
      <slot />
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  icon: { type: Object, default: null }
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(203, 213, 225, 0.4);
}

.title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.title-wrap h2 {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 600;
  color: #1e293b;
}

.title-wrap .el-icon {
  color: #4f46e5;
}
</style>
