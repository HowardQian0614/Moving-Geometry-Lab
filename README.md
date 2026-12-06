# 动点几何实验室 · Moving Geometry Lab

> 让抽象的路径自己走出来。

一个纯静态、零依赖的几何动点题演示项目。把学生最难「在脑子里想」的动点过程，变成可以**拖参数、拖时间、看轨迹**的动画。适合课堂演示、学生自学，也适合作为几何可视化项目的起点。

**在线地址**：<https://howardqian0614.github.io/moving-geometry-lab/>

## 为什么做这个

动点题的难点往往不是计算，而是**看不清运动过程**：点在哪、什么时候取极值、轨迹是什么形状。传统板书只能画几个静态位置，而这里可以：

- 连续播放动点的全过程，直观看到「先变小后变大」「始终不变」这类规律；
- 实时读数与图形同步，把几何直觉和数值验证对上；
- 打开轨迹，一眼看出直线、圆、椭圆、摆线等路径形状；
- 拖动参数，观察同一道题在不同尺寸下的不变量。

## 功能

- 12 个经典专题，覆盖三角形、圆、圆锥曲线、最值、面积、相似、空间展开；
- 每题配参数滑块、时间轴、播放/暂停、速度、轨迹开关、提示与实时读数；
- 纯 HTML + CSS + 原生 JavaScript + SVG，无构建步骤、无第三方库；
- 可直接双击 `index.html` 离线使用，也可部署到 GitHub Pages。

## 快速开始

```bash
git clone https://github.com/HowardQian0614/moving-geometry-lab.git
cd moving-geometry-lab
python -m http.server 8000
# 打开 http://localhost:8000
```

也可以直接双击 `index.html`。

用 `index.html?p=9` 这样的链接可以直接打开第 10 题（`p` 从 0 开始计数），方便分享某一道题。

运行测试：

```bash
node tests/smoke.js
```

## 题目一览

| # | 专题 | 核心结论 |
|---|---|---|
| 1 | 斜边上的垂足 | 垂线段最短，长度呈 U 形变化 |
| 2 | 将军饮马 | 轴对称把折线拉直，入射角 = 反射角 |
| 3 | 圆外定点到圆上动点 | 距离范围 [d−r, d+r] |
| 4 | 圆周角定理 | 同弧所对圆周角 = 圆心角一半 |
| 5 | 圆内接四边形 | 对角互补 |
| 6 | 椭圆 | 到两焦点距离之和 = 2a |
| 7 | 双曲线 | 到两焦点距离之差 = 2a |
| 8 | 抛物线 | 到焦点与到准线距离相等 |
| 9 | 动点与面积 | 同高三角形面积随底边线性变化 |
| 10 | 滚动圆与摆线 | 无滑动滚动，尖点处瞬时速度为 0 |
| 11 | 长方体表面最短路径 | 展开成平面后走直线 |
| 12 | 相似三角形中的动点 | PQ / BC = AP / AC |

详细数学说明见 [`docs/PROBLEMS.md`](docs/PROBLEMS.md)。

## 如何新增一道题

在 `js/problems.js` 的 `PROBLEMS` 数组里追加一个对象即可，页面目录会自动生成：

```js
{
  id: 'unique-id',
  title: '题目名称',
  tag: '三角形',
  level: '入门',
  question: '题干',
  hint: '解题提示',
  insight: '这道题想让人看到什么规律',
  params: [param('a', '参数名', 1, 5, .1, 3)],
  build: function (t, p) {
    // t ∈ [0,1] 是动画进度，p 是当前参数
    // 用 line/path/dot/label 等工具拼 SVG 字符串
    return {
      svg: '...',                 // 场景 SVG
      metrics: [m('读数名', 1.23)], // 右侧实时读数
      trail: [[x, y]]              // 世界坐标下的轨迹点
    };
  }
}
```

题目默认投影是「x 向右、y 向上、中心 (400,268)、比例 42」。若需自定义（如摆线、展开图），在 `build` 内调用 `setMap(fn)`。每次渲染前引擎会自动 `resetMap()`。

## 目录结构

```
moving-geometry-lab/
├── index.html              # 页面骨架
├── css/style.css           # 样式与 SVG 场景样式
├── js/problems.js          # 题库 + 绘图工具
├── js/app.js               # 播放器与交互
├── tests/smoke.js          # 零依赖冒烟测试
├── docs/PROBLEMS.md        # 数学说明
├── CONTRIBUTING.md         # 贡献指南
└── LICENSE                 # MIT
```

## 贡献

欢迎加题、修 bug、改进可视化。见 [`CONTRIBUTING.md`](CONTRIBUTING.md)。

## 许可

MIT © 2026 HowardQian0614
