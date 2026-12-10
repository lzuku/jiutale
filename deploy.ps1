#requires -Version 5.1
<#
  一键构建 + 部署到 Cloudflare Pages 生产分支（test）
  用法：
    .\deploy.ps1               # 重建边缘数据 -> 构建 -> 回归闸门 -> 部署 -> 线上抽查
    .\deploy.ps1 -SkipSeed     # 只改代码/文案、没动商品数据时用
    .\deploy.ps1 -RegressOnly  # 只对现有 dist 跑回归闸门，不构建也不部署
    .\deploy.ps1 -Preview      # 只构建并本地预览，不部署
  硬性规则：部署前必须先过 scripts/regress.mjs，任何一项失败即 exit 1，不带病发布。
#>
[CmdletBinding()]
param(
  [switch]$SkipSeed,
  [switch]$Preview,
  [switch]$RegressOnly
)

$ErrorActionPreference = 'Stop'
$ProjectName = 'jiutale'
$Branch = 'test'
$ProdUrl = 'https://jiutale.net/'
$PreviewUrl = 'https://jiutale-9q1.pages.dev/'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

$script:LastNativeLog = ''

function Write-Step($msg) {
  Write-Host "`n==> $msg" -ForegroundColor Cyan
}

# 用 Start-Process 跑原生命令：stderr 只落文件，不会被 PowerShell 当成终止性错误
function Invoke-NativeLogged {
  param([string[]]$parts, [switch]$Echo)
  $out = Join-Path $env:TEMP ("jiutale-out-" + [guid]::NewGuid().ToString('N').Substring(0, 8) + ".log")
  $err = Join-Path $env:TEMP ("jiutale-err-" + [guid]::NewGuid().ToString('N').Substring(0, 8) + ".log")
  $exe = $parts[0]
  $argLine = ''
  if ($parts.Count -gt 1) {
    $argLine = ($parts[1..($parts.Count - 1)] | ForEach-Object { if ($_ -match '\s') { '"' + $_ + '"' } else { $_ } }) -join ' '
  }
  $env:NO_COLOR = '1'
  $p = Start-Process -FilePath $exe -ArgumentList $argLine -WorkingDirectory $Root -NoNewWindow -Wait -PassThru -RedirectStandardOutput $out -RedirectStandardError $err
  $text = ''
  if (Test-Path $out) { $text += [IO.File]::ReadAllText($out, [Text.Encoding]::UTF8) }
  if (Test-Path $err) { $text += [IO.File]::ReadAllText($err, [Text.Encoding]::UTF8) }
  $text = [regex]::Replace($text, '\x1b\[[0-9;]*[A-Za-z]', '')
  $script:LastNativeLog = $text
  if ($Echo -and $text.Trim()) { Write-Host $text.TrimEnd() }
  Remove-Item $out, $err -Force -ErrorAction SilentlyContinue
  return $p.ExitCode
}

function Fail($step, $reason) {
  Write-Host "`n[失败] $step" -ForegroundColor Red
  Write-Host "常见原因：$reason" -ForegroundColor Yellow
  Write-Host '已中止，线上没有任何改动。' -ForegroundColor Yellow
  exit 1
}

# 预部署回归闸门：只读 dist，失败即中止，不带病发布
function Invoke-RegressGate($Label) {
  Write-Step $Label
  if (-not (Test-Path 'dist')) {
    Fail '回归闸门' 'dist 不存在；先去 -RegressOnly 跑构建后的产物，或直接跑 .\deploy.ps1'
  }
  $t0 = Get-Date
  $code = Invoke-NativeLogged @('npx', '-y', 'node@22.23.4', 'scripts/regress.mjs') -Echo
  $secs = [math]::Round(((Get-Date) - $t0).TotalSeconds, 1)
  if ($code -ne 0) {
    Write-Host "`n[闸门] 预部署回归未通过，已阻止部署（耗时 ${secs}s）" -ForegroundColor Red
    Write-Host '       修复后可用 .\deploy.ps1 -RegressOnly 单独复验，不必每次都构建。' -ForegroundColor Yellow
    exit 1
  }
  Write-Host "  [闸门] 通过，耗时 ${secs}s" -ForegroundColor Green
}

# 横向溢出闸门：无头 Chrome 真实视口扫 dist，溢出或报错即中止
function Invoke-OverflowGate($Label) {
  Write-Step $Label
  $t0 = Get-Date
  $code = Invoke-NativeLogged @('npx', '-y', 'node@22.23.4', 'scripts/check-overflow.mjs') -Echo
  $secs = [math]::Round(((Get-Date) - $t0).TotalSeconds, 1)
  if ($code -ne 0) {
    Write-Host "`n[闸门] 横向溢出检查未通过，已阻止部署（耗时 ${secs}s）" -ForegroundColor Red
    Write-Host '       先看上方 [溢出] / [报错] 行，修复后可用 .\deploy.ps1 -RegressOnly 复验。' -ForegroundColor Yellow
    exit 1
  }
  Write-Host "  [闸门] 通过，耗时 ${secs}s" -ForegroundColor Green
}

Write-Host '==================================================' -ForegroundColor DarkGray
Write-Host ' 就它了 · 构建部署' -ForegroundColor White
Write-Host " 项目：$ProjectName    生产分支：$Branch" -ForegroundColor White
Write-Host " 跳过边缘数据：$SkipSeed    仅本地预览：$Preview    仅回归：$RegressOnly" -ForegroundColor White
Write-Host '==================================================' -ForegroundColor DarkGray

if ($RegressOnly) {
  Invoke-RegressGate '仅回归（-RegressOnly：不构建、不部署）'
  Invoke-OverflowGate '仅回归 · 横向溢出闸门（375/768/1440）'
  exit 0
}

Write-Step '0/6 本次改动概览'
if (Test-Path '.git') {
  $changed = @(& git status --porcelain 2>$null)
  if ($changed.Count -gt 0) {
    $changed | Select-Object -First 12 | ForEach-Object { Write-Host "  $_" }
    if ($changed.Count -gt 12) { Write-Host "  … 共 $($changed.Count) 项，用 git status 查看全部" }
  } else {
    Write-Host '  git 工作区干净'
  }
} else {
  Write-Host '  当前目录没有 .git，无法列出 diff；请自行确认改了哪些文件。'
}
$itemCount = (Get-ChildItem 'src/content/items' -Filter *.yaml -File).Count
Write-Host "  商品 YAML：$itemCount 件"

if (-not $SkipSeed) {
  Write-Step '1/6 重建边缘数据 functions/_data'
  $code = Invoke-NativeLogged @('npx', '-y', 'node@22.23.4', 'scripts/gen-edge-data.mjs') -Echo
  if ($code -ne 0) {
    Fail '重建边缘数据' '商品 YAML 校验失败、seed-votes.ts 有语法错误，或 npx 拉取 Node 22 失败'
  }
} else {
  Write-Host "`n==> 1/6 已跳过边缘数据重建（-SkipSeed）" -ForegroundColor DarkGray
}

Write-Step '2/6 构建静态站点'
$code = Invoke-NativeLogged @('npx', '-y', 'node@22.23.4', 'node_modules/astro/bin/astro.mjs', 'build')
if ($code -ne 0) {
  ($script:LastNativeLog -split "`n" | Select-Object -Last 40) | ForEach-Object { Write-Host $_ }
  Fail '构建' 'YAML 字段不符合 schema、模板语法错误，或误用了系统 Node（必须 >= 22.23.4）'
}
$buildText = $script:LastNativeLog
$pageMatch = [regex]::Match($buildText, '(\d+)\s+page\(s\) built')
$pageCount = if ($pageMatch.Success) { $pageMatch.Groups[1].Value } else { '未知' }
Write-Host "  构建完成：$pageCount 页"

Write-Step '2.5/6 生成搜索索引（jieba 分词 + 拼音 + 意图词表）'
$code = Invoke-NativeLogged @('npx', '-y', 'node@22.23.4', 'scripts/build-search-index.mjs') -Echo
if ($code -ne 0) {
  Fail '搜索索引' 'dist/search-index.json 不存在（先构建成功），或构建期依赖缺失（npm i -D jieba-wasm pinyin-pro）'
}

if ($Preview) {
  Invoke-RegressGate '3/6 预部署回归闸门（-Preview 也先过闸门）'
  Invoke-OverflowGate '3.5/6 横向溢出闸门（-Preview 也先过闸门）'
  Write-Step '本地预览（不部署，闸门已通过）'
  Write-Host '  预览地址：http://127.0.0.1:4321/'
  Write-Host '  投票接口：http://127.0.0.1:4322/ （用 .\dev.ps1 可一并启动）'
  Write-Host '  按 Ctrl+C 结束预览。'
  & npx -y node@22.23.4 node_modules/astro/bin/astro.mjs preview --host 127.0.0.1 --port 4321
  exit $LASTEXITCODE
}

Invoke-RegressGate '3/6 预部署回归闸门（任一项失败即中止）'
Invoke-OverflowGate '3.5/6 横向溢出闸门（375/768/1440 真实视口，失败即中止）'

Write-Step "4/6 部署到 Cloudflare Pages（--branch $Branch）"
# wrangler@4 要求 Node >= 20，系统 Node 是 16；把 npx 拉到的 Node 22 目录前置到 PATH 再跑
$node22 = (& npx -y node@22.23.4 -p 'process.execPath' 2>$null | Select-Object -Last 1)
if ($node22) { $env:PATH = (Split-Path $node22.Trim()) + ';' + $env:PATH }
$code = Invoke-NativeLogged @('npx', '-y', 'wrangler@4', 'pages', 'deploy', 'dist', '--project-name', $ProjectName, '--branch', $Branch, '--commit-dirty=true')
if ($code -ne 0) {
  ($script:LastNativeLog -split "`n" | Select-Object -Last 40) | ForEach-Object { Write-Host $_ }
  Fail '部署' '未登录 wrangler（先跑 npx wrangler login）、网络/代理不通，或项目名不对'
}
$deployText = $script:LastNativeLog
($deployText -split "`n" | Where-Object { $_.Trim() } | Select-Object -Last 6) | ForEach-Object { Write-Host "  $_" }
$urlMatch = [regex]::Match($deployText, 'https://[a-z0-9]+\.jiutale-9q1\.pages\.dev')
$deployUrl = if ($urlMatch.Success) { $urlMatch.Value } else { '（未解析到部署 URL，见上方日志）' }
Write-Host "  部署完成：$deployUrl"

Write-Step '5/6 线上抽查'
Start-Sleep -Seconds 3
$ok = $false
for ($i = 1; $i -le 3; $i++) {
  try {
    $resp = Invoke-WebRequest -Uri $ProdUrl -UseBasicParsing -TimeoutSec 30
    $canonical = [regex]::Match($resp.Content, '<link rel="canonical" href="([^"]+)"').Groups[1].Value
    Write-Host "  第 $i 次：HTTP $($resp.StatusCode)，canonical = $canonical"
    if ($resp.StatusCode -eq 200 -and $canonical -eq 'https://jiutale.net/') {
      $ok = $true
      break
    }
  } catch {
    Write-Host "  第 $i 次：请求失败 - $($_.Exception.Message)"
  }
  Start-Sleep -Seconds 4
}
if (-not $ok) {
  Write-Host '  [警告] 线上抽查未通过。' -ForegroundColor Yellow
  Write-Host '        可能是 CDN 缓存未刷新、域名/证书未就绪，或部署没落到生产分支（确认命令里有 --branch test）。' -ForegroundColor Yellow
  Write-Host '        等 1–2 分钟重跑本脚本，或直接 curl https://jiutale.net/ 复核。' -ForegroundColor Yellow
}

Write-Step '6/6 完成'
Write-Host "  构建页数：$pageCount"
Write-Host "  本次部署：$deployUrl"
Write-Host "  生产地址：$ProdUrl"
Write-Host "  Pages 预览：$PreviewUrl"
if ($ok) {
  Write-Host '  线上抽查：通过' -ForegroundColor Green
} else {
  Write-Host '  线上抽查：未通过（见上方警告）' -ForegroundColor Yellow
}
