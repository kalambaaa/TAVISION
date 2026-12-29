# Cekirdegi ve simgeyi HTML icine gomer, sonra tek dosyalik EXE'yi derler.
# Ek kurulum istemez: Windows ile gelen .NET Framework 4 derleyicisini kullanir.
$ErrorActionPreference = 'Stop'
$kok = Split-Path $PSScriptRoot
$u = New-Object Text.UTF8Encoding $false
if (-not (Test-Path "$PSScriptRoot\simge.ico")) { & "$PSScriptRoot\simge.ps1" }
$js = [IO.File]::ReadAllText("$PSScriptRoot\cekirdek.js", $u)
$png = [Convert]::ToBase64String([IO.File]::ReadAllBytes("$PSScriptRoot\simge.png"))
foreach ($p in @(@('sinama.html', "$PSScriptRoot\sinama-tek.html"), @('arayuz.html', "$kok\TAVISION.html"))) {
  $h = [IO.File]::ReadAllText("$PSScriptRoot\$($p[0])", $u)
  $h = $h.Replace('<script src="cekirdek.js"></script>', "<script>`n$js</script>").Replace('href="simge.png"', "href=`"data:image/png;base64,$png`"")
  [IO.File]::WriteAllText($p[1], $h, $u)
}
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path $csc)) { $csc = "$env:WINDIR\Microsoft.NET\Framework\v4.0.30319\csc.exe" }
& $csc /nologo /target:winexe /platform:anycpu /optimize+ /codepage:65001 /win32icon:"$PSScriptRoot\simge.ico" `
  /resource:"$kok\TAVISION.html,sayfa" /r:System.Windows.Forms.dll /out:"$kok\TAVISION.exe" "$PSScriptRoot\kabuk.cs"
if ($LASTEXITCODE) { throw 'EXE derlenemedi.' }
Get-Item "$kok\TAVISION.exe" | Select-Object Name, Length
