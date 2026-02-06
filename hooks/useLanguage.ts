'use client';

import { useState, useEffect } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export function useLanguage() {
  const [language, setLanguage] = useState<'zh' | 'en'>('zh');
  const [loading, setLoading] = useState(true);
  const supabase = createClientComponentClient();

  useEffect(() => {
    async function fetchLanguage() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('language')
            .eq('id', user.id)
            .single();

          if (profile) {
            setLanguage(profile.language as 'zh' | 'en');
          }
        }
      } catch (error) {
        console.error('Error fetching language:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchLanguage();
  }, [supabase]);

  return { language, setLanguage, loading };
}
