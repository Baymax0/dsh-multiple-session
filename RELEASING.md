# 发布指南

把 `dsh-multiple-session` 发到 GitHub、npm 和 DSH 插件市场的完整步骤。

> 约定：`Baymax0` 指你的 GitHub 用户名，`<版本>` 指版本号（例如 `0.3.0`）。

## 0. 前置

- Node.js ≥ 22、npm、git，可选装 [GitHub CLI](https://cli.github.com/)。
- GitHub 账号（仓库需公开），npm 账号（可选，但装了体验更好）。
- 发布前先确认构建产物是最新的：

```bash
pnpm install
pnpm run typecheck
pnpm test
pnpm run build
```

`lib/` 需要一起提交——GitHub 安装直接从仓库取构建产物，不会在用户机器上编译。

## 1. 建仓库并推送

```bash
gh repo create dsh-multiple-session --public --source=. --remote=origin --push
```

或者手动在 GitHub 建空仓库（不要勾 README / .gitignore / license），然后：

```bash
git remote add origin https://github.com/Baymax0/dsh-multiple-session.git
git push -u origin main
```

推送后在仓库页面上添加 **`dsh-plugin`** topic（Settings → Topics），市场靠它发现插件。

## 2. 发布 npm（可选）

```bash
npm login
npm publish
```

注意事项：

- 包名 `dsh-multiple-session` 必须可用（`npm view dsh-multiple-session` 无输出即为可用）。
- `publishConfig.access` 已经是 `public`；如果要发到 scope 下（`@Baymax0/dsh-multiple-session`），需要同步改 `package.json` 的 `name`、`cordis.patch.yml` 的 `name`，以及 `src/index.ts` 里的 `export const name`。
- **`dsh plugin add <pkg>` 不会安装 24 小时内发布的版本**（pnpm 会静默落到满 24 小时的最新版）。自己验证时写明确版本：`dsh plugin add dsh-multiple-session@<版本>`。

## 3. 打 Release

```bash
git tag v<版本> && git push origin v<版本>
gh release create v<版本> --title "v<版本>" --notes "见 CHANGELOG"
```

Release 不是必须的，但市场卡片会读取最新版本号；如果插件无法从源码安装，还要在 Release 里附上 `dsh-multiple-session-<版本>.tgz`。

## 4. 提交到插件市场

市场是 [awesome-dsh-plugin](https://awesome-dsh-plugin.com)，收录数据在
[awesome-dsh-plugin/awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 的 `data/plugins/` 下，一个插件一个 YAML。

Fork 仓库后新建 `data/plugins/Baymax0__dsh-multiple-session.yml`：

```yaml
url: https://github.com/Baymax0/dsh-multiple-session
name: Baymax0/dsh-multiple-session
category: ui
description:
  en: 'Multi-session workbench for DeepSeek Harness: pin several sessions into one grid, each pane with its own composer, permission preset and model picker.'
  zh: '把多个会话并排放在同一块网格里，每个窗口独立输入、独立切权限与模型。'
icon: https://raw.githubusercontent.com/Baymax0/dsh-multiple-session/main/docs/icon-180.png
```

提交前自查（CI 会直接红叉）：

- 文件名校验：必须与 `url` 推出的 slug 一致。
- `url` 必须是 `https://github.com/Baymax0/<repo>` 形状。
- `category` 必须是官方取值之一（这里是 `ui`）。
- `description.en` 必填、单行、不以营销词开头；含 `: ` 时必须加引号。
- `icon` 必须是 GitHub 图床上的位图（png/jpg/webp），不接受 svg。
- 仓库创建需满 1 天、有真实可运行代码、带 `dsh-plugin` topic。

本地预览校验：

```bash
npm ci && node scripts/generate-readme.mjs   # 在 registry 仓库里执行
```

## 5. 发版检查清单

- [ ] `package.json` 的 `version` 已递增，`description` 与实际功能一致
- [ ] `cordis.patch.yml` 的 `id` / `name` 与新包名一致
- [ ] `lib/` 已重新构建并提交
- [ ] README 的安装命令、截图与功能描述都是当前版本
- [ ] `LICENSE` 的版权声明保持不变
- [ ] 打 tag 并推送
