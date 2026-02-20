import { NextRequest, NextResponse } from 'next/server';
import {
  getSharedCard,
  deleteSharedCard,
  likeCard,
  saveCard,
  reportCard,
} from '@/lib/community';

// GET - Get single card
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const card = getSharedCard(id);

    if (!card) {
      return NextResponse.json({ error: 'Card not found' }, { status: 404 });
    }

    return NextResponse.json(card);
  } catch (error) {
    console.error('Get card error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch card' },
      { status: 500 }
    );
  }
}

// DELETE - Remove card (owner only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id') || 'anonymous';

    const success = deleteSharedCard(id, userId);

    if (!success) {
      return NextResponse.json(
        { error: 'Cannot delete card' },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete card error:', error);
    return NextResponse.json(
      { error: 'Failed to delete card' },
      { status: 500 }
    );
  }
}

// POST - Like/Save/Report actions
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { action, user_id, reason, details } = body;
    const userId = user_id || 'anonymous';

    switch (action) {
      case 'like':
        return NextResponse.json(likeCard(id, userId));

      case 'save':
        return NextResponse.json(saveCard(id, userId));

      case 'report':
        if (!reason) {
          return NextResponse.json(
            { error: 'Report reason required' },
            { status: 400 }
          );
        }
        return NextResponse.json(reportCard(id, userId, reason, details));

      default:
        return NextResponse.json(
          { error: 'Unknown action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Card action error:', error);
    return NextResponse.json(
      { error: 'Failed to perform action' },
      { status: 500 }
    );
  }
}
