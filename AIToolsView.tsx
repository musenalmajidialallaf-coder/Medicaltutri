import { useState, useRef } from 'react';
import { Image as ImageIcon, Search, Upload, FileImage, Sparkles, Loader2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { cn } from '../lib/utils';
import Markdown from 'react-markdown';

interface AIToolsViewProps {
  onBack: () => void;
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export function AIToolsView({ onBack }: AIToolsViewProps) {
  // Image Understanding State
  const [understandFile, setUnderstandFile] = useState<File | null>(null);
  const [understandResult, setUnderstandResult] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [understandPrompt, setUnderstandPrompt] = useState('قم بتحليل هذه الصورة الطبية أو المخطط واشرح لي التفاصيل باللغة العربية.');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUnderstandUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUnderstandFile(e.target.files[0]);
    }
  };

  const executeAnalysis = async () => {
    if (!understandFile) return;
    setIsAnalyzing(true);
    setUnderstandResult('');
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(understandFile);
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]);
        };
        reader.onerror = reject;
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: {
          role: "user",
          parts: [
            { inlineData: { data: base64, mimeType: understandFile.type } },
            { text: understandPrompt }
          ]
        }
      });
      
      setUnderstandResult(response.text || 'لم يتم استلام أي نص.');
    } catch (e: any) {
      console.error(e);
      setUnderstandResult('حدث خطأ أثناء تحليل الصورة: ' + e.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 p-8 pb-12">
        <div className="flex items-center space-x-3 space-x-reverse mb-8">
          <div className="bg-indigo-100 dark:bg-indigo-900/30 p-3 rounded-xl text-indigo-600 dark:text-indigo-400">
            <Sparkles className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">تحليل الصور بالذكاء الاصطناعي</h2>
        </div>

        <div className="space-y-6">
          <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-3xl p-8 text-center hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors">
            {!understandFile ? (
              <div 
                className="cursor-pointer flex flex-col items-center"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-12 h-12 text-slate-400 mb-4" />
                <p className="text-slate-600 dark:text-slate-300 font-medium">اضغط لرفع صورة أو مخطط طبي</p>
                <p className="text-slate-400 text-sm mt-2">JPG, PNG</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <FileImage className="w-12 h-12 text-indigo-500 mb-4" />
                <p className="text-slate-800 dark:text-slate-100 font-bold mb-2">{understandFile.name}</p>
                <button 
                  onClick={() => setUnderstandFile(null)}
                  className="text-red-500 text-sm font-medium hover:underline"
                >
                  إزالة الصورة
                </button>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleUnderstandUpload} 
              accept="image/*"
              className="hidden" 
            />
          </div>

          {understandFile && (
            <div className="space-y-4">
              <textarea
                value={understandPrompt}
                onChange={(e) => setUnderstandPrompt(e.target.value)}
                placeholder="اكتب ماذا تريد أن تعرف عن هذه الصورة..."
                className="w-full h-24 p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              
              <button
                onClick={executeAnalysis}
                disabled={isAnalyzing}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 space-x-reverse"
              >
                {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                <span>{isAnalyzing ? 'جاري التحليل...' : 'تحليل الصورة'}</span>
              </button>
            </div>
          )}

          {understandResult && (
            <div className="mt-8 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
              <h3 className="font-bold text-lg mb-4 text-slate-800 dark:text-slate-100">نتائج التحليل</h3>
              <div className="prose prose-slate dark:prose-invert max-w-none text-right" dir="rtl">
                <Markdown>{understandResult}</Markdown>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
