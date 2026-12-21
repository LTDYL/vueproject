<template>
  <!--
    Dialog 弹窗 <el-dialog>
    官网出处：https://element-plus.org/zh-CN/component/dialog.html
    用法：:model-value 控制显示/隐藏；@close 关闭时通知父组件同步状态
  -->
  <el-dialog
    :model-value="modelValue"
    title="添加表情包到私藏馆"
    width="500px"
    @close="handleClose"
  >
    <!--
      Form 表单与校验 <el-form> + <el-form-item>
      官网出处：https://element-plus.org/zh-CN/component/form.html#表单校验
      用法：ref="formRef" 用于提交前调用 validate() 校验必填项；:rules 绑定校验规则
    -->
    <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
      <el-form-item label="选择图片" prop="src">
        <!-- 支持点击选文件，也支持在此区域直接 Ctrl+V 粘贴截图或网络图片 -->
        <div class="paste-zone" tabindex="0" @paste="handlePaste">
          <img v-if="form.src" :src="form.src" alt="预览图" class="preview-img" />
          <div v-else class="paste-tip">
            点击下方按钮选图，或点一下这里再按 <strong>Ctrl + V</strong> 粘贴图片
          </div>

          <div class="pick-row">
            <input
              ref="fileInputRef"
              type="file"
              accept="image/*"
              class="hidden-input"
              @change="handleFileChange"
            />
            <el-button size="small" type="primary" plain @click="fileInputRef?.click()">
              从电脑选择图片
            </el-button>
            <el-button v-if="form.src" size="small" text type="danger" @click="form.src = ''">
              清除图片
            </el-button>
          </div>
        </div>
      </el-form-item>

      <el-form-item label="标题" prop="title">
        <!-- Input 输入框：https://element-plus.org/zh-CN/component/input.html -->
        <el-input v-model.trim="form.title" placeholder="例如：写不动代码了" maxlength="30" show-word-limit />
      </el-form-item>

      <el-form-item label="备注">
        <el-input
          v-model.trim="form.desc"
          type="textarea"
          :rows="2"
          placeholder="记录使用场景，以后搜备注也能找到它（选填）"
        />
      </el-form-item>

      <el-form-item label="标签">
        <el-input
          v-model="form.tagText"
          placeholder="多个标签用空格或逗号隔开，例如：代码 无语"
        />
        <!-- 常用快捷标签：点一下快速追加 -->
        <div class="quick-tags">
          <span class="quick-label">快捷标签：</span>
          <el-tag
            v-for="t in presetTags"
            :key="t"
            size="small"
            effect="plain"
            class="quick-tag"
            disable-transitions
            @click="appendPresetTag(t)"
          >
            + {{ t }}
          </el-tag>
        </div>
      </el-form-item>
    </el-form>

    <!-- #footer 具名插槽：放置弹窗底部的取消和确定按钮 -->
    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit">确定入库</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { reactive, ref } from 'vue'
// ElMessage 轻提示：https://element-plus.org/zh-CN/component/message.html
import { ElMessage } from 'element-plus'

// 配合父组件 v-model 双向绑定弹窗显示状态
defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'submitted'])

const formRef = ref(null)
const fileInputRef = ref(null)

const presetTags = ['无语', '搞笑', '游戏', '代码', '学习', '常用']

const form = reactive({
  title: '',
  desc: '',
  tagText: '',
  src: ''
})

// Element Plus 表单必填校验规则
const rules = {
  src: [{ required: true, message: '请先选择或粘贴一张图片', trigger: 'change' }],
  title: [{ required: true, message: '请填写表情包标题', trigger: 'blur' }]
}

// 通用读图函数：用浏览器自带的 FileReader 把图片文件转成 <img> 可直接显示的 DataURL
const readImageFile = (file) => {
  if (!file || !file.type.startsWith('image/')) {
    ElMessage.warning('请选择图片格式的文件')
    return
  }
  // localStorage 总容量约 5MB，限制单张图片大小避免存不下
  if (file.size > 1.5 * 1024 * 1024) {
    ElMessage.warning('图片超过 1.5MB，请换一张小一点的表情包')
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    form.src = reader.result
    // 如果还没填标题，自动用文件名（去掉后缀）帮用户预填
    if (!form.title && file.name) {
      form.title = file.name.replace(/\.[^.]+$/, '').slice(0, 30)
    }
    formRef.value?.clearValidate('src')
  }
  reader.readAsDataURL(file)
}

const handleFileChange = (event) => {
  const file = event.target.files?.[0]
  if (file) readImageFile(file)
  event.target.value = ''
}

// 支持在弹窗区域直接按 Ctrl+V 粘贴剪贴板里的图片
const handlePaste = (event) => {
  const items = event.clipboardData?.items || []
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile()
      if (file) readImageFile(file)
      return
    }
  }
}

const appendPresetTag = (tag) => {
  const list = form.tagText
    .split(/[\s,，]+/)
    .map((s) => s.trim())
    .filter(Boolean)
  if (!list.includes(tag)) {
    list.push(tag)
    form.tagText = list.join(' ')
  }
}

const resetForm = () => {
  form.title = ''
  form.desc = ''
  form.tagText = ''
  form.src = ''
  formRef.value?.clearValidate()
}

const handleClose = () => {
  resetForm()
  emit('update:modelValue', false)
}

const handleSubmit = () => {
  // 通过模板 ref 调用 Element Plus 表单组件的 validate() 方法做提交前校验
  formRef.value?.validate((valid) => {
    if (!valid) return
    const tags = form.tagText
      .split(/[\s,，]+/)
      .map((s) => s.trim())
      .filter(Boolean)

    emit('submitted', {
      title: form.title,
      desc: form.desc,
      tags,
      src: form.src
    })
    handleClose()
  })
}
</script>

<style scoped>
.paste-zone {
  width: 100%;
  padding: 12px;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  text-align: center;
  background: #f8fafc;
  outline: none;
}
.paste-zone:focus {
  border-color: #409eff;
}
.preview-img {
  max-width: 100%;
  max-height: 180px;
  margin: 0 auto 10px;
  border-radius: 6px;
  display: block;
}
.paste-tip {
  color: #64748b;
  font-size: 13px;
  margin-bottom: 10px;
}
.pick-row {
  display: flex;
  justify-content: center;
  gap: 8px;
}
.hidden-input {
  display: none;
}
.quick-tags {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.quick-label {
  font-size: 12px;
  color: #909399;
}
.quick-tag {
  cursor: pointer;
}
</style>
