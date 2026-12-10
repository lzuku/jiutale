#requires -Version 5.1
<#
  本地开发：后台投票 API（4322）+ 前台 astro preview（127.0.0.1:4321）
  用法：.\dev.ps1
  注意：preview 读的是 dist/ 快照；改了源码要先构建（.\deploy.ps1 -Preview 会先构建再预览）。
#>
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

Write-Host '==> 解析 Node 22 可执行文件' -ForegroundColor Cyan
$node22 = (& npx -y node@22.23.4 -e "process.stdout.write(process.execPath)") 2>$null
if (-not $node22 -or -not (Test-Path $node22)) {
  Write-Host '[失败] 找不到 Node 22。确认能联网执行 npx -y node@22.23.4。' -ForegroundColor Red
  exit 1
}

Write-Host '==> 启动投票 API（4322）' -ForegroundColor Cyan
$vote = Start-Process -FilePath $node22 -ArgumentList 'server/vote-server.mjs' -WorkingDirectory $Root -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 2
if ($vote.HasExited) {
  Write-Host '[失败] 投票服务启动即退出：4322 可能被占用，或 server/votes.json 损坏。' -ForegroundColor Red
  exit 1
}

Write-Host ''
Write-Host '  站点预览：http://127.0.0.1:4321/' -ForegroundColor Green
Write-Host '  投票接口：http://127.0.0.1:4322/api/vote/bathroom-foam' -ForegroundColor Green
Write-Host '  按 Ctrl+C 退出，会同时关闭投票进程。' -ForegroundColor DarkGray
Write-Host ''

try {
  & npx -y node@22.23.4 node_modules/astro/bin/astro.mjs preview --host 127.0.0.1 --port 4321
} finally {
  if ($vote -and -not $vote.HasExited) {
    Stop-Process -Id $vote.Id -Force -ErrorAction SilentlyContinue
    Write-Host '已关闭投票进程。' -ForegroundColor DarkGray
  }
}
