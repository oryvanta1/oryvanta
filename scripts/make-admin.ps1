$ErrorActionPreference = 'Stop'
$securePassword = Read-Host 'Enter Atlas password for oryvanta_app' -AsSecureString
$buffer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
$previousUri = $env:MONGODB_URI
try {
    $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($buffer)
    $encoded = [Uri]::EscapeDataString($password)
    $env:MONGODB_URI = 'mongodb+srv://oryvanta_app:' + $encoded + '@cluster0.kvcvcgy.mongodb.net/oryvanta?retryWrites=true&w=majority'
    node "$PSScriptRoot/../server/src/scripts/promoteAdmin.js"
    if ($LASTEXITCODE -ne 0) { throw 'Administrator setup failed.' }
} finally {
    $env:MONGODB_URI = $previousUri
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($buffer)
    $password = $null
    $encoded = $null
    $securePassword.Dispose()
}
