# Builds dist\SaegheKavir.exe with the C# compiler that ships with Windows.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$dist = Join-Path $root 'dist'
$tmp = Join-Path $env:TEMP ('kavir-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force $dist, $tmp | Out-Null
$utf8 = New-Object System.Text.UTF8Encoding $false
function Read-Text($p) { [IO.File]::ReadAllText((Join-Path $root $p), $utf8) }

# One HTML page with the styles and scripts inside
$html = Read-Text 'index.html'
$html = $html.Replace('<link rel="stylesheet" href="style.css">', "<style>`n" + (Read-Text 'style.css') + '</style>')
foreach ($m in [regex]::Matches($html, '<script src="([^"]+)"></script>')) {
  $html = $html.Replace($m.Value, "<script>`n" + (Read-Text $m.Groups[1].Value) + '</script>')
}
if ($html -match '<script src=|<link ') { throw 'A file was not embedded.' }
$page = Join-Path $tmp 'game.html'
[IO.File]::WriteAllText($page, $html, $utf8)

# Icon: a delta aircraft over a sand-coloured sun
Add-Type -AssemblyName System.Drawing
$bmp = New-Object Drawing.Bitmap 256, 256
$g = [Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode = 'AntiAlias'
$g.FillEllipse((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(23, 31, 44))), 4, 4, 248, 248)
$g.FillEllipse((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(240, 180, 92))), 58, 58, 140, 140)
$pts = [Drawing.Point[]]@('128,22','142,96','226,172','226,190','146,172','142,206','168,228','128,220','88,228','114,206','110,172','30,190','30,172','114,96' | ForEach-Object { $a = $_ -split ','; New-Object Drawing.Point ([int]$a[0]), ([int]$a[1]) })
$g.FillPolygon((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(243, 237, 225))), $pts)
$g.DrawPolygon((New-Object Drawing.Pen ([Drawing.Color]::FromArgb(23, 31, 44)), 6), $pts); $g.Dispose()
$ms = New-Object IO.MemoryStream; $bmp.Save($ms, [Drawing.Imaging.ImageFormat]::Png); $png = $ms.ToArray()
$ico = Join-Path $tmp 'game.ico'
$w = New-Object IO.BinaryWriter ([IO.File]::Create($ico))
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]1)
$w.Write([byte]0); $w.Write([byte]0); $w.Write([byte]0); $w.Write([byte]0); $w.Write([uint16]1); $w.Write([uint16]32)
$w.Write([uint32]$png.Length); $w.Write([uint32]22); $w.Write($png); $w.Close()

$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$exe = Join-Path $dist 'SaegheKavir.exe'
& $csc /nologo /target:winexe /optimize+ "/out:$exe" "/win32icon:$ico" "/resource:$page,game.html" /r:System.Windows.Forms.dll /r:System.Drawing.dll /codepage:65001 (Join-Path $PSScriptRoot 'Launcher.cs')
$code = $LASTEXITCODE
Remove-Item -Recurse -Force $tmp
if ($code) { throw "Compiler failed: $code" }
Get-Item $exe | Select-Object FullName, Length
