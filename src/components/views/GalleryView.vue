<template>
  <div>
    <h3>首页：我的私藏库</h3>
    <el-button type="primary" @click="goDetail('demo-1')">
      测试跳转到 demo-1 详情页
    </el-button>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
const goDetail = (id) => {
  router.push(`/item/${id}`)
}
</script>