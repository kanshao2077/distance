# DISTANCE. --TEMPO

桌面端单人 3D 交互艺术 MVP，Vite + 原生 Three.js。无后端、无账号、无真实联网人物。

## 运行

Node 22+，执行 `pnpm install --frozen-lockfile`、`pnpm dev`，打开终端显示的网址。
`pnpm test` 运行状态机测试；`pnpm build` 生成可静态托管的 `dist/`；`pnpm preview` 预览生产构建。未发布公网。

## 完整体验

1. 模型加载完成后点击 ENTER EXPERIMENT。加载期间入口禁用，左下显示中文加载提示。
2. 长按独立按钮或空格约 8 秒。松开暂停并保留进度。
3. 连接达到 100% 后松开，等待 4 秒查看记录。
4. 保存记录导出本地 PNG；重新实验回到初始进度。
5. 任意阶段点击“返回展览”或 ESC 返回首页，清空进度与音效。

场景空白处拖动旋转、滚轮缩放、双击复位。声音开关独立控制。窗口失焦和切换标签页会取消长按。

## 资产与边界

优先使用 `public/assets/models/distance-pod.glb`（用户提供的 V1）；失败后尝试 V2，再失败才显示程序占位并明确提示。加载期间不展示占位舱。
右舱人形是程序构建的虚拟对端。花瓣为现有简化几何，正式 GLB 接口保留。控制台在展台左侧后方，朝向角 45°。
机器播报、品牌、记录正文保持英文；操作辅助文案采用中文。SAFETY / CONTACT 为虚构机器宣称，不是科学测量。
字体请求失败时使用系统回退字体。场景含较大 GLB 和 Three.js 包，首次加载受网速影响。此版本以桌面端为验收目标，不继续移动端适配。

## 文件

- src/main.js：页面、输入、音频、资产接入与记录导出
- src/machine.js：实验状态机
- src/camera.js：有限相机控制
- src/gallery.js / lighting.js / apparatus.js：空间、灯光与花瓣
- src/presence.js：坐姿虚拟人
- docs/verification.md：验收记录

浏览器回归：安装 Playwright 的环境执行 `node scripts/smoke.cjs`，默认测试 localhost:5173，可通过 DISTANCE_URL 指定地址；脚本需开发服务的只读状态查询。可设置 PLAYWRIGHT_MODULE 和 CHROME_PATH 使用已有浏览器运行环境。

## 作品与评审材料

[查看设计报告 PDF](output/pdf/DISTANCE-Design-Report.pdf)

![当前实验空间](docs/console-position.png)

仓库保留运行所需 GLB 与代表性过程截图；不包含原始生成归档、凭据、node_modules 或临时文件。
