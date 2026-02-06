# 🚀 部署到 Vercel 指南

## 快速部署（推荐）

### 方法 1：使用 Vercel CLI（最简单）

#### 1. 安装 Vercel CLI

```bash
npm install -g vercel
```

#### 2. 登录 Vercel

```bash
vercel login
```

#### 3. 部署

```bash
cd daily-reflections
vercel
```

按照提示操作：
- ? Set up and deploy "~/daily-reflections"? **Y**
- ? Which scope do you want to deploy to? **选择你的账号**
- ? Link to existing project? **N**
- ? What's your project's name? **daily-reflections**
- ? In which directory is your code located? **.**
- ? Want to override the settings? **N**

Vercel 会自动：
1. 上传代码
2. 构建项目
3. 部署到云端
4. 给你一个域名：`https://daily-reflections.vercel.app`

---

### 方法 2：通过 Vercel 网站部署

#### 步骤 1：推送代码到 GitHub

```bash
cd daily-reflections

# 初始化 Git 仓库
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit"

# 创建 GitHub 仓库后
git remote add origin https://github.com/你的用户名/daily-reflections.git
git branch -M main
git push -u origin main
```

#### 步骤 2：在 Vercel 导入项目

1. 访问 https://vercel.com
2. 点击 **"New Project"**
3. 点击 **"Import Git Repository"**
4. 选择你的 `daily-reflections` 仓库
5. 点击 **"Import"**

#### 步骤 3：配置环境变量

在 Vercel 项目设置中添加：

```env
NEXT_PUBLIC_SUPABASE_URL=https://你的项目.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的匿名密钥
OPENAI_API_KEY=可选
```

#### 步骤 4：部署

点击 **"Deploy"** 按钮，等待几分钟即可完成！

---

## 🔑 配置说明

### Supabase 环境变量

在你的 Supabase 项目中：
1. 点击 **Settings** → **API**
2. 复制以下内容：

```
Project URL: https://xxxxx.supabase.co
anon public: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 可选：OpenAI API Key

如果要使用 AI 功能（月度总结、智能问答）：
1. 访问 https://platform.openai.com
2. 创建 API Key
3. 添加到环境变量

---

## ✅ 部署后

### 访问你的应用

部署成功后，Vercel 会给你一个链接：
```
https://daily-reflections-你的用户名.vercel.app
```

### 自定义域名（可选）

在 Vercel 项目设置中：
1. 点击 **Settings** → **Domains**
2. 添加你自己的域名

---

## 🔄 更新部署

当代码更新后：

### 使用 CLI
```bash
vercel --prod
```

### 使用 Git
```bash
git add .
git commit -m "Update"
git push
```

Vercel 会自动检测并重新部署！

---

## 📱 分享给其他人

### 给其他人的使用指南

1. **让他们注册自己的 Supabase 账号**（免费）
2. **Fork 你的 GitHub 仓库**
3. **在 Vercel 导入他们的仓库**
4. **配置他们自己的 Supabase 凭证**
5. **开始使用！**

### 或者：使用模板

创建一个 GitHub 模板仓库，让其他人一键使用！

---

## 💡 注意事项

- ✅ Vercel 免费版足够个人使用
- ✅ 自动 HTTPS
- ✅ 全球 CDN 加速
- ✅ 自动部署更新
- ✅ 无限带宽

---

## 🆘 遇到问题？

### 构建失败

检查：
1. `package.json` 中的脚本是否正确
2. 所有依赖是否安装
3. 环境变量是否配置

### 部署成功但无法访问

1. 检查 Supabase 凭证是否正确
2. 检查 Supabase 数据库表是否创建
3. 查看 Vercel 部署日志

---

## 🎉 完成！

现在你的应用已经部署到云端，可以：
- ✅ 从任何设备访问
- ✅ 24/7 在线
- ✅ 分享给别人使用

开始享受你的每日反思应用吧！🚀
