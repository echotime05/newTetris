# newTetris（Tetris 复刻）

一个使用原生 ESM 与 Canvas 的俄罗斯方块复刻项目，包含完整的游戏循环、随机形状与颜色、碰撞检测、写盘堆叠、消行计分、等级与速度提升、开始/结束状态，以及下一块预览与调试网格。

## 快速开始

- 依赖：

  - 已安装 Python 3（用于启动本地静态服务器）；或使用任意静态服务器。
- 启动本地服务（Windows PowerShell）：

  - 在项目根 `newTetris` 目录下执行：

    ```powershell
    python -m http.server 8002
    ```
- 打开页面：

  - 复刻版本入口（推荐）：`http://localhost:8002/replicate/index.html`
  - 若直接双击 `replicate/index.html` 打开本地文件，也能运行（但建议走本地服务器以避免路径问题）。

## 操作说明（默认按键）

- `Enter`：开始 / 重新开始
- `ArrowLeft` / `ArrowRight`：左右移动
- `ArrowDown`：软降（向下一格）
- `Space`：硬降（直接落到底）
- `ArrowUp` 或 `X`：顺时针旋转
- `Z`：逆时针旋转
- `G`：切换棋盘网格（board grid）
- `P`：切换像素网格（pixel grid）

## 功能特性

- 随机形状与对应颜色（I/L/Z/S/O/J/T → 青/橙/红/绿/黄/蓝/紫）
- rAF 主循环与时间累积器自然下落
- 碰撞检测（跳过顶部区、阻止越界与与堆叠重叠）
- 落地写盘（使用 `color+1` 存储，避免与 `EMPTY=0` 冲突）
- 自底向上消行与计分（每清一行 +1）
- 等级随分数提升（`level = floor(score / 10) + 1`）
- 速度随等级提升（线性缩短间隔，设有最小下落间隔）
- 顶部合法性校验与 Game Over（新方块生成后立即判定）
- 下一块预览与右侧统计（分数、等级、用时）
- 调试网格：棋盘逻辑网格与 Canvas 像素网格

## 目录结构（复刻实现）

```
newTetris/
├── index.html
├── replicate/
│   ├── index.html
│   └── src/
│       ├── core/
│       │   ├── board.js        # 棋盘数据结构与清行
│       │   ├── collision.js    # 碰撞检测（越界/重叠，顶部跳过）
│       │   ├── constants.js    # 尺寸与边距、EMPTY 值
│       │   ├── piece.js        # 新方块生成（随机形状/颜色）、旋转方法
│       │   └── shapes.js       # 5×5 模板（Z/S/I/O/J/L/T）
│       ├── render/
│       │   └── canvas.js       # CanvasRenderer：绘制棋盘/方块/网格/预览/统计/状态
│       ├── systems/
│       │   └── game.js         # Game 类：状态机、循环、输入、计分/升级/速度、nextPiece
│       └── main.js             # 入口：创建并启动 Game，保留网格切换
└── README.md                    # 本文件
```

提示：`newTetris/src` 目录为另一套示例代码结构；本复刻实现以 `replicate/src` 为主。

## 核心模块说明

- `core/constants.js`
  - `boxSize`、`boardWidth=10`、`boardHeight=20`、`canvWidth`/`canvHeight`、`leftMargin`/`topMargin`、`EMPTY=0`。
- `core/shapes.js`
  - 使用 5×5 数组定义每种形状的模板（`1`=填充，`0`=空）。
- `core/piece.js`
  - `getNewPiece()`：从形状/颜色池随机选取，水平居中生成，`y=-2` 顶部进入。
  - `rotateShapeCW/rotateShapeCCW(shape)`：对 5×5 模板进行矩阵旋转。
- `core/collision.js`
  - `isValidPos(board, piece, dx=0, dy=0)`：越界与堆叠重叠判定；顶部 `by<0` 跳过。
- `core/board.js`
  - `createEmptyBoard()`：创建列优先二维数组 `board[x][y]` 并填 `EMPTY`。
  - `addPieceToBoard(board, piece)`：写盘（顶部跳过、越界保护），存 `color+1`。
  - `isCompleteLine(board, y)` / `clearCompletedLines(board)`：自底向上消行并顶行清空，返回清除行数。
- `render/canvas.js`
  - `CanvasRenderer`：创建 `<canvas>` 并绘制场景；包含调色板 `colors`。
  - 棋盘与网格：`drawBoard()`、`drawBoardGrid()`、`drawCanvasGrid()`、`drawCell()`、`drawPiece()`、`drawBoardCells()`。
  - 侧边信息：`drawNextPiece()`（5×5 预览）、`drawStatistics(score, level, startDate)`。
  - 状态文案：`drawStart()`、`drawGameOver()`。
- `systems/game.js`
  - 状态机：`didNotStart` / `gameOver` / `score` / `level` / `startDate` / `nextPiece`。
  - 速度：`DROP_INTERVAL_MS` 随等级线性缩短（基础 250ms / 步进 15ms / 最小 90ms）。
  - 循环：自然下落 → 落地写盘 → 清行/计分/升级 → 取 `nextPiece` 生成新方块 → 顶部合法性失败则结束。
  - 输入：左右/软降/硬降/旋转（含简易壁踢），`Enter` 开始/重开。

## 游戏机制要点

- 坐标与存储
  - 棋盘列优先：`board[x][y]`，与逻辑坐标一致。
  - 顶部区域（`by < 0`）不参与碰撞与写盘，允许方块从顶部“进入”。
- 颜色索引与空值冲突修复
  - 写盘使用 `color+1`，渲染时再映射回 `val-1`；避免被 `EMPTY=0` 误判为空导致“消失”。
- 清行计分与等级
  - 每清一行分数 +1；`level = floor(score / 10) + 1`。
  - 速度随等级提升，保证手感可预期；可按需要调整基础、步进与最小值。
- 结束判定
  - 新方块生成后立即对其原位合法性检查；失败则 `gameOver=true` 并提示重开。

## 开发与扩展建议

- 随机生成器：引入“七袋随机（7-bag）”提升形状分布公平性。
- 旋转墙踢：采用 SRS 踢偏移表，改善贴墙旋转体验。
- 高阶玩法：新增 `Hold`（暂存）、`Ghost`（影子）、多段消行奖励、连击与 T-Spin 计分等。
- 视觉与反馈：离屏 Canvas/差分绘制、消行动画、音效与触感反馈。
- 工程质量：ESLint/Prettier、单元测试（旋转/碰撞/消行），CI 与发布流程。
