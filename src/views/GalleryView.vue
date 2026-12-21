<template>
  <div class="gallery-page">
    <!-- 顶部检索工具栏 -->
    <div class="toolbar">
      <!--
        1. 搜索框 <el-input> + 图标 <el-icon>
        官网出处：
        - Input 输入框：https://element-plus.org/zh-CN/component/input.html
        - Icon 图标：https://element-plus.org/zh-CN/component/icon.html
        用法：clearable 显示一键清空叉号；#prefix 插槽在输入框左侧放放大镜图标
      -->
      <el-input
        v-model.trim="keyword"
        placeholder="搜标题、备注或标签（如：报错、游戏、期末）..."
        clearable
        class="search-input"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <!--
        多选框 <el-checkbox>（切换“只看收藏”过滤）
        官网出处：https://element-plus.org/zh-CN/component/checkbox.html
        用法：border 显示带外边框的按钮式勾选框
      -->
      <el-checkbox v-model="onlyFavorite" border>只看收藏</el-checkbox>

      <!--
        按钮组 <el-button-group>（切换动态组件：卡片视图 / 表格视图）
        官网出处：https://element-plus.org/zh-CN/component/button.html#按钮组
      -->
      <el-button-group>
        <el-button
          :type="currentView === MemeGridView ? 'primary' : 'default'"
          @click="currentView = MemeGridView"
        >
          卡片视图
        </el-button>
        <el-button
          :type="currentView === MemeTableView ? 'primary' : 'default'"
          @click="currentView = MemeTableView"
        >
          表格视图
        </el-button>
      </el-button-group>

      <!--
        按钮 <el-button>（打开添加表情包弹窗 / 一键还原内置示例）
        官网出处：https://element-plus.org/zh-CN/component/button.html
      -->
      <el-button type="primary" @click="uploadVisible = true">+ 添加表情包</el-button>
      <el-button @click="handleReset">恢复示例</el-button>
    </div>

    <!--
      2. 可选中标签 <el-check-tag>（点击可切换选中/取消态）
      官网出处：https://element-plus.org/zh-CN/component/tag.html#可选中的标签
      用法：:checked 控制是否高亮，@change 监听点击切换
    -->
    <div class="tag-bar">
      <el-check-tag :checked="selectedTag === ''" @change="selectedTag = ''">
        全部
      </el-check-tag>
      <el-check-tag
        v-for="tag in allTags"
        :key="tag"
        :checked="selectedTag === tag"
        @change="selectedTag = selectedTag === tag ? '' : tag"
      >
        # {{ tag }}
      </el-check-tag>
    </div>

    <!--
      3. 空状态 <el-empty> + 按钮 <el-button>
      官网出处：
      - Empty 空状态：https://element-plus.org/zh-CN/component/empty.html
      - Button 按钮：https://element-plus.org/zh-CN/component/button.html
      用法：description 是提示文字，默认插槽里放操作按钮
    -->
    <el-empty v-if="filteredList.length === 0" description="没有找到匹配的表情包">
      <el-button type="primary" @click="clearFilters">清空筛选</el-button>
    </el-empty>

    <!--
      4. 动态组件 <component :is> + <KeepAlive>（与课堂 component_foundation 写法一致）
      在“卡片视图”和“表格视图”之间切换，且保留组件内部状态（例如表格里的“显示备注列”开关）
    -->
    <KeepAlive v-else>
      <component
        :is="currentView"
        :list="filteredList"
        @open="openDetail"
        @toggle-favorite="store.toggleFavorite"
        @select-tag="selectedTag = $event"
        @download="downloadMeme"
      />
    </KeepAlive>

    <!-- 上传/粘贴表情包弹窗子组件（v-model 控制显隐） -->
    <UploadDialog v-model="uploadVisible" @submitted="handleAdd" />
  </div>
</template>

<script setup>
import { computed, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
// ElMessage 全局轻提示，官网出处：https://element-plus.org/zh-CN/component/message.html
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { useStashStore } from '../store/stash.js'
import MemeGridView from '../components/MemeGridView.vue'
import MemeTableView from '../components/MemeTableView.vue'
import UploadDialog from '../components/UploadDialog.vue'

const router = useRouter()
const store = useStashStore()
// 数据从全局 Pinia Store 读取，与 App.vue 和 ItemDetailView.vue 共享同一份状态
const { items, allTags } = storeToRefs(store)

const keyword = ref('')
const selectedTag = ref('')
const onlyFavorite = ref(false)
const uploadVisible = ref(false)
// 使用 shallowRef 保存当前激活的视图组件（与课堂 component_foundation 一致）
const currentView = shallowRef(MemeGridView)

// 核心检索逻辑：关键词 + 标签 + 只看收藏 实时联动过滤
const filteredList = computed(() => {
  const q = keyword.value.toLowerCase()
  return items.value.filter((item) => {
    if (onlyFavorite.value && !item.isFavorite) return false
    if (selectedTag.value && !item.tags.includes(selectedTag.value)) return false
    if (!q) return true
    return (
      item.title.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.tags.some((t) => t.toLowerCase().includes(q))
    )
  })
})

const openDetail = (id) => {
  router.push(`/item/${id}`)
}

const downloadMeme = (item) => {
  const link = document.createElement('a')
  link.href = item.src
  link.download = `${item.title || 'meme'}`
  link.click()
  ElMessage.success(`已开始下载「${item.title}」`)
}

const clearFilters = () => {
  keyword.value = ''
  selectedTag.value = ''
  onlyFavorite.value = false
}

const handleAdd = (newMeme) => {
  try {
    store.addItem(newMeme)
    clearFilters()
    ElMessage.success('表情包已加入私藏馆')
  } catch (err) {
    ElMessage.error('浏览器存储空间已满，请删除几张旧图后再试')
  }
}

const handleReset = async () => {
  await store.resetDemoData()
  clearFilters()
  ElMessage.success('已从模拟接口恢复内置示例数据')
}
</script>

<style scoped>
.gallery-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.toolbar,
.tag-bar {
  flex: 0 0 auto;
}
.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.search-input {
  flex: 1 1 240px;
  min-width: 0;
}
.tag-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
