<#
  Installs Hariri for this Windows account. No administrator rights, no internet.
    powershell -ExecutionPolicy Bypass -File .\install.ps1
  -Prefix <folder>  where to put it (default %USERPROFILE%\.hariri-lang)
  -NoPath           do not add it to PATH
  -Editor           also install the extension into VS Code and Antigravity, whichever are found
#>
param([string]$Prefix = (Join-Path $env:USERPROFILE '.hariri-lang'), [switch]$NoPath, [switch]$Editor, [string]$EnvKey = 'Environment')
$ErrorActionPreference = 'Stop'
$from = $PSScriptRoot
$parts = 'bin', 'src', 'templates', 'examples', 'skills', 'package.json', 'LICENSE', 'README.md', 'uninstall.ps1'
function Stop-Install($words) { Write-Host "error  $words" -ForegroundColor Red; exit 1 }

if (-not (Test-Path -LiteralPath (Join-Path $from 'src\compiler\index.js'))) { Stop-Install 'Unpack the whole zip first, then run install.ps1 from the unpacked folder.' }
$node = Get-Command node -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $node) { Stop-Install 'Hariri needs Node.js 24 or newer. Get it from https://nodejs.org, open a new terminal and run this again.' }
$found = (& $node.Source --version).Trim()
if ([int]($found.TrimStart('v').Split('.')[0]) -lt 24) { Stop-Install "Hariri needs Node.js 24 or newer, and this is $found. Get the new one from https://nodejs.org" }

$Prefix = [IO.Path]::GetFullPath($Prefix).TrimEnd('\')
$list = Join-Path $Prefix '.hariri-files'
if ((Test-Path -LiteralPath $Prefix) -and (Get-ChildItem -LiteralPath $Prefix -Force | Select-Object -First 1) -and -not (Test-Path -LiteralPath $list)) {
  Stop-Install "$Prefix already has files that are not from Hariri. Choose another folder with -Prefix"
}
# Look at everything before changing anything, so a broken zip leaves the installed version as it is
$files = New-Object System.Collections.Generic.List[string]
foreach ($name in $parts) {
  $a = Join-Path $from $name
  if (-not (Test-Path -LiteralPath $a)) { Stop-Install "The zip is incomplete: $name is missing. Nothing was changed." }
  if (Test-Path -LiteralPath $a -PathType Leaf) { $all = @(Get-Item -LiteralPath $a -Force) } else { $all = @(Get-ChildItem -LiteralPath $a -Recurse -File -Force) }
  foreach ($x in $all) { $files.Add($x.FullName.Substring($from.TrimEnd('\').Length + 1)) }
}
$before = if (Test-Path -LiteralPath $list) { @([IO.File]::ReadAllLines($list)) } else { @() }
New-Item -ItemType Directory -Force -Path $Prefix | Out-Null
# The list is written first and names old and new files, so uninstall works even if this stops half way
[IO.File]::WriteAllLines($list, [string[]]@($files + 'bin\hariri.cmd' + 'bin\hariri' + '.hariri-files' + $before | Select-Object -Unique))
foreach ($r in $files) {
  $to = Join-Path $Prefix $r
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $to) | Out-Null
  [IO.File]::Copy((Join-Path $from $r), $to, $true)
}
[IO.File]::WriteAllText((Join-Path $Prefix 'bin\hariri.cmd'), "@echo off`r`nnode `"%~dp0hariri.js`" %*`r`n", (New-Object Text.ASCIIEncoding)); $files.Add('bin\hariri.cmd')
# Git Bash does not look for .cmd files, and Claude Code runs its commands there
[IO.File]::WriteAllText((Join-Path $Prefix 'bin\hariri'), "#!/bin/sh`nexec node `"`$(dirname `"`$0`")/hariri.js`" `"`$@`"`n", (New-Object Text.ASCIIEncoding)); $files.Add('bin\hariri')
$files.Add('.hariri-files')
# An older version: now remove the files it had and this one does not
foreach ($f in $before) { if (-not $files.Contains($f)) { $p = Join-Path $Prefix $f; if (Test-Path -LiteralPath $p -PathType Leaf) { Remove-Item -LiteralPath $p -Force } } }
[IO.File]::WriteAllLines($list, $files)

$bin = Join-Path $Prefix 'bin'; $say = (& $node.Source (Join-Path $bin 'hariri.js') version)
if ($LASTEXITCODE -ne 0) { Stop-Install 'The files were copied, but hariri does not start.' }
if (-not $NoPath) {
  # Read without expanding, so entries such as %USERPROFILE% stay as they were
  $k = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey($EnvKey, $true)
  $old = [string]$k.GetValue('Path', '', 'DoNotExpandEnvironmentNames')
  if (($old -split ';' | ForEach-Object { $_.TrimEnd('\') }) -notcontains $bin) {
    $kind = if ($k.GetValueNames() -contains 'Path') { $k.GetValueKind('Path') } else { [Microsoft.Win32.RegistryValueKind]::ExpandString }
    $k.SetValue('Path', $(if ($old) { $old.TrimEnd(';') + ';' + $bin } else { $bin }), $kind)
    # Tell open programs that PATH changed
    if ($EnvKey -eq 'Environment') { [Environment]::SetEnvironmentVariable('HARIRI_SETUP', '1', 'User'); [Environment]::SetEnvironmentVariable('HARIRI_SETUP', $null, 'User') }
  }
  $k.Close()
}
Write-Host "Hariri $say is ready in $Prefix"
$vsix = Get-ChildItem -LiteralPath (Join-Path $from 'editor') -Filter "hariri-$say.vsix" -ErrorAction SilentlyContinue | Select-Object -First 1
if ($Editor -and $vsix) {
  $done = 0
  foreach ($name in 'code', 'antigravity-ide') {
    $app = Get-Command $name -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($app) { & $app.Source --install-extension $vsix.FullName --force; if ($LASTEXITCODE -eq 0) { $done++; Write-Host "The extension is in $name" } else { Write-Host "$name did not take the extension." } }
  }
  if (-not $done) { Write-Host "The extension was not installed. In your editor choose Extensions, then Install from VSIX, then`n  $($vsix.FullName)" }
} elseif ($vsix) { Write-Host "Your editor needs the extension too: run this again with -Editor, or choose Extensions, then Install from VSIX, then`n  $($vsix.FullName)" }
Write-Host "`nOpen a new terminal and type:`n`n  hariri new my-site`n  cd my-site`n  hariri dev`n"
