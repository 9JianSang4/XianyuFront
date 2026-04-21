<template>
  <div class="data-table-wrapper">
    <el-table :data="pagedData" style="width: 100%" v-loading="loading" stripe>
      <el-table-column
        v-for="col in columns"
        :key="col.prop"
        :prop="col.prop"
        :label="col.label"
        :width="col.width"
      >
        <template #default="scope" v-if="col.formatter || col.slot">
          <slot :name="col.prop" :row="scope.row" :$index="scope.$index">
            {{ col.formatter ? col.formatter(scope.row[col.prop], scope.row) : scope.row[col.prop] }}
          </slot>
        </template>
      </el-table-column>

      <el-table-column v-if="$slots.actions" label="操作" :width="actionWidth">
        <template #default="scope">
          <slot name="actions" :row="scope.row" :$index="scope.$index" />
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-if="pagination"
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[5, 10, 20, 50]"
      :total="data.length"
      layout="total, sizes, prev, pager, next, jumper"
      class="pagination"
    />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  columns: { type: Array, required: true },
  data: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  pagination: { type: Boolean, default: true },
  actionWidth: { type: [String, Number], default: 150 }
})

const currentPage = ref(1)
const pageSize = ref(10)

const pagedData = computed(() => {
  if (!props.pagination) return props.data
  const start = (currentPage.value - 1) * pageSize.value
  return props.data.slice(start, start + pageSize.value)
})
</script>

<style scoped>
.pagination {
  margin-top: 20px;
  justify-content: center;
}
</style>
