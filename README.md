# DSH Balance Plugin（DeepSeek 余额显示插件）

在 **DeepSeek Harness** Web 界面聊天框正下方显示 DeepSeek 账户余额的小插件。

![效果] 聊天框下方一行：「余额 ¥52.61」（悬停显示 granted / topped up 明细）

## 架构

双半插件（host + client）：

```
┌─────────────────────────────┐        ┌──────────────────────────────┐
│ 服务端（Node, host half）      │        │ 浏览器（client half）           │
│ packages/balance/balance     │        │ packages/client/ui-balance    │
│                              │        │                              │
│ BalanceService               │  RPC   │ BalanceLine.tsx              │
│  @Remote('get')              │◄──────►│  挂 conversation.composer.dock│
│  读 DEEPSEEK_API_KEY         │ balance│  渲染「余额 ¥xx.xx」           │
│  fetch api.deepseek.com      │ /get   │                              │
└─────────────────────────────┘        └──────────────────────────────┘
```

- **服务端**：`BalanceService extends TypertRemoteService`，用 `ctx.credentials.resolve('DEEPSEEK_API_KEY')`
  读 key，`fetch('https://api.deepseek.com/user/balance')` 取余额，暴露远程方法 `balance/get`。
- **客户端**：注册到 `conversation.composer.dock`（聊天框下方槽位），挂载时调用 `ctx.remote.balance.get()` 渲染。

## 项目结构

```
balance-plugin/
├── SKILL.md                    # 可复用技能文档（存到 ~/.dsh/skills/ 即成为 DSH 技能）
├── README.md
├── packages/
│   ├── balance/balance/        # 服务端包源码
│   └── client/ui-balance/      # 客户端包源码
├── patches/
│   └── dsh-wiring.patch        # 对 DSH 仓库的接线改动（git diff）
└── scripts/
    ├── deploy.ps1              # 一键部署：拷包 + 打补丁 + 构建 + 重启
    └── restart-dsh.ps1         # 延迟重启 DSH（WMI 脱离进程树）
```

## 部署（到 DSH 源码仓库）

前置：DSH 源码在 `C:\Users\Administrator\deepseek-harness`，node ^22.19，pnpm 已装。

```powershell
# 一键部署
powershell -ExecutionPolicy Bypass -File scripts\deploy.ps1

# 或手动：
# 1. 拷贝 packages/ 下两个包到 deepseek-harness\packages\ 对应位置
# 2. git apply patches\dsh-wiring.patch
# 3. cd deepseek-harness && pnpm install && pnpm run build
# 4. 重启 DSH（scripts\restart-dsh.ps1）并刷新页面
```

## 接线清单（patches/dsh-wiring.patch 内容）

| 文件 | 改动 |
|---|---|
| `packages/api/remotes/src/client/index.ts` | import + 装配 `balanceRemote`，转发 `BalanceValue` 类型 |
| `packages/api/remotes/package.json` | peer/devDeps 加 `@deepseek-ai/dsh-balance` |
| `packages/api/remotes/tsconfig.client.json` | reference 加 `../../balance/balance` |
| `packages/bundle/web-app/package.json` | deps 加 `dsh-balance`、`dsh-client-ui-balance` |
| `packages/bundle/web-app/cordis.patch.yml` | host 行 `balance` + client 行 `ui-balance` |
| `tsconfig.host.json` | reference 加 `packages/balance/balance` |
| `tsconfig.client.json` | reference 加 `packages/client/ui-balance` |

## 常见问题

- 构建报 `Cannot find entry: lib/types/{index,invariant,startup}.js` → 客户端包缺 `tsdown.config.ts`。
- 构建报 `Could not resolve 'zod'` → `packages/balance/balance/package.json` 的 `dependencies` 缺 `zod`。
- 刷新不显示 → 确认补丁已打、构建完成、DSH 已重启。
