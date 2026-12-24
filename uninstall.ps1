<#
  Removes Hariri from this Windows account. Your projects are not touched.
    powershell -ExecutionPolicy Bypass -File .\uninstall.ps1
#>
param([string]$Prefix = $(if (Test-Path -LiteralPath (Join-Path $PSScriptRoot '.hariri-files')) { $PSScriptRoot } else { Join-Path $env:USERPROFILE '.hariri-lang' }), [string]$EnvKey = 'Environment')
$ErrorActionPreference = 'Stop'
$Prefix = [IO.Path]::GetFullPath($Prefix).TrimEnd('\'); $list = Join-Path $Prefix '.hariri-files'
if (-not (Test-Path -LiteralPath $list)) { Write-Host "Hariri is not installed in $Prefix" -ForegroundColor Red; exit 1 }
# Only the files the installer put here. Anything you added stays
$names = [IO.File]::ReadAllLines($list)
foreach ($f in $names) { $p = Join-Path $Prefix $f; if (Test-Path -LiteralPath $p -PathType Leaf) { Remove-Item -LiteralPath $p -Force } }
# Then the folders those files were in, when nothing is left inside. An empty folder of yours stays
$dirs = New-Object System.Collections.Generic.HashSet[string]
foreach ($f in $names) { $d = Split-Path -Parent $f; while ($d) { [void]$dirs.Add($d); $d = Split-Path -Parent $d } }
foreach ($d in ($dirs | Sort-Object Length -Descending)) { $p = Join-Path $Prefix $d; if ((Test-Path -LiteralPath $p -PathType Container) -and -not (Get-ChildItem -LiteralPath $p -Force | Select-Object -First 1)) { Remove-Item -LiteralPath $p -Force } }
$left = Get-ChildItem -LiteralPath $Prefix -Force | Select-Object -First 1
if (-not $left) { Remove-Item -LiteralPath $Prefix -Force }
$bin = Join-Path $Prefix 'bin'; $k = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey($EnvKey, $true)
$old = [string]$k.GetValue('Path', '', 'DoNotExpandEnvironmentNames')
$new = ($old -split ';' | Where-Object { $_.TrimEnd('\') -ne $bin }) -join ';'
if ($new -ne $old) { $k.SetValue('Path', $new, $k.GetValueKind('Path')); if ($EnvKey -eq 'Environment') { [Environment]::SetEnvironmentVariable('HARIRI_SETUP', '1', 'User'); [Environment]::SetEnvironmentVariable('HARIRI_SETUP', $null, 'User') } }
$k.Close()
if ($left) { Write-Host "Hariri is removed. $Prefix still holds files that are yours." } else { Write-Host 'Hariri is removed.' }
