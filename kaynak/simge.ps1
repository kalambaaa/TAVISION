# Program simgesini cizer: simge.ico (EXE icin) ve simge.png (pencere icin).
Add-Type -AssemblyName System.Drawing
function New-Dial([int]$n) {
  $b = New-Object Drawing.Bitmap $n, $n
  $g = [Drawing.Graphics]::FromImage($b); $g.SmoothingMode = 'AntiAlias'; $g.ScaleTransform($n / 64, $n / 64)
  function Get-Color($h) { [Drawing.ColorTranslator]::FromHtml($h) }
  function Get-Round($x, $y, $w, $h, $r) {
    $p = New-Object Drawing.Drawing2D.GraphicsPath; $d = 2 * $r
    $p.AddArc($x, $y, $d, $d, 180, 90); $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90); $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90); $p.CloseFigure(); $p
  }
  $wood = New-Object Drawing.Drawing2D.LinearGradientBrush (New-Object Drawing.Point 0, 0), (New-Object Drawing.Point 0, 65), (Get-Color '#8a5029'), (Get-Color '#3a1d0e')
  $g.FillPath($wood, (Get-Round 1 1 62 62 12))
  $face = Get-Round 7 9 50 46 6
  $cream = New-Object Drawing.Drawing2D.LinearGradientBrush (New-Object Drawing.Point 0, 8), (New-Object Drawing.Point 0, 56), (Get-Color '#fff2c8'), (Get-Color '#eebf62')
  $g.FillPath($cream, $face)
  $ink = New-Object Drawing.Pen (Get-Color '#2a2118'), 3; $red = New-Object Drawing.Pen (Get-Color '#c5331d'), 5
  # Olcek yayi: merkez (32,50), yaricap 28; sag ucu kirmizi bolge.
  $g.DrawArc($ink, 4, 22, 56, 56, 222, 62); $g.DrawArc($red, 4, 22, 56, 56, 284, 34)
  if ($n -ge 32) {
    foreach ($a in 222, 242, 262, 282) { $r = $a * [Math]::PI / 180; $c = [Math]::Cos($r); $s = [Math]::Sin($r); $g.DrawLine($ink, [single](32 + 28 * $c), [single](50 + 28 * $s), [single](32 + 34 * $c), [single](50 + 34 * $s)) }
  }
  $needle = New-Object Drawing.Pen (Get-Color '#2a2118'), 4; $needle.EndCap = 'Round'
  $g.DrawLine($needle, 32, 50, 45, 23)
  $g.SetClip($face); $g.FillEllipse((New-Object Drawing.SolidBrush (Get-Color '#2a2118')), 23, 42, 18, 18); $g.ResetClip()
  $g.DrawPath((New-Object Drawing.Pen (Get-Color '#1b120c'), 2), $face)
  $g.Dispose(); $m = New-Object IO.MemoryStream; $b.Save($m, [Drawing.Imaging.ImageFormat]::Png); $b.Dispose()
  , $m.ToArray()
}
$sizes = 16, 20, 24, 32, 48, 64, 128, 256
$png = @{}; foreach ($n in $sizes) { $png[$n] = New-Dial $n }
[IO.File]::WriteAllBytes("$PSScriptRoot\simge.png", $png[64])
$o = New-Object IO.MemoryStream; $w = New-Object IO.BinaryWriter $o
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$sizes.Count); $at = 6 + 16 * $sizes.Count
foreach ($n in $sizes) {
  $w.Write([byte]($n % 256)); $w.Write([byte]($n % 256)); $w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]32)
  $w.Write([uint32]$png[$n].Length); $w.Write([uint32]$at); $at += $png[$n].Length
}
foreach ($n in $sizes) { $w.Write([byte[]]$png[$n]) }
[IO.File]::WriteAllBytes("$PSScriptRoot\simge.ico", $o.ToArray())
