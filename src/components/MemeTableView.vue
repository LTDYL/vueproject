<template>
  <div class="table-view">
    <!--
      表格视图的内部状态开关（用于直观验证 <KeepAlive> 缓存效果）：
      关掉“显示备注列”后切到卡片视图再切回来，开关状态依然被保留！
      Switch 开关官网出处：https://element-plus.org/zh-CN/component/switch.html
    -->
    <div class="table-toolbar">
      <span class="table-tip">表格管理视图（切换视图时会被 KeepAlive 缓存状态）</span>
      <el-switch v-model="showDesc" active-text="显示备注列" />
    </div>

    <!--
      Table 表格 <el-table> + <el-table-column>
      官网出处：https://element-plus.org/zh-CN/component/table.html
      用法：:data 绑定表格数组；#default="{ row }" 是作用域插槽，自定义每一行的图片/标签/按钮列
    -->
    <el-table :data="list" border stripe style="width: 100%">
      <el-table-column label="预览" width="90" align="center">
        <template #default="{ row }">
          <img :src="row.src" :alt="row.title" class="mini-thumb" @click="emit('open', row.id)" />
        </template>
      </el-table-column>

      <el-table-column prop="title" label="标题" min-width="130" />

      <el-table-column v-if="showDesc" prop="desc" label="备注" min-width="180" />

      <el-table-column label="标签" min-width="150">
        <template #default="{ row }">
          <div class="row-tags">
            <el-tag
              v-for="tag in row.tags"
              :key="tag"
              size="small"
              effect="plain"
              disable-transitions
              class="row-tag"
              @click="emit('select-tag', tag)"
            >
              {{ tag }}
            </el-tag>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="操作" width="190" align="center">
        <template #default="{ row }">
          <el-button
            link
            :type="row.isFavorite ? 'warning' : 'info'"
            size="small"
            @click="emit('toggle-favorite', row.id)"
          >
            {{ row.isFavorite ? '已收藏' : '收藏' }}
          </el-button>
          <el-button link type="success" size="small" @click="emit('download', row)">
            下载
          </el-button>
          <el-button link type="primary" size="small" @click="emit('open', row.id)">
            详情
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  list: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['open', 'toggle-favorite', 'select-tag', 'download'])

// 组件内部局部状态：切换视图时靠父组件的 <KeepAlive> 保持不重置
const showDesc = ref(true)
</script>

<style scoped>
.table-view {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.table-toolbar {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.table-tip {
  font-size: 13px;
  color: #6b7280;
}
.mini-thumb {
  width: 56px;
  height: 42px;
  object-fit: contain;
  background: #ffffff;
  border-radius: 6px;
  cursor: pointer;
  display: block;
  margin: 0 auto;
}
.row-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.row-tag {
  cursor: pointer;
}
</style>
