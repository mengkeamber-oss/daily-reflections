import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { getUserLocalDate } from '@/lib/supabase';

// GET /api/entries - List entries with filters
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

    const userId = session.user.id;
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search');
    const tags = searchParams.get('tags')?.split(',').filter(Boolean);
    const mood = searchParams.get('mood') ? Number(searchParams.get('mood')) : undefined;
    const dateFrom = searchParams.get('date_from');
    const dateTo = searchParams.get('date_to');
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 20;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('entries')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('entry_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (search) {
      query = query.or(`title.ilike.%${search}%,content_markdown.ilike.%${search}%`);
    }

    if (tags && tags.length > 0) {
      query = query.contains('tags', tags);
    }

    if (mood && !isNaN(mood)) {
      query = query.eq('mood', mood);
    }

    if (dateFrom) {
      query = query.gte('entry_date', dateFrom);
    }

    if (dateTo) {
      query = query.lte('entry_date', dateTo);
    }

    query = query.range(offset, offset + limit - 1);

    const { data: entries, error, count } = await query;

    if (error) {
      console.error('Error fetching entries:', error);
      return NextResponse.json({ data: null, error: error.message }, { status: 500 });
    }

    const today = await getUserLocalDate(userId);

    const entriesWithPermissions = await Promise.all(
      (entries || []).map(async (entry) => {
        const isFromToday = entry.entry_date === today;
        return {
          ...entry,
          can_edit: isFromToday,
          can_delete: isFromToday,
        };
      })
    );

    return NextResponse.json({
      data: entriesWithPermissions,
      pagination: {
        page,
        limit,
        total: count || 0,
        has_more: (count || 0) > offset + limit,
      },
      error: null,
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/entries - Create entry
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

    const userId = session.user.id;
    const body = await request.json();
    const { title, content_markdown, tags, mood, language } = body;

    if (!content_markdown || content_markdown.trim().length === 0) {
      return NextResponse.json({ data: null, error: 'Content is required' }, { status: 400 });
    }

    const entryDate = await getUserLocalDate(userId);

    const entryData: any = {
      user_id: userId,
      entry_date: entryDate,
      title: title || null,
      content_markdown: content_markdown.trim(),
      tags: tags || null,
      mood: mood || null,
      language: language || 'zh',
    };

    const { data: entry, error } = await supabase
      .from('entries')
      .insert(entryData)
      .select()
      .single();

    if (error) {
      console.error('Error creating entry:', error);
      return NextResponse.json({ data: null, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      data: {
        ...entry,
        can_edit: true,
        can_delete: true,
      },
      error: null,
      message: 'Entry created successfully',
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 });
  }
}
