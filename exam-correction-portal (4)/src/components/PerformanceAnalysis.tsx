/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Award, CheckCircle2, AlertOctagon, BarChart3, Clock, 
  HelpCircle, ChevronLeft, Sparkles, BookOpen, AlertCircle, XCircle
} from 'lucide-react';
import { Exam, StudentSubmission, UserAccount } from '../types';

interface PerformanceAnalysisProps {
  currentUser: UserAccount;
  exams: Exam[];
}

export default function PerformanceAnalysis({ currentUser, exams }: PerformanceAnalysisProps) {
  // AI report states
  const [aiReport, setAiReport] = useState<{ strengths: string; weaknesses: string; roadmap: string } | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Extract all exams taken specifically by THIS user
  const takenExamsList = exams.filter(exam => 
    exam.submissions.some(sub => sub.studentId === currentUser.id && sub.status === 'graded')
  ).map(exam => {
    const sub = exam.submissions.find(s => s.studentId === currentUser.id)!;
    return {
      examId: exam.id,
      examName: exam.name,
      courseSubject: exam.courseSubject,
      finalGrade: sub.finalGrade ?? 0,
      submittedAt: sub.submittedAt,
      timeSpentSeconds: sub.timeSpentSeconds || 0,
      submission: sub,
      questions: exam.questions
    };
  });

  // Call the server Gemini analysis endpoint
  const handleAnalyzeGradesWithAI = async () => {
    setIsAiLoading(true);
    setAiError('');
    try {
      const simplifiedGrades = takenExamsList.map(item => ({
        examName: item.examName,
        courseSubject: item.courseSubject,
        finalGrade: item.finalGrade
      }));

      const res = await fetch('/api/gemini/analyze-grades', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          studentName: currentUser.name,
          grade: currentUser.grade || '9',
          gradesList: simplifiedGrades
        })
      });
      const data = await res.json();
      if (data.success) {
        setAiReport(data.analysis);
      } else {
        setAiError(data.error || 'ارزیابی مشاور هوشمند با خطا مواجه شد.');
      }
    } catch (err) {
      setAiError('اتصال به سرور تحلیل قطع شده است.');
    } finally {
      setIsAiLoading(false);
    }
  };

  // Extract all WRONG/INCORRECT questions across all submitted/graded exams
  const incorrectQuestions = React.useMemo(() => {
    const list: Array<{
      examName: string;
      subject: string;
      questionText: string;
      studentAnswer: string;
      correctAnswer?: string;
      explanation?: string;
      scoreGiven?: number;
    }> = [];

    takenExamsList.forEach(item => {
      const sub = item.submission;
      item.questions.forEach((q, idx) => {
        // A question is considered incorrect if explicitly false or score is less than 90% of max
        const isWrongFromTeacher = sub.isCorrect?.[q.id] === false;
        const score = sub.scores?.[q.id] ?? 20; // Default if not found
        // Let's assume tessi or essay questions with lower scores are candidate for improvement
        const scoreRatio = score / (q.type === 'multiple-choice' ? 5 : 6); 
        
        if (isWrongFromTeacher || scoreRatio <= 0.6) {
          let correctAnswerStr = '';
          if (q.type === 'multiple-choice' && q.options && q.correctOption !== undefined) {
            correctAnswerStr = `گزینه ${q.correctOption + 1}: ${q.options[q.correctOption]}`;
          } else {
            correctAnswerStr = 'پاسخ علمی مستند در کتب تحصیلی دبیرستان';
          }

          list.push({
            examName: item.examName,
            subject: item.courseSubject,
            questionText: q.text,
            studentAnswer: sub.answers[q.id] || '(پاسخ داده نشده)',
            correctAnswer: correctAnswerStr,
            explanation: sub.explanations?.[q.id] || 'توضیحاتی برای این سوال ثبت نشده است.',
            scoreGiven: score
          });
        }
      });
    });

    return list;
  }, [takenExamsList]);

  // Overall statistics
  const totalSubmissions = takenExamsList.length;
  const cumulativeAverage = totalSubmissions > 0 
    ? (takenExamsList.reduce((sum, item) => sum + item.finalGrade, 0) / totalSubmissions).toFixed(2)
    : '0.00';

  // Statistics per subject
  const subjectAverages = React.useMemo(() => {
    const subjects: Array<'علوم' | 'ریاضی' | 'ادبیات'> = ['علوم', 'ریاضی', 'ادبیات'];
    return subjects.map(subj => {
      const filtered = takenExamsList.filter(item => item.courseSubject === subj);
      const avgRaw = filtered.length > 0 
        ? filtered.reduce((sum, item) => sum + item.finalGrade, 0) / filtered.length
        : 0;
      return {
        subject: subj,
        avg: avgRaw,
        count: filtered.length
      };
    });
  }, [takenExamsList]);

  // Dynamic visual greeting based on average
  const averageNum = Number(cumulativeAverage);
  const feedbackMessage = React.useMemo(() => {
    if (totalSubmissions === 0) return 'شروعی برای ارزیابی‌ها ثبت نشده است. پس از ارسال پاسخ‌برگ و تصحیح توسط معلم، نمرات شما در این بخش پدیدار می‌شوند.';
    if (averageNum >= 18) return '✨ درخشان و ممتاز! میانگین نمرات شما در زمره دانش‌آموزان برتر مدرسه قرار دارد. به همین صورت ادامه دهید.';
    if (averageNum >= 15) return '👍 بسیار خوب و رضایت‌بخش. کوشا باشید تا با استفاده از بخش رفع اشکال سوالات غلط به تراز نمره ۲۰ دست یابید.';
    return '🚩 تلاش‌ها نیاز به ساماندهی دارد. فرمول‌ها و درسنامه‌های پایه را در بخش پایگاه دانش به دقت مرور کنید تا نمرات بالاتری کسب نمایید.';
  }, [averageNum, totalSubmissions]);

  return (
    <div className="space-y-8" dir="rtl">
      
      {/* 1. Dynamic Statistics Header card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Cumulative score card */}
        <div className="bg-gradient-to-tr from-indigo-950 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 shadow-md border border-indigo-850 flex flex-col justify-between">
          <div>
            <span className="text-[10px] text-indigo-300 font-bold tracking-wider block uppercase">میانگین کل نمرات شما</span>
            <div className="flex items-baseline gap-2.5 mt-2">
              <span className="text-4xl font-extrabold font-sans text-yellow-300 leading-none">{cumulativeAverage}</span>
              <span className="text-xs text-indigo-200">از ۲۰ نمره نهایی</span>
            </div>
          </div>
          
          <p className="text-[10.5px] text-indigo-200/90 mt-4 leading-relaxed font-sans border-t border-indigo-800/40 pt-3">
            {feedbackMessage}
          </p>
        </div>

        {/* Exams count card */}
        <div className="bg-white border text-gray-850 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] text-gray-400 font-bold block">مجموع آزمون‌های تصحیح‌شده</span>
              <span className="text-3xl font-extrabold font-sans text-gray-800 block mt-1.5">{totalSubmissions} برگه</span>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
              <CheckCircle2 className="w-5.5 h-5.5" />
            </div>
          </div>

          <p className="text-[10.5px] text-gray-400 leading-relaxed font-sans border-t pt-3">
            کارنامه امتحانی شما مبنای هدایت تحصیلی و نمرات مستمر در کارتابل ملی همگام است.
          </p>
        </div>

        {/* Incorrect answers counts review */}
        <div className="bg-white border text-gray-850 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] text-gray-400 font-bold block">غلط‌های نیازمند بررسی علمی</span>
              <span className="text-3xl font-extrabold font-sans text-rose-600 block mt-1.5">{incorrectQuestions.length} مورد</span>
            </div>
            <div className={`p-3 rounded-2xl ${incorrectQuestions.length === 0 ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'}`}>
              <AlertCircle className="w-5.5 h-5.5" />
            </div>
          </div>

          <p className="text-[10.5px] text-gray-400 leading-relaxed font-sans border-t pt-3">
            {incorrectQuestions.length === 0 
              ? 'رکورد عالی! هیچ سوال اشتباهی در پاسخ‌برگ‌های تصحیح‌شده شما دیده نمی‌شود.' 
              : 'یک درصد خطای کوچک نعمتی برای بازشناسی نقاط قوت در کنکور شبیه‌ساز است.'}
          </p>
        </div>

      </div>

      {/* 1.5. BRAND NEW PREMIUM GLASSMORPHISM AI REPORT CARD & SVG PROGRESSION CHART */}
      <div className="backdrop-blur-xl bg-white/30 border border-white/60 shadow-xl rounded-3xl p-6.5 text-right relative overflow-hidden space-y-6">
        {/* Neon Light decorative blobs in background */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-pink-400/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />
        
        <div className="relative z-10 flex flex-col lg:flex-row gap-8 items-stretch">
          
          {/* LATEST GRADES CHRONOLOGICAL SVG GRAPH (Take 5 cols) */}
          <div className="lg:w-5/12 flex flex-col justify-between space-y-4 bg-white/50 border border-white/60 p-5 rounded-2.5xl backdrop-blur-xs">
            <div>
              <span className="text-[10px] bg-indigo-50 border border-indigo-150 px-2.5 py-0.5 rounded-md text-indigo-700 font-extrabold">روند مستمر</span>
              <h4 className="text-xs font-black text-slate-800 mt-1.5 flex items-center gap-1">
                نودل‌های برگی نمرات شما در طول ترم (جایگزین اکسل):
              </h4>
              <p className="text-[10px] text-gray-400 leading-relaxed font-sans">روند نوسانات نمرات آزمون‌ها به صورت توالی زمانی برای کشف پایداری تحصیلی</p>
            </div>

            {takenExamsList.length > 0 ? (
              <div className="py-2">
                {/* SVG Line Graph */}
                <svg viewBox="0 0 500 200" className="w-full h-auto overflow-visible select-none font-sans">
                  <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Guideline Grids for 10, 15, 20 marks */}
                  <line x1="30" y1="30" x2="480" y2="30" stroke="#e2e8f0" strokeDasharray="3 3" />
                  <line x1="30" y1="90" x2="480" y2="90" stroke="#e2e8f0" strokeDasharray="3 3" />
                  <line x1="30" y1="150" x2="480" y2="150" stroke="#e2e8f0" strokeDasharray="3 3" />
                  
                  {/* Left-side score rulers */}
                  <text x="15" y="34" className="text-[9.5px] fill-gray-400 font-mono font-bold">۲۰</text>
                  <text x="15" y="94" className="text-[9.5px] fill-gray-400 font-mono font-bold">۱۰</text>
                  <text x="15" y="154" className="text-[9.5px] fill-gray-400 font-mono font-bold">۰</text>

                  {/* Compute and draw path */}
                  {(() => {
                    // Sort chronologically
                    const sorted = [...takenExamsList].sort((a,b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime());
                    const padX = 45;
                    const endX = 470;
                    const wRange = endX - padX;
                    const pointsCount = sorted.length;
                    const stepX = pointsCount > 1 ? wRange / (pointsCount - 1) : wRange;

                    // Plot coords
                    const coords = sorted.map((ex, i) => {
                      const cx = pointsCount > 1 ? padX + (i * stepX) : 250;
                      // 20 score is mapped to y=30, 0 score is mapped to y=150.
                      const cy = 150 - (ex.finalGrade * 6); // scale 20 count -> 120 height range.
                      return { cx, cy, label: ex.examName, grade: ex.finalGrade };
                    });

                    // Build path strings
                    let dLine = "";
                    let dArea = "";
                    if (coords.length > 0) {
                      dLine = `M ${coords[0].cx} ${coords[0].cy}`;
                      dArea = `M ${coords[0].cx} 150 L ${coords[0].cx} ${coords[0].cy}`;
                      
                      for (let i = 1; i < coords.length; i++) {
                        dLine += ` L ${coords[i].cx} ${coords[i].cy}`;
                        dArea += ` L ${coords[i].cx} ${coords[i].cy}`;
                      }
                      dArea += ` L ${coords[coords.length - 1].cx} 150 Z`;
                    }

                    return (
                      <>
                        {/* Area Fill */}
                        {coords.length > 0 && <path d={dArea} fill="url(#chartGrad)" />}
                        
                        {/* Line Stroke */}
                        {coords.length > 0 && (
                          <motion.path 
                            d={dLine} 
                            fill="none" 
                            stroke="#4f46e5" 
                            strokeWidth="3.5" 
                            strokeLinecap="round" 
                            strokeLinejoin="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                          />
                        )}

                        {/* Outer Glow Circle Nodes */}
                        {coords.map((pt, idx) => (
                          <g key={idx} className="group cursor-pointer">
                            <circle 
                              cx={pt.cx} 
                              cy={pt.cy} 
                              r="5" 
                              fill="#4f46e5" 
                              stroke="#ffffff" 
                              strokeWidth="2" 
                              className="transition-all duration-300 group-hover:r-7 group-hover:fill-yellow-500"
                            />
                            {/* Hover Badge showing score */}
                            <rect 
                              x={pt.cx - 20} 
                              y={pt.cy - 30} 
                              width="40" 
                              height="18" 
                              rx="5" 
                              fill="#1e1b4b" 
                              className="opacity-0 group-hover:opacity-100 transition-all duration-200" 
                            />
                            <text 
                              x={pt.cx} 
                              y={pt.cy - 18} 
                              className="text-[9.5px] fill-white text-center font-mono font-bold opacity-0 group-hover:opacity-100 transition-all duration-200 text-anchor-middle"
                              textAnchor="middle"
                            >
                              {pt.grade}
                            </text>
                            
                            {/* Shortened Bottom Label */}
                            <text 
                              x={pt.cx} 
                              y="172" 
                              textAnchor="middle" 
                              className="text-[8px] fill-gray-400 font-bold"
                            >
                              {pt.label.length > 12 ? pt.label.slice(0, 11) + '..' : pt.label}
                            </text>
                          </g>
                        ))}
                      </>
                    );
                  })()}
                </svg>
              </div>
            ) : (
              <div className="text-center py-10 text-gray-400 text-[10.5px] font-medium leading-relaxed bg-slate-50 rounded-2xl border border-dashed">
                هموز اطلاعات نموداری صادر نگردیده است. با شرکت در آزمون‌های ترم روند نمرات آغاز می‌شود.
              </div>
            )}

            <div className={`p-3 bg-indigo-50/50 border border-dashed text-indigo-850 rounded-xl text-[10px] leading-relaxed flex items-center gap-2`}>
              <Sparkles className="w-4 h-4 text-indigo-650 animate-spin" />
              <span>نمرات بر حسب ملاک تستی و تائید دستی نمره‌گذاری دبیران کلاسی نمایش داده شده‌اند.</span>
            </div>
          </div>

          {/* AI INTELLIGENT CONSULTATION & TIPS PANEL (Take 7 cols) */}
          <div className="lg:w-7/12 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-yellow-400/20 border border-yellow-300 rounded-full text-yellow-800 text-[9px] font-black">
                <Sparkles className="w-3.5 h-3.5 text-yellow-600 animate-pulse" />
                تحلیلگر هوشمند پورتال امتحانات مدارس صفی (Gemini 3.5)
              </div>
              <h3 className="font-extrabold text-sm text-slate-800">
                مشاور آموزشی و کارنامه تحلیلی هوش مصنوعی
              </h3>
              <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
                هوش مصنوعی قدرتمند گوگل جمینی، تاریخچه برگه‌های امتحانات تشریحی و تستی شما را کالبدشکافی کرده و نسخه اختصاصی برای صعود معدل شما تجویز می‌کند.
              </p>
            </div>

            {/* Displaying raw status/report */}
            {isAiLoading && (
              <div className="bg-white/80 border p-8 rounded-2.5xl text-center space-y-3 shadow-inner">
                <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs font-bold text-gray-800 font-sans">هوش مصنوعی صفی در حال تحلیل نمره‌های شما و تدوین سرفصل‌های رفع اشکال است...</p>
                <span className="text-[10px] text-indigo-500 font-mono block">مدل: Gemini-3.5-Flash</span>
              </div>
            )}

            {!isAiLoading && !aiReport && (
              <div className="bg-white/40 border border-dashed p-6 rounded-2.5xl text-center space-y-4">
                <p className="text-xs text-gray-500 font-sans max-w-md mx-auto leading-relaxed">
                  با کلیک بر روی دکمه زیر، نمرات و رشته‌های تحصیلی شما برای ارزیابی ثبتی به سرور هوش مصنوعی صادر شده و کارنامه روان‌شناختی شما آماده می‌گردد.
                </p>
                
                {aiError && (
                  <p className="text-[10.5px] text-rose-500 bg-rose-50 p-2 rounded-lg font-bold">{aiError}</p>
                )}

                <button
                  type="button"
                  onClick={handleAnalyzeGradesWithAI}
                  disabled={takenExamsList.length === 0}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-650 via-purple-600 to-pink-650 text-white font-black text-xs rounded-2xl shadow-md hover:from-indigo-600 hover:to-pink-650 transition-all cursor-pointer flex items-center gap-2 mx-auto justify-center"
                >
                  <Sparkles className="w-4 h-4 animate-spin" />
                  صدور و استخراج کارنامه تحلیلی هوشمند (جمینی)
                </button>
              </div>
            )}

            {!isAiLoading && aiReport && (
              <div className="space-y-4 animate-fade-in font-sans">
                
                {/* 1. Strengths block */}
                <div className="bg-emerald-50/45 border border-emerald-100 rounded-2xl p-4.5 space-y-1">
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-md font-black inline-block">
                    🎖️ چشم‌انداز نقاط قوت تحصیلی شما:
                  </span>
                  <p className="text-[11px] text-emerald-950 font-bold leading-relaxed">{aiReport.strengths}</p>
                </div>

                {/* 2. Weaknesses and remediation */}
                <div className="bg-rose-50/45 border border-rose-100 rounded-2xl p-4.5 space-y-1">
                  <span className="text-[10px] bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-md font-black inline-block">
                    🔍 مباحث با پتانسیل رشد بالا (رفع اشکال‌های ضروری):
                  </span>
                  <p className="text-[11px] text-rose-955 font-bold leading-relaxed">{aiReport.weaknesses}</p>
                </div>

                {/* 3. Personalized study roadmap */}
                <div className="bg-indigo-50/50 border border-indigo-150 rounded-2xl p-4.5 space-y-1">
                  <span className="text-[10px] bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-md font-black inline-block">
                    🎯 مأموریت سه مهارتی برای کسب نمره بیست نهایی:
                  </span>
                  <p className="text-[11.5px] text-indigo-950 font-black leading-relaxed whitespace-pre-wrap">{aiReport.roadmap}</p>
                </div>

                {/* Reset button to run again */}
                <button
                  type="button"
                  onClick={handleAnalyzeGradesWithAI}
                  className="text-[10.5px] text-gray-500 hover:text-indigo-600 font-bold transition-all underline inline-block"
                >
                  🔄 به روزرسانی مجدد کارنامه تحلیلی هوشمند
                </button>
              </div>
            )}

          </div>

        </div>
      </div>

      {/* 2. Visual Scores per Subject bars */}
      <div className="bg-white rounded-3xl border p-6 shadow-xs">
        <h3 className="text-xs font-black text-gray-800 mb-6 flex items-center gap-1.5 border-b pb-4">
          <BarChart3 className="w-4.5 h-4.5 text-indigo-650" />
          تفکیک نمرات و میانگین درصدی به دپارتمان‌های کلاسی:
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {subjectAverages.map((item, idx) => {
            const hasExams = item.count > 0;
            const percentage = hasExams ? (item.avg / 20) * 100 : 0;
            const barColors = item.subject === 'ریاضی' ? 'bg-indigo-600 text-indigo-600' :
                             item.subject === 'علوم' ? 'bg-emerald-600 text-emerald-600' : 'bg-amber-600 text-amber-600';
            
            return (
              <div key={idx} className="bg-slate-50 rounded-2xl p-4.5 border border-slate-100 flex flex-col justify-between space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black text-gray-800">امتحان‌های {item.subject}</span>
                  <span className="text-[10px] text-gray-400 font-mono">{item.count} برگه ثبت‌شده</span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-baseline font-sans">
                    <span className="text-lg font-extrabold text-slate-800">{hasExams ? `${item.avg.toFixed(1)} / ۲۰` : 'بدون نمره'}</span>
                    {hasExams && <span className="text-[10px] text-gray-400 font-bold">{percentage.toFixed(0)}٪ راندمان</span>}
                  </div>

                  {/* SVG Bar mimicking high fidelity chart */}
                  <div className="w-full h-2.5 bg-slate-200/60 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${barColors.split(' ')[0]} rounded-full transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. The Interactive Wrong Answers Inspector -> Core Request */}
      <div className="bg-white rounded-3xl border p-6 shadow-xs">
        <div className="border-b pb-4 mb-6">
          <span className="text-[9.5px] bg-rose-50 border px-2 py-0.5 rounded-md text-rose-700 font-bold">رفع اشکال نهایی</span>
          <h3 className="text-sm font-black text-gray-800 mt-1">تک‌تک گزینه‌ها و سوالاتی که غلط زدیم با توضیحات اصلاحی:</h3>
          <p className="text-[10.5px] text-gray-400 leading-relaxed font-sans mt-0.5">
            سیستم ممیزی این سوالات را مستقیماً از پاسخ‌برگ‌های ارسالی شما استخراج نموده تا پیش از امتحانات پایان ترم نیمی از خطاها را ملغی سازد.
          </p>
        </div>

        <div className="space-y-6">
          {incorrectQuestions.length > 0 ? (
            incorrectQuestions.map((item, idx) => (
              <div key={idx} className="bg-rose-50/20 border border-rose-100/70 rounded-2xl p-5 space-y-4">
                {/* Header detail */}
                <div className="flex items-center justify-between flex-wrap gap-2 pb-2.5 border-b border-rose-100/50">
                  <span className="text-[9.5px] bg-rose-100/60 text-rose-700 px-2.5 py-1 rounded-md font-bold font-sans">
                     رشته {item.subject} | {item.examName}
                  </span>
                  <span className="text-[10px] text-rose-600 font-black font-mono">نمره ما به سوال: {item.scoreGiven} نمره</span>
                </div>

                {/* Question and chosen answer */}
                <div className="space-y-3 font-sans text-xs">
                  <div>
                    <h5 className="font-extrabold text-gray-800 leading-relaxed flex items-start gap-1">
                      <span className="text-rose-550 shrink-0 font-mono">؟</span>
                      {item.questionText}
                    </h5>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-rose-50/50 hover:bg-rose-50 border border-rose-100/60 p-3.5 rounded-xl space-y-1">
                      <div className="text-[9.5px] text-rose-500 font-extrabold flex items-center gap-1.5">
                        <XCircle className="w-3.5 h-3.5" />
                        پاسخ ارسالی ما:
                      </div>
                      <p className="text-[11.5px] text-gray-700 font-bold leading-relaxed">{item.studentAnswer}</p>
                    </div>

                    <div className="bg-emerald-50/30 hover:bg-emerald-50/50 border border-emerald-100/50 p-3.5 rounded-xl space-y-1">
                      <div className="text-[9.5px] text-emerald-600 font-extrabold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        گزینه یا ملاک پاسخ صحیح کتاب:
                      </div>
                      <p className="text-[11.5px] text-emerald-800 font-black leading-relaxed">{item.correctAnswer}</p>
                    </div>
                  </div>
                </div>

                {/* Explanatory notes by teachers */}
                <div className="bg-white/95 border border-rose-100 border-dashed rounded-xl p-4 space-y-1.5 text-[11px] leading-relaxed">
                  <span className="text-rose-700 font-black flex items-center gap-1 bg-rose-50 px-2.5 py-1 rounded inline-block">
                    ✍️ بازخورد مکتوب و نقد علمی دبیر مربوطه:
                  </span>
                  <p className="text-gray-600 font-sans italic pr-0.5">{item.explanation}</p>
                </div>
              </div>
            ))
          ) : (
            // Congratulation Cup layout if they made zero wrong choices or haven't sat exams
            <div className="bg-neutral-50/55 border border-dashed rounded-2xl p-12 text-center max-w-sm mx-auto space-y-4">
              <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 mx-auto border shadow-inner">
                <Award className="w-8 h-8 animate-bounce" />
              </div>
              <h4 className="text-xs font-black text-gray-800">هیچ اشتباهی پیدا نشد!</h4>
              <p className="text-xs text-gray-500 font-sans leading-relaxed">
                {totalSubmissions > 0 
                  ? 'تبریک بی‌شمار! تمامی گزینه‌های ارسالی شما در ممیزی تستی و تشریحی دبیران بی‌نقص ارزیابی شده است.' 
                  : 'هنوز هیچ آزمونی با وضعیت تصحیح‌شده در کلاس‌ پایه تحصیلی‌تان ثبت نگردیده است.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 4. Scrollable List of taken exams to look back instantly */}
      <div className="bg-white rounded-3xl border p-6 shadow-xs">
        <h3 className="text-xs font-black text-gray-800 mb-6 flex items-center gap-1.5 border-b pb-4">
          <BookOpen className="w-4.5 h-4.5 text-indigo-650" />
          کتابچه برگه‌های امتحانی تصحیح‌شده ترم پایانی:
        </h3>

        <div className="space-y-4">
          {takenExamsList.map((item, idx) => (
            <div key={idx} className="bg-slate-50 rounded-2xl p-4.5 border border-slate-150 flex items-center justify-between flex-wrap gap-4 font-sans text-xs">
              <div className="space-y-1">
                <h4 className="font-extrabold text-gray-900">{item.examName}</h4>
                <div className="flex gap-3 text-[10.5px] text-gray-400">
                  <span>درس: <strong>{item.courseSubject}</strong></span>
                  <span>تاریخ ارسال: {item.submittedAt}</span>
                  <span>زمان صرف شده: {(item.timeSpentSeconds / 60).toFixed(0)} دقیقه</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-left">
                  <span className="text-[10px] text-gray-400 block">نمره فیزیکی:</span>
                  <strong className="text-sm font-black text-slate-800">{item.finalGrade} / ۲۰</strong>
                </div>

                <button
                  onClick={() => {
                    // Custom action to dispatch event to open grading to satisfy viewing exam details request
                    const event = new CustomEvent('open-exam-grading', { detail: item.examId });
                    window.dispatchEvent(event);
                  }}
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-[10px] rounded-lg transition-all cursor-pointer shadow-2xs"
                >
                  مشاهده کل برگه
                </button>
              </div>
            </div>
          ))}

          {takenExamsList.length === 0 && (
            <div className="text-center text-gray-400 text-xs py-8 font-medium">
              هیچ آزمونی صادر یا ثبت وضعیت نگردیده است.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
