# 表情包管理站

基于 **Vue 3 + Vite + Element Plus** 开发的个人表情包与图片资源检索收藏应用（Vue 前端框架课程期末项目）。

主打 **存得快、找得到、用得爽**，采用 **Axios + Mock.js** 模拟后端初始数据，并结合 **Pinia + 持久化插件** 将所有新增、编辑、收藏与删除操作保存在浏览器 `localStorage` 中，**无需配置后端即可本地一键运行与完整演示**。

---

## 一、技术栈

- **核心框架**：Vue 3（`<script setup>` 组合式 API） + Vite 8
- **路由管理**：Vue Router（Hash 路由、路由懒加载、动态路由 `props` 传参）
- **状态管理与持久化**：Pinia + `pinia-plugin-persistedstate`（同步至 `localStorage`）
- **UI 组件库**：Element Plus + `@element-plus/icons-vue`
- **接口模拟与请求**：Axios + Mock.js（JSON 数据分离）
- **包管理工具**：Yarn

---

## 二、核心功能

1. **实时联合检索**：支持按标题、备注、标签关键词实时过滤，支持点击顶部或卡片标签筛选、以及“只看收藏”过滤，无结果时展示空状态与一键清空。
2. **双视图切换与状态缓存**：支持在 **「卡片视图」** 与 **「表格视图」** 之间一键切换，通过 `<KeepAlive>` 缓存表格内的「显示备注列」开关状态。
3. **本地选图 & `Ctrl + V` 粘贴入库**：点击「+ 添加表情包」弹窗，支持从电脑选择图片或在粘贴区直接 `Ctrl + V` 粘贴截图/网络图片，带表单必填校验与快捷标签录入。
4. **完整 CRUD 与详情管理**：点击进入 `/#/item/:id` 详情页，支持查看大图、查看与**编辑标题/备注/标签**、切换收藏、以及带二次确认弹窗的删除功能。
5. **快捷使用**：首页与详情页均支持一键**下载图片**，详情页支持一键**复制图片**到剪贴板（可直接粘贴到微信/QQ 聊天窗口）。
6. **内置示例与一键重置**：首次打开时通过 Axios + Mock.js 自动加载 4 张内置本地示例表情包，随时可点「恢复示例」还原。

---

## 三、项目目录结构

```text
vueproject/
├── public/
│   └── demo-memes/                 # 静态资源：内置示例表情包图片（根路径直接访问）
├── src/
│   ├── api/
│   │   └── request.js              # Axios 实例封装
│   ├── components/
│   │   ├── MemeCard.vue            # 通用表情包卡片子组件（Props / Emits / 作用域插槽）
│   │   ├── MemeGridView.vue        # 卡片网格视图（动态组件 1）
│   │   ├── MemeTableView.vue       # Element Plus 表格管理视图（动态组件 2）
│   │   └── UploadDialog.vue        # 上传/粘贴入库弹窗（v-model + 表单校验）
│   ├── mock/
│   │   ├── memes.json              # 模拟接口返回的初始示例数据
│   │   └── mockServer.js           # Mock.js 拦截 /mock/memes 请求
│   ├── router/
│   │   └── router.js               # 路由配置（首页 / 与动态详情页 /item/:id）
│   ├── store/
│   │   └── stash.js                # Pinia 全局状态与 localStorage 持久化
│   ├── views/
│   │   ├── GalleryView.vue         # 首页：检索筛选与双视图容器
│   │   └── ItemDetailView.vue      # 资源详情、编辑与复制/下载页
│   ├── App.vue                     # 顶部导航、实时计数与路由出口
│   └── main.js                     # 应用入口（注册 Pinia、Element Plus、Router、Mock）
├── DEV_LOG.md                      # 分步开发日志与答辩知识点详细对照表
├── index.html
├── package.json
├── vite.config.js
└── yarn.lock
```

---

## 四、课程知识点与实现效果速览

> 详细的分步记录见 [DEV_LOG.md](./DEV_LOG.md)。

| 课程知识点 | 在项目中实现的效果 | 核心文件 |
| :--- | :--- | :--- |
| **模板指令与响应式（`ref`/`reactive`/`computed`/`v-model`/`v-for`）** | 关键词 + 标签 + 收藏多条件毫秒级实时筛选与空状态兜底 | `src/views/GalleryView.vue` |
| **组件拆分与父子通信（`defineProps`/`defineEmits`/组件 `v-model`）** | 拆分可复用卡片 `MemeCard` 与弹窗 `UploadDialog`，实现解耦通信与表单校验 | `src/components/MemeCard.vue`、`UploadDialog.vue` |
| **具名插槽 & 作用域插槽** | 卡片底部 `#actions`、输入框 `#prefix`、表格列 `#default="{ row }"` 定制内容 | `MemeCard.vue`、`MemeTableView.vue` |
| **动态组件 `<component :is>` + `<KeepAlive>`** | 卡片视图 ⇄ 表格视图流畅切换，且保留表格内「显示备注列」开关状态 | `GalleryView.vue`、`MemeGridView.vue`、`MemeTableView.vue` |
| **Vue Router（懒加载 / 动态路由 `props` / 编程式导航）** | 首页与 `/#/item/:id` 详情页无刷新跳转并按 ID 渲染详情 | `src/router/router.js`、`ItemDetailView.vue` |
| **Pinia 状态管理 + 持久化** | 顶栏计数、首页与详情页共享同一份数据，增删改收藏刷新页面不丢失 | `src/store/stash.js`、`src/main.js` |
| **Axios + Mock.js + JSON 分离** | 前后端模拟分离，空库启动或重置时通过模拟接口加载示例数据 | `src/api/request.js`、`src/mock/` |
| **静态资源 `public/`** | 存放内置示例表情包图片，开发与生产打包后稳定加载不 404 | `public/demo-memes/` |
| **Element Plus 组件库** | 集成 Input、Tag/CheckTag、Checkbox、Button、Dialog、Form、Table、Switch、Empty、Message、MessageBox | 全站页面与组件 |

---

## 五、Element Plus UI 组件清单与官网出处

项目共使用以下 12 个 Element Plus 组件/方法（代码内对应位置也均已标注出处）：

| UI 组件 / API | 官网文档地址 | 项目中的位置与用途 |
| :--- | :--- | :--- |
| **Button 按钮 / 按钮组**（`<el-button>`、`<el-button-group>`） | https://element-plus.org/zh-CN/component/button.html | 首页视图切换按钮组、添加/恢复按钮；卡片圆形收藏图标按钮与链接按钮；详情页及弹窗操作按钮 |
| **Icon 图标**（`<el-icon>` + `Search` / `Star` / `StarFilled`） | https://element-plus.org/zh-CN/component/icon.html | 搜索框左侧放大镜图标（`GalleryView.vue`）、卡片收藏空心/实心五角星（`MemeCard.vue`） |
| **Input 输入框**（`<el-input>`） | https://element-plus.org/zh-CN/component/input.html | 首页搜索框（`clearable`）；上传弹窗与详情编辑页的标题、多行备注（`type="textarea"`）、标签输入框 |
| **Tag / CheckTag 标签**（`<el-tag>`、`<el-check-tag>`） | https://element-plus.org/zh-CN/component/tag.html | 顶栏圆角计数标签（`App.vue`）；首页可选中标签筛选条（`GalleryView.vue`）；卡片/表格/详情标签与上传快捷标签 |
| **Checkbox 多选框**（`<el-checkbox border>`） | https://element-plus.org/zh-CN/component/checkbox.html | 首页工具栏带边框的「只看收藏」勾选开关（`GalleryView.vue`） |
| **Switch 开关**（`<el-switch>`） | https://element-plus.org/zh-CN/component/switch.html | 表格视图顶部「显示备注列」开关，用于演示 `<KeepAlive>` 缓存效果（`MemeTableView.vue`） |
| **Dialog 对话框**（`<el-dialog>`） | https://element-plus.org/zh-CN/component/dialog.html | 添加/粘贴表情包弹窗容器（`UploadDialog.vue`） |
| **Form 表单**（`<el-form>`、`<el-form-item>`） | https://element-plus.org/zh-CN/component/form.html | 上传弹窗必填校验表单（`UploadDialog.vue`）、详情页信息编辑表单（`ItemDetailView.vue`） |
| **Table 表格**（`<el-table>`、`<el-table-column>`） | https://element-plus.org/zh-CN/component/table.html | 表格管理视图，配合 `#default="{ row }"` 展示缩略图、标签与操作列（`MemeTableView.vue`） |
| **Empty 空状态**（`<el-empty>`） | https://element-plus.org/zh-CN/component/empty.html | 首页搜索无结果兜底提示（`GalleryView.vue`）、详情页资源不存在兜底提示（`ItemDetailView.vue`） |
| **Message 消息提示**（`ElMessage`） | https://element-plus.org/zh-CN/component/message.html | 入库、保存、复制、下载、恢复示例、删除成功与图片大小限制等轻提示 |
| **MessageBox 确认弹窗**（`ElMessageBox.confirm`） | https://element-plus.org/zh-CN/component/message-box.html | 详情页点击「删除」时的二次确认弹窗防误删（`ItemDetailView.vue`） |

---

## 六、快速运行

环境要求：Node.js 18+、Yarn。

```bash
# 1. 安装依赖
yarn install

# 2. 启动本地开发服务器
yarn dev

# 3. 生产环境打包
yarn build

# 4. 本地预览生产包
yarn preview
```

---

## 七、演示动线参考

1. **首页检索**：输入关键词（如 `企鹅`、`吃瓜`）或点击 `# 标签` / `只看收藏`，展示实时筛选；
2. **视图切换与缓存**：切到「表格视图」→ 关闭「显示备注列」→ 切回「卡片视图」→ 再切回「表格视图」，验证 `<KeepAlive>` 状态保留；
3. **添加入库**：点「+ 添加表情包」→ 空提交展示表单校验 → 选本地图片或 `Ctrl + V` 粘贴截图并打标签入库 → 刷新浏览器确认持久化保留；
4. **详情编辑与使用**：点进任意表情包详情页 → 点「编辑信息」修改标题/标签保存 → 测试「复制图片」或「下载图片」→ 测试带二次确认弹窗的「删除」以及首页「恢复示例」。

---

## 八、后续展望

- **完整接口化与真实后端对接**：目前采用 Mock.js 模拟初始数据获取（`GET /mock/memes`），由 Pinia 持久化（`localStorage`）承载本地增删改与收藏；所有数据操作已统一收口在 `src/store/stash.js` 中，后续接入真实后端（如 SpringBoot / Node.js + 数据库 + 云对象存储）时，只需将 `addItem`、`updateItem`、`removeItem`、`toggleFavorite` 替换为对应的真实 `POST / PUT / DELETE` 接口调用即可平滑升级，前端视图组件几乎无需改动。
- **跨设备同步与大容量存储**：对接真实后端与对象存储后，可突破浏览器 `localStorage` 约 5MB 的本地容量限制，并支持账号登录与多端同步个人表情包库。
