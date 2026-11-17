# DISTANCE 开源参考筛选

核验日期：2026-11-13。当前项目实际为 Vite + 原生 Three.js；不为引用示例迁移到 React。后续只按桌面端验收。

| 来源 | 可借鉴内容 | 对 DISTANCE 的判断 |
| --- | --- | --- |
| [Three.js RectAreaLight 示例](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_lights_rectarealight.html) | 面光源的尺寸、朝向与粗糙度配合 | 最适配当前技术栈；当前已有面光，下一次光照修改应调光源几何关系和反射形状，不叠加亮度。 |
| [Drei Lightformer](https://github.com/pmndrs/drei/blob/master/src/core/Lightformer.tsx) | 用可控形状建立环境反射高光 | 可借鉴矩形/环形反射面的思路，用原生 Three.js 实现；无须引入 React/Drei。 |
| [Drei AccumulativeShadows](https://github.com/pmndrs/drei/blob/master/src/core/AccumulativeShadows.tsx) | 多帧累积与扰动光源获得软阴影 | 适合静态产品展示；本项目舱体和花瓣运动，直接照搬会需要重置/持续更新，有性能和拖影代价，暂不采用。 |
| [Google model-viewer](https://github.com/google/model-viewer/blob/master/packages/modelviewer.dev/data/docs.json) | loading/progress/reveal 分离 | 借鉴加载状态和正式呈现分离的交付方式，保留当前加载器；不把整个互动场景改成模型查看器。 |

本轮只研究，不新增依赖、不复制外部代码、不改灯光系统。上述可借鉴性为结合现有代码的工程判断，不是这些项目对 DISTANCE 的效果保证。
