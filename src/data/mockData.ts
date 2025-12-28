// TODO: Replace with backend API calls

export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  avatar: string;
  level: number;
  totalXp: number;
  wins: number;
  losses: number;
  longestStreak: number;
  bio: string;
  badges: Badge[];
  joinedAt: string;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  earnedAt: string;
}

export interface Battle {
  id: string;
  name: string;
  habitCategory: 'DSA' | 'Gym' | 'Reading' | 'Meditation' | 'Coding' | 'Custom';
  description: string;
  duration: 7 | 21 | 30;
  maxParticipants: number;
  currentParticipants: number;
  isPublic: boolean;
  checkInWindow: string;
  rules: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'active' | 'completed';
  createdBy: string;
  participants: Participant[];
}

export interface Participant {
  id: string;
  odiserId: string;
  username: string;
  avatar: string;
  hp: number;
  maxHp: number;
  xp: number;
  currentStreak: number;
  longestStreak: number;
  status: 'active' | 'missed_today' | 'eliminated';
  lastCheckIn: string | null;
  rank: number;
}

export interface CheckIn {
  id: string;
  odiserId: string;
  battleId: string;
  emoji: string;
  reflection: string;
  photoUrl?: string;
  createdAt: string;
  xpEarned: number;
}

export interface PowerUp {
  id: string;
  name: string;
  icon: string;
  description: string;
  cost: number;
  isUnlocked: boolean;
  effect: string;
}

export interface ChatMessage {
  id: string;
  odiserId: string;
  username: string;
  avatar: string;
  message: string;
  timestamp: string;
  type: 'message' | 'system' | 'ping';
}

// Mock current user
export const currentUser: User = {
  id: 'user-1',
  username: 'ShadowWarrior',
  fullName: 'Alex Chen',
  email: 'alex@example.com',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ShadowWarrior',
  level: 15,
  totalXp: 4520,
  wins: 12,
  losses: 3,
  longestStreak: 28,
  bio: 'Consistency is my superpower. Building habits one battle at a time.',
  badges: [
    { id: 'b1', name: 'First Win', icon: '🏆', description: 'Won your first battle', earnedAt: '2024-01-15' },
    { id: 'b2', name: 'Streak Master', icon: '🔥', description: '21-day streak', earnedAt: '2024-02-20' },
    { id: 'b3', name: 'Early Bird', icon: '🌅', description: 'Check in before 6 AM for 7 days', earnedAt: '2024-03-01' },
    { id: 'b4', name: 'MVP', icon: '⭐', description: 'Highest XP in a battle', earnedAt: '2024-03-15' },
  ],
  joinedAt: '2023-11-01',
};

// Mock battles
export const mockBattles: Battle[] = [
  {
    id: 'battle-1',
    name: '100 Days of Code',
    habitCategory: 'Coding',
    description: 'Code every day for 30 days. Build projects, solve problems, level up!',
    duration: 30,
    maxParticipants: 8,
    currentParticipants: 6,
    isPublic: true,
    checkInWindow: '6:00 AM - 11:59 PM',
    rules: 'Must code for at least 1 hour. Share what you built or learned.',
    startDate: '2024-03-01',
    endDate: '2024-03-30',
    status: 'active',
    createdBy: 'user-1',
    participants: [
      { id: 'p1', odiserId: 'user-1', username: 'ShadowWarrior', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ShadowWarrior', hp: 85, maxHp: 100, xp: 1250, currentStreak: 12, longestStreak: 12, status: 'active', lastCheckIn: '2024-03-12T14:30:00Z', rank: 1 },
      { id: 'p2', odiserId: 'user-2', username: 'CodeNinja', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=CodeNinja', hp: 70, maxHp: 100, xp: 980, currentStreak: 8, longestStreak: 10, status: 'active', lastCheckIn: '2024-03-12T09:15:00Z', rank: 2 },
      { id: 'p3', odiserId: 'user-3', username: 'ByteMaster', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ByteMaster', hp: 55, maxHp: 100, xp: 750, currentStreak: 5, longestStreak: 8, status: 'missed_today', lastCheckIn: '2024-03-11T22:00:00Z', rank: 3 },
      { id: 'p4', odiserId: 'user-4', username: 'DevQueen', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=DevQueen', hp: 40, maxHp: 100, xp: 620, currentStreak: 0, longestStreak: 6, status: 'missed_today', lastCheckIn: '2024-03-10T18:00:00Z', rank: 4 },
      { id: 'p5', odiserId: 'user-5', username: 'HackLord', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=HackLord', hp: 0, maxHp: 100, xp: 320, currentStreak: 0, longestStreak: 4, status: 'eliminated', lastCheckIn: '2024-03-08T20:00:00Z', rank: 5 },
      { id: 'p6', odiserId: 'user-6', username: 'PixelPro', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=PixelPro', hp: 90, maxHp: 100, xp: 1100, currentStreak: 11, longestStreak: 11, status: 'active', lastCheckIn: '2024-03-12T16:45:00Z', rank: 2 },
    ],
  },
  {
    id: 'battle-2',
    name: 'Gym Warriors',
    habitCategory: 'Gym',
    description: 'Hit the gym every day. No excuses!',
    duration: 21,
    maxParticipants: 6,
    currentParticipants: 4,
    isPublic: true,
    checkInWindow: '5:00 AM - 10:00 PM',
    rules: 'Minimum 45 minutes workout. Take a selfie or log exercises.',
    startDate: '2024-03-05',
    endDate: '2024-03-26',
    status: 'active',
    createdBy: 'user-2',
    participants: [
      { id: 'p7', odiserId: 'user-1', username: 'ShadowWarrior', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ShadowWarrior', hp: 95, maxHp: 100, xp: 680, currentStreak: 7, longestStreak: 7, status: 'active', lastCheckIn: '2024-03-12T06:30:00Z', rank: 1 },
      { id: 'p8', odiserId: 'user-7', username: 'IronWill', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=IronWill', hp: 80, maxHp: 100, xp: 520, currentStreak: 5, longestStreak: 6, status: 'active', lastCheckIn: '2024-03-12T07:00:00Z', rank: 2 },
      { id: 'p9', odiserId: 'user-8', username: 'FitQueen', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=FitQueen', hp: 65, maxHp: 100, xp: 410, currentStreak: 3, longestStreak: 5, status: 'active', lastCheckIn: '2024-03-12T08:00:00Z', rank: 3 },
      { id: 'p10', odiserId: 'user-9', username: 'MuscleMan', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=MuscleMan', hp: 45, maxHp: 100, xp: 280, currentStreak: 0, longestStreak: 4, status: 'missed_today', lastCheckIn: '2024-03-11T19:00:00Z', rank: 4 },
    ],
  },
  {
    id: 'battle-3',
    name: 'DSA Grind',
    habitCategory: 'DSA',
    description: 'Solve DSA problems daily. LeetCode, HackerRank, or any platform.',
    duration: 30,
    maxParticipants: 10,
    currentParticipants: 8,
    isPublic: true,
    checkInWindow: '12:00 AM - 11:59 PM',
    rules: 'Solve at least 2 problems daily. Medium difficulty or higher counts as 2.',
    startDate: '2024-03-15',
    endDate: '2024-04-14',
    status: 'upcoming',
    createdBy: 'user-3',
    participants: [],
  },
  {
    id: 'battle-4',
    name: 'Read 30 Books',
    habitCategory: 'Reading',
    description: 'Read for 30 minutes every day.',
    duration: 30,
    maxParticipants: 12,
    currentParticipants: 10,
    isPublic: true,
    checkInWindow: '6:00 AM - 11:00 PM',
    rules: 'Read at least 30 pages or 30 minutes. Share a quote or insight.',
    startDate: '2024-02-01',
    endDate: '2024-03-01',
    status: 'completed',
    createdBy: 'user-4',
    participants: [],
  },
];

// Mock power-ups
export const mockPowerUps: PowerUp[] = [
  {
    id: 'pu1',
    name: 'Extra Life',
    icon: '❤️',
    description: 'Restore 25 HP instantly',
    cost: 500,
    isUnlocked: true,
    effect: '+25 HP',
  },
  {
    id: 'pu2',
    name: 'Shield Day',
    icon: '🛡️',
    description: 'Skip one day without losing HP',
    cost: 750,
    isUnlocked: true,
    effect: 'No HP loss for 1 day',
  },
  {
    id: 'pu3',
    name: 'Double XP',
    icon: '⚡',
    description: 'Earn 2x XP on your next check-in',
    cost: 400,
    isUnlocked: false,
    effect: '2x XP next check-in',
  },
  {
    id: 'pu4',
    name: 'Streak Freeze',
    icon: '❄️',
    description: 'Protect your streak for one missed day',
    cost: 600,
    isUnlocked: false,
    effect: 'Streak preserved for 1 day',
  },
];

// Mock chat messages
export const mockChatMessages: ChatMessage[] = [
  { id: 'c1', odiserId: 'user-2', username: 'CodeNinja', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=CodeNinja', message: 'Just finished day 8! Built a todo app with React 🚀', timestamp: '2024-03-12T09:20:00Z', type: 'message' },
  { id: 'c2', odiserId: 'user-6', username: 'PixelPro', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=PixelPro', message: 'Nice! I worked on CSS animations today', timestamp: '2024-03-12T10:15:00Z', type: 'message' },
  { id: 'c3', odiserId: 'system', username: 'System', avatar: '', message: 'ByteMaster missed their check-in!', timestamp: '2024-03-12T12:00:00Z', type: 'system' },
  { id: 'c4', odiserId: 'user-1', username: 'ShadowWarrior', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ShadowWarrior', message: '@ByteMaster you got this! Don\'t break the streak!', timestamp: '2024-03-12T12:05:00Z', type: 'ping' },
  { id: 'c5', odiserId: 'user-1', username: 'ShadowWarrior', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ShadowWarrior', message: 'Day 12 complete! Working on a habit tracker app 😎', timestamp: '2024-03-12T14:35:00Z', type: 'message' },
];

// Platform stats
export const platformStats = {
  totalUsers: 15420,
  totalBattles: 3850,
  totalCheckIns: 284500,
  longestStreak: 365,
};
