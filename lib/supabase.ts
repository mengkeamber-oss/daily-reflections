import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

// Client for browser/React components
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce', // Recommended for Next.js
  },
});

// Helper function to get user's local date
export async function getUserLocalDate(userId: string): Promise<string> {
  const { data, error } = await supabase
    .from('profiles')
    .select('timezone')
    .eq('id', userId)
    .single();

  if (error) {
    console.error('Error fetching user timezone:', error);
    return new Date().toISOString().split('T')[0]; // Fallback to UTC
  }

  const timezone = data?.timezone || 'UTC';
  const date = new Date();
  const userDate = new Date(date.toLocaleString('en-US', { timeZone: timezone }));
  return userDate.toISOString().split('T')[0];
}

// Helper function to check if entry is from today
export async function isEntryFromToday(
  userId: string,
  entryDate: string
): Promise<boolean> {
  const today = await getUserLocalDate(userId);
  return entryDate === today;
}

// Type-safe row level security helper
export function createRLSQuery<T extends keyof Database['public']['Tables']>(
  table: T
) {
  return supabase.from(table);
}
