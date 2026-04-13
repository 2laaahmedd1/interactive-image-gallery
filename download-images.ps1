$ErrorActionPreference = "Stop"
$dir = Join-Path $PSScriptRoot "images"
New-Item -ItemType Directory -Force -Path $dir | Out-Null

$pairs = @(
    @{ Name = "img1.jpg"; Url = "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=75&fm=jpg" },
    @{ Name = "img2.jpg"; Url = "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&q=75&fm=jpg" },
    @{ Name = "img3.jpg"; Url = "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=1200&q=75&fm=jpg" },
    @{ Name = "img4.jpg"; Url = "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1200&q=75&fm=jpg" },
    @{ Name = "img5.jpg"; Url = "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200&q=75&fm=jpg" },
    @{ Name = "img6.jpg"; Url = "https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=1200&q=75&fm=jpg" },
    @{ Name = "img7.jpg"; Url = "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200&q=75&fm=jpg" },
    @{ Name = "img8.jpg"; Url = "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=1200&q=75&fm=jpg" }
)

foreach ($item in $pairs) {
    $out = Join-Path $dir $item.Name
    Write-Host "Downloading $($item.Name)..."
    Invoke-WebRequest -Uri $item.Url -OutFile $out -UseBasicParsing -TimeoutSec 120
}

Write-Host "Done. Files in $dir"
