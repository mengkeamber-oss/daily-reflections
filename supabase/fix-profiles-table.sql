-- 修复 profiles 表的外键问题

-- 先删除 profiles 表
DROP TABLE IF EXISTS profiles CASCADE;

-- 重新创建 profiles 表（不使用外键，直接用 UUID）
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  timezone TEXT DEFAULT 'UTC',
  language TEXT DEFAULT 'zh',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 禁用 RLS
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_profiles_id ON profiles(id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);

-- 成功提示
SELECT 'profiles 表已重建成功！' as status;
