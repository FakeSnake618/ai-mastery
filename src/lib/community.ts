// Community Sharing Library - Share and browse prompt cards

export interface SharedPromptCard {
  id: string;
  author_id: string;
  author_name: string;
  is_anonymous: boolean;
  skill_id: string;
  skill_name: string;
  domain: string;
  title: string;
  prompt: string;
  notes?: string;
  tags: string[];
  likes: number;
  saves: number;
  created_at: string;
  updated_at: string;
}

export interface ShareCardInput {
  skill_id: string;
  skill_name: string;
  domain: string;
  title: string;
  prompt: string;
  notes?: string;
  tags?: string[];
  is_anonymous?: boolean;
}

export interface CardFilter {
  domain?: string;
  skill_id?: string;
  sort?: 'newest' | 'most_liked' | 'most_saved';
  search?: string;
  limit?: number;
  offset?: number;
}

// In-memory storage for demo (would be database in production)
const sharedCards: Map<string, SharedPromptCard> = new Map();
const userLikes: Map<string, Set<string>> = new Map(); // userId -> set of cardIds
const userSaves: Map<string, Set<string>> = new Map(); // userId -> set of cardIds

// Generate unique ID
function generateId(): string {
  return `card_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Share a prompt card
export function sharePromptCard(
  input: ShareCardInput,
  authorId: string,
  authorName: string
): SharedPromptCard {
  const id = generateId();
  const now = new Date().toISOString();

  const card: SharedPromptCard = {
    id,
    author_id: authorId,
    author_name: input.is_anonymous ? '匿名用户' : authorName,
    is_anonymous: input.is_anonymous || false,
    skill_id: input.skill_id,
    skill_name: input.skill_name,
    domain: input.domain,
    title: input.title,
    prompt: input.prompt,
    notes: input.notes,
    tags: input.tags || [],
    likes: 0,
    saves: 0,
    created_at: now,
    updated_at: now,
  };

  sharedCards.set(id, card);
  return card;
}

// Get shared cards with filtering and pagination
export function getSharedCards(filter: CardFilter = {}): {
  cards: SharedPromptCard[];
  total: number;
  hasMore: boolean;
} {
  let cards = Array.from(sharedCards.values());

  // Filter by domain
  if (filter.domain) {
    cards = cards.filter(c => c.domain === filter.domain);
  }

  // Filter by skill
  if (filter.skill_id) {
    cards = cards.filter(c => c.skill_id === filter.skill_id);
  }

  // Search in title, prompt, and tags
  if (filter.search) {
    const searchLower = filter.search.toLowerCase();
    cards = cards.filter(c =>
      c.title.toLowerCase().includes(searchLower) ||
      c.prompt.toLowerCase().includes(searchLower) ||
      c.tags.some(t => t.toLowerCase().includes(searchLower))
    );
  }

  // Sort
  switch (filter.sort) {
    case 'most_liked':
      cards.sort((a, b) => b.likes - a.likes);
      break;
    case 'most_saved':
      cards.sort((a, b) => b.saves - a.saves);
      break;
    case 'newest':
    default:
      cards.sort((a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
  }

  const total = cards.length;
  const limit = filter.limit || 20;
  const offset = filter.offset || 0;

  cards = cards.slice(offset, offset + limit);

  return {
    cards,
    total,
    hasMore: offset + limit < total,
  };
}

// Get a single shared card
export function getSharedCard(cardId: string): SharedPromptCard | null {
  return sharedCards.get(cardId) || null;
}

// Like a card
export function likeCard(cardId: string, userId: string): {
  success: boolean;
  likes: number;
  liked: boolean;
} {
  const card = sharedCards.get(cardId);
  if (!card) {
    return { success: false, likes: 0, liked: false };
  }

  if (!userLikes.has(userId)) {
    userLikes.set(userId, new Set());
  }

  const userLikedCards = userLikes.get(userId)!;
  const alreadyLiked = userLikedCards.has(cardId);

  if (alreadyLiked) {
    // Unlike
    userLikedCards.delete(cardId);
    card.likes = Math.max(0, card.likes - 1);
  } else {
    // Like
    userLikedCards.add(cardId);
    card.likes += 1;
  }

  card.updated_at = new Date().toISOString();

  return {
    success: true,
    likes: card.likes,
    liked: !alreadyLiked,
  };
}

// Check if user has liked a card
export function hasUserLikedCard(cardId: string, userId: string): boolean {
  return userLikes.get(userId)?.has(cardId) || false;
}

// Save a card to personal collection
export function saveCard(cardId: string, userId: string): {
  success: boolean;
  saves: number;
  saved: boolean;
} {
  const card = sharedCards.get(cardId);
  if (!card) {
    return { success: false, saves: 0, saved: false };
  }

  if (!userSaves.has(userId)) {
    userSaves.set(userId, new Set());
  }

  const userSavedCards = userSaves.get(userId)!;
  const alreadySaved = userSavedCards.has(cardId);

  if (alreadySaved) {
    // Unsave
    userSavedCards.delete(cardId);
    card.saves = Math.max(0, card.saves - 1);
  } else {
    // Save
    userSavedCards.add(cardId);
    card.saves += 1;
  }

  card.updated_at = new Date().toISOString();

  return {
    success: true,
    saves: card.saves,
    saved: !alreadySaved,
  };
}

// Check if user has saved a card
export function hasUserSavedCard(cardId: string, userId: string): boolean {
  return userSaves.get(userId)?.has(cardId) || false;
}

// Get user's saved cards
export function getUserSavedCards(userId: string): SharedPromptCard[] {
  const savedIds = userSaves.get(userId);
  if (!savedIds) return [];

  return Array.from(savedIds)
    .map(id => sharedCards.get(id))
    .filter((card): card is SharedPromptCard => card !== undefined);
}

// Delete a shared card (owner only)
export function deleteSharedCard(cardId: string, userId: string): boolean {
  const card = sharedCards.get(cardId);
  if (!card || card.author_id !== userId) {
    return false;
  }

  sharedCards.delete(cardId);

  // Clean up likes and saves
  userLikes.forEach(likes => likes.delete(cardId));
  userSaves.forEach(saves => saves.delete(cardId));

  return true;
}

// Report a card
export interface CardReport {
  id: string;
  card_id: string;
  reporter_id: string;
  reason: 'inappropriate' | 'spam' | 'incorrect' | 'other';
  details?: string;
  created_at: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
}

const cardReports: Map<string, CardReport> = new Map();

export function reportCard(
  cardId: string,
  reporterId: string,
  reason: CardReport['reason'],
  details?: string
): CardReport {
  const report: CardReport = {
    id: `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    card_id: cardId,
    reporter_id: reporterId,
    reason,
    details,
    created_at: new Date().toISOString(),
    status: 'pending',
  };

  cardReports.set(report.id, report);
  return report;
}

// Get pending reports (for admin)
export function getPendingReports(): CardReport[] {
  return Array.from(cardReports.values())
    .filter(r => r.status === 'pending')
    .sort((a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
}

// Resolve a report (for admin)
export function resolveReport(reportId: string, action: 'dismiss' | 'remove_card'): boolean {
  const report = cardReports.get(reportId);
  if (!report) return false;

  report.status = action === 'dismiss' ? 'dismissed' : 'resolved';

  if (action === 'remove_card') {
    sharedCards.delete(report.card_id);
  }

  return true;
}

// Initialize with sample data
function initializeSampleData() {
  const sampleCards: ShareCardInput[] = [
    {
      skill_id: 'pb_01',
      skill_name: '提示词四要素',
      domain: 'prompting_basics',
      title: '高效会议纪要提示词',
      prompt: '你是一个专业的会议记录助手。请帮我整理以下会议内容：\n\n角色：项目经理\n任务：提取关键决策、行动项和负责人\n格式：使用清晰的列表格式\n输出：包含摘要和待办事项',
      notes: '这个提示词帮我节省了大量整理会议记录的时间',
      tags: ['会议', '效率', '工作'],
      is_anonymous: false,
    },
    {
      skill_id: 'pb_02',
      skill_name: '角色设定与背景',
      domain: 'prompting_basics',
      title: '资深产品经理角色设定',
      prompt: '你是一位有10年经验的产品经理，专注于B2B SaaS产品。你擅长用户研究、需求分析和产品规划。在回答问题时，请：\n1. 考虑商业价值和用户价值的平衡\n2. 提供具体可行的建议\n3. 使用产品经理常用的框架和方法论',
      tags: ['产品', '角色设定', '专业'],
      is_anonymous: false,
    },
    {
      skill_id: 'da_01',
      skill_name: '数据解读入门',
      domain: 'data_analysis',
      title: '销售数据分析师角色',
      prompt: '你是一位数据分析专家。请分析我提供的销售数据：\n\n背景：电商平台的月度销售数据\n目标：找出销售趋势和异常\n输出格式：\n1. 关键指标摘要\n2. 趋势分析\n3. 异常点说明\n4. 行动建议',
      tags: ['数据分析', '销售', '电商'],
      is_anonymous: true,
    },
  ];

  sampleCards.forEach((card, index) => {
    sharePromptCard(card, `user_${index + 1}`, index === 2 ? '匿名用户' : `用户${index + 1}`);
  });

  // Add some likes and saves
  likeCard('card_1', 'user_2');
  likeCard('card_1', 'user_3');
  saveCard('card_1', 'user_2');
}

// Initialize sample data on first load
if (sharedCards.size === 0) {
  initializeSampleData();
}
