import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, getDocs, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { Users, Tag, Trash2, Plus, ShieldCheck } from 'lucide-react';

export function AdminDashboard() {
  const [users, setUsers] = useState<any[]>([]);
  const [discountCodes, setDiscountCodes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New discount code form
  const [newCode, setNewCode] = useState('');
  const [newDiscount, setNewDiscount] = useState(100);
  const [newMaxUses, setNewMaxUses] = useState(1);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const usersSnap = await getDocs(collection(db, 'users'));
      const usersData = usersSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      setUsers(usersData);

      const codesSnap = await getDocs(collection(db, 'discountCodes'));
      const codesData = codesSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      setDiscountCodes(codesData);
    } catch (error) {
      console.error("Error fetching admin data", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    
    try {
      await setDoc(doc(db, 'discountCodes', newCode.trim()), {
        code: newCode.trim(),
        discountPercentage: Number(newDiscount),
        maxUses: Number(newMaxUses),
        currentUses: 0
      });
      setNewCode('');
      setNewDiscount(100);
      setNewMaxUses(1);
      fetchData();
    } catch (error) {
      console.error("Error creating code", error);
      alert('حدث خطأ أثناء إنشاء الكود');
    }
  };

  const handleDeleteCode = async (codeId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الكود؟')) {
      try {
        await deleteDoc(doc(db, 'discountCodes', codeId));
        fetchData();
      } catch (error) {
        console.error("Error deleting code", error);
      }
    }
  };

  if (loading) {
    return <div className="p-8 text-center">جاري تحميل لوحة التحكم...</div>;
  }

  const paidUsers = users.filter(u => u.subscription === 'paid');
  const freeUsers = users.filter(u => u.subscription !== 'paid');

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-500 mt-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="bg-purple-100 dark:bg-purple-900/30 p-3 rounded-xl text-purple-600 dark:text-purple-400">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">لوحة تحكم الإدارة</h2>
        </div>
        <button 
          onClick={() => window.dispatchEvent(new CustomEvent('go-home'))}
          className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold transition-colors"
        >
          العودة للتطبيق
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">المشتركين (المدفوع)</h3>
            <div className="bg-amber-100 text-amber-600 px-3 py-1 rounded-full font-bold">{paidUsers.length}</div>
          </div>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
            {paidUsers.map(u => (
              <div key={u.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex justify-between items-center">
                <div>
                  <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{u.displayName || 'بدون اسم'}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </div>
              </div>
            ))}
            {paidUsers.length === 0 && <p className="text-slate-500 text-sm">لا يوجد مشتركين بعد.</p>}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">المستخدمين (المجاني)</h3>
            <div className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full font-bold">{freeUsers.length}</div>
          </div>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
            {freeUsers.map(u => (
              <div key={u.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex justify-between items-center">
                <div>
                  <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{u.displayName || 'بدون اسم'}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </div>
                <div className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded">
                  {u.freeUploadsUsed || 0}/3
                </div>
              </div>
            ))}
            {freeUsers.length === 0 && <p className="text-slate-500 text-sm">لا يوجد مستخدمين مجانيين.</p>}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-2 space-x-reverse mb-6">
          <Tag className="w-6 h-6 text-emerald-600" />
          <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">أكواد الخصم</h3>
        </div>

        <form onSubmit={handleCreateCode} className="flex flex-col md:flex-row gap-4 mb-8 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
          <div className="flex-1">
            <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">الكود</label>
            <input type="text" value={newCode} onChange={e => setNewCode(e.target.value)} required className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="مثال: FREE100" />
          </div>
          <div className="w-full md:w-32">
            <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">النسبة (%)</label>
            <input type="number" min="1" max="100" value={newDiscount} onChange={e => setNewDiscount(Number(e.target.value))} required className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div className="w-full md:w-32">
            <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">مرات الاستخدام</label>
            <input type="number" min="1" value={newMaxUses} onChange={e => setNewMaxUses(Number(e.target.value))} required className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
          <div className="flex items-end">
            <button type="submit" className="w-full md:w-auto px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2 h-[42px]">
              <Plus className="w-5 h-5" />
              <span>إنشاء</span>
            </button>
          </div>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <th className="pb-3 font-medium">الكود</th>
                <th className="pb-3 font-medium">نسبة الخصم</th>
                <th className="pb-3 font-medium">الاستخدام</th>
                <th className="pb-3 font-medium">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {discountCodes.map(code => (
                <tr key={code.id} className="border-b border-slate-100 dark:border-slate-800/50">
                  <td className="py-4 font-bold text-slate-800 dark:text-slate-200" dir="ltr">{code.code}</td>
                  <td className="py-4 text-emerald-600 dark:text-emerald-400 font-bold">{code.discountPercentage}%</td>
                  <td className="py-4 text-slate-600 dark:text-slate-400">
                    {code.currentUses} / {code.maxUses}
                  </td>
                  <td className="py-4">
                    <button onClick={() => handleDeleteCode(code.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
              {discountCodes.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-500">لا توجد أكواد خصم حالياً.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
