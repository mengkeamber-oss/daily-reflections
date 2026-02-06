@echo off
echo ========================================
echo   Daily Reflections - 一键部署到 Vercel
echo ========================================
echo.
echo 正在准备部署...
echo.

cd /d "%~dp0"

echo [1/4] 检查 Git 仓库...
if not exist .git (
  echo 初始化 Git 仓库...
  git init
  git add .
  git commit -m "Initial commit: Daily Reflections App"
) else (
  echo Git 仓库已存在
)

echo.
echo [2/4] 请按照以下步骤操作：
echo.
echo 1. 在 GitHub 创建新仓库:
echo    https://github.com/new
echo.
echo 2. 创建后，复制仓库 URL
echo.
pause

echo.
set /p GITHUB_URL="请粘贴 GitHub 仓库 URL: "

echo.
echo [3/4] 连接到 GitHub 仓库...
git remote add origin %GITHUB_URL% 2>nul
git branch -M main
git push -u origin main

echo.
echo [4/4] 部署到 Vercel...
echo.
echo 请在浏览器中:
echo 1. 访问 https://vercel.com/new
echo 2. 导入你的 GitHub 仓库
echo 3. 配置环境变量:
echo    - NEXT_PUBLIC_SUPABASE_URL
echo    - NEXT_PUBLIC_SUPABASE_ANON_KEY
echo 4. 点击 Deploy
echo.

echo ========================================
echo   准备完成！
echo ========================================
echo.
echo 查看 DEPLOYMENT.md 了解详细步骤
echo.
pause
