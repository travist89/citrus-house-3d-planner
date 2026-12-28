$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$launcher   = Join-Path $projectDir 'launch.bat'
$desktop    = [Environment]::GetFolderPath('Desktop')
$shortcutPath = Join-Path $desktop 'Citrus House 3D Planner.lnk'

$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $launcher
$shortcut.WorkingDirectory = $projectDir
$shortcut.Description = 'Launch the Citrus House 3D Planner'
$shortcut.Save()

Write-Host "Created desktop shortcut: $shortcutPath"
