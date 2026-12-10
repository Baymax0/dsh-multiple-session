<div align="center">

# dsh-multiple-session

**把多个会话并排钉在同一块网格里，每个窗口独立输入、独立切权限与模型**

Pin several sessions into one grid inside DeepSeek Harness — each pane keeps its own composer,
permission preset and model picker, so you can watch and steer several agents at once without
juggling windows.

[![DSH Web plugin](https://img.shields.io/badge/DSH-Web%20plugin-0f766e.svg)](https://github.com/Baymax0/dsh-multiple-session)
[![DSH >=0.2.2-rc.5 <3](https://img.shields.io/badge/DSH-%3E%3D0.2.2--rc.5%20%3C3-2563eb.svg)](#兼容性)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

</div>

![多窗口控制台：三个会话并排，各自独立输入](demo.png)

## 它解决什么

终端里的 Agent（例如 Claude Code）有一种「上帝视角」：多个对话同时在眼前，想在哪个里说话就在哪个里说话。桌面端和网页端的 Harness 通常做不到——要么一次只有一个对话，要么开一堆窗口然后丢失上下文。

`dsh-multiple-session` 把这种视角搬进 DSH：左侧栏点「多窗口控制台」，主区域就变成一块网格；把会话拖进来（或用右上角 `+` 选一个），每个会话就是一块可实时交互的窗口。

## 功能

**入口与布局**

- 侧栏面板列表里的「多窗口控制台」入口，和其他面板同构：选中即进入主区域整页，切到别的面板就离开，不是常驻悬浮层。
- 动态行布局：一行放不下时自动把最右侧窗口折到下一行，2 行、3 行或更多按需要产生。
- 窗口可拖拽重排（标题栏整条可拖，`⠿` 是把手），可拖到行下方新建一行；拖到放不下的行会显示红色虚线预览并弹回原位。
- 四边与四角均可拖拽改尺寸，最小 360×280；没有手动尺寸时按行内可用宽度等分。
- 窗口列表、行归属、尺寸与输入框高度持久化在 `localStorage`，刷新后原样恢复。

**添加窗口**

- 右上角 `+`：点开是一个会话列表弹层，点一条直接加窗，不再需要「先选再点 Add」。
- 也可以直接把侧边栏的会话拖进网格，落点决定位置：行尾追加、两窗之间插入、下方进入下一行。

**每个窗口**

- 单行标题栏：会话名（可点，回到单会话视图）｜权限选择｜模型选择｜`⠿` 拖拽把手，右侧 `⤢` 与 `×`；直角边框。
- 自绘 mini chat：Markdown 渲染、图片附件、斜杠命令、队列消息展示与移除、加载更早历史。
- **消息区只留对话本身**：工具调用、工具结果、命令卡片、推理块都不显示；模型注入的运行时提示行（时间戳、时区、耗时）也会被过滤掉。
- 处理中的窗口**不输出任何中间内容**，只在输入框上方悬浮一行 `正在处理中…（动作）（N 秒）`；因为它是绝对定位的，出现和消失都不会推动布局。
- 输入框：回车发送、`shift+回车` 换行；附件按钮是输入框内左侧的回形针；没有独立的发送按钮。
- 消息处理中，回形针会变成方形中止按钮，点一下打断当前回合。

**与主对话共享**

- 权限预设、模型目录、思考模式与主对话读写同一份会话状态。
- 需要审批 / 计划模式确认时，窗口内给出「回到主对话处理」的提示。

## 安装

从插件市场（推荐）：在市场里搜索 `dsh-multiple-session`，一键安装。

命令行：

```bash
dsh plugin --profile web add dsh-multiple-session
```

从 GitHub 源码安装（仓库内已包含构建产物）：

```bash
dsh plugin --profile web add github:Baymax0/dsh-multiple-session
```

本地开发时可直接链接目录：

```bash
dsh plugin --profile web add link:/path/to/dsh-multiple-session
```

安装后重启 DSH 生效。

## 兼容性

| 插件版本 | 适配的 DeepSeek Harness |
| --- | --- |
| `0.3.0` | **v0.2.2-rc.5**（仅此版本及以上） |

本插件只适配 v0.2.2-rc.5 及之后的 Harness，不再向下兼容更早的版本。`engines.dsh` 声明为 `>=0.2.2-rc.5 <3`，市场会据此显示兼容性。

## 目录结构

```
src/            host 半（插件入口）
src/client/     浏览器半：页面、窗口、工具栏、拖拽与持久化
tests/          jsdom 回归测试
scripts/        构建脚本
docs/           功能说明
```

## 开发与测试

```bash
pnpm install
pnpm run build        # tsc 编译 host 半 + tsdown 打包 client 半
pnpm run typecheck
pnpm test             # vitest + jsdom
```

`lib/` 是构建产物且已提交（GitHub 安装时直接可用）；改完源码记得重新构建并提交，再重启 DSH 生效。

## License

MIT，详见 [LICENSE](LICENSE)。
