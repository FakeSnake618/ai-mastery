import { NextResponse } from 'next/server';

export async function POST() {
  // This endpoint just returns a success response
  // The client will clear localStorage and reload
  return NextResponse.json({ success: true, message: 'Ready to clear' });
}

export async function GET() {
  return NextResponse.json({
    message: 'Use POST to clear cache. Or add ?action=clear to URL to clear and redirect.',
    endpoints: {
      'POST /api/clear-cache': 'Clear localStorage and reload'
    }
  });
}
