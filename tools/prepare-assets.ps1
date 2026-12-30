param(
  [string]$Personal = "D:\I'M AN ANIMATOR\Personal Project Files\Renders",
  [string]$Nyati = "D:\I'M AN ANIMATOR\Nyati Animation Classes\Renders",
  [string]$Reels = "$env:USERPROFILE\Downloads\files"
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$assetRoot = Join-Path (Split-Path $PSScriptRoot -Parent) 'public/assets'

function Save-OptimizedImage($source, $destination, $maxWidth) {
  $parent = Split-Path $destination -Parent
  [IO.Directory]::CreateDirectory($parent) | Out-Null
  $original = [Drawing.Image]::FromFile($source)
  try {
    $ratio = [Math]::Min([double]1, [double]$maxWidth / $original.Width)
    $width = [int]($original.Width * $ratio)
    $height = [int]($original.Height * $ratio)
    $bitmap = New-Object Drawing.Bitmap $width, $height
    $graphics = [Drawing.Graphics]::FromImage($bitmap)
    try {
      $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.DrawImage($original, 0, 0, $width, $height)
      $encoder = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
      $parameters = New-Object Drawing.Imaging.EncoderParameters 1
      $parameters.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]88)
      $bitmap.Save($destination, $encoder, $parameters)
      $parameters.Dispose()
    } finally { $graphics.Dispose(); $bitmap.Dispose() }
  } finally { $original.Dispose() }
}

$images = @(
  @{ source = (Join-Path $Personal 'HeadPhones1.png'); target = 'projects/product-animation/headphones/hero.jpg'; width = 1600 },
  @{ source = (Join-Path $Personal 'HeadPhones6.png'); target = 'projects/product-animation/headphones/cover.jpg'; width = 1400 },
  @{ source = (Join-Path $Personal 'HeadPhones2.png'); target = 'projects/product-animation/headphones/detail.jpg'; width = 1000 },
  @{ source = (Join-Path $Nyati 'Energy Drink 3.png'); target = 'projects/product-animation/energy-drink/cover.jpg'; width = 1600 },
  @{ source = (Join-Path $Nyati 'Energy Drink 1.png'); target = 'projects/product-animation/energy-drink/detail.jpg'; width = 1400 },
  @{ source = (Join-Path $Personal 'KaProduct 3.png'); target = 'projects/product-animation/ka-product/cover.jpg'; width = 1080 },
  @{ source = (Join-Path $Personal 'KaProduct 5.png'); target = 'projects/product-animation/ka-product/detail.jpg'; width = 1080 },
  @{ source = (Join-Path $Nyati 'Sammy3.png'); target = 'projects/character-animation/sammy/cover.jpg'; width = 1600 },
  @{ source = (Join-Path $Nyati 'Sammy.png'); target = 'projects/character-animation/sammy/detail.jpg'; width = 1400 },
  @{ source = (Join-Path $Personal 'Cabin Final.png'); target = 'projects/visual-art/cabin/cover.jpg'; width = 1600 },
  @{ source = (Join-Path $Personal 'Cabin Before Coloured.png'); target = 'projects/visual-art/cabin/detail.jpg'; width = 1400 },
  @{ source = (Join-Path $Personal 'Fabric 5.png'); target = 'projects/visual-art/fabric/cover.jpg'; width = 1600 },
  @{ source = (Join-Path $Personal 'Fabric 1.png'); target = 'projects/visual-art/fabric/detail.jpg'; width = 1400 },
  @{ source = (Join-Path $Personal 'soundBazz 6.png'); target = 'projects/visual-art/soundbazz/cover.jpg'; width = 1400 },
  @{ source = (Join-Path $Personal 'soundBazz 1.png'); target = 'projects/visual-art/soundbazz/detail.jpg'; width = 1400 },
  @{ source = (Join-Path $Personal 'Penguin Render.png'); target = 'projects/character-animation/penguin/cover.jpg'; width = 1600 },
  @{ source = (Join-Path $Personal 'Penguin Portrait 2.png'); target = 'projects/character-animation/penguin/detail.jpg'; width = 1000 }
)
foreach ($image in $images) {
  Save-OptimizedImage $image.source (Join-Path $assetRoot $image.target) $image.width
}

# The source is a tall portrait. Crop its empty space for the opening composition.
$heroPath = Join-Path $assetRoot 'projects/product-animation/headphones/hero.jpg'
$hero = [Drawing.Image]::FromFile($heroPath)
try {
  $cropHeight = [int]($hero.Width * 1.25)
  $crop = New-Object Drawing.Bitmap $hero.Width, $cropHeight
  $graphics = [Drawing.Graphics]::FromImage($crop)
  try {
    $sourceRect = New-Object Drawing.Rectangle 0, ([int](($hero.Height - $cropHeight) / 2)), $hero.Width, $cropHeight
    $targetRect = New-Object Drawing.Rectangle 0, 0, $hero.Width, $cropHeight
    $graphics.DrawImage($hero, $targetRect, $sourceRect, [Drawing.GraphicsUnit]::Pixel)
    $crop.Save((Join-Path (Split-Path $heroPath -Parent) 'hero-crop.jpg'), [Drawing.Imaging.ImageFormat]::Jpeg)
  } finally { $graphics.Dispose(); $crop.Dispose() }
} finally { $hero.Dispose() }

$videos = @(
  @{ source = (Join-Path $Personal 'HeadPhones Product Animation.mp4'); target = 'projects/product-animation/headphones/animation.mp4' },
  @{ source = (Join-Path $Nyati 'Sammy Animation (No Sound)0001-0662.mp4'); target = 'projects/character-animation/sammy/animation.mp4' },
  @{ source = (Join-Path $Personal 'Cottage Animation.mp4'); target = 'projects/visual-art/cabin/animation.mp4' },
  @{ source = (Join-Path $Personal 'Fuzzy Fabric Animation.mp4'); target = 'projects/visual-art/fabric/animation.mp4' },
  @{ source = (Join-Path $Personal 'soundBazz Logo Animation 6.mp4'); target = 'projects/visual-art/soundbazz/animation.mp4' },
  @{ source = (Join-Path $Reels 'Robert_Kamau_Showreel_YouTube_v2.mp4'); target = 'showreel/showreel.mp4' },
  @{ source = (Join-Path $Reels 'Robert_Kamau_Instagram_Reel.mp4'); target = 'showreel/instagram-reel.mp4' }
)
foreach ($video in $videos) {
  $destination = Join-Path $assetRoot $video.target
  [IO.Directory]::CreateDirectory((Split-Path $destination -Parent)) | Out-Null
  Copy-Item -LiteralPath $video.source -Destination $destination
}
