// User Persistence Service
// Handles saving and loading user data from the database

import prisma from './db';

// Local type for user progress
export interface UserProgress {
  skill_id: string;
  domain: string;
  status: string;
  current_step?: string;
  attempt_count?: number;
  retry_count?: number;
  started_at?: Date;
  completed_at?: Date;
}

// Input type for updating user profile
export interface UserProfileInput {
  ai_experience?: string;
  job_role?: string;
  goals?: string;
  pain_points?: string[];
  preferred_coach?: string;
  learning_pace?: string;
}

export interface DbUser {
  id: string;
  email: string;
  display_name: string;
  avatar_url?: string;
  profile?: {
    ai_experience: string;
    job_role?: string;
    goals?: string;
    pain_points?: string;
    preferred_coach?: string;
    learning_pace: string;
    total_xp: number;
    current_streak: number;
    longest_streak: number;
  };
  progress: Array<{
    skill_id: string;
    domain: string;
    status: string;
    current_step?: string;
    attempt_count: number;
    retry_count: number;
  }>;
}

// Create or update user
export async function upsertUser(
  userId: string,
  email: string,
  displayName: string,
  avatarUrl?: string
): Promise<DbUser> {
  const user = await prisma.user.upsert({
    where: { id: userId },
    create: {
      id: userId,
      email,
      display_name: displayName,
      avatar_url: avatarUrl,
      profile: {
        create: {
          ai_experience: 'beginner',
          learning_pace: 'normal',
        },
      },
    },
    update: {
      email,
      display_name: displayName,
      avatar_url: avatarUrl,
    },
    include: {
      profile: true,
      progress: true,
    },
  });

  return user as DbUser;
}

// Get user with profile and progress
export async function getUser(userId: string): Promise<DbUser | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      progress: true,
    },
  });

  return user as DbUser | null;
}

// Update user profile
export async function updateUserProfile(
  userId: string,
  profile: UserProfileInput
): Promise<void> {
  const { pain_points, ...rest } = profile;
  await prisma.userProfile.upsert({
    where: { user_id: userId },
    create: {
      user_id: userId,
      ...rest,
      pain_points: pain_points ? JSON.stringify(pain_points) : undefined,
    },
    update: {
      ...rest,
      pain_points: pain_points ? JSON.stringify(pain_points) : undefined,
    },
  });
}

// Update skill progress
export async function updateSkillProgress(
  userId: string,
  skillId: string,
  domain: string,
  progress: Partial<UserProgress>
): Promise<void> {
  await prisma.userProgress.upsert({
    where: {
      user_id_skill_id: {
        user_id: userId,
        skill_id: skillId,
      },
    },
    create: {
      user_id: userId,
      skill_id: skillId,
      domain,
      ...progress,
    },
    update: {
      ...progress,
    },
  });
}

// Get all user progress
export async function getUserProgress(userId: string): Promise<Record<string, Record<string, string>>> {
  const progressRecords = await prisma.userProgress.findMany({
    where: { user_id: userId },
  });

  const progress: Record<string, Record<string, string>> = {};

  for (const record of progressRecords) {
    if (!progress[record.domain]) {
      progress[record.domain] = {};
    }
    progress[record.domain][record.skill_id] = record.status;
  }

  return progress;
}

// Update XP and streak
export async function updateUserStats(
  userId: string,
  xpToAdd: number
): Promise<{ totalXp: number; currentStreak: number }> {
  const profile = await prisma.userProfile.findUnique({
    where: { user_id: userId },
  });

  if (!profile) {
    throw new Error('User profile not found');
  }

  const newTotalXp = profile.total_xp + xpToAdd;
  const newStreak = profile.current_streak + 1;
  const newLongestStreak = Math.max(newStreak, profile.longest_streak);

  await prisma.userProfile.update({
    where: { user_id: userId },
    data: {
      total_xp: newTotalXp,
      current_streak: newStreak,
      longest_streak: newLongestStreak,
    },
  });

  return {
    totalXp: newTotalXp,
    currentStreak: newStreak,
  };
}

// Create learning session
export async function createLearningSession(
  userId: string,
  skillId: string,
  teacherId: string
): Promise<string> {
  const session = await prisma.learningSession.create({
    data: {
      user_id: userId,
      skill_id: skillId,
      teacher_id: teacherId,
      messages: '[]',
      current_step: 'diagnose',
    },
  });

  return session.id;
}

// Update learning session
export async function updateLearningSession(
  sessionId: string,
  messages: Array<{ role: string; content: string }>,
  currentStep: string
): Promise<void> {
  await prisma.learningSession.update({
    where: { id: sessionId },
    data: {
      messages: JSON.stringify(messages),
      current_step: currentStep,
    },
  });
}

// End learning session
export async function endLearningSession(sessionId: string): Promise<void> {
  await prisma.learningSession.update({
    where: { id: sessionId },
    data: {
      is_active: false,
      ended_at: new Date(),
    },
  });
}

// Record metric
export async function recordMetric(
  metricType: string,
  metricValue: number,
  context?: {
    userId?: string;
    skillId?: string;
    teacherId?: string;
    metadata?: Record<string, unknown>;
  }
): Promise<void> {
  await prisma.metric.create({
    data: {
      user_id: context?.userId,
      metric_type: metricType,
      metric_value: metricValue,
      skill_id: context?.skillId,
      teacher_id: context?.teacherId,
      metadata: context?.metadata ? JSON.stringify(context.metadata) : null,
    },
  });
}

// Unlock achievement
export async function unlockAchievement(
  userId: string,
  achievementId: string
): Promise<boolean> {
  try {
    await prisma.userAchievement.create({
      data: {
        user_id: userId,
        achievement_id: achievementId,
      },
    });
    return true;
  } catch {
    // Already unlocked
    return false;
  }
}
