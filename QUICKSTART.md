# 🚀 快速启动指南 - Daily Reflections

## 第一步：安装依赖

打开命令行（终端），进入项目目录：

```bash
cd daily-reflections
npm install
```

等待所有依赖安装完成（可能需要 2-5 分钟）。

## 第二步：设置 Supabase

### 2.1 创建 Supabase 项目

1. 访问 [https://supabase.com](https://supabase.com)
2. 点击 "Start your project"
3. 使用 GitHub 账号登录
4. 点击 "New Project"
5. 填写信息：
   - **Name**: daily-reflections
   - **Database Password**: 设置一个强密码（请保存好）
   - **Region**: 选择离你最近的区域（如 Northeast Asia (Seoul)）
6. 点击 "Create new project"，等待 2-3 分钟

### 2.2 创建数据库表

1. 在 Supabase 项目中，点击左侧菜单的 **SQL Editor**
2. 点击 "New query"
3. 打开项目中的 `supabase/schema.sql` 文件，复制全部内容
4. 粘贴到 SQL Editor 中
5. 点击 **Run** (或按 Ctrl+Enter)
6. 看到 "Success" 表示成功

### 2.3 获取 API 密钥

1. 点击左侧菜单的 **Project Settings** (齿轮图标)
2. 点击 **API**
3. 复制以下两个值：
   - **Project URL**: 类似 `https://xxxxx.supabase.co`
   - **anon public**: 一长串密钥

## 第三步：设置 OpenAI API

1. 访问 [https://platform.openai.com](https://platform.openai.com)
2. 注册/登录账号
3. 点击左侧 **API keys**
4. 点击 "Create new secret key"
5. 复制生成的密钥（格式：`sk-...`）
6. **重要**：这个密钥只显示一次，请保存好

## 第四步：配置环境变量

### 4.1 创建环境文件

在项目根目录（`daily-reflections/`）下创建文件 `.env.local`：

**Windows (PowerShell)**:
```powershell
New-Item -Path ".env.local" -ItemType File
```

**Windows (CMD)**:
```cmd
type nul > .env.local
```

**Mac/Linux**:
```bash
touch .env.local
```

### 4.2 编辑 .env.local 文件

用文本编辑器打开 `.env.local`，填入：

```env
NEXT_PUBLIC_SUPABASE_URL=你的supabase项目URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的supabase匿名密钥
OPENAI_API_KEY=你的openai密钥
```

**示例**：
```env
NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxx
```

**注意**：不要加引号，直接粘贴密钥

## 第五步：创建必要的配置文件

### 5.1 创建 tsconfig.json

在项目根目录创建 `tsconfig.json` 文件，内容：

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{"name": "next"}],
    "paths": {"@/*": ["./*"]}
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### 5.2 创建 next.config.js

在项目根目录创建 `next.config.js` 文件，内容：

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

module.exports = nextConfig;
```

### 5.3 创建 tailwind.config.ts

在项目根目录创建 `tailwind.config.ts` 文件，内容：

```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
      },
    },
  },
  plugins: [],
};

export default config;
```

### 5.4 创建 postcss.config.js

在项目根目录创建 `postcss.config.js` 文件，内容：

```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

### 5.5 创建 app/globals.css

创建 `app/globals.css` 文件（如果不存在），内容：

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  @apply bg-gray-50 text-gray-900;
}

.prose {
  max-width: none;
}

.prose h1, .prose h2, .prose h3 {
  @apply font-bold mt-6 mb-2;
}

.prose p {
  @apply mb-4 leading-relaxed;
}

.prose code {
  @apply bg-gray-100 px-1 py-0.5 rounded text-sm;
}

.prose pre {
  @apply bg-gray-100 p-4 rounded-lg overflow-x-auto;
}

.prose blockquote {
  @apply border-l-4 border-primary-500 pl-4 italic;
}
```

### 5.6 创建 app/layout.tsx

创建 `app/layout.tsx` 文件（如果不存在），内容：

```typescript
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Daily Reflections - 每日反思',
  description: 'Record your daily thoughts and learning insights',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
```

### 5.7 创建 app/page.tsx

创建 `app/page.tsx` 文件（如果不存在），内容：

```typescript
import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/dashboard');
}
```

## 第六步：启动开发服务器

所有配置完成后，运行：

```bash
npm run dev
```

看到类似输出表示成功：
```
  ▲ Next.js 14.1.0
  - Local:        http://localhost:3000

✓ Ready in 2.3s
```

## 第七步：开始使用

1. 打开浏览器访问：`http://localhost:3000`
2. 首次使用会自动跳转到登录页面
3. 点击 "Sign Up" 注册账号
4. 登录后即可开始使用

## 🎯 功能测试清单

登录后，你可以测试：

### ✅ 创建记录
1. 点击 "创建记录"
2. 输入标题和内容（支持 Markdown）
3. 选择心情（1-5星）
4. 添加标签
5. 保存

### ✅ 时间权限
1. 今天创建的记录可以编辑/删除
2. 等到明天，今天的记录会变成只读
3. 尝试编辑昨天的记录（会提示无法编辑）

### ✅ 生成总结
1. 记录一周后，访问 "总结" 页面
2. 点击 "生成月度总结"
3. 等待 AI 生成结构化总结
4. 可以添加 "我的补充"

### ✅ 智能问答
1. 访问 "提问" 页面
2. 输入问题，如："我这周学到了什么？"
3. AI 会基于你的记录回答
4. 回答会包含引用来源

## ❓ 常见问题

### Q1: npm install 失败
**A**: 尝试使用国内镜像：
```bash
npm install --registry=https://registry.npmmirror.com
```

### Q2: 启动后报错 "Module not found"
**A**: 确保所有配置文件都已创建（第五步）

### Q3: Supabase 连接失败
**A**: 检查 `.env.local` 中的 URL 和密钥是否正确

### Q4: OpenAI API 报错
**A**:
- 确保密钥正确（以 `sk-` 开头）
- 检查 OpenAI 账户是否有余额
- 可以在 OpenAI 控制台查看使用情况

### Q5: 数据库错误
**A**:
- 确保已在 Supabase SQL Editor 中运行了 `schema.sql`
- 检查是否有错误提示

## 📱 移动端访问

在同一网络下，手机浏览器访问：
```
http://你的电脑IP:3000
```

查看电脑 IP：
- **Windows**: 打开 CMD，输入 `ipconfig`，找 IPv4 地址
- **Mac**: 系统偏好设置 > 网络

## 🎉 开始记录！

现在你可以开始：
- 每天记录想法和学习心得
- 查看 Dashboard 统计
- 月末生成总结
- 随时提问自己的记录

**祝使用愉快！** 🎊

如有问题，请检查：
1. 所有依赖是否安装
2. 环境变量是否正确
3. 数据库表是否创建
4. 配置文件是否完整
