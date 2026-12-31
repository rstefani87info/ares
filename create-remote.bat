﻿@echo off
setlocal enabledelayedexpansion

if "%~1"=="" (
    echo Supply a repository name
    exit /b 1
)

set REPO_NAME=%~1

set GITHUB_TOKEN=YOUR_GITHUB_TOKEN_HERE

if "%GITHUB_TOKEN%"=="" (
    echo Missing GITHUB_TOKEN environment variable.
    exit /b 1
)

set API_URL=https://api.github.com/user/repos

curl -X POST -H "Authorization: token %GITHUB_TOKEN%" ^
-H "Accept: application/vnd.github.v3+json" ^
-d "{\"name\":\"%REPO_NAME%\",\"description\":\"%REPO_DESC%\", \"auto_init\":true, \"gitignore_template\":\"Node\"}" ^
%API_URL%

if !errorlevel! neq 0 (
    echo Error during repository creation.
    exit /b 1
) else (
    echo Repository "%REPO_NAME%" created.
)
