# 数据结构算法可视化 · Interactive Algorithm Animations

[中文](#中文) | [English](#english)

**在线访问 / Live Demo**：[https://mikeqiu89.github.io/Interactive-Algorithm-Animations/](https://mikeqiu89.github.io/Interactive-Algorithm-Animations/)

---

<a id="中文"></a>
## 中文

一个纯前端、零依赖、可交互的**数据结构算法可视化学习手册**。依据《数据结构复习》（王道考研）整理，把全书 8 章的核心算法全部做成"能跑给你看"的动画：单步执行、自动播放、自定义输入，并同步高亮书中风格的 C 伪代码与考点提示。

![总览](docs/shots/01-overview.png)

### ✨ 特性

- **38 个交互动画**，覆盖 8 大章节（见下表）
- **单步 / 自动播放 / 变速**，每一步都有文字讲解
- **自定义数据**：几乎所有模块都可以输入自己的数据重新演示
- **双主题**：黑夜（深蓝）/ 白天（米色暖调），右上角一键切换
- **中英双语**：右上角一键切换语言
- **同步伪代码**：动画下方显示书中风格的 C 代码，当前执行行高亮
- **零依赖**：纯 HTML + CSS + 原生 JavaScript（Canvas），双击 `index.html` 即可离线使用

### 📚 覆盖内容

| 章节 | 模块 |
|---|---|
| 第1章 绪论 | 时间复杂度增长曲线对比 |
| 第2章 线性表 | 顺序表插入/删除、单链表指针操作、三次逆置循环左移（真题） |
| 第3章 栈和队列 | 顺序栈、循环队列（交互式）、括号匹配、中缀→后缀、后缀求值 |
| 第4章 串 | 朴素匹配 BF、KMP（next 数组构建 + 匹配） |
| 第5章 树 | 先/中/后/层序遍历（含递归调用栈）、前序+中序重建、哈夫曼树与编码、并查集 |
| 第6章 图 | BFS/DFS、Prim、Kruskal、Dijkstra、Floyd、拓扑排序、关键路径（ve/vl/e/l） |
| 第7章 查找 | 折半查找+判定树、BST 增删、AVL 四种旋转、红黑树插入、B树分裂、散列表（拉链/线性探测） |
| 第8章 排序 | 插入/折半插入/希尔/冒泡/快排/简单选择/堆排（树+数组双视图）/归并/基数、性能对比表、外部排序归并树 |

### 🖼 截图预览

| 快速排序 Partition | Dijkstra 最短路径 |
|---|---|
| ![快排](docs/shots/02-quicksort.png) | ![Dijkstra](docs/shots/03-dijkstra.png) |

| AVL 四种旋转 | 拉链法散列表 |
|---|---|
| ![AVL](docs/shots/04-avl.png) | ![散列表](docs/shots/05-hashchain.png) |

### 🚀 使用

**方式一（推荐）**：直接访问上方 GitHub Pages 在线地址。

**方式二（离线）**：下载仓库后双击打开 `index.html`，无需安装任何东西。

每个模块的通用操作：

| 操作 | 说明 |
|---|---|
| `▶ 播放` / `下一步` / `◀ 上一步` | 控制动画进度，右侧显示当前步数 |
| 速度下拉框 | 0.5x ~ 4x 变速 |
| 输入框 + `重新演示` | 换成自己的数据再看一遍 |
| 右上角 🌙 / EN | 切换白天/黑夜主题、中文/English |

### 🗂 目录结构

```
├── index.html      # 页面骨架 + 侧栏导航
├── css/style.css   # 双主题样式（黑夜 / 白天）
├── js/
│   ├── common.js   # 动画播放器框架 + Canvas 绘图工具 + 主题/语言系统
│   └── ch1~ch8.js  # 各章节的可视化模块（每章独立一个文件）
└── docs/shots/     # README 截图
```

### 📝 说明

- 内容依据个人复习用的《数据结构复习》讲义整理，代码风格与书中 C 伪代码保持一致，**仅供个人学习使用**。
- 动画基于"状态快照 + 逐步播放"实现：每个算法预先计算全部步骤状态，播放器只负责前进/后退，因此可以随时切主题、切语言而不丢进度。

---

<a id="english"></a>
## English

A dependency-free, interactive **visual guide to data-structure algorithms**. Built from a graduate-entrance-exam review book, it turns every core algorithm of all 8 chapters into animations you can step through — with synced pseudocode highlighting and exam tips, in both Chinese and English.

**Live demo**: [https://mikeqiu89.github.io/Interactive-Algorithm-Animations/](https://mikeqiu89.github.io/Interactive-Algorithm-Animations/)

### Features

- **38 interactive animations** across 8 chapters (complexity, lists, stacks & queues, strings, trees, graphs, searching, sorting)
- **Step / auto-play / speed control** with a narration line for every step
- **Custom input** for almost every module
- **Two themes** (dark navy / warm cream) and **two languages** (中文 / English), toggled top-right
- **Synced pseudocode**: book-style C code under each animation with the current line highlighted
- **Zero dependencies**: plain HTML + CSS + vanilla JS (Canvas). Just open `index.html`.

### Usage

Open the GitHub Pages link above, or download the repo and double-click `index.html`.

### Note

For personal study only, based on a personal review handout. The player is snapshot-based: every algorithm pre-computes its full state timeline, so switching theme or language never loses your place.
