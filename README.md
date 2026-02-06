# Daily Reflections - Personal Learning & Thoughts Recording System

A modern, mobile-first web application for recording daily thoughts and learning insights with automatic monthly/yearly summaries and RAG-based Q&A.

## Features

- **Multi-user Authentication** - Secure login via Supabase Auth
- **Daily Entries** - Create multiple entries per day with Markdown support
- **Time-based Permissions** - Edit/delete only today's entries, auto-archive after midnight
- **Auto Summaries** - Monthly/yearly summaries with structured insights
- **RAG Q&A** - Ask questions answered from your own historical records
- **Bilingual UI** - Chinese/English interface
- **Responsive Design** - Mobile-first, clean & minimal UI

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL + Auth)
- **AI**: OpenAI API for summaries and Q&A
- **Markdown**: react-markdown + remark-gfm

## Project Structure

```
daily-reflections/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth routes
│   ├── dashboard/         # Main app
│   ├── entries/           # Entry management
│   ├── calendar/          # Calendar view
│   ├── summaries/         # Summaries
│   └── chat/              # Q&A chat
├── components/            # React components
├── lib/                   # Utilities
├── hooks/                 # Custom React hooks
├── types/                 # TypeScript types
├── utils/                 # Helper functions
└── api/                   # API routes
```

## Quick Start

### 1. Prerequisites

- Node.js 18+
- Supabase account
- OpenAI API key

### 2. Install Dependencies

```bash
cd daily-reflections
npm install
```

### 3. Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
OPENAI_API_KEY=your_openai_api_key
```

### 4. Supabase Setup

Run the SQL script in `supabase/schema.sql` in your Supabase SQL Editor.

### 5. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

## Database Schema

See `supabase/schema.sql` for complete table definitions with RLS policies.

### Key Tables

- **profiles** - User profiles with timezone
- **entries** - Daily entries (editable only on creation date)
- **summaries** - Monthly/yearly summaries
- **chat_messages** - Q&A conversation history

## Core Features

### Time-based Permission Rules

- Users can **edit/delete** only entries created **today** (their timezone)
- After midnight, entries become **read-only**
- Server-side validation prevents bypassing

### Entry Structure

```typescript
interface Entry {
  id: string;
  user_id: string;
  entry_date: string;      // YYYY-MM-DD in user's timezone
  title?: string;
  content_markdown: string;
  tags?: string[];
  mood?: 1 | 2 | 3 | 4 | 5;
  language: 'zh' | 'en';
  created_at: string;
  updated_at: string;
}
```

### Summary Format

Auto-generated summaries include:

1. **Top Keywords** (5-15)
2. **Key Focus Areas** (3-8 points)
3. **Learning Highlights** (3-10 points)
4. **Mood Trends**
5. **Notable Quotes** (with dates)
6. **Next Period Suggestions** (3-6 points)

### Q&A System

- Questions are answered **only from user's own entries**
- RAG (Retrieval-Augmented Generation) for accurate responses
- Citations included with date references
- Fallback: "Not found in your records" message

## API Routes

- `POST /api/entries` - Create entry
- `PUT /api/entries/[id]` - Update entry (today only)
- `DELETE /api/entries/[id]` - Delete entry (today only)
- `GET /api/entries` - List entries with filters
- `POST /api/summaries/generate` - Generate summary
- `POST /api/chat` - Ask question

## AI Prompts

All prompts are in `lib/prompts.ts`:

- `MONTHLY_SUMMARY_PROMPT` - Monthly summary generation
- `YEARLY_SUMMARY_PROMPT` - Yearly summary generation
- `QA_PROMPT` - Q&A with citations

## Deployment

1. Push to GitHub
2. Deploy to Vercel (connected to Supabase)
3. Set environment variables in Vercel

## License

MIT

## Support

For issues and questions, please open a GitHub issue.
