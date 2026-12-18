# One short command for the installers of os-spaces and DotNaos projects, on Windows.
#
#   & ([scriptblock]::Create((irm https://os-spaces.github.io/install.ps1))) <repository> [ref] [arguments]
#   & ([scriptblock]::Create((irm https://os-spaces.github.io/install.ps1))) DotNaos/<repository> [ref] [arguments]
#
# This file holds no project and no code of any tool. With your own GitHub
# access it fetches the file `get.ps1` of that repository and runs it in a new
# Windows PowerShell. What gets installed is decided by that file alone.
#
# <repository>   a repository of os-spaces, or `DotNaos/<repository>`
# [ref]          a branch, tag or commit; the default branch when left out
# [arguments]    everything from the first option, after the ref or after `--`, is passed to get.ps1 unchanged
#
# Access, first found: $env:GH_TOKEN, $env:GITHUB_TOKEN, a signed-in GitHub CLI,
# otherwise it asks for a token without showing it. A read-only token is enough
# (contents: read). The token is never written to disk and never printed.
#
# get.ps1 receives INSTALL_REPOSITORY (owner/name), INSTALL_REF (the ref asked
# for), INSTALL_COMMIT (the commit it resolved to) and GH_TOKEN (the same access).
# Windows PowerShell 5.1 compatible. Nothing here calls exit: an error ends this
# command, never your terminal.

function Invoke-OsSpacesInstall([string[]]$Arguments) {
    $ErrorActionPreference = 'Stop'
    function Say([string]$Text) { [Console]::Error.WriteLine("install: $Text") }
    $usage = 'usage: & ([scriptblock]::Create((irm https://os-spaces.github.io/install.ps1))) <repository> [ref] [arguments]'

    # <repository> [ref], then everything from the first option (or after `--`) goes to get.ps1.
    $positional = @(); $rest = @(); $passing = $false
    foreach ($item in @($Arguments | Where-Object { $null -ne $_ })) {
        if ($passing) { $rest += $item }
        elseif ($item -eq '--') { $passing = $true }
        elseif ($item.StartsWith('-') -or $positional.Count -ge 2) { $passing = $true; $rest += $item }
        else { $positional += $item }
    }
    if ($positional.Count -eq 0) { throw $usage }
    $target = [string]$positional[0]
    $ref = if ($positional.Count -gt 1) { [string]$positional[1] } else { '' }

    $parts = $target.Split('/')
    if ($parts.Count -gt 2) { throw "'$target' is not a repository: write <repository> or DotNaos/<repository>" }
    if ($parts.Count -eq 2) { $owner = $parts[0]; $repository = $parts[1] } else { $owner = 'os-spaces'; $repository = $target }
    # Only these two owners are served from here, so a typo cannot run someone else's code.
    switch ($owner.ToLowerInvariant()) {
        'os-spaces' { $owner = 'os-spaces' }
        'dotnaos' { $owner = 'DotNaos' }
        default { throw "only repositories of os-spaces and DotNaos are installed from here, not of '$owner'" }
    }
    if ($repository -notmatch '^[A-Za-z0-9_][A-Za-z0-9._-]*$') { throw "'$repository' is not a repository name" }
    if ($ref -and $ref -notmatch '^[A-Za-z0-9_][A-Za-z0-9._/-]*$') { throw "'$ref' is not a branch, tag or commit" }

    # Windows PowerShell 5.1 may still offer TLS 1.0 first.
    try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch { }

    $token = if ($env:GH_TOKEN) { $env:GH_TOKEN } elseif ($env:GITHUB_TOKEN) { $env:GITHUB_TOKEN } else { '' }
    if (-not $token) {
        $gh = Get-Command gh -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($gh) { $token = (& $gh.Source auth token --hostname github.com 2>$null | Out-String).Trim() }
    }
    if (-not $token) {
        $secure = Read-Host -AsSecureString 'GitHub token (read only, not shown)'
        $token = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
    }
    if (-not $token) { throw 'no GitHub access: set $env:GH_TOKEN, sign in the GitHub CLI, or enter a token' }
    # Windows PowerShell 5.1 refuses User-Agent and Accept in -Headers; neither is set there.
    $headers = @{ Authorization = "Bearer $token"; 'X-GitHub-Api-Version' = '2022-11-28' }
    $agent = 'os-spaces-install'
    $api = "https://api.github.com/repos/$owner/$repository"

    try { $info = Invoke-RestMethod -Uri $api -Headers $headers -UserAgent $agent -UseBasicParsing }
    catch { throw "$owner/$repository was not found, or this token may not read it" }
    if (-not $ref) { $ref = [string]$info.default_branch }
    try { $commit = [string](Invoke-RestMethod -Uri "$api/commits/$([uri]::EscapeDataString($ref))" -Headers $headers -UserAgent $agent -UseBasicParsing).sha }
    catch { throw "$owner/$repository has no branch, tag or commit '$ref'" }
    if ($commit -notmatch '^[0-9a-f]{40}$') { throw "$owner/$repository gave no commit for '$ref'" }

    $work = Join-Path ([IO.Path]::GetTempPath()) ("os-spaces-install-" + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $work | Out-Null
    $saved = @{}
    try {
        $file = Join-Path $work 'get.ps1'
        try { $content = Invoke-RestMethod -Uri "$api/contents/get.ps1?ref=$commit" -Headers $headers -UserAgent $agent -UseBasicParsing }
        catch { throw "$owner/$repository has no get.ps1 at '$ref', so there is nothing to install from here on Windows" }
        if ($content.encoding -ne 'base64' -or -not $content.content) { throw "get.ps1 of $owner/$repository at '$ref' is empty or too large" }
        [IO.File]::WriteAllBytes($file, [Convert]::FromBase64String(($content.content -replace '\s', '')))

        Say "running get.ps1 of $owner/$repository at $($commit.Substring(0, 12)) ($ref)"
        $environment = @{ INSTALL_REPOSITORY = "$owner/$repository"; INSTALL_REF = $ref; INSTALL_COMMIT = $commit; GH_TOKEN = $token }
        foreach ($name in $environment.Keys) {
            $saved[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
            [Environment]::SetEnvironmentVariable($name, $environment[$name], 'Process')
        }
        # A new Windows PowerShell: get.ps1 may stop with exit without closing this terminal.
        $shell = if ($env:SystemRoot) { Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe' } else { '' }
        if (-not $shell -or -not (Test-Path -LiteralPath $shell)) { $shell = (Get-Process -Id $PID).Path }
        & $shell -NoProfile -ExecutionPolicy Bypass -File $file @rest
        if ($LASTEXITCODE -ne 0) { throw "get.ps1 of $owner/$repository failed (exit $LASTEXITCODE)" }
    } finally {
        foreach ($name in $saved.Keys) { [Environment]::SetEnvironmentVariable($name, $saved[$name], 'Process') }
        Remove-Item -LiteralPath $work -Recurse -Force -ErrorAction SilentlyContinue
    }
}

# Nothing runs until the whole file has arrived.
# No param block: options meant for get.ps1 (such as -AutoUpload) arrive in $args unbound.
Invoke-OsSpacesInstall ([string[]]@($args))
