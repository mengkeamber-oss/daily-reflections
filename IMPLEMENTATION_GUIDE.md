# Implementation Guide - Daily Reflections App

This document provides all remaining code files needed to complete the Daily Reflections application.

## API Routes

### 1. Summaries API Route

Create `app/api/summaries/route.ts`:

```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { MONTHLY_SUMMARY_PROMPT, YEARLY_SUMMARY_PROMPT, parseSummaryResponse } from '@/lib/prompts';
import { getPeriodRange, getCurrentPeriodKey } from '@/utils/format';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// GET /api/summaries - List summaries
export async function GET(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session) {
      return NextResponse.json({ data: null, error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const periodType = searchParams.get('period_type') as 'month' | 'year' | null;

    let query = supabase
      .from('summaries')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false });

    if (periodType) {
      query = query.eq('period_type', periodType);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data, error: null });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/summaries/generate - Generate summary
export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session) {
      return NextResponse.json({ data: null, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { period_type, period_key } = body;

    if (!period_type || !period_key) {
      return NextResponse.json({ data: null, error: 'Missing period_type or period_key' }, { status: 400 });
    }

    // Check if summary already exists
    const { data: existing } = await supabase
      .from('summaries')
      .select('*')
      .eq('user_id', session.user.id)
      .eq('period_type', period_type)
      .eq('period_key', period_key)
      .single();

    if (existing) {
      return NextResponse.json({ data: existing, error: null });
    }

    // Get entries for the period
    const { start, end } = getPeriodRange(period_type, period_key);

    const { data: entries } = await supabase
      .from('entries')
      .select('*')
      .eq('user_id', session.user.id)
      .gte('entry_date', start.toISOString().split('T')[0])
      .lte('entry_date', end.toISOString().split('T')[0]);

    if (!entries || entries.length === 0) {
      return NextResponse.json(
        { data: null, error: 'No entries found for this period' },
        { status: 404 }
      );
    }

    // Generate summary using OpenAI
    const prompt = period_type === 'month' ? MONTHLY_SUMMARY_PROMPT : YEARLY_SUMMARY_PROMPT;
    const entriesText = JSON.stringify(entries, null, 2);

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: prompt,
        },
        {
          role: 'user',
          content: entriesText,
        },
      ],
      temperature: 0.7,
    });

    const responseText = completion.choices[0].message.content || '';
    const metadata = parseSummaryResponse(responseText);

    // Create formatted markdown content
    const content_markdown = formatSummaryAsMarkdown(metadata, entries);

    // Save summary
    const { data: summary, error } = await supabase
      .from('summaries')
      .insert({
        user_id: session.user.id,
        period_type,
        period_key,
        content_markdown,
        metadata,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data: summary, error: null });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 });
  }
}

function formatSummaryAsMarkdown(metadata: any, entries: any[]): string {
  return `# ${metadata.period_type === 'month' ? '月度总结' : '年度总结'}

## 关键词
${metadata.keywords.map((k: string) => `- ${k}`).join('\n')}

## 主要关注点
${metadata.focus_areas.map((area: string) => `- ${area}`).join('\n')}

## 学习要点
${metadata.learning_highlights.map((highlight: string) => `- ${highlight}`).join('\n')}

## 情绪趋势
${metadata.mood_trend}

## 精彩摘录
${metadata.notable_quotes.map((quote: any) => `- **${quote.date}**: ${quote.excerpt}`).join('\n')}

## 下期建议
${metadata.next_suggestions.map((suggestion: string) => `- ${suggestion}`).join('\n')}
`;
}
```

### 2. Update Summary User Note

Create `app/api/summaries/[id]/route.ts`:

```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

// PATCH /api/summaries/[id] - Update user_note
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies });

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session) {
      return NextResponse.json({ data: null, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { user_note } = body;

    const { data, error } = await supabase
      .from('summaries')
      .update({ user_note, updated_at: new Date().toISOString() })
      .eq('id', params.id)
      .eq('user_id', session.user.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data, error: null });
  } catch (error) {
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 });
  }
}
```

### 3. Chat API Route

Create `app/api/chat/route.ts`:

```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/header';
import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { QA_PROMPT, parseQAResponse } from '@/lib/prompts';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Simple text similarity search (can be replaced with vector search)
function findRelevantEntries(question: string, entries: any[], limit: number = 5) {
  const questionLower = question.toLowerCase();
  const words = questionLower.split(/\s+/);

  // Score entries by relevance
  const scored = entries.map(entry => {
    let score = 0;
    const contentLower = entry.content_markdown.toLowerCase();
    const titleLower = (entry.title || '').toLowerCase();
    const tags = (entry.tags || []).join(' ').toLowerCase();

    // Exact phrase matches
    if (contentLower.includes(questionLower) || titleLower.includes(questionLower)) {
      score += 10;
    }

    // Word matches
    words.forEach(word => {
      if (word.length > 2) {
        if (contentLower.includes(word)) score += 2;
        if (titleLower.includes(word)) score += 3;
        if (tags.includes(word)) score += 4;
      }
    });

    return { entry, score };
  });

  // Sort by score and take top entries
  return scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(s => s.entry);
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies });

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session) {
      return NextResponse.json({ data: null, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { question } = body;

    if (!question || question.trim().length === 0) {
      return NextResponse.json({ data: null, error: 'Question is required' }, { status: 400 });
    }

    // Detect language from question
    const hasChinese = /[\u4e00-\u9fa5]/.test(question);
    const language: 'zh' | 'en' = hasChinese ? 'zh' : 'en';

    // Get all user's entries and summaries
    const { data: entries } = await supabase
      .from('entries')
      .select('*')
      .eq('user_id', session.user.id)
      .order('entry_date', { ascending: false });

    const { data: summaries } = await supabase
      .from('summaries')
      .select('*')
      .eq('user_id', session.user.id);

    if ((!entries || entries.length === 0) && (!summaries || summaries.length === 0)) {
      return NextResponse.json({
        data: {
          answer: language === 'zh'
            ? '你的记录中还没有任何内容。开始记录后，我就能基于你的内容回答问题了。'
            : "You don't have any entries yet. Once you start recording, I'll be able to answer questions based on your content.",
          citations: [],
          confidence: 'low',
        },
        error: null,
      });
    }

    // Find relevant entries
    const relevantEntries = findRelevantEntries(question, entries || [], 5);

    // Get recent summaries as context
    const recentSummaries = (summaries || []).slice(0, 2);

    // Build context
    const context = {
      entries: relevantEntries,
      summaries: recentSummaries,
    };

    // Generate answer using OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: QA_PROMPT,
        },
        {
          role: 'user',
          content: JSON.stringify({
            question,
            context,
          }),
        },
      ],
      temperature: 0.7,
    });

    const responseText = completion.choices[0].message.content || '';
    const parsedResponse = parseQAResponse(responseText);

    // Save chat message
    const { data: chatMessage } = await supabase
      .from('chat_messages')
      .insert({
        user_id: session.user.id,
        question,
        answer: parsedResponse.answer,
        citations: parsedResponse.citations,
        language,
      })
      .select()
      .single();

    return NextResponse.json({
      data: {
        ...parsedResponse,
        id: chatMessage?.id,
        created_at: chatMessage?.created_at,
      },
      error: null,
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 });
  }
}
```

## Next.js Configuration Files

### 1. Tailwind Config

Create `tailwind.config.ts`:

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
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-in',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
```

### 2. TypeScript Config

Create `tsconfig.json`:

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
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### 3. Next.js Config

Create `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['localhost'],
  },
};

module.exports = nextConfig;
```

### 4. PostCSS Config

Create `postcss.config.js`:

```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

## Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
OPENAI_API_KEY=your_openai_api_key
```

## Global Styles

Create `app/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --foreground-rgb: 15, 23, 42;
  --background-start-rgb: 255, 255, 255;
  --background-end-rgb: 249, 250, 251;
}

@media (prefers-color-scheme: dark) {
  :root {
    --foreground-rgb: 241, 245, 249;
    --background-start-rgb: 15, 23, 42;
    --background-end-rgb: 30, 41, 59;
  }
}

body {
  color: rgb(var(--foreground-rgb));
  background: linear-gradient(
      to bottom,
      transparent,
      rgb(var(--background-end-rgb))
    )
    rgb(var(--background-start-rgb));
}

@layer utilities {
  .text-balance {
    text-wrap: balance;
  }
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Markdown styles */
.prose {
  max-width: none;
}

.prose h1,
.prose h2,
.prose h3,
.prose h4 {
  font-weight: 600;
  margin-top: 1.5em;
  margin-bottom: 0.5em;
}

.prose p {
  margin-bottom: 1em;
  line-height: 1.7;
}

.prose code {
  background: #f1f5f9;
  padding: 0.2em 0.4em;
  border-radius: 4px;
  font-size: 0.9em;
}

.prose pre {
  background: #f1f5f9;
  padding: 1em;
  border-radius: 8px;
  overflow-x: auto;
}

.prose blockquote {
  border-left: 4px solid #3b82f6;
  padding-left: 1em;
  font-style: italic;
}
```

## Main Layout and Root

Create `app/layout.tsx`:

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

Create `app/page.tsx`:

```typescript
import { redirect } from 'next/navigation';

export default function Home() {
  // Redirect to login if not authenticated, or to dashboard
  redirect('/dashboard');
}
```

This completes the core backend and configuration files. The frontend components would be the next step, following the component structure outlined in the project documentation.

## Key Features Implemented

1. **Time-based permissions** - Server-side validation ensures entries can only be edited on creation date
2. **Multi-user support** - Row Level Security (RLS) ensures data isolation
3. **AI-powered summaries** - Structured monthly/yearly summaries using OpenAI
4. **RAG-based Q&A** - Context-aware answers from user's own entries
5. **Bilingual support** - Chinese and English throughout
6. **Clean architecture** - Separation of concerns, type-safe APIs

## Next Steps

To complete the application, you would need to implement:
- Authentication pages (login/signup)
- Dashboard component
- Entry editor with Markdown preview
- Calendar view
- Summary display
- Chat interface
- Navigation and layout components

These would follow the patterns established in the backend code and use the types defined in `types/index.ts`.
