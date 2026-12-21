import { defineStore } from 'pinia'
import request from '../api/request.js'

// 使用 Option Store 写法（与课堂讲的 state / getters / actions / persist 一致）
export const useStashStore = defineStore('mystash', {
  state: () => ({
    items: [],
    initialized: false
  }),

  getters: {
    // 自动去重收集全部标签，给首页标签筛选栏使用
    allTags(state) {
      const set = new Set()
      state.items.forEach((item) => {
        item.tags.forEach((tag) => set.add(tag))
      })
      return Array.from(set)
    },
    // 统计收藏总数，给 App.vue 顶栏角标实时显示
    favoriteCount(state) {
      return state.items.filter((item) => item.isFavorite).length
    },
    // 按 id 查找单条资源，给详情页 ItemDetailView.vue 使用
    getItemById(state) {
      return (id) => state.items.find((item) => item.id === id)
    }
  },

  actions: {
    // 首次进入（本地无缓存数据时）按课堂写法用 request({...}).then(...) 拉取 Mock 数据
    loadSeedIfEmpty() {
      if (this.items.length > 0) {
        this.initialized = true
        return Promise.resolve()
      }
      return request({
        url: '/mock/memes',
        method: 'get'
      })
        .then((res) => {
          // res.data 是 Mock 返回的 { code: 200, data: [...] }，所以 res.data.data 才是数组
          this.items = res.data.data
          this.initialized = true
        })
        .catch((error) => {
          console.log(error)
        })
    },
    // 新增一条表情包，插到列表最前面（Pinia 持久化会自动存入 localStorage）
    addItem(newItem) {
      this.items.unshift({
        id: 'meme-' + Date.now(),
        title: newItem.title,
        desc: newItem.desc || '暂无备注',
        tags: newItem.tags.length > 0 ? newItem.tags : ['未分类'],
        src: newItem.src,
        isFavorite: false
      })
    },
    // 修改已有表情包的标题、备注和标签（CRUD 中的“改”）
    updateItem(id, updates) {
      const target = this.items.find((item) => item.id === id)
      if (target) {
        target.title = updates.title
        target.desc = updates.desc || '暂无备注'
        target.tags = updates.tags.length > 0 ? updates.tags : ['未分类']
      }
    },
    // 切换收藏状态
    toggleFavorite(id) {
      const target = this.items.find((item) => item.id === id)
      if (target) {
        target.isFavorite = !target.isFavorite
      }
    },
    // 删除一条资源
    removeItem(id) {
      this.items = this.items.filter((item) => item.id !== id)
    },
    // 一键恢复内置示例（重新请求 Mock 接口覆盖还原）
    resetDemoData() {
      this.items = []
      this.initialized = false
      return this.loadSeedIfEmpty()
    }
  },

  // Pinia 持久化配置：自动同步到 localStorage，刷新页面不丢
  persist: {
    key: 'mystash-store',
    storage: localStorage
  }
})
