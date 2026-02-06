// Database types
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: ProfileInsert;
        Update: ProfileUpdate;
      };
      entries: {
        Row: Entry;
        Insert: EntryInsert;
        Update: EntryUpdate;
      };
      summaries: {
        Row: Summary;
        Insert: SummaryInsert;
        Update: SummaryUpdate;
      };
      chat_messages: {
        Row: ChatMessage;
        Insert: ChatMessageInsert;
        Update: ChatMessageUpdate;
      };
    };
  };
}

// Profile types
export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  timezone: string;
  language: 'zh' | 'en';
  created_at: string;
  updated_at: string;
}

export interface ProfileInsert {
  id: string;
  email?: string | null;
  full_name?: string | null;
  avatar_url?: string | null;
  timezone?: string;
  language?: 'zh' | 'en';
  created_at?: string;
  updated_at?: string;
}

export interface ProfileUpdate {
  email?: string | null;
  full_name?: string | null;
  avatar_url?: string | null;
  timezone?: string;
  language?: 'zh' | 'en';
  updated_at?: string;
}

// Entry types
export interface Entry {
  id: string;
  user_id: string;
  entry_date: string; // YYYY-MM-DD
  title: string | null;
  content_markdown: string;
  tags: string[] | null;
  mood: 1 | 2 | 3 | 4 | 5 | null;
  language: 'zh' | 'en';
  created_at: string;
  updated_at: string;
}

export interface EntryInsert {
  id?: string;
  user_id: string;
  entry_date: string;
  title?: string | null;
  content_markdown: string;
  tags?: string[] | null;
  mood?: 1 | 2 | 3 | 4 | 5 | null;
  language?: 'zh' | 'en';
  created_at?: string;
  updated_at?: string;
}

export interface EntryUpdate {
  entry_date?: string;
  title?: string | null;
  content_markdown?: string;
  tags?: string[] | null;
  mood?: 1 | 2 | 3 | 4 | 5 | null;
  language?: 'zh' | 'en';
  updated_at?: string;
}

// Entry with permissions
export interface EntryWithPermissions extends Entry {
  can_edit: boolean;
  can_delete: boolean;
}

// Summary types
export interface Summary {
  id: string;
  user_id: string;
  period_type: 'month' | 'year';
  period_key: string; // '2026-02' or '2026'
  content_markdown: string;
  user_note: string | null;
  metadata: SummaryMetadata | null;
  created_at: string;
  updated_at: string;
}

export interface SummaryInsert {
  id?: string;
  user_id: string;
  period_type: 'month' | 'year';
  period_key: string;
  content_markdown: string;
  user_note?: string | null;
  metadata?: SummaryMetadata | null;
  created_at?: string;
  updated_at?: string;
}

export interface SummaryUpdate {
  user_note?: string | null;
  metadata?: SummaryMetadata | null;
  updated_at?: string;
}

export interface SummaryMetadata {
  keywords: string[];
  focus_areas: string[];
  learning_highlights: string[];
  mood_trend: string;
  notable_quotes: Array<{
    date: string;
    title: string | null;
    excerpt: string;
  }>;
  next_suggestions: string[];
}

// Chat message types
export interface ChatMessage {
  id: string;
  user_id: string;
  question: string;
  answer: string;
  citations: Citation[];
  language: 'zh' | 'en';
  created_at: string;
}

export interface ChatMessageInsert {
  id?: string;
  user_id: string;
  question: string;
  answer: string;
  citations: Citation[];
  language?: 'zh' | 'en';
  created_at?: string;
}

export interface ChatMessageUpdate {
  question?: string;
  answer?: string;
  citations?: Citation[];
}

export interface Citation {
  entry_id: string;
  entry_date: string;
  title: string | null;
  excerpt: string;
}

// Filter types
export interface EntryFilters {
  search?: string;
  tags?: string[];
  mood?: number;
  date_from?: string;
  date_to?: string;
  language?: 'zh' | 'en';
}

// API Response types
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    has_more: boolean;
  };
}

// App state types
export interface AppState {
  user: Profile | null;
  entries: EntryWithPermissions[];
  summaries: Summary[];
  language: 'zh' | 'en';
  theme: 'light' | 'dark';
}

// Form types
export interface EntryFormData {
  title?: string;
  content_markdown: string;
  tags?: string[];
  mood?: number;
  language: 'zh' | 'en';
}

export interface ChatFormData {
  question: string;
}

// UI component props types
export interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
  readonly?: boolean;
}

export interface EntryCardProps {
  entry: EntryWithPermissions;
  onClick: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export interface CalendarDay {
  date: string;
  entryCount: number;
  isToday: boolean;
  isCurrentMonth: boolean;
}

export interface SummaryCardProps {
  summary: Summary;
  onEditNote?: (note: string) => void;
}

// i18n types
export interface Translations {
  common: {
    appName: string;
    loading: string;
    error: string;
    success: string;
    cancel: string;
    confirm: string;
    save: string;
    delete: string;
    edit: string;
    back: string;
    next: string;
    submit: string;
  };
  auth: {
    signIn: string;
    signUp: string;
    signOut: string;
    email: string;
    password: string;
    forgotPassword: string;
    rememberMe: string;
    noAccount: string;
    hasAccount: string;
  };
  entries: {
    title: string;
    content: string;
    tags: string;
    mood: string;
    date: string;
    createEntry: string;
    editEntry: string;
    deleteEntry: string;
    entryDeleted: string;
    entrySaved: string;
    noEntriesToday: string;
    archived: string;
    readOnly: string;
    autoSaved: string;
  };
  dashboard: {
    today: string;
    thisMonth: string;
    recentDays: string;
    totalEntries: string;
    activeDays: string;
    averageMood: string;
    goToEntries: string;
    goToCalendar: string;
    goToChat: string;
  };
  summaries: {
    monthly: string;
    yearly: string;
    generate: string;
    generating: string;
    myNote: string;
    keywords: string;
    focusAreas: string;
    learningHighlights: string;
    moodTrend: string;
    notableQuotes: string;
    nextSuggestions: string;
    noSummary: string;
  };
  chat: {
    askQuestion: string;
    askPlaceholder: string;
    thinking: string;
    citations: string;
    noMatches: string;
    basedOnYourRecords: string;
    confidence: string;
    high: string;
    medium: string;
    low: string;
  };
  navigation: {
    home: string;
    today: string;
    entries: string;
    calendar: string;
    summaries: string;
    chat: string;
    settings: string;
  };
}
