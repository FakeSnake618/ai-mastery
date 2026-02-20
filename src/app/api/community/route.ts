import { NextRequest, NextResponse } from 'next/server';
import {
  getSharedCards,
  sharePromptCard,
  CardFilter,
  ShareCardInput,
} from '@/lib/community';

// GET - List shared cards
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const filter: CardFilter = {
      domain: searchParams.get('domain') || undefined,
      skill_id: searchParams.get('skill_id') || undefined,
      sort: (searchParams.get('sort') as CardFilter['sort']) || 'newest',
      search: searchParams.get('search') || undefined,
      limit: parseInt(searchParams.get('limit') || '20'),
      offset: parseInt(searchParams.get('offset') || '0'),
    };

    const result = getSharedCards(filter);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Community API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch shared cards' },
      { status: 500 }
    );
  }
}

// POST - Share a new card
export async function POST(request: NextRequest) {
  try {
    const body: ShareCardInput & { author_id?: string; author_name?: string } = await request.json();

    // In production, get author info from auth session
    const authorId = body.author_id || 'anonymous';
    const authorName = body.author_name || '匿名用户';

    const card = sharePromptCard(body, authorId, authorName);

    return NextResponse.json({ success: true, card });
  } catch (error) {
    console.error('Share card error:', error);
    return NextResponse.json(
      { error: 'Failed to share card' },
      { status: 500 }
    );
  }
}
