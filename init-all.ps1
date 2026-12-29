$rootDir = "C:\Users\rstef\workspace\rs\ARES"
cd $rootDir

# Initialize root git repo
if (-not (Test-Path ".git")) {
    git init
    git branch -M master
    git remote add origin https://github.com/rstefani87info/ares.git
}

$dirs = Get-Content paths.txt

foreach ($relPath in $dirs) {
    if (-not $relPath) { continue }
    $dir = Join-Path $rootDir $relPath
    $relPathFwd = $relPath.Replace('\', '/')
    
    # Read package.json to get name
    $pkgPath = Join-Path $dir "package.json"
    $json = Get-Content $pkgPath -Raw | ConvertFrom-Json
    $pkgName = $json.name
    
    if ($pkgName -match "^@ares/(.+)$") {
        $repoName = "ares-" + $matches[1]
    } else {
        $repoName = "ares-" + $relPathFwd.Replace('/', '-')
    }
    
    Write-Host "Processing $relPathFwd -> $repoName"
    
    # Create remote repo
    & "C:\Users\rstef\workspace\rs\ARES\create-remote.bat" $repoName
    
    # Initialize local repo and push
    Push-Location $dir
    if (-not (Test-Path ".git")) {
        git init
        git branch -M master
        git add .
        git commit -m "Initial commit"
        git remote add origin "https://github.com/rstefani87info/${repoName}.git"
        git push -f -u origin master
    }
    Pop-Location
    
    # Add as submodule to root
    git submodule add "https://github.com/rstefani87info/${repoName}.git" $relPathFwd
}

# Finally commit root
git add .
git commit -m "Add submodules and workspace files"
git push -u origin master
