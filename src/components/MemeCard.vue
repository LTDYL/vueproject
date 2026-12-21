<template>
  <article class="meme-card" @click="emit('open', item.id)">
    <div class="meme-thumb">
      <img :src="item.src" :alt="item.title" class="meme-img" />
      <!--
        具名 + 作用域插槽 #badge：预留图片左上角徽章位（例如后续加“私密 / GIF / 热门”角标）
        通过 :item="item" 把当前卡片数据透传给父组件
      -->
      <div v-if="$slots.badge" class="thumb-badge">
        <slot name="badge" :item="item" />
      </div>
    </div>

    <div class="meme-info">
      <div class="meme-head">
        <h4 class="meme-title">{{ item.title }}</h4>
        <!--
          圆形图标按钮 <el-button circle>（点击收藏/取消收藏）
          官网出处：https://element-plus.org/zh-CN/component/button.html#图标按钮
          用法：circle 圆形外观；:icon 动态切换实心星/空心星；@click.stop 阻止触发卡片点击跳转
        -->
        <el-button
          :type="item.isFavorite ? 'warning' : 'default'"
          :icon="item.isFavorite ? StarFilled : Star"
          circle
          size="small"
          :title="item.isFavorite ? '取消收藏' : '加入收藏'"
          @click.stop="emit('toggle-favorite', item.id)"
        />
      </div>

      <p class="meme-desc">{{ item.desc }}</p>

      <div class="meme-tags">
        <!--
          小标签 <el-tag>
          官网出处：https://element-plus.org/zh-CN/component/tag.html
          用法：size="small" 小号；effect="plain" 朴素边框风；disable-transitions 关闭动画防闪烁
        -->
        <el-tag
          v-for="tag in item.tags"
          :key="tag"
          size="small"
          effect="plain"
          disable-transitions
          @click.stop="emit('select-tag', tag)"
        >
          {{ tag }}
        </el-tag>
      </div>

      <!--
        作用域插槽 #actions：由父组件自由决定卡片底部放什么操作按钮
        例如：首页可放“查看详情 / 复制图片”，私密相册可放“移出私密”
      -->
      <div v-if="$slots.actions" class="meme-actions" @click.stop>
        <slot name="actions" :item="item" />
      </div>
    </div>
  </article>
</template>

<script setup>
import { Star, StarFilled } from '@element-plus/icons-vue'

// 父传子：接收单条表情包数据
defineProps({
  item: {
    type: Object,
    required: true
  }
})

// 子传父：把卡片内的用户操作通知给父组件处理
const emit = defineEmits(['open', 'toggle-favorite', 'select-tag'])
</script>

<style scoped>
.meme-card {
  display: flex;
  flex-direction: column;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
  cursor: pointer;
  transition: border-color 0.15s ease, transform 0.15s ease;
}
.meme-card:hover {
  border-color: #409eff;
  transform: translateY(-2px);
}
.meme-thumb {
  flex: 0 0 auto;
  position: relative;
}
.meme-img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: contain;
  background: #ffffff;
  display: block;
}
.thumb-badge {
  position: absolute;
  top: 8px;
  left: 8px;
}
.meme-info {
  flex: 1 0 auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
}
.meme-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}
.meme-title {
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.meme-desc {
  margin: 0 0 10px;
  font-size: 13px;
  color: #6b7280;
}
.meme-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}
.meme-actions {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid #f3f4f6;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
