import { useState, useEffect, useCallback } from 'react';
import { MCQ } from '../lib/gemini';
import { cn } from '../lib/utils';
import { CheckCircle2, XCircle, AlertCircle, ArrowLeft, Clock } from 'lucide-react';

interface QuizViewProps {
  questions: MCQ[];
  onFinish: (score: number, mistakes: string[]) => void;
}

export function QuizView({ questions, onFinish }: QuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes in seconds
  
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState<string[]>([]);

  const question = questions[currentIndex];

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(i => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setTimeLeft(120);
    } else {
      onFinish(Math.round((score / questions.length) * 100), mistakes);
    }
  }, [currentIndex, questions.length, score, mistakes, onFinish]);

  useEffect(() => {
    if (isAnswered) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsAnswered(true);
          // If time runs out and no option selected, it's a mistake
          if (selectedOption === null) {
            setMistakes(m => [...m, question.topic]);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isAnswered, currentIndex, question.topic, selectedOption]);

  const handleSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    if (index === question.correctAnswerIndex) {
      setScore(s => s + 1);
    } else {
      setMistakes(m => [...m, question.topic]);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6 flex items-center justify-between">
        <div className="w-20"></div> {/* Spacer to keep the layout balanced */}
        <div className="text-slate-500 dark:text-slate-400 font-medium">
          سؤال {currentIndex + 1} من {questions.length}
        </div>
        <div className={cn(
          "flex items-center space-x-2 space-x-reverse px-4 py-2 rounded-2xl font-mono font-bold transition-colors duration-300",
          timeLeft < 30 ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 animate-pulse" : "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
        )}>
          <Clock className="w-5 h-5" />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden mb-6 transition-colors duration-300">
        <div className="p-8">
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 leading-relaxed mb-8" dir="rtl">
            {question.scenario}
          </h3>

          <div className="space-y-3">
            {question.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === question.correctAnswerIndex;
              
              let optionClass = "border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-slate-700 dark:text-slate-200";
              
              if (isAnswered) {
                if (isCorrect) {
                  optionClass = "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400";
                } else if (isSelected) {
                  optionClass = "border-red-500 bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-400";
                } else {
                  optionClass = "border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 opacity-50";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(idx)}
                  disabled={isAnswered}
                  className={cn(
                    "w-full text-right p-4 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between",
                    optionClass
                  )}
                  dir="rtl"
                >
                  <span className="text-lg">{option}</span>
                  {isAnswered && isCorrect && <CheckCircle2 className="w-6 h-6 text-emerald-500 flex-shrink-0" />}
                  {isAnswered && isSelected && !isCorrect && <XCircle className="w-6 h-6 text-red-500 flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {isAnswered && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
          <div className={cn(
            "p-6 rounded-2xl mb-6 flex items-start space-x-4 space-x-reverse transition-colors duration-300",
            selectedOption === question.correctAnswerIndex 
              ? "bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/50 text-emerald-900 dark:text-emerald-100" 
              : "bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 text-red-900 dark:text-red-100"
          )}>
            {selectedOption === question.correctAnswerIndex ? (
              <CheckCircle2 className="w-8 h-8 text-emerald-500 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-8 h-8 text-red-500 flex-shrink-0" />
            )}
            <div dir="rtl">
              <h4 className="font-bold text-lg mb-2">
                {timeLeft === 0 && selectedOption === null 
                  ? "انتهى الوقت! مو مشكلة نتعلم منها" 
                  : selectedOption === question.correctAnswerIndex 
                    ? "إجابة صحيحة! بطل" 
                    : "إجابة خاطئة، مو مشكلة نتعلم منها"}
              </h4>
              <p className="leading-relaxed opacity-90">{question.explanation}</p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleNext}
              className="flex items-center space-x-2 space-x-reverse bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 dark:hover:bg-slate-600 text-white px-8 py-3 rounded-full font-bold transition-all"
            >
              <span>{currentIndex < questions.length - 1 ? 'السؤال التالي' : 'إنهاء الاختبار'}</span>
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
