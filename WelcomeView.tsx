import { useState } from 'react';
import { CreditCard, Gift, ArrowLeft } from 'lucide-react';
import { UserStats } from '../store/useUserStore';
import { cn } from '../lib/utils';
import { db } from '../lib/firebase';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';

interface WelcomeViewProps {
  stats: UserStats;
  onStartFree: () => void;
  onSubscribe: () => void;
}

export function WelcomeView({ stats, onStartFree, onSubscribe }: WelcomeViewProps) {
  const [discountCode, setDiscountCode] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [discountMessage, setDiscountMessage] = useState('');
  const [discountApplied, setDiscountApplied] = useState(0);
  const [isCheckingDiscount, setIsCheckingDiscount] = useState(false);

  const handleApplyDiscount = async () => {
    if (!discountCode.trim()) return;
    setIsCheckingDiscount(true);
    setDiscountMessage('');
    try {
      const docRef = doc(db, 'discountCodes', discountCode.trim());
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.currentUses < data.maxUses) {
          setDiscountApplied(data.discountPercentage);
          setDiscountMessage(`تم تطبيق خصم بنسبة ${data.discountPercentage}%!`);
          
          if (data.discountPercentage === 100) {
            // Free lifetime subscription
            await updateDoc(docRef, { currentUses: increment(1) });
            alert('تم تفعيل الاشتراك مدى الحياة مجاناً!');
            onSubscribe();
          }
        } else {
          setDiscountMessage('عذراً، انتهت صلاحية هذا الكود.');
        }
      } else {
        setDiscountMessage('كود الخصم غير صحيح.');
      }
    } catch (error) {
      console.error(error);
      setDiscountMessage('حدث خطأ أثناء التحقق من الكود.');
    } finally {
      setIsCheckingDiscount(false);
    }
  };
  
  // They get 3 free uploads
  const isExhausted = (stats.freeUploadsUsed || 0) >= 3;

  if (showPayment) {
    return (
      <div className="max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 mt-12">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-8">
          <button 
            onClick={() => setShowPayment(false)} 
            className="mb-6 flex items-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 ml-2" /> رجوع
          </button>
          <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100">الدفع الإلكتروني</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">رقم بطاقتك</label>
              <input 
                type="text" 
                placeholder="0000 0000 0000 0000" 
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-left text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none" 
                dir="ltr" 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">تاريخ الانتهاء</label>
                <input 
                  type="text" 
                  placeholder="MM/YY" 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-left text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none" 
                  dir="ltr" 
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">CVV</label>
                <input 
                  type="text" 
                  placeholder="123" 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-left text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none" 
                  dir="ltr" 
                />
              </div>
            </div>
            <button 
              onClick={() => { onSubscribe(); setShowPayment(false); }} 
              className="w-full py-4 mt-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg transition-colors"
            >
              تأكيد الدفع (1,500 د.ع)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in zoom-in duration-500 mt-8">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden">
        
        {/* Greeting Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-center text-white">
          <h2 className="text-2xl md:text-3xl font-bold leading-relaxed mb-4">
            السلام عليكم ضلعي 👋
          </h2>
          <p className="text-lg md:text-xl font-medium opacity-90 leading-relaxed max-w-2xl mx-auto">
            الموقع مجاني بالكامل ليكون صدقة جارية لأرواح اموات المسلمين جميعاّ
          </p>
        </div>

        {/* Options */}
        <div className="p-8 flex justify-center">
          <div 
            className="w-full max-w-md rounded-2xl border-2 border-blue-200 hover:border-blue-500 bg-blue-50/50 dark:bg-blue-900/20 dark:border-blue-800 cursor-pointer p-8 text-center transition-all transform hover:scale-105" 
            onClick={() => onStartFree()}
          >
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-300 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Gift className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-slate-800 dark:text-slate-100">ابدأ الآن</h3>
            <p className="text-slate-600 dark:text-slate-400 mb-8">رفع غير محدود للمحاضرات مجاناً</p>
            
            <button 
              className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg transition-colors"
            >
              الدخول للتطبيق
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
