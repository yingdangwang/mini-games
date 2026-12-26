# 烟斗小游戏 · MINI GAMES LAB

即点即玩的原创 3D 小游戏合集与多风格可切换游戏主页（零构建纯静态，已适配 GitHub Pages 子路径部署）。

- **在线地址**：https://yingdangwang.github.io/mini-games/

## 收录游戏（3 款）

| 编号 | 游戏名称 | 路径 | 运行状态 |
|---|---|---|---|
| 01 | 《躲避子弹 3D · 猪笼城寨》 | `./games/dodge-a-bullet/` | ✅ 可直接游玩（4 位 PBR 主角热切换） |
| 02 | 《拉拉粑粑 3D · 奇幻闯关》 | `./games/poop10/` | ✅ 可直接游玩（6 大脑洞章节 + 图鉴） |
| 03 | 《竹巅对掌 · 内力争锋》 | `./games/palm-sumo/` | ✅ 开放 4 档 AI 对战 / 🔒 在线 1v1 联机因静态托管已暂关 |

## 6 套主页 UI 风格（顶部实时一键切换）

也可通过 URL 参数 `?style=<id>` 直接预览指定风格：

- `?style=switch`（默认）：**Switch 掌机陈列风** — 每款游戏一台独立横置 Nintendo Switch 掌机（手机端严格一栏一个，PC 端双列自适应）
- `?style=clean`：**清爽大厅** — 现代明亮浅色毛玻璃卡片网格
- `?style=poki`：**极简直达** — 高饱和圆角大封面磁贴流（首款 2×2 焦点）
- `?style=portal`：**综合门户** — 深空黑金杂志风 Hero + 小游戏 + 网游导览扩展专栏
- `?style=arcade`：**复古街机** — 暗夜霓虹灯箱机柜与扫描线风格
- `?style=zine`：**潮玩手账** — 暖纸底粗黑描边波普贴纸卡片

## 如何新增或暂时关闭小游戏（3 步）

1. 将新游戏的静态文件放入 `games/<新游戏目录>/`（入口为 `index.html`，内部资源与返回主页链接 `../../` 使用相对路径）。
2. 编辑唯一数据配置中心 `data/games.js`，在 `games: [ ... ]` 数组末尾复制模板对象并填写标题、`playUrl`、`joycon` 左右手柄配色与 `coverTheme`。
3. 如某个新游戏暂时无法在 GitHub Pages 上运行（例如依赖后端联机服务器），设置 `enabled: false` 与 `disabledReason` 即可在全部 6 种 UI 风格中统一置灰锁定。

> **注意**：仓库根目录的 `.nojekyll` 空文件用于禁用 Jekyll 过滤，确保 `games/dodge-a-bullet/_ext/` 下划线目录中的 `three.min.js` 可被正常访问。
