# One-click deploy: copy packages, apply wiring patch, rebuild, restart DSH.
# Run from the balance-plugin project root.
param(
    [string]$Repo = 'C:\Users\Administrator\deepseek-harness'
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$proj = Split-Path -Parent $root

Write-Host '==> 1/4 拷贝包源码到 DSH 仓库'
$dstBalance = Join-Path $Repo 'packages\balance\balance'
$dstUi = Join-Path $Repo 'packages\client\ui-balance'
New-Item -ItemType Directory -Path $dstBalance, $dstUi -Force | Out-Null
Copy-Item (Join-Path $proj 'packages\balance\balance\*') -Destination $dstBalance -Recurse -Force
Copy-Item (Join-Path $proj 'packages\client\ui-balance\*') -Destination $dstUi -Recurse -Force

Write-Host '==> 2/4 应用接线补丁'
$patch = Join-Path $proj 'patches\dsh-wiring.patch'
git -C $Repo apply --check $patch 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host '补丁可能已应用过（--check 失败），尝试强制应用...'
    git -C $Repo apply --3way $patch
    if ($LASTEXITCODE -ne 0) { throw '补丁应用失败，请手动检查接线清单' }
} else {
    git -C $Repo apply $patch
    if ($LASTEXITCODE -ne 0) { throw '补丁应用失败' }
}

Write-Host '==> 3/4 安装依赖并构建'
Push-Location $Repo
try {
    pnpm install --prefer-offline
    if ($LASTEXITCODE -ne 0) { throw 'pnpm install 失败' }
    pnpm run build
    if ($LASTEXITCODE -ne 0) { throw 'pnpm build 失败' }
} finally {
    Pop-Location
}

Write-Host '==> 4/4 重启 DSH（延迟 8 秒）'
$restart = Join-Path $proj 'scripts\restart-dsh.ps1'
$cmd = "powershell.exe -NoProfile -ExecutionPolicy Bypass -File $restart"
Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = $cmd } | Out-Null

Write-Host '完成！8 秒后 DSH 重启，请刷新 http://127.0.0.1:3080 查看余额。'
