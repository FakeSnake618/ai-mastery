import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // Return skill progress data
  return NextResponse.json({
    domains: {
      prompting_basics: {
        name: 'AI提示词基础',
        skills: ['pb_01', 'pb_02', 'pb_03', 'pb_04', 'pb_05', 'pb_06', 'pb_07', 'pb_08', 'pb_09', 'pb_10', 'pb_11', 'pb_12'],
      },
      work_writing_ai: {
        name: '用AI搞定职场写作',
        skills: ['ww_01', 'ww_02', 'ww_03', 'ww_04', 'ww_05', 'ww_06', 'ww_07', 'ww_08', 'ww_09', 'ww_10', 'ww_11', 'ww_12'],
      },
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_id, skill_id, status } = body;

    // In production, this would update the database
    // For now, we just return success
    return NextResponse.json({
      success: true,
      skill_id,
      status,
      updated_at: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Progress update error:', error);
    return NextResponse.json(
      { error: 'Failed to update progress' },
      { status: 500 }
    );
  }
}
