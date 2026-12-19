<template>
  <div>
    <h3>详情页：当前资源 ID = {{ id }}</h3>
    <el-button @click="router.push('/')">返回首页</el-button>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

defineProps({
  id: String
})

const router = useRouter()
</script>