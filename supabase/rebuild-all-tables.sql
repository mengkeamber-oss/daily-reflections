-- 重建所有表，解决外键问题

-- 启用 UUID 扩展（必须放在最前面！）
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 删除所有表（注意顺序，先删除依赖表）
DROP TABLE IF EXISTS chat_messages CASCADE;
DROP TABLE IF EXISTS summaries CASCADE;
DROP TABLE IF EXISTS entries CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- 重建 profiles 表
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  timezone TEXT DEFAULT 'UTC',
  language TEXT DEFAULT 'zh',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 重建 entries 表（使用 TEXT 类型存储 user_id，避免外键约束）
CREATE TABLE entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  entry_date DATE NOT NULL,
  title TEXT,
  content_markdown TEXT NOT NULL,
  tags TEXT[],
  mood INTEGER CHECK (mood >= 1 AND mood <= 5),
  language TEXT NOT NULL DEFAULT 'zh',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 重建 summaries 表
CREATE TABLE summaries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  period_type TEXT NOT NULL CHECK (period_type IN ('month', 'year')),
  period_key TEXT NOT NULL,
  content_markdown TEXT NOT NULL,
  user_note TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, period_type, period_key)
);

-- 重建 chat_messages 表
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  citations JSONB,
  language TEXT NOT NULL DEFAULT 'zh',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_entries_user_id ON entries(user_id);
CREATE INDEX idx_entries_entry_date ON entries(entry_date DESC);
CREATE INDEX idx_entries_tags ON entries USING GIN(tags);
CREATE INDEX idx_entries_mood ON entries(mood);

CREATE INDEX idx_summaries_user_id ON summaries(user_id);
CREATE INDEX idx_summaries_period ON summaries(period_type, period_key);

CREATE INDEX idx_chat_messages_user_id ON chat_messages(user_id);
CREATE INDEX idx_chat_messages_created_at ON chat_messages(created_at DESC);

CREATE INDEX idx_profiles_id ON profiles(id);
CREATE INDEX idx_profiles_email ON profiles(email);

-- 禁用所有表的 RLS
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE entries DISABLE ROW LEVEL SECURITY;
ALTER TABLE summaries DISABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages DISABLE ROW LEVEL SECURITY;

-- 完成提示
SELECT '所有表已重建成功！RLS 已禁用。' as status;
