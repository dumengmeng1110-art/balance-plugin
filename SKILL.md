# DSH 余额显示插件（dsh-balance）

## 概述
在 DeepSeek Harness Web 界面**聊天框正下方**显示 DeepSeek 账户余额的小插件。
双半（host + client）架构：服务端读 `DEEPSEEK_API_KEY` 调 DeepSeek 余额接口暴露远程方法，客户端挂到
`conversation.composer.dock` 槽位渲染「余额 ¥xx.xx」。

## 关键文件（位于 DSH 源码仓库 `C:\Users\Administrator\deepseek-harness`）
| 文件 | 作用 |
|---|---|
| `packages/balance/balance/src/index.ts` | 服务端：`BalanceService extends TypertRemoteService`，`@Remote('get')` 读余额 |
| `packages/balance/balance/src/types.ts` | `BalanceValue` 类型（仅类型，供客户端安全引用） |
| `packages/balance/balance/package.json` | 依赖：`dsh-credentials`、`dsh-typert-protocol`、`cordis`、`zod` |
| `packages/client/ui-balance/src/client/index.ts` | 客户端：`apply(ctx)` 注册 `conversation.composer.dock` 条目 |
| `packages/client/ui-balance/src/client/BalanceLine.tsx` | 渲染组件：`useEffect` 调 `ctx.remote.balance.get()` |
| `packages/client/ui-balance/tsdown.config.ts` | 必须存在：`clientBundle(...)` 让 host face 跳过、client face 打包 |
| `packages/api/remotes/src/client/index.ts` | 装配 `balanceRemote` 进远程命名空间 + 转发类型 |
| `packages/bundle/web-app/cordis.patch.yml` | 加两行：host 行 `balance` + client 行 `ui-balance` |
| `tsconfig.host.json` / `tsconfig.client.json` | 各加一条 project reference |

## 重建与部署
```powershell
cd C:\Users\Administrator\deepseek-harness
pnpm install --prefer-offline   # 链接新包
pnpm run build                  # tsc + tsdown（含 Typert 代码生成）+ vite 前端
```

## 重启 DSH（让新插件生效）
- 重启脚本：`C:\Users\Administrator\Documents\deepseek\launcher\restart-dsh.ps1`
  （延迟 8s 杀 3080 进程树再重启；用 WMI 脱离进程树启动，避免自杀）：
  ```powershell
  $cmd = "powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\Users\Administrator\Documents\deepseek\launcher\restart-dsh.ps1"
  Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = $cmd }
  ```
- 或桌面图标「停止 DSH」→「启动 DSH」。
- 重启后**刷新浏览器页面**（http://127.0.0.1:3080）。

## 验证
- 刷新后聊天框下方出现「余额 ¥xx.xx」（鼠标悬停显示 granted / topped up 明细）。
- 服务日志 `C:\Users\Administrator\Documents\deepseek\launcher\logs\dsh.out.log` 无 balance 相关报错。

## 常见问题
- **构建报 `Cannot find entry: lib/types/{index,invariant,startup}.js`**：客户端包缺 `tsdown.config.ts`，补上 `clientBundle(...)`。
- **构建报 `Could not resolve 'zod'`**：`packages/balance/balance/package.json` 的 `dependencies` 缺 `zod`（生成的 `typert.remote-client.js` 需要）。
- **刷新后不显示**：确认 cordis.patch.yml 两行已加、已重新构建、DSH 已重启。
