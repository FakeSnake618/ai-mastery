import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Skill domain mapping
const SKILL_DOMAINS: Record<string, string> = {
  pb: 'prompting_basics',
  ww: 'work_writing',
  la: 'learning',
  ds: 'data_analysis',
  pp: 'ppt_making',
  ac: 'automation',
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: skillId } = await params;

    // Get domain from skill ID prefix (e.g., "pb_01" -> "prompting_basics")
    const prefix = skillId.split('_')[0];
    const domain = SKILL_DOMAINS[prefix];

    if (!domain) {
      return NextResponse.json({ error: 'Invalid skill ID format' }, { status: 400 });
    }

    // Read skill JSON file
    const skillPath = path.join(
      process.cwd(),
      'content',
      'domains',
      domain,
      'skills',
      `${skillId}.json`
    );

    if (!fs.existsSync(skillPath)) {
      return NextResponse.json({ error: 'Skill file not found' }, { status: 404 });
    }

    const skillContent = fs.readFileSync(skillPath, 'utf-8');
    const skillData = JSON.parse(skillContent);

    return NextResponse.json(skillData);
  } catch (error) {
    console.error('Error loading skill:', error);
    return NextResponse.json(
      { error: 'Failed to load skill content' },
      { status: 500 }
    );
  }
}
