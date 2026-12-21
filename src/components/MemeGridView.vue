<template>
  <div class="card-grid">
    <MemeCard
      v-for="item in list"
      :key="item.id"
      :item="item"
      @open="emit('open', $event)"
      @toggle-favorite="emit('toggle-favorite', $event)"
      @select-tag="emit('select-tag', $event)"
    >
      <!-- 使用作用域插槽 #actions 自定义卡片底部操作区 -->
      <template #actions="{ item: cardItem }">
        <!--
          链接按钮 <el-button link>
          官网出处：https://element-plus.org/zh-CN/component/button.html#链接按钮
        -->
        <el-button link type="success" size="small" @click="emit('download', cardItem)">
          下载
        </el-button>
        <el-button link type="primary" size="small" @click="emit('open', cardItem.id)">
          查看详情
        </el-button>
      </template>
    </MemeCard>
  </div>
</template>

<script setup>
import MemeCard from './MemeCard.vue'

defineProps({
  list: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['open', 'toggle-favorite', 'select-tag', 'download'])
</script>

<style scoped>
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}
</style>
