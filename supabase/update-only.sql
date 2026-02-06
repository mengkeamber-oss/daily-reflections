-- 只更新 RLS 策略和函数（不创建表）

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- Drop all policies first
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

DROP POLICY IF EXISTS "Users can view own entries" ON entries;
DROP POLICY IF EXISTS "Users can insert own entries" ON entries;
DROP POLICY IF EXISTS "Users can update own entries from today" ON entries;
DROP POLICY IF EXISTS "Users can delete own entries from today" ON entries;

DROP POLICY IF EXISTS "Users can view own summaries" ON summaries;
DROP POLICY IF EXISTS "Users can insert own summaries" ON summaries;
DROP POLICY IF EXISTS "Users can update own summary user_note only" ON summaries;

DROP POLICY IF EXISTS "Users can view own chat messages" ON chat_messages;
DROP POLICY IF EXISTS "Users can insert own chat messages" ON chat_messages;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- RLS Policies for entries
CREATE POLICY "Users can view own entries"
  ON entries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own entries"
  ON entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own entries from today"
  ON entries FOR UPDATE
  USING (
    auth.uid() = user_id AND
    entry_date = CURRENT_DATE AT TIME ZONE COALESCE(
      (SELECT timezone FROM profiles WHERE id = auth.uid()),
      'UTC'
    )::DATE
  );

CREATE POLICY "Users can delete own entries from today"
  ON entries FOR DELETE
  USING (
    auth.uid() = user_id AND
    entry_date = CURRENT_DATE AT TIME ZONE COALESCE(
      (SELECT timezone FROM profiles WHERE id = auth.uid()),
      'UTC'
    )::DATE
  );

-- RLS Policies for summaries
CREATE POLICY "Users can view own summaries"
  ON summaries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own summaries"
  ON summaries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own summary user_note only"
  ON summaries FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (
    content_markdown = (SELECT content_markdown FROM summaries WHERE id = summaries.id) AND
    metadata = (SELECT metadata FROM summaries WHERE id = summaries.id)
  );

-- RLS Policies for chat_messages
CREATE POLICY "Users can view own chat messages"
  ON chat_messages FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chat messages"
  ON chat_messages FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, timezone, language)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'timezone', 'UTC'),
    COALESCE(NEW.raw_user_meta_data->>'language', 'zh')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user's local date
CREATE OR REPLACE FUNCTION get_user_local_date(user_id UUID)
RETURNS DATE AS $$
BEGIN
  RETURN CURRENT_DATE AT TIME ZONE COALESCE(
    (SELECT timezone FROM profiles WHERE id = get_user_local_date.user_id),
    'UTC'
  )::DATE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if entry is from today
CREATE OR REPLACE FUNCTION is_entry_from_today(entry_user_id UUID, entry_date DATE)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN entry_date = (
    SELECT CURRENT_DATE AT TIME ZONE COALESCE(p.timezone, 'UTC')::DATE
    FROM profiles p
    WHERE p.id = is_entry_from_today.entry_user_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a view for entries with edit permission flag
CREATE OR REPLACE VIEW entries_with_permissions AS
SELECT
  e.*,
  (e.user_id = auth.uid()) AND is_entry_from_today(e.user_id, e.entry_date) AS can_edit,
  (e.user_id = auth.uid()) AND is_entry_from_today(e.user_id, e.entry_date) AS can_delete
FROM entries e;

-- Grant access to the view
GRANT SELECT ON entries_with_permissions TO authenticated;
