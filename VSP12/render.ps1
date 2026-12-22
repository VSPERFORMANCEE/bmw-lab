param([string]$Blender='blender',[string[]]$Names=@('R4','V8','B4','VR6','W12','V6','R6','R3','R5','B6','V10','V12'))
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
Set-Location $root
New-Item -ItemType Directory -Force 'tmp/vsp12'|Out-Null
foreach($m in $Names){
  if($m -notmatch '^(R[3456]|B[46]|V[68]|VR6|V10|V12|W12)$'){throw 'Unknown engine'}
  node VSP12/library.cjs export $m
  if($LASTEXITCODE){throw "Node export $m"}
  & $Blender -b --factory-startup --python-exit-code 1 -P VSP12/banks.py -- $m *> "tmp/vsp12/$m.log"
  if($LASTEXITCODE){throw "Blender export $m"}
  node VSP12/pack12.cjs $m
  if($LASTEXITCODE){throw "GLB pack $m"}
  Get-Date
}
& $Blender -b --factory-startup --python-exit-code 1 -P VSP12/verify12.py -- @Names *> tmp/vsp12/verify.log
if($LASTEXITCODE){throw 'GLB validation'}
Select-String -Path tmp/vsp12/verify.log -Pattern 'PASS '
