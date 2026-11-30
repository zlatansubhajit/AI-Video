param(
  [Parameter(Mandatory = $true)][string]$Composition,
  [Parameter(Mandatory = $true)][string]$OutFile,
  [Parameter(Mandatory = $true)][int]$TotalFrames,
  [int]$SegmentSize = 250,
  [string]$Codec = "h264",
  [string]$Crf = "16",
  # Set (e.g. "16M") to encode with NVENC on the GPU; replaces -Crf, which NVENC cannot use.
  [string]$VideoBitrate = "",
  # x264 speed when encoding on the CPU (empty = Remotion default "medium").
  [string]$X264Preset = "",
  [string]$AudioFile = "public/audio/no_treasure_sign_mix.mp3",
  # remotion-gpu draws WebGL on the GTX 1650 (browser/flags: docs/gpu/RUNBOOK.md).
  # CPU fallback: -Service remotion (Mesa llvmpipe). Slowest fallback: -Gl swangle.
  # Keep ONE backend per video: different backends rasterise very slightly differently.
  [string]$Gl = "angle-egl",
  # shortcut: stays "remotion" until RUNBOOK step 4 passes on this machine, then flip to "remotion-gpu".
  [string]$Service = "remotion",
  # Empty = REMOTION_CONCURRENCY from docker-compose.yml.
  [string]$Concurrency = "",
  [string]$Props = ""
)

# Resilient segmented Remotion render.
# Renders muted frame ranges one container at a time (so a Docker/Chromium
# crash only costs one segment), concatenates with stream copy, then muxes
# the full audio mix so sound always starts at frame 0.

$ErrorActionPreference = "Continue"
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo

$segDir = Join-Path $repo ("out/seg/" + $Composition)
New-Item -ItemType Directory -Force $segDir | Out-Null

function Wait-Docker {
  for ($i = 0; $i -lt 72; $i++) {
    docker info --format "{{.ServerVersion}}" *> $null
    if ($LASTEXITCODE -eq 0) { return $true }
    # Nudge Docker Desktop back up if the engine went away.
    if ($i -eq 6 -or $i -eq 24) {
      $dd = "C:\Users\subha\AppData\Local\Programs\DockerDesktop\Docker Desktop.exe"
      if (Test-Path $dd) {
        Write-Output "docker engine down; relaunching Docker Desktop"
        Start-Process $dd
      }
    }
    Start-Sleep -Seconds 5
  }
  return $false
}

if (-not (Wait-Docker)) {
  Write-Output "Docker never became ready"
  exit 1
}

$start = 0
while ($start -lt $TotalFrames) {
  $end = [Math]::Min($start + $SegmentSize - 1, $TotalFrames - 1)
  $segFile = Join-Path $segDir ("seg_{0:D4}.mp4" -f $start)

  if ((Test-Path $segFile) -and ((Get-Item $segFile).Length -gt 10000)) {
    Write-Output "skip existing $segFile"
    $start = $end + 1
    continue
  }

  $ok = $false
  for ($attempt = 1; $attempt -le 5 -and -not $ok; $attempt++) {
    if (-not (Wait-Docker)) {
      Write-Output "docker not ready before $start-$end"
      continue
    }
    Write-Output "render $Composition frames $start-$end (attempt $attempt)"
    $segRel = "out/seg/$Composition/seg_{0:D4}.mp4" -f $start
    $composeArgs = @("compose")
    if ($Service -eq "remotion-gpu") { $composeArgs += @("--profile", "gpu") }
    $renderArgs = $composeArgs + @(
      "run", "--rm", $Service,
      "npx", "remotion", "render", "./build/site", $Composition, $segRel,
      "--frames=$start-$end",
      "--codec=$Codec",
      "--gl=$Gl",
      "--muted",
      "--overwrite"
    )
    if ($VideoBitrate -ne "") {
      $renderArgs += @("--hardware-acceleration=required", "--video-bitrate=$VideoBitrate")
    } else {
      $renderArgs += "--crf=$Crf"
      if ($X264Preset -ne "") { $renderArgs += "--x264-preset=$X264Preset" }
    }
    if ($Concurrency -ne "") { $renderArgs += "--concurrency=$Concurrency" }
    if ($Props -ne "") { $renderArgs += "--props=$Props" }
    & docker @renderArgs 2>&1 | Select-Object -Last 2
    if ($LASTEXITCODE -eq 0 -and (Test-Path $segFile) -and ((Get-Item $segFile).Length -gt 10000)) {
      $ok = $true
    } else {
      Write-Output "attempt $attempt failed for $start-$end"
      Start-Sleep -Seconds 8
    }
  }
  if (-not $ok) {
    Write-Output "SEGMENT FAILED $start-$end"
    exit 1
  }
  $start = $end + 1
}

$segRelDir = "out/seg/$Composition"
$listRel = "$segRelDir/list.txt"
$listPath = Join-Path $repo $listRel
$segments = Get-ChildItem $segDir -Filter "seg_*.mp4" | Sort-Object Name
$lines = foreach ($s in $segments) { "file '$segRelDir/$($s.Name)'" }
Set-Content -Path $listPath -Value $lines -Encoding ASCII

$concatRel = "$segRelDir/concat.mp4"
Write-Output "concatenating $($segments.Count) segments"
& docker compose run --rm remotion ffmpeg -y -f concat -safe 0 -i $listRel -c copy $concatRel 2>&1 | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) {
  Write-Output "CONCAT FAILED"
  exit 1
}

Write-Output "muxing audio -> $OutFile"
& docker compose run --rm remotion ffmpeg -y -i $concatRel -i $AudioFile `
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart $OutFile 2>&1 | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) {
  Write-Output "MUX FAILED"
  exit 1
}

Write-Output "DONE $OutFile"
