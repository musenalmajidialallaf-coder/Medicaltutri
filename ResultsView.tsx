import { RotateCcw, Trophy } from 'lucide-react';

interface ResultsViewProps {
  score: number;
  onReset: () => void;
}

export function ResultsView({ score, onReset }: ResultsViewProps) {
  return (
    <div className="max-w-xl mx-auto text-center animate-in fade-in zoom-in duration-500">
      <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center transition-colors duration-300">
        <div className="w-24 h-24 bg-amber-100 dark:bg-amber-900/30 text-amber-500 dark:text-amber-400 rounded-full flex items-center justify-center mb-6">
          <Trophy className="w-12 h-12" />
        </div>
        
        <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">النتيجة النهائية</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-8">عاشت ايدك! استمر بطل</p>
        
        <div className="text-6xl font-black text-blue-600 dark:text-blue-400 mb-12">
          {score}%
        </div>

        <button
          onClick={onReset}
          className="flex items-center space-x-2 space-x-reverse bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 dark:hover:bg-slate-600 text-white px-8 py-4 rounded-full font-bold text-lg transition-all transform hover:scale-105 shadow-lg dark:shadow-none"
        >
          <RotateCcw className="w-6 h-6" />
          <span>ارفع محاضرة جديدة</span>
        </button>
      </div>
    </div>
  );
}
