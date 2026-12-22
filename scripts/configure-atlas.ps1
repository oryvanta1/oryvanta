$ErrorActionPreference = 'Stop'
$securePassword = Read-Host 'Enter the Atlas password for oryvanta_app' -AsSecureString
$buffer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
    $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($buffer)
    $encoded = [Uri]::EscapeDataString($password)
    $uri = 'mongodb+srv://oryvanta_app:' + $encoded + '@cluster0.kvcvcgy.mongodb.net/oryvanta?retryWrites=true&w=majority'
    $uri | vercel.cmd env add MONGODB_URI --project oryvanta --scope oryvanta1 --environment production,preview --sensitive --yes
    if ($LASTEXITCODE -ne 0) { throw 'Vercel could not save MONGODB_URI.' }
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($buffer)
    $password = $null
    $encoded = $null
    $uri = $null
    $securePassword.Dispose()
}
