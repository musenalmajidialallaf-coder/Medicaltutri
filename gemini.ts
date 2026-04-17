import { GoogleGenAI, Type } from "@google/genai";
import { UserStats, PastLecture } from "../store/useUserStore";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface ExplanationBlock {
  heading: string;
  content: string;
  type: 'academic' | 'clinical' | 'red_flag';
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface LectureAnalysis {
  title: string;
  previousReview: string;
  explanationBlocks: ExplanationBlock[];
  glossary: GlossaryTerm[];
  summaryForFuture: string;
}

export interface MCQ {
  id: string;
  scenario: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  topic: string;
}

export async function analyzeLecture(base64Data: string, mimeType: string, stats: UserStats): Promise<LectureAnalysis> {
  const lastLecture = stats.pastLectures.length > 0 ? stats.pastLectures[0] : null;
  
  const dialectMap: Record<string, string> = {
    'Iraqi': 'اللهجة العراقية العامية البسيطة',
    'Moslawi': 'اللهجة الموصلية',
    'Egyptian': 'اللهجة المصرية',
    'Maghrebi': 'لهجات المغرب العربي',
    'Syrian': 'اللهجة السورية',
    'Gulf': 'لهجات دول الخليج',
    'Palestinian': 'اللهجة الفلسطينية',
    'Kurdish': 'اللغة الكردية',
    'Fusha': 'اللغة العربية الفصحى'
  };

  const prompt = `أنت خبير في تبسيط المحاضرات الطبية لطلبة كليات الطب. 
مهمتك هي قراءة المحاضرة المرفقة وشرحها بأسلوب "طبيب المستقبل".

التعليمات الصارمة:
1. الشرح يجب أن يكون بـ (${dialectMap[stats.dialect] || 'اللهجة العراقية'}).
2. لا تستخدم لغة عربية فصحى معقدة، خليك قريب من لغة الشارع الطبية في تلك الدولة.
3. اشرح كل مفهوم بالتفصيل الممل (Extreme Detail) مع دمج معلومات طبية خارجية لتعزيز الفهم.
4. حافظ على المصطلحات الطبية بالإنجليزية (مثل Arachidonic acid) واشرح معناها باللهجة المختارة.
5. إذا ذكرت اسم دواء علمي (Scientific Name)، اذكر أشهر الأسماء التجارية (Trade Names) المتوفرة في تلك الدولة/المنطقة.
6. قسّم الشرح إلى فقرات واضحة مع عناوين جذابة.
7. نظام البطاقات الملونة: يجب تصنيف كل فقرة (block) إلى أحد الأنواع التالية:
   - 'academic': للمعلومات الأكاديمية والعلمية البحتة (مثل المقدمة، الأسباب، الآلية).
   - 'clinical': للملاحظات السريرية (Clinical Notes) والأعراض والعلاج.
   - 'red_flag': للتنبيهات الخطيرة (Red Flags) التي لا يجب نسيانها في الطوارئ.
8. ميزة المراجعة: قم بمراجعة أهم معلومات المحاضرة السابقة (المذكورة أدناه) بما لا يقل عن 6 أسطر مفصلة.
9. ميزة Investigation Interpreter: إذا كانت المحاضرة تحتوي على وصف لصور فحوصات (مختبرية أو صورية مثل X-ray, MRI)، قم بشرح كيفية قراءتها وتفسيرها بالتفصيل.
10. الربط المستقبلي: إذا كان هناك أي ربط بمواضيع طبية أخرى قد تدرس لاحقاً، اذكرها للطالب.

المحاضرة السابقة:
${lastLecture ? `العنوان: ${lastLecture.title}\nالملخص: ${lastLecture.summary}` : 'لا توجد محاضرة سابقة.'}

Return the response strictly as a JSON object.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        role: "user",
        parts: [
          { inlineData: { data: base64Data, mimeType } },
          { text: prompt }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          previousReview: { type: Type.STRING },
          explanationBlocks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                heading: { type: Type.STRING },
                content: { type: Type.STRING },
                type: { type: Type.STRING, enum: ['academic', 'clinical', 'red_flag'] }
              },
              required: ["heading", "content", "type"]
            }
          },
          glossary: { 
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                term: { type: Type.STRING },
                definition: { type: Type.STRING }
              },
              required: ["term", "definition"]
            }
          },
          summaryForFuture: { type: Type.STRING }
        },
        required: ["title", "previousReview", "explanationBlocks", "glossary", "summaryForFuture"]
      }
    }
  });

  if (!response.text) throw new Error("Failed to generate analysis");
  return JSON.parse(response.text);
}

export async function generateQuiz(explanationText: string, stats: UserStats): Promise<MCQ[]> {
  const weakTopicsStr = Object.entries(stats.weakTopics)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(t => t[0])
    .join(", ");

  const prompt = `أنت ممتحن طبي خبير. بناءً على الشرح التالي للمحاضرة، قم بتوليد 15 سؤالاً من نوع MCQ باللغة الإنجليزية.
  
الشرح:
${explanationText}

المتطلبات:
1. جميع الأسئلة يجب أن تكون Clinical Case Scenarios.
2. التوزيع: 5 متوسط، 5 صعب، 5 صعب جداً.
3. يجب أن تكون الأسئلة قابلة للحل بناءً على الشرح المفصل الذي قدمته.
4. الشرح لكل سؤال يجب أن يكون باللغة الإنجليزية.

Return the response strictly as a JSON array of objects.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            scenario: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswerIndex: { type: Type.INTEGER },
            explanation: { type: Type.STRING },
            topic: { type: Type.STRING }
          },
          required: ["id", "scenario", "options", "correctAnswerIndex", "explanation", "topic"]
        }
      }
    }
  });

  if (!response.text) throw new Error("Failed to generate quiz");
  return JSON.parse(response.text);
}

export async function askQuestion(question: string, currentExplanation: string, stats: UserStats): Promise<string> {
  const pastLecturesContext = stats.pastLectures.map(l => `Title: ${l.title}\nSummary: ${l.summary}`).join('\n\n');
  
  const prompt = `أنت خبير طبي. أجب على سؤال الطالب بناءً على المحاضرة الحالية والمحاضرات السابقة.
استخدم اللهجة (${stats.dialect}) في إجابتك.

Current Lecture Explanation:
${currentExplanation}

Past Lectures Summaries:
${pastLecturesContext || 'None'}

Student's Question: ${question}

Instructions:
1. Answer in the specified dialect.
2. Be concise but helpful.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  return response.text || "عذراً، ما كدرت اجاوب على هذا السؤال حالياً.";
}
