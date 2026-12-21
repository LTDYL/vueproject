<template>
  <div class="detail-page">
    <!--
      Button 按钮 <el-button>
      官网出处：https://element-plus.org/zh-CN/component/button.html
    -->
    <div class="detail-nav">
      <el-button @click="router.push('/')">返回首页</el-button>
    </div>

    <!--
      Empty 空状态 <el-empty>（防止输入不存在的 id 或删除后白屏）
      官网出处：https://element-plus.org/zh-CN/component/empty.html
    -->
    <el-empty v-if="!item" description="该表情包不存在或已被删除">
      <el-button type="primary" @click="router.push('/')">回到首页</el-button>
    </el-empty>

    <div v-else class="detail-card">
      <img :src="item.src" :alt="item.title" class="detail-img" />

      <!-- 情况 A：普通查看模式 -->
      <div v-if="!isEditing" class="detail-info">
        <h2 class="detail-title">{{ item.title }}</h2>
        <p class="detail-desc">{{ item.desc }}</p>

        <!--
          Tag 标签 <el-tag>
          官网出处：https://element-plus.org/zh-CN/component/tag.html
        -->
        <div class="detail-tags">
          <el-tag
            v-for="tag in item.tags"
            :key="tag"
            type="info"
            effect="plain"
            disable-transitions
          >
            # {{ tag }}
          </el-tag>
        </div>

        <div class="detail-actions">
          <el-button type="success" @click="handleCopyImage">复制图片</el-button>
          <el-button @click="handleDownload">下载图片</el-button>
          <el-button type="primary" plain @click="startEdit">编辑信息</el-button>
          <el-button
            :type="item.isFavorite ? 'warning' : 'default'"
            @click="store.toggleFavorite(item.id)"
          >
            {{ item.isFavorite ? '已收藏' : '加入收藏' }}
          </el-button>
          <el-button type="danger" plain @click="handleDelete">删除</el-button>
        </div>
      </div>

      <!-- 情况 B：编辑模式（条件渲染 v-else 切换表单回显） -->
      <div v-else class="detail-info">
        <h3 class="detail-title">编辑表情包信息</h3>
        <!--
          Form 表单 <el-form>
          官网出处：https://element-plus.org/zh-CN/component/form.html
        -->
        <el-form :model="editForm" label-width="60px">
          <el-form-item label="标题">
            <el-input v-model.trim="editForm.title" maxlength="30" show-word-limit />
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model.trim="editForm.desc" type="textarea" :rows="2" />
          </el-form-item>
          <el-form-item label="标签">
            <el-input v-model="editForm.tagText" placeholder="多个标签用空格或逗号隔开" />
          </el-form-item>
        </el-form>

        <div class="detail-actions">
          <el-button type="primary" @click="saveEdit">保存修改</el-button>
          <el-button @click="isEditing = false">取消</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
// ElMessage 轻提示：https://element-plus.org/zh-CN/component/message.html
// ElMessageBox 确认弹窗：https://element-plus.org/zh-CN/component/message-box.html
import { ElMessage, ElMessageBox } from 'element-plus'
import { useStashStore } from '../store/stash.js'

const props = defineProps({
  id: {
    type: String,
    required: true
  }
})

const router = useRouter()
const store = useStashStore()

// 通过 Pinia getter 按路由传入的 id 实时查找对应表情包
const item = computed(() => store.getItemById(props.id))

// --- 编辑功能（数据回显 + 保存回 Pinia） ---
const isEditing = ref(false)
const editForm = reactive({
  title: '',
  desc: '',
  tagText: ''
})

const startEdit = () => {
  if (!item.value) return
  editForm.title = item.value.title
  editForm.desc = item.value.desc
  editForm.tagText = item.value.tags.join(' ')
  isEditing.value = true
}

const saveEdit = () => {
  if (!editForm.title) {
    ElMessage.warning('标题不能为空')
    return
  }
  const tags = editForm.tagText
    .split(/[\s,，]+/)
    .map((s) => s.trim())
    .filter(Boolean)

  store.updateItem(props.id, {
    title: editForm.title,
    desc: editForm.desc,
    tags
  })
  isEditing.value = false
  ElMessage.success('修改已保存')
}

// --- 一键复制图片到剪贴板（转 PNG 兼容各类图片格式，方便直接去微信/QQ Ctrl+V） ---
const handleCopyImage = async () => {
  if (!item.value) return
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    ElMessage.warning('当前浏览器不支持直接复制图片，请点击“下载图片”保存')
    return
  }
  try {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    await new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = reject
      img.src = item.value.src
    })
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth || 400
    canvas.height = img.naturalHeight || 300
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
    ElMessage.success('图片已复制，可直接去聊天窗口 Ctrl + V 发送')
  } catch (err) {
    ElMessage.warning('复制失败（可能是浏览器权限限制），可以改用“下载图片”')
  }
}

// --- 一键下载图片到本地 ---
const handleDownload = () => {
  if (!item.value) return
  const link = document.createElement('a')
  link.href = item.value.src
  link.download = `${item.value.title || 'meme'}`
  link.click()
  ElMessage.success('已开始下载图片')
}

// --- 删除前二次确认（ElMessageBox.confirm） ---
const handleDelete = () => {
  ElMessageBox.confirm('确定要删除这张表情包吗？', '删除确认', {
    confirmButtonText: '确定删除',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(() => {
      store.removeItem(props.id)
      ElMessage.success('已删除该条资源')
      router.push('/')
    })
    .catch(() => {})
}
</script>

<style scoped>
.detail-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.detail-nav {
  flex: 0 0 auto;
}
.detail-card {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 24px;
  padding: 20px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fff;
}
.detail-img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: contain;
  border-radius: 8px;
  background: #f5f7fb;
  display: block;
}
.detail-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.detail-title {
  margin: 0;
}
.detail-desc {
  margin: 0;
  color: #6b7280;
}
.detail-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.detail-actions {
  margin-top: auto;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
</style>
