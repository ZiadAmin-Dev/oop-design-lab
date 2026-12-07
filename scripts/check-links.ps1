# Checks every local Markdown link in the repository.
# Run from anywhere: powershell -ExecutionPolicy Bypass -File scripts/check-links.ps1

$root = Split-Path -Parent $PSScriptRoot
$files = @(Get-ChildItem -Path $root -Recurse -File -Filter '*.md' |
    Where-Object { $_.FullName -notmatch '\\[.]git\\' })

$broken = @()
$checked = 0

foreach ($file in $files) {
    $content = Get-Content -LiteralPath $file.FullName -Raw
    $matches = [regex]::Matches($content, '\]\(([^)]+)\)')

    foreach ($match in $matches) {
        $link = [System.Uri]::UnescapeDataString($match.Groups[1].Value.Trim())
        if ($link -match '^(https?://|mailto:|#)') { continue }

        $pathOnly = ($link -split '#')[0]
        $pathOnly = ($pathOnly -split '\?')[0]
        if ([string]::IsNullOrWhiteSpace($pathOnly)) { continue }

        $checked++
        $target = [System.IO.Path]::GetFullPath(
            [System.IO.Path]::Combine($file.Directory.FullName, $pathOnly))

        if (-not (Test-Path -LiteralPath $target)) {
            $relative = $file.FullName.Substring($root.Length + 1)
            $broken += "$relative -> $link"
        }
    }
}

if ($broken.Count -gt 0) {
    Write-Host "Broken links found: $($broken.Count)"
    foreach ($item in $broken) { Write-Host "  $item" }
    exit 1
}

Write-Host "Checked $checked local links in $($files.Count) Markdown files. All OK."
exit 0
