<#
.SYNOPSIS
  Criptografa uma ferramenta em .private-tools/<ToolName> (tool.html + tool.js)
  usando PBKDF2-SHA256 + AES-256-CBC + HMAC-SHA256 e salva apenas o bundle
  criptografado em themes/custom/assets/data/<ToolName>.enc.json.

  A senha NUNCA é gravada em nenhum arquivo do repositório.

.EXAMPLE
  .\scripts\criptografar-ferramenta.ps1 -ToolName teleprompter-ingles
#>
param(
  [string]$ToolName = 'teleprompter-ingles',
  [string]$Password = '',
  [int]$Iterations = 150000
)

$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
$srcDir   = Join-Path $repoRoot ".private-tools\$ToolName"
$htmlPath = Join-Path $srcDir 'tool.html'
$jsPath   = Join-Path $srcDir 'tool.js'
$outDir   = Join-Path $repoRoot 'themes\custom\assets\data'
$outPath  = Join-Path $outDir "$ToolName.enc.json"

if (-not (Test-Path $htmlPath)) { throw "Arquivo não encontrado: $htmlPath" }
if (-not (Test-Path $jsPath))   { throw "Arquivo não encontrado: $jsPath" }

if ([string]::IsNullOrWhiteSpace($Password)) {
  $sec = Read-Host -AsSecureString "Digite a nova senha para '$ToolName'"
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
  try {
    $Password = [Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
  } finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
  }
}

$Password = $Password.Trim()
if ([string]::IsNullOrWhiteSpace($Password)) {
  throw 'A senha não pode ser vazia.'
}

$html = [System.IO.File]::ReadAllText($htmlPath, [System.Text.UTF8Encoding]::new($false))
$js   = [System.IO.File]::ReadAllText($jsPath,   [System.Text.UTF8Encoding]::new($false))

$payloadObj = @{ html = $html; js = $js }
$payloadJson = $payloadObj | ConvertTo-Json -Compress
$plainBytes = [System.Text.UTF8Encoding]::new($false).GetBytes($payloadJson)

# Salt (16 bytes) e IV (16 bytes) aleatórios
$rng  = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$salt = New-Object byte[] 16
$iv   = New-Object byte[] 16
$rng.GetBytes($salt)
$rng.GetBytes($iv)
$rng.Dispose()

# PBKDF2-HMAC-SHA256 -> 64 bytes (32 AES + 32 HMAC)
$passBytes = [System.Text.UTF8Encoding]::new($false).GetBytes($Password)
$kdf = New-Object System.Security.Cryptography.Rfc2898DeriveBytes(
  $passBytes,
  $salt,
  $Iterations,
  [System.Security.Cryptography.HashAlgorithmName]::SHA256
)
$derived = $kdf.GetBytes(64)
$kdf.Dispose()

$aesKey = New-Object byte[] 32
$macKey = New-Object byte[] 32
[Array]::Copy($derived, 0,  $aesKey, 0, 32)
[Array]::Copy($derived, 32, $macKey, 0, 32)

# AES-256-CBC (PKCS7)
$aes = [System.Security.Cryptography.Aes]::Create()
$aes.KeySize = 256
$aes.Mode    = [System.Security.Cryptography.CipherMode]::CBC
$aes.Padding = [System.Security.Cryptography.PaddingMode]::PKCS7
$aes.Key     = $aesKey
$aes.IV      = $iv

$ms = New-Object System.IO.MemoryStream
$cs = New-Object System.Security.Cryptography.CryptoStream($ms, $aes.CreateEncryptor(), [System.Security.Cryptography.CryptoStreamMode]::Write)
$cs.Write($plainBytes, 0, $plainBytes.Length)
$cs.FlushFinalBlock()
$ct = $ms.ToArray()
$cs.Dispose()
$ms.Dispose()
$aes.Dispose()

# HMAC-SHA256 sobre (IV || Ciphertext)
$macInput = New-Object byte[] ($iv.Length + $ct.Length)
[Array]::Copy($iv, 0, $macInput, 0, $iv.Length)
[Array]::Copy($ct, 0, $macInput, $iv.Length, $ct.Length)

$hmac = New-Object System.Security.Cryptography.HMACSHA256(,$macKey)
$mac  = $hmac.ComputeHash($macInput)
$hmac.Dispose()

$bundle = [ordered]@{
  v    = 1
  iter = $Iterations
  salt = [Convert]::ToBase64String($salt)
  iv   = [Convert]::ToBase64String($iv)
  mac  = [Convert]::ToBase64String($mac)
  ct   = [Convert]::ToBase64String($ct)
}

if (-not (Test-Path $outDir)) {
  New-Item -ItemType Directory -Path $outDir -Force | Out-Null
}

$bundleJson = $bundle | ConvertTo-Json -Compress
[System.IO.File]::WriteAllText($outPath, $bundleJson, [System.Text.UTF8Encoding]::new($false))

Write-Host "OK! Ferramenta '$ToolName' criptografada em: $outPath"
