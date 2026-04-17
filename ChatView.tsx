import { useState } from 'react';
import { Send, MessageCircle, Loader2 } from 'lucide-react';
import { askQuestion } from '../lib/gemini';
import { UserStats } from '../store/useUserStore';
import Markdown from 'react-markdown';

interface ChatViewProps {
  currentExplanation: string;
  stats: UserStats;
}

interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
}

export function ChatView({ currentExplanation, stats }: ChatViewProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const answer = await askQuestion(userMsg.content, currentExplanation, stats);
      const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'ai', content: answer };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = { id: (Date.now() + 1).toString(), role: 'ai', content: 'عذراً، حدث خطأ أثناء الاتصال. حاول مرة ثانية.' };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden transition-colors duration-300 flex flex-col h-[500px]">
      <div className="bg-slate-800 dark:bg-slate-950 px-6 py-4 text-white flex items-center space-x-3 space-x-reverse">
        <MessageCircle className="w-5 h-5" />
        <h2 className="text-lg font-bold">اسأل الذكاء الاصطناعي</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50 dark:bg-slate-900/50">
        {messages.length === 0 ? (
          <div className="text-center text-slate-400 dark:text-slate-500 mt-10">
            <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>عندك سؤال عن المحاضرة الحالية أو المحاضرات السابقة؟ اسألني هنا!</p>
          </div>
        ) : (
          messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`} dir="rtl">
              <div className={`max-w-[80%] p-4 rounded-2xl ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-sm' 
                  : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-sm shadow-sm'
              }`}>
                {msg.role === 'user' ? (
                  <p>{msg.content}</p>
                ) : (
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <Markdown>{msg.content}</Markdown>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        {isTyping && (
          <div className="flex justify-end" dir="rtl">
            <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center space-x-2 space-x-reverse">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-blue-400" />
              <span className="text-slate-500 dark:text-slate-400 text-sm">جاري التفكير...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-2 space-x-reverse">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="اكتب سؤالك هنا..."
            className="flex-1 bg-slate-100 dark:bg-slate-800 border-none rounded-full px-6 py-3 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            dir="rtl"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white p-3 rounded-full transition-colors flex-shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
