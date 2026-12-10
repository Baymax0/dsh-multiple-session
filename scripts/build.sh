#!/bin/bash
# Build: compile src/ → lib/ with the package's own TypeScript, then bundle the
# client half into lib/client.js with tsdown.
#
# Requires `pnpm install` first (devDependencies pin the DSH client API this
# build targets; keep them in step with the Harness version in the README).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

TSC="node_modules/.bin/tsc"
TSDOWN="node_modules/.bin/tsdown"
if [ ! -x "$TSC" ] || [ ! -x "$TSDOWN" ]; then
  echo "build: dev dependencies missing — run 'pnpm install' first" >&2
  exit 1
fi

echo "=== Compiling src → lib (tsc) ==="
"$TSC" -p tsconfig.json

echo "=== Bundling client → lib/client.js (tsdown) ==="
"$TSDOWN"

# cordis 拒绝没有 apply 的插件对象；缺了它整条 bundle 会在启动时激活失败，
# 表现为 Web 端侧栏面板列表消失。构建后立刻拦下来，别等到重启才发现。
echo "=== Checking host entry exports apply ==="
if ! grep -q "export function apply" lib/index.js; then
  echo "build: lib/index.js 缺少 apply 导出 —— cordis 会把插件判定为 invalid plugin" >&2
  exit 1
fi

echo "=== Build complete ==="
