# 私藏馆（MyStash）开发日志与答辩知识点对照表

> 记录格式统一采用 **「知识点 + 实现了什么效果 + 对应文件」**，方便答辩演示与撰写课程报告时直接对照讲解。

---

## 一、课程知识点覆盖总表（随步骤持续勾选）

- [x] **项目工程化（Vite + Vue 3 + Yarn + Git）** → 搭起规范可复现的前端工程底座
- [x] **Element Plus 组件库集成** → 快速构建统一美观的搜索框、标签、按钮、空状态与提示弹窗
- [x] **Vue Router（懒加载 / 动态路由 / 编程式导航）** → 实现首页与资源详情页无刷新切换及按 ID 传参
- [x] **模板指令与响应式（`ref` / `computed` / `v-model` / `v-for` / 事件修饰符）** → 实现关键词 + 标签 + 收藏的实时联合检索
- [x] **静态资源 `public/`（请假补漏 1）** → 存放内置示例表情包，打包后稳定加载不 404
- [x] **Pinia 状态管理 + 持久化** → 顶栏、首页、详情页共享同一份数据，收藏和删除刷新页面不丢失
- [x] **Axios + Mock.js 模拟后端接口** → 首次打开自动模拟接口拉取演示数据，免配后端即可完整演示
- [x] **组件拆分、父子通信与插槽（`defineProps` / `defineEmits` / 具名与作用域插槽）** → 拆出可复用的通用资源卡片 `MemeCard.vue`，支持不同页面定制底部操作区
- [x] **弹窗组件与表单校验（`el-dialog` / `el-form` / 模板 `ref`）** → 实现本地选图与 `Ctrl+V` 粘贴入库弹窗、必填项校验及标签快捷录入
- [x] **编辑与快捷使用（表单回显 / 删除二次确认 / 复制与下载）** → 详情页支持修改标题备注标签，删除带确认弹窗，支持一键复制或下载表情包
- [x] **动态组件 + `<KeepAlive>`** → 卡片视图与表格管理视图一键切换，且缓存表格内的列显示开关状态
- [ ] **路由全局前置守卫 `beforeEach`（可选扩展）** → 如后续需要可再补充私密相册拦截

---

## 二、分步记录（知识点 + 实现了什么效果）

### 第 1 步：项目初始化与 Element Plus 引入

| 知识点 | 实现了什么效果 | 对应文件 |
| :--- | :--- | :--- |
| **Vite + Vue 3 脚手架与 `yarn` 管理** | 快速搭起本地热更新开发环境，并用 `.gitignore` 规范排除 `node_modules/` 和 `dist/` | `package.json`、`.gitignore` |
| **应用入口（`createApp` / `app.use`）** | 全局注册 Element Plus 及其基础样式，所有页面可直接写 `<el-...>` 组件 | `src/main.js` |

---

### 第 2 步：搭建路由骨架（首页 ⇄ 详情页）

| 知识点 | 实现了什么效果 | 对应文件 |
| :--- | :--- | :--- |
| **Vue Router（`createRouter` + `createWebHashHistory`）** | 点击卡片或导航链接时浏览器无刷新切换页面，地址栏使用 `#/` 路由 | `src/router/router.js`、`src/main.js` |
| **路由懒加载（`() => import(...)`）** | 进入哪个页面才加载对应页面的代码，减少首屏体积 | `src/router/router.js` |
| **动态路由 + `props: true`** | 点击不同表情包跳到 `/#/item/demo-1`、`/item/demo-2`，详情页直接用 `defineProps` 拿到 `id` | `src/router/router.js`、`src/views/ItemDetailView.vue` |
| **声明式导航 `<router-link>` 与路由出口 `<router-view>`** | 顶部标题始终固定显示、点击回到首页，下方区域随路由自动切换首页/详情页 | `src/App.vue` |
| **编程式导航（`useRouter` / `router.push`）** | 在点击卡片、点击“返回首页”或删除资源后用 JS 代码自动跳转页面 | `src/views/GalleryView.vue`、`src/views/ItemDetailView.vue` |

---

### 第 3 步：静态示例图与首页实时检索墙

| 知识点 | 实现了什么效果 | 对应文件 |
| :--- | :--- | :--- |
| **静态资源 `public/` 目录（补漏考点）** | 将 4 张示例表情包放在 `public/demo-memes/`，数据里直接写 `/demo-memes/xxx.jpg`，开发与打包后均能正常显示不 404 | `public/demo-memes/*.jpg` |
| **响应式 `ref` + 双向绑定 `v-model.trim`** | 搜索框输入文字时自动去掉首尾空格并同步更新检索关键词 | `src/views/GalleryView.vue` |
| **计算属性 `computed`** | 自动汇总所有不重复的标签生成顶部筛选栏；输入关键词或点标签时，下方卡片列表**毫秒级实时过滤** | `src/views/GalleryView.vue` |
| **列表渲染 `v-for` + `:key` 与条件渲染 `v-if`/`v-else`** | 将筛选后的表情包渲染为自适应网格；搜不到任何结果时显示友好的空状态提示与“清空筛选”按钮 | `src/views/GalleryView.vue` |
| **事件修饰符 `@click.stop`** | 点整张卡片进入详情页，但点卡片上的小标签时阻止冒泡，**只触发按标签筛选、不误跳详情** | `src/views/GalleryView.vue` |
| **具名插槽 `<template #prefix>`** | 往 Element Plus 搜索框 `<el-input>` 左侧插入放大镜图标 | `src/views/GalleryView.vue` |
| **Element Plus 基础展示组件** | 用现成美观组件完成搜索框（[Input](https://element-plus.org/zh-CN/component/input.html)）、图标（[Icon](https://element-plus.org/zh-CN/component/icon.html)）、可选标签（[Tag](https://element-plus.org/zh-CN/component/tag.html)）、空状态（[Empty](https://element-plus.org/zh-CN/component/empty.html)）和按钮（[Button](https://element-plus.org/zh-CN/component/button.html)） | `src/views/GalleryView.vue`、`src/views/ItemDetailView.vue` |

---

### 第 4 步：Pinia 状态管理 + 持久化 + 详情页联动

| 知识点 | 实现了什么效果 | 对应文件 |
| :--- | :--- | :--- |
| **Pinia 全局状态管理（`defineStore`：`state` / `getters` / `actions`）** | 把表情包数据抽到全局 Store，实现**顶栏统计、首页列表、详情页三处共享同一份数据**——在详情页点收藏或删除，首页和顶栏数字立刻同步变化 | `src/store/stash.js`、`src/main.js` |
| **响应式解构 `storeToRefs`** | 在 `App.vue` 和 `GalleryView.vue` 中解构出 `items`、`allTags`、`favoriteCount`，数据变动时界面自动刷新而不丢失响应式 | `src/App.vue`、`src/views/GalleryView.vue` |
| **Pinia 持久化（`pinia-plugin-persistedstate` → `localStorage`）** | 点收藏、取消收藏或删除表情包后，**按 F5 刷新浏览器状态依然保留**，不依赖后端也能持久保存操作结果；并提供“恢复示例”按钮一键重置 | `src/store/stash.js`、`src/main.js` |
| **动态路由 + Store Getter 联动** | 详情页用路由传入的 `id` 从 `store.getItemById(id)` 查出真实表情包，展示大图、标题、描述、标签，并支持收藏与删除（若 ID 不存在则展示空状态兜底） | `src/views/ItemDetailView.vue` |
| **新增 Element Plus 交互组件** | 实现带边框“只看收藏”筛选（[Checkbox](https://element-plus.org/zh-CN/component/checkbox.html)）、卡片右上角圆形星标收藏按钮（[Button](https://element-plus.org/zh-CN/component/button.html#图标按钮)）、顶栏圆角计数标签（[Tag](https://element-plus.org/zh-CN/component/tag.html)）与操作成功轻提示（[Message](https://element-plus.org/zh-CN/component/message.html)） | `src/App.vue`、`src/views/GalleryView.vue`、`src/views/ItemDetailView.vue` |

---

### 第 5 步：拆分独立子组件 `MemeCard.vue`（父子通信 + 作用域插槽）

| 知识点 | 实现了什么效果 | 对应文件 |
| :--- | :--- | :--- |
| **局部组件拆分与复用** | 将表情包卡片的 HTML 与 scoped 样式从首页抽离成独立子组件 `MemeCard.vue`，`GalleryView.vue` 代码大幅精简，后续私密相册等页面可直接复用 | `src/components/MemeCard.vue`、`src/views/GalleryView.vue` |
| **父传子 `defineProps`** | 首页循环时通过 `:item="item"` 将单条表情包对象传入 `MemeCard` 渲染封面、标题、备注与标签 | `src/components/MemeCard.vue`、`src/views/GalleryView.vue` |
| **子传父 `defineEmits`** | 子组件内部点击卡片、星标或标签时，分别向外触发 `open`、`toggle-favorite`、`select-tag` 事件，由父组件决定跳转详情、改收藏或按标签筛选，保持卡片解耦 | `src/components/MemeCard.vue`、`src/views/GalleryView.vue` |
| **具名插槽 & 作用域插槽（`#actions`、`#badge`）** | `MemeCard` 通过 `<slot name="actions" :item="item" />` 把当前条目数据回传给父组件，父组件在首页注入“查看详情”按钮（未来可无缝扩展为“复制图片”或“移出私密”），并用 `$slots.actions` 实现不传插槽时自动隐藏底部栏 | `src/components/MemeCard.vue`、`src/views/GalleryView.vue` |
| **Element Plus 链接按钮** | 在卡片底部操作区使用无边框链接风格按钮（[Button 链接按钮](https://element-plus.org/zh-CN/component/button.html#链接按钮)） | `src/views/GalleryView.vue` |

---

### 第 6 步：接入 Axios + Mock.js 模拟后端接口

| 知识点 | 实现了什么效果 | 对应文件 |
| :--- | :--- | :--- |
| **Axios 实例封装（`axios.create`）** | 统一创建带 `timeout: 2000` 的请求工具 `request`，通过 `request({ url, method }).then(res => ...)` 发起异步请求 | `src/api/request.js`、`src/store/stash.js` |
| **Mock.js 本地模拟后端接口 + JSON 数据分离** | 将内置示例表情包单独存为 `memes.json`，由 `Mock.mock('/mock/memes', 'get', ...)` 拦截请求并返回 `{ code: 200, data: memes }`，**实现前后端模拟分离，免配后端即可演示** | `src/mock/memes.json`、`src/mock/mockServer.js`、`src/main.js` |
| **生命周期钩子 `onMounted`** | 应用挂载完成后自动调用 `store.loadSeedIfEmpty()`，只在本地没有持久化数据时拉取 Mock 示例 | `src/App.vue` |

---

### 第 7 步：添加表情包入库弹窗（本地选图 / `Ctrl+V` 粘贴 + 表单校验）

| 知识点 | 实现了什么效果 | 对应文件 |
| :--- | :--- | :--- |
| **自定义组件的 `v-model`（`modelValue` + `update:modelValue`）** | 首页用 `<UploadDialog v-model="uploadVisible" />` 简洁控制上传弹窗的打开与关闭 | `src/components/UploadDialog.vue`、`src/views/GalleryView.vue` |
| **模板 `ref` 调用子组件方法（`formRef.value.validate`）** | 提交前自动校验「图片」和「标题」是否填写，未填时给出红色校验提示并拦截提交 | `src/components/UploadDialog.vue` |
| **Pinia `actions` 新增数据（`addItem`）+ 自动持久化** | 提交后把新表情包插入列表第一条，顶栏总数和标签栏实时更新，**按 F5 刷新后新存的图片依然保留** | `src/store/stash.js`、`src/views/GalleryView.vue` |
| **原生事件 `@change` / `@paste` + `FileReader`** | 支持点击选电脑图片，也支持在虚线框里直接按 **`Ctrl + V` 粘贴截图/表情包**并实时预览，无需后端即可保存本地图片 | `src/components/UploadDialog.vue` |
| **Element Plus 弹窗与表单组件** | 使用弹窗（[Dialog](https://element-plus.org/zh-CN/component/dialog.html)）、表单与校验（[Form](https://element-plus.org/zh-CN/component/form.html#表单校验)）、多行输入框（[Input](https://element-plus.org/zh-CN/component/input.html)）和快捷标签（[Tag](https://element-plus.org/zh-CN/component/tag.html)） | `src/components/UploadDialog.vue` |

---

### 第 8 步：详情页编辑信息 + 删除二次确认 + 一键复制/下载表情包

| 知识点 | 实现了什么效果 | 对应文件 |
| :--- | :--- | :--- |
| **条件渲染 `v-if`/`v-else` + 表单回显（`reactive`）** | 在详情页点「编辑信息」无缝切换成编辑表单并自动回填原标题、备注、标签；点「保存修改」立刻切回查看态，完成完整 CRUD（增删改查）闭环 | `src/views/ItemDetailView.vue` |
| **Pinia `actions` 更新数据（`updateItem`）+ 持久化** | 修改后的标题、备注、标签实时同步到首页卡片和顶部标签筛选栏，且刷新页面不丢失 | `src/store/stash.js`、`src/views/ItemDetailView.vue` |
| **Element Plus 确认弹窗（`ElMessageBox.confirm`）** | 点删除时先弹出二次确认框防止误删（[MessageBox 确认消息](https://element-plus.org/zh-CN/component/message-box.html)） | `src/views/ItemDetailView.vue` |
| **作用域插槽扩展 + 快捷下载/复制** | 首页卡片底部插槽新增「下载」快捷按钮；详情页支持一键「复制图片」（写入系统剪贴板直接去微信/QQ `Ctrl+V`）与「下载图片」 | `src/views/GalleryView.vue`、`src/views/ItemDetailView.vue` |

---

### 第 9 步：动态组件 `<component :is>` + `<KeepAlive>`（卡片视图 ⇄ 表格视图）

| 知识点 | 实现了什么效果 | 对应文件 |
| :--- | :--- | :--- |
| **动态组件 `<component :is>` + `shallowRef`** | 点击工具栏「卡片视图 / 表格视图」按钮，在 `MemeGridView`（卡片墙）和 `MemeTableView`（管理表格）之间流畅切换，写法与课堂 `component_foundation` 完全一致 | `src/views/GalleryView.vue`、`src/components/MemeGridView.vue`、`src/components/MemeTableView.vue` |
| **组件缓存 `<KeepAlive>`** | 表格视图中有一个「显示备注列」开关（局部状态 `showDesc`）；关掉它后切回卡片视图再切回表格视图，**开关状态依然被保留不会被重置**，答辩时一眼可见缓存效果 | `src/views/GalleryView.vue`、`src/components/MemeTableView.vue` |
| **Element Plus 表格与作用域插槽** | 使用表格（[Table](https://element-plus.org/zh-CN/component/table.html)）、开关（[Switch](https://element-plus.org/zh-CN/component/switch.html)）和按钮组（[Button 按钮组](https://element-plus.org/zh-CN/component/button.html#按钮组)），在表格列里通过 `#default="{ row }"` 自定义缩略图、标签列表和操作按钮 | `src/components/MemeTableView.vue`、`src/views/GalleryView.vue` |

---

## 三、架构总结与后续展望（答辩参考）

- **当前定位**：纯前端零依赖可运行闭环——用 Axios + Mock.js 模拟初始列表接口，用 Pinia 持久化（`localStorage`）保存新增、编辑、收藏与删除，确保本地 `yarn dev` 即可完整演示。
- **扩展方向**：所有数据读写已统一封装在 `src/store/stash.js` 的 `actions` 中；后续只需将增删改查动作替换为真实后端 REST 接口（`POST / PUT / DELETE`）与对象存储，即可平滑升级为支持大容量图片与跨设备同步的全栈系统。
