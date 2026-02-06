import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { getUserLocalDate } from '@/lib/supabase';

// GET /api/entries/[id] - Get single entry
export async function GET(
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

    const userId = session.user.id;
    const entryId = params.id;

    const { data: entry, error } = await supabase
      .from('entries')
      .select('*')
      .eq('id', entryId)
      .eq('user_id', userId)
      .single();

    if (error) {
      console.error('Error fetching entry:', error);
      return NextResponse.json({ data: null, error: error.message }, { status: 500 });
    }

    if (!entry) {
      return NextResponse.json({ data: null, error: 'Entry not found' }, { status: 404 });
    }

    const today = await getUserLocalDate(userId);
    const isFromToday = entry.entry_date === today;

    return NextResponse.json({
      data: {
        ...entry,
        can_edit: isFromToday,
        can_delete: isFromToday,
      },
      error: null,
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/entries/[id] - Update entry (only if from today)
export async function PUT(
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

    const userId = session.user.id;
    const entryId = params.id;
    const body = await request.json();
    const { title, content_markdown, tags, mood, language } = body;

    if (!content_markdown || content_markdown.trim().length === 0) {
      return NextResponse.json({ data: null, error: 'Content is required' }, { status: 400 });
    }

    const today = await getUserLocalDate(userId);

    const { data: existingEntry, error: fetchError } = await supabase
      .from('entries')
      .select('*')
      .eq('id', entryId)
      .eq('user_id', userId)
      .single();

    if (fetchError) {
      console.error('Error fetching entry:', fetchError);
      return NextResponse.json({ data: null, error: fetchError.message }, { status: 500 });
    }

    if (!existingEntry) {
      return NextResponse.json({ data: null, error: 'Entry not found' }, { status: 404 });
    }

    if (existingEntry.entry_date !== today) {
      return NextResponse.json(
        {
          data: null,
          error: 'Cannot edit entries from previous days. Entries can only be edited on the day they were created.',
        },
        { status: 403 }
      );
    }

    const updateData: any = {
      title: title || null,
      content_markdown: content_markdown.trim(),
      tags: tags || null,
      mood: mood || null,
      language: language || existingEntry.language,
      updated_at: new Date().toISOString(),
    };

    const { data: entry, error: updateError } = await supabase
      .from('entries')
      .update(updateData)
      .eq('id', entryId)
      .eq('user_id', userId)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating entry:', updateError);
      return NextResponse.json({ data: null, error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({
      data: {
        ...entry,
        can_edit: true,
        can_delete: true,
      },
      error: null,
      message: 'Entry updated successfully',
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/entries/[id] - Delete entry (only if from today)
export async function DELETE(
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

    const userId = session.user.id;
    const entryId = params.id;

    const today = await getUserLocalDate(userId);

    const { data: existingEntry, error: fetchError } = await supabase
      .from('entries')
      .select('*')
      .eq('id', entryId)
      .eq('user_id', userId)
      .single();

    if (fetchError) {
      console.error('Error fetching entry:', fetchError);
      return NextResponse.json({ data: null, error: fetchError.message }, { status: 500 });
    }

    if (!existingEntry) {
      return NextResponse.json({ data: null, error: 'Entry not found' }, { status: 404 });
    }

    if (existingEntry.entry_date !== today) {
      return NextResponse.json(
        {
          data: null,
          error: 'Cannot delete entries from previous days. Entries can only be deleted on the day they were created.',
        },
        { status: 403 }
      );
    }

    const { error: deleteError } = await supabase
      .from('entries')
      .delete()
      .eq('id', entryId)
      .eq('user_id', userId);

    if (deleteError) {
      console.error('Error deleting entry:', deleteError);
      return NextResponse.json({ data: null, error: deleteError.message }, { status: 500 });
    }

    return NextResponse.json({
      data: null,
      error: null,
      message: 'Entry deleted successfully',
    });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 });
  }
}
