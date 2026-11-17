# 验证记录 · 2026-11-13

- pnpm install、pnpm test、pnpm build 通过。构建存在 Three.js 主包超过 500 KB 的提示，gzip 约 152 KB。
- 原始 textured.glb 与项目模型 SHA-256 一致：00e5f1aa7470c046c83aeab884288301132b0b0db5628dfbb912889ccf795f14。
- Tabbit 实际打开查看 GLB 与材质。一次自动长按因窗口失焦在 18% 停止，符合失焦取消规则。
- 独立 Chrome 浏览器验证：21% 松手后继续 → 100% → 松手 → 记录；2 次长按；PNG 下载到 docs/test-record.png；重启返回入口；无 pageerror。
- 桌面 1440×900、移动端 390×844 截图保存在本目录。移动端初次发现裁切，拉远镜头后重新检查。
- 尚未做真实手机触摸设备测试、公网部署或模型损坏自动化测试。

## 空间升级
- OrbitControls 浏览器输入测试：拖动后方位角实际改变；滚轮距离从 15 改到约 18.32；双击恢复距离 15、方位角 .16。
- 场景拖动进度保持 0；按钮长按推进约 11% 时摄影机方位角保持 .16。
- 视角边界与缩放边界通过断言；桌面、手机和边界截图分别为 orbit-desktop.png、orbit-mobile.png、orbit-limit.png。
- 完整实验复测通过：暂停、继续、完成、松手、PNG 下载、重启；浏览器无 pageerror。
- 角度上限根据实拍截图收紧为仰角 50°，最小距离改为 13，避免顶灯前景遮挡。
- 实际低端设备帧率、真实触摸设备仍未测；不以桌面自动化结果保证所有设备性能。

## 整体展厅
- Chrome 检查海报首页、桌面、390 × 844 手机尺寸、隔板半升和完全升起。检查截图见 hall-intro.png、hall-desktop.png、hall-mobile.png、hall-midway.png、hall-closed.png。
- 拖动、缩放、双击复位、鼠标长按、Space 继续、结束、PNG 下载、重启通过。
- 状态机测试和生产构建通过。构建保留包体大小提示。

## 海报首页与 V2 舱体
- Chrome 实测 1440 × 900、390 × 844、360 × 640 和 844 × 390 首页。检查标题、副标题、双舱与入口间的间距。截图见 poster-desktop.png、poster-mobile.png、poster-compact.png、poster-landscape.png。
- Aholo V2 GLB 通过结构检查与四向渲染检查，接入后复测拖动、缩放、复位、鼠标长按、Space、完成、PNG 导出与重启。

## 实验场景视觉重构 V2

- 连续环形内墙、顶棚与同色地面替代原先有断面的墙体。默认镜头正对双舱与灯盘。
- 灯盘可见几何、面光、投影光与接触阴影分别控制。接触阴影采用共享渐变贴图，随舱体移动。
- 五片程序建模的磨砂花瓣各自绕底部铰链翻转。原屏障 GLB 保留，模型安装接口仍在。
- 在 Three.js 中以三档视线高度和三档横向偏移取九条舱间射线，完全展开时均命中花瓣几何。
- 桌面 Chrome 验证进入、0%／50%／100% 退出、重入清零、拖动、缩放、复位、长按、完成、PNG 下载、重启及静音。
- 截图见 art-v2-idle.png、art-v2-50.png、art-v2-100.png、art-v2-oblique.png。按用户要求以桌面为验收目标。


## 2026-11-13 — spacing, presence and browser identity

- Widened stage to 10.1 and each rail run to 2.85; pod centers travel from ±3.35 to ±2.65. Retained original pod GLB and core state machine.
- Added a smooth seated procedural counterpart inside the right pod, attached to its moving root.
- Removed backgrounds from back, sound and progress overlays, including the gauge inset. Retained hover and keyboard-focus feedback.
- Browser title: `DISTANCE. --TEMPO`. Favicon derived from the supplied chair PNG, with transparent square padding; PNG 256px, ICO 16/32/48/64/128/256px.
- Node state-machine test and Vite production build passed. Existing bundle-size warning remains.
- Real headless Chrome regression passed: exit at 0/50/100%, reentry/reset, orbit/zoom/reset, completion, record PNG export, restart and mute; no browser errors. Desktop screenshots updated in art-v2-*.png.
- Development and production-preview browser checks passed: exact title, HTTP 200 for both icons, PNG decoded to 256x256, ICO signature valid; production controls have transparent computed backgrounds. Native bookmark UI was not manually tested.


## 2026-11-13 — 第二轮语言评审

- 按逐项清单更新返回、长按副文案、接近度标签、保存和重启按钮；机器状态、品牌与记录卡正文、metrics 和导出记录英文保持原样。
- 第 8 项：390×844 当前版本首页、加载期间、实验初始画面未复现中央灰色矩形平板。检查现有中央圆形基座、铰链及渐变接触阴影，不能把未复现现象归因于其中任何一项；本轮未删除或修改这些几何与阴影。
- 第 9 项：原代码确实先显示程序占位再替换 GLB。现已在异步加载时隐藏双舱根节点，成功后显示真实模型；双模型加载均失败才显示占位。加载标签为“正在加载舱体模型…”，失败为“占位展示：舱体模型加载失败”，成功隐藏标签。浏览器拦截并暂停 GLB 请求验证加载画面；模拟 503 验证失败标签，模拟错误不计入正常页面报错。
- Chrome 已完成 1792×949 与 390×844 文案、完成/松开状态、记录卡英文、重启和退出检查，正常运行无控制台错误。截图 review2-{desktop,mobile}-{loading,home,experiment,record}.png。移动结果卡曾被 grid 自动最小列宽撑出视口，增加 minmax(0,1fr) 列约束后通过。用户随后明确取消移动适配，后续工作仅验收桌面，不继续调整手机场景。
- machine.js、camera.js、apparatus.js 修改前后哈希相同；状态机测试通过，生产构建通过（原有包体积提示保留）。

## 2026-11-16 — 桌面 MVP 收尾

- 禁止在模型仍加载时进入实验；模型成功或明确回退占位后入口开放，保持原有失败提示。声音按钮同步 aria-pressed。
- 更新 README 的真实技术栈、V1/V2 优先级、完整流程和桌面验收边界。
- 新增 scripts/smoke.cjs，使用已有 Playwright + Chrome 运行。1792×949 实测加载入口保护、松开保持、返回清零、重入、旋转缩放复位、完成、记录 PNG 下载、重启与静音通过；无页面异常或控制台 error。
- 截图：mvp-home.png、mvp-initial.png、mvp-complete.png、mvp-record.png。
- 状态机测试通过；生产构建成功。未修改状态机、相机、花瓣逻辑。仍有原有的大包提示；未开展移动适配、联网人物、正式花瓣资产或公开部署。
