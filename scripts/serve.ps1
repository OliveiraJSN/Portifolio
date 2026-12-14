# Servidor local simples (precisa de Python). Uso: .\scripts\serve.ps1
Set-Location (Split-Path $PSScriptRoot -Parent)
python -m http.server 8000 --bind 127.0.0.1
