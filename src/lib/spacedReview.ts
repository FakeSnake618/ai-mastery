// 间隔复习系统 - 基于艾宾浩斯遗忘曲线

export interface ReviewRecord {
  skillId: string;
  domain: string;
  masteredAt: string; // ISO date string
  nextReviewAt: string; // ISO date string
  reviewCount: number;
  reviewHistory: ReviewAttempt[];
}

export interface ReviewAttempt {
  date: string;
  success: boolean; // 是否通过复习
  notes?: string;
}

// 复习间隔：2天、7天、21天（符合艾宾浩斯遗忘曲线）
export const REVIEW_INTERVALS = [2, 7, 21];

// 计算下次复习时间
export function calculateNextReview(masteredAt: string, reviewCount: number): string {
  const mastered = new Date(masteredAt);
  const intervalIndex = Math.min(reviewCount, REVIEW_INTERVALS.length - 1);
  const daysToAdd = REVIEW_INTERVALS[intervalIndex];

  const nextReview = new Date(mastered);
  nextReview.setDate(nextReview.getDate() + daysToAdd);

  return nextReview.toISOString();
}

// 检查是否需要复习
export function needsReview(nextReviewAt: string): boolean {
  const now = new Date();
  const reviewDate = new Date(nextReviewAt);
  return now >= reviewDate;
}

// 获取需要复习的技能
export function getSkillsNeedingReview(records: ReviewRecord[]): ReviewRecord[] {
  return records.filter(record => needsReview(record.nextReviewAt));
}

// 获取今日需要复习的技能
export function getTodayReviews(records: ReviewRecord[]): ReviewRecord[] {
  const today = new Date().toDateString();
  return records.filter(record => {
    const reviewDate = new Date(record.nextReviewAt);
    return reviewDate.toDateString() === today || needsReview(record.nextReviewAt);
  });
}

// 记录复习结果
export function recordReviewAttempt(
  record: ReviewRecord,
  success: boolean,
  notes?: string
): ReviewRecord {
  const newReviewCount = record.reviewCount + 1;
  const newHistory: ReviewAttempt[] = [
    ...record.reviewHistory,
    {
      date: new Date().toISOString(),
      success,
      notes,
    },
  ];

  return {
    ...record,
    reviewCount: newReviewCount,
    reviewHistory: newHistory,
    nextReviewAt: success
      ? calculateNextReview(record.masteredAt, newReviewCount)
      : new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // 失败则2天后重试
  };
}

// 创建新的复习记录
export function createReviewRecord(
  skillId: string,
  domain: string
): ReviewRecord {
  const now = new Date().toISOString();
  return {
    skillId,
    domain,
    masteredAt: now,
    nextReviewAt: calculateNextReview(now, 0),
    reviewCount: 0,
    reviewHistory: [],
  };
}

// 获取复习紧迫程度
export function getReviewUrgency(nextReviewAt: string): 'overdue' | 'today' | 'upcoming' | 'future' {
  const now = new Date();
  const reviewDate = new Date(nextReviewAt);
  const diffDays = Math.floor((reviewDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'overdue';
  if (diffDays === 0) return 'today';
  if (diffDays <= 3) return 'upcoming';
  return 'future';
}

// 获取复习状态的中文描述
export function getReviewStatusText(urgency: string): string {
  switch (urgency) {
    case 'overdue':
      return '已过期，需要复习';
    case 'today':
      return '今日待复习';
    case 'upcoming':
      return '即将需要复习';
    default:
      return '复习计划中';
  }
}

// 本地存储操作
const REVIEW_STORAGE_KEY = 'spaced_review_records';

export function loadReviewRecords(): ReviewRecord[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(REVIEW_STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function saveReviewRecords(records: ReviewRecord[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(records));
}

export function addSkillToReview(skillId: string, domain: string): void {
  const records = loadReviewRecords();
  const existingIndex = records.findIndex(r => r.skillId === skillId);

  if (existingIndex >= 0) {
    // 已存在，更新掌握时间
    records[existingIndex] = createReviewRecord(skillId, domain);
  } else {
    // 新增
    records.push(createReviewRecord(skillId, domain));
  }

  saveReviewRecords(records);
}

export function updateReviewRecord(
  skillId: string,
  success: boolean,
  notes?: string
): void {
  const records = loadReviewRecords();
  const index = records.findIndex(r => r.skillId === skillId);

  if (index >= 0) {
    records[index] = recordReviewAttempt(records[index], success, notes);
    saveReviewRecords(records);
  }
}

export function removeSkillFromReview(skillId: string): void {
  const records = loadReviewRecords();
  const filtered = records.filter(r => r.skillId !== skillId);
  saveReviewRecords(filtered);
}
