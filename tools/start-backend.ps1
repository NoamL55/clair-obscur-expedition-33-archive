$ErrorActionPreference='Stop'
$projectRoot=Split-Path $PSScriptRoot -Parent
$localTools=Join-Path (Split-Path $projectRoot -Parent) 'work'
if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
    $localCargo=Join-Path $localTools 'cargo\bin\cargo.exe'
    if (-not (Test-Path -LiteralPath $localCargo)) { throw 'Installer Rust stable, puis relancer ce script.' }
    $env:CARGO_HOME=Join-Path $localTools 'cargo'
    $env:RUSTUP_HOME=Join-Path $localTools 'rustup'
    $env:PATH=(Join-Path $localTools 'compiler\w64devkit\bin')+';'+(Join-Path $env:CARGO_HOME 'bin')+';'+$env:PATH
    $env:CARGO_TARGET_X86_64_PC_WINDOWS_GNU_LINKER=Join-Path $env:RUSTUP_HOME 'toolchains\stable-x86_64-pc-windows-gnu\lib\rustlib\x86_64-pc-windows-gnu\bin\self-contained\x86_64-w64-mingw32-gcc.exe'
    $env:RUSTFLAGS='-C link-self-contained=yes'
}
Push-Location $projectRoot
try { cargo run --locked --manifest-path backend/Cargo.toml; if ($LASTEXITCODE -ne 0) { throw 'Le serveur Rust ne peut pas démarrer. Vérifier MAMP et backend/.env.' } }
finally { Pop-Location }
