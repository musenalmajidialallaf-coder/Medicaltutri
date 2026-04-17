import { useState, useEffect } from 'react';

export interface PastLecture {
  id: string;
  title: string;
  summary: string;
  date: number;
  analysis?: any;
}

export type Dialect = 'Iraqi' | 'Moslawi' | 'Egyptian' | 'Maghrebi' | 'Syrian' | 'Gulf' | 'Palestinian' | 'Kurdish' | 'Fusha' | 'English';

export interface LeaderboardEntry {
  name: string;
  score: number;
  level: string;
}

export interface UserStats {
  totalQuizzes: number;
  averageScore: number;
  weakTopics: Record<string, number>;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  pastLectures: PastLecture[];
  dialect: Dialect;
  leaderboard: LeaderboardEntry[];
  subscription: 'free' | 'paid';
  freeUploadsUsed: number;
}

const DEFAULT_STATS: UserStats = {
  totalQuizzes: 0,
  averageScore: 0,
  weakTopics: {},
  level: 'Beginner',
  pastLectures: [],
  dialect: 'Iraqi',
  leaderboard: [
    { name: "أحمد م.", score: 90, level: "متقدم" },
    { name: "سارة ع.", score: 80, level: "متقدم" },
    { name: "محمد ح.", score: 70, level: "متوسط" },
  ],
  subscription: 'free',
  freeUploadsUsed: 0,
};

export function useUserStore(userId?: string) {
  const getStorageKey = (uid?: string) => uid ? `med_student_stats_${uid}` : 'med_student_stats';

  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem(getStorageKey(userId));
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_STATS, ...parsed, leaderboard: parsed.leaderboard || DEFAULT_STATS.leaderboard };
      } catch (e) {
        console.error('Failed to parse stats from local storage', e);
      }
    }
    return DEFAULT_STATS;
  });

  useEffect(() => {
    const saved = localStorage.getItem(getStorageKey(userId));
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setStats({ ...DEFAULT_STATS, ...parsed, leaderboard: parsed.leaderboard || DEFAULT_STATS.leaderboard });
      } catch (e) {
        setStats(DEFAULT_STATS);
      }
    } else {
      setStats(DEFAULT_STATS);
    }
  }, [userId]);

  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(userId), JSON.stringify(stats));
    } catch (e) {
      console.warn('Failed to save stats to local storage', e);
    }
  }, [stats, userId]);

  const updateStats = (score: number, mistakes: string[]) => {
    setStats((prev) => {
      const newTotal = prev.totalQuizzes + 1;
      const newAvg = ((prev.averageScore * prev.totalQuizzes) + score) / newTotal;
      
      const newWeakTopics = { ...prev.weakTopics };
      mistakes.forEach((topic) => {
        newWeakTopics[topic] = (newWeakTopics[topic] || 0) + 1;
      });

      let newLevel = prev.level;
      if (newTotal >= 3) {
        if (newAvg >= 80) newLevel = 'Advanced';
        else if (newAvg >= 50) newLevel = 'Intermediate';
        else newLevel = 'Beginner';
      }

      return {
        ...prev,
        totalQuizzes: newTotal,
        averageScore: newAvg,
        weakTopics: newWeakTopics,
        level: newLevel,
      };
    });
  };

  const addPastLecture = (lecture: PastLecture) => {
    setStats((prev) => ({
      ...prev,
      pastLectures: [lecture, ...(Array.isArray(prev.pastLectures) ? prev.pastLectures : [])],
    }));
  };

  const setDialect = (dialect: Dialect) => {
    setStats((prev) => ({ ...prev, dialect }));
  };

  const incrementFreeUploads = () => {
    setStats((prev) => ({ ...prev, freeUploadsUsed: (prev.freeUploadsUsed || 0) + 1 }));
  };

  const upgradeSubscription = () => {
    setStats((prev) => ({ ...prev, subscription: 'paid' }));
  };

  return { stats, updateStats, addPastLecture, setDialect, incrementFreeUploads, upgradeSubscription };
}
