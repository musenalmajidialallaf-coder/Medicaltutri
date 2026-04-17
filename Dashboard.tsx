import { useEffect, useState } from 'react';
import { Brain, Target, TrendingUp, Globe, Trophy, History } from "lucide-react";
import { UserStats, Dialect } from "../store/useUserStore";
import { db } from '../lib/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';

export function Dashboard({ stats, onDialectChange, onLectureSelect }: { stats: UserStats, onDialectChange: (d: Dialect) => void, onLectureSelect?: (l: any) => void }) {
  const [realLeaderboard, setRealLeaderboard] = useState<any[]>([]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const q = query(collection(db, 'public_profiles'), orderBy('averageScore', 'desc'), limit(3));
        const snap = await getDocs(q);
        const top: any[] = [];
        snap.forEach(doc => top.push(doc.data()));
        setRealLeaderboard(top);
      } catch (e) {
        console.error("Error fetching leaderboard", e);
      }
    };
    fetchLeaderboard();
  }, []);

  const weakTopics = Object.entries(stats?.weakTopics || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const dialects: { id: Dialect; label: string }[] = [
    { id: 'Iraqi', label: 'العراقية' },
    { id: 'Moslawi', label: 'الموصلية' },
    { id: 'Egyptian', label: 'المصرية' },
    { id: 'Maghrebi', label: 'المغرب العربي' },
    { id: 'Syrian', label: 'السورية' },
    { id: 'Gulf', label: 'الخليجية' },
    { id: 'Palestinian', label: 'الفلسطينية' },
    { id: 'Kurdish', label: 'الكردية' },
    { id: 'Fusha', label: 'الفصحى' },
    { id: 'English', label: 'English' },
  ];

  const pastLectures = Array.isArray(stats.pastLectures) ? stats.pastLectures : [];

  return (
    <div className="space-y-6 mb-8">
      {/* Dialect Selector */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors duration-300">
        <div className="flex items-center space-x-3 space-x-reverse mb-3">
          <Globe className="w-5 h-5 text-blue-600" />
          <h3 className="font-bold text-slate-800 dark:text-slate-100">اختر اللهجة المفضلة للشرح</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {dialects.map((d) => (
            <button
              key={d.id}
              onClick={() => onDialectChange(d.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                stats.dialect === d.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-200 dark:shadow-none'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center space-x-4 space-x-reverse transition-colors duration-300">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">المستوى الحالي</p>
            <p className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {stats.level === 'Beginner' ? 'مبتدئ' : stats.level === 'Intermediate' ? 'متوسط' : 'متقدم'}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center space-x-4 space-x-reverse transition-colors duration-300">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">متوسط الدرجات</p>
            <p className="text-xl font-bold text-slate-800 dark:text-slate-100">{Math.round(stats.averageScore)}%</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center space-x-4 space-x-reverse transition-colors duration-300">
          <div className="p-3 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">نقاط الضعف</p>
            <div className="flex flex-wrap gap-1 mt-1">
              {weakTopics.length > 0 ? (
                weakTopics.map(([topic]) => (
                  <span key={topic} className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 px-2 py-1 rounded-md">
                    {topic}
                  </span>
                ))
              ) : (
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">لا يوجد بعد</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Leaderboard Top 3 */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors duration-300">
          <div className="flex items-center space-x-3 space-x-reverse mb-4">
            <Trophy className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-slate-800 dark:text-slate-100">المتصدرين (Top 3)</h3>
          </div>
          <div className="space-y-3">
            {realLeaderboard.length > 0 ? (
              realLeaderboard.map((student, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                  <div className="flex items-center space-x-3 space-x-reverse">
                    <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${
                      i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-slate-200 text-slate-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {i + 1}
                    </span>
                    <span className="font-medium text-slate-700 dark:text-slate-200">{student.displayName || 'طالب متميز'}</span>
                  </div>
                  <div className="text-left flex flex-col">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{student.averageScore}%</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {student.level === 'Advanced' ? 'متقدم' : student.level === 'Intermediate' ? 'متوسط' : 'مبتدئ'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-sm text-slate-500 text-center py-4">جاري التحميل...</div>
            )}
          </div>
        </div>

        {/* Past Lectures History */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors duration-300">
          <div className="flex items-center space-x-3 space-x-reverse mb-4">
            <History className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-800 dark:text-slate-100">سجل المحاضرات</h3>
          </div>
          <div className="space-y-3 max-h-[180px] overflow-y-auto custom-scrollbar">
            {pastLectures.length > 0 ? (
              pastLectures.map((lecture) => (
                <div 
                  key={lecture.id} 
                  className="p-3 border-b border-slate-100 dark:border-slate-800 last:border-0 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  onClick={() => onLectureSelect && onLectureSelect(lecture)}
                >
                  <p className="font-medium text-slate-700 dark:text-slate-200 text-sm">{lecture.title}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{new Date(lecture.date).toLocaleDateString('ar-EG')}</p>
                </div>
              ))
            ) : (
              <p className="text-center text-slate-400 text-sm py-4">لا توجد محاضرات في السجل</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
