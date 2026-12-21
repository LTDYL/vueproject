<template>
  <div class="app-container">
    <header class="app-header">
      <router-link to="/" class="brand">表情包管理站</router-link>

      <!--
        Tag 标签 <el-tag>（用于展示实时总数和收藏数）
        官网出处：https://element-plus.org/zh-CN/component/tag.html
        用法：round 圆角胶囊外观；effect="plain" 朴素边框风；disable-transitions 关闭动画防闪烁
      -->
      <div class="header-stats">
        <el-tag type="info" effect="plain" round disable-transitions>
          共 {{ items.length }} 条
        </el-tag>
        <el-tag type="warning" effect="plain" round disable-transitions>
          收藏 {{ favoriteCount }}
        </el-tag>
      </div>
    </header>

    <router-view />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useStashStore } from './store/stash.js'

const store = useStashStore()
// 用 storeToRefs 解构 state 和 getters，才能保持响应式更新
const { items, favoriteCount } = storeToRefs(store)

// 生命周期 onMounted：应用启动后若本地无缓存数据，则请求 Mock 接口加载初始示例
onMounted(() => {
  store.loadSeedIfEmpty()
})
</script>

<style scoped>
.app-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 20px;
}
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #eee;
}
.brand {
  font-size: 20px;
  font-weight: bold;
  text-decoration: none;
  color: #303133;
}
.header-stats {
  display: flex;
  gap: 8px;
}
</style>
