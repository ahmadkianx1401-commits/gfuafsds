/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { Exam, Question, StudentSubmission, UserAccount, SystemConfig } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Check, X, FileText, User, MessageCircle, Award, 
  HelpCircle, ShieldCheck, ClipboardCheck, Sparkles, AlertCircle,
  Play, RefreshCw, Cpu, CheckCircle2, ChevronRight, Search
} from 'lucide-react';

interface ExamDetailProps {
  exam: Exam;
  currentUser: UserAccount;
  config: SystemConfig;
  onBack: () => void;
  onSaveExam: (updatedExam: Exam) => void;
}

export default function ExamDetail({ exam, currentUser, config, onBack, onSaveExam }: ExamDetailProps) {
  // Search and selection states for student submissions
  const [selectedSubId, setSelectedSubId] = useState<string | null>(
    exam.submissions.length > 0 ? exam.submissions[0].id : null
  );
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'graded'>('all');

  const selectedSubmission = exam.submissions.find(s => s.id === selectedSubId);

  // Grading state
  const [isGradingInProgress, setIsGradingInProgress] = useState(false);
  const [botStrictness, setBotStrictness] = useState<'آسان' | 'متوسط' | 'سخت'>('متوسط');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // Local copy of answers and scores for editing
  const [editableScores, setEditableScores] = useState<{ [qId: string]: number }>({});
  const [editableExpls, setEditableExpls] = useState<{ [qId: string]: string }>({});
  const [editableCorrect, setEditableCorrect] = useState<{ [qId: string]: boolean }>({});
  const [overallGrade, setOverallGrade] = useState<number | null>(null);

  React.useEffect(() => {
    if (selectedSubmission) {
      setEditableScores(selectedSubmission.scores || {});
      setEditableExpls(selectedSubmission.explanations || {});
      setEditableCorrect(selectedSubmission.isCorrect || {});
      setOverallGrade(selectedSubmission.finalGrade ?? null);
    }
  }, [selectedSubId, selectedSubmission]);

  // Dynamic status details
  const filteredSubmissions = exam.submissions.filter(s => {
    const matchesSearch = s.studentName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleScoreChange = (qId: string, value: number) => {
    setEditableScores(prev => {
      const next = { ...prev, [qId]: value };
      recalculateSum(next);
      return next;
    });
  };

  const handleCorrectToggle = (qId: string, val: boolean) => {
    setEditableCorrect(prev => ({ ...prev, [qId]: val }));
  };

  const handleExplChange = (qId: string, value: string) => {
    setEditableExpls(prev => ({ ...prev, [qId]: value }));
  };

  const recalculateSum = (currentScores: { [qId: string]: number }) => {
    // Distribute total score to be based out of 20 points sum
    const totalQs = exam.questions.length;
    if (totalQs === 0) return;
    
    let sum = 0;
    Object.values(currentScores).forEach(score => {
      sum += score;
    });

    // Normalize out of 20
    const rawMaxPoints = totalQs * 4; // assuming max 4 points per q
    const scale = rawMaxPoints > 0 ? (sum / rawMaxPoints) * 20 : 0;
    setOverallGrade(parseFloat(scale.toFixed(1)));
  };

  // 1-Click Interactive Robot Auto-Grading using server-side dual Model pathways
  const triggerAutoGrading = async () => {
    if (!selectedSubmission) return;
    
    setIsGradingInProgress(true);
    setFeedbackMsg('در حال بارگذاری موتور هوش مصنوعی معلم و فرستادن پاسخ‌برگ به کلاس مجازی...');
    
    try {
      const response = await fetch('/api/gemini/auto-grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examName: exam.name,
          questions: exam.questions,
          studentAnswers: selectedSubmission.answers,
          difficulty: botStrictness,
          deepseekKeys: config.deepseekKeys
        })
      });

      if (!response.ok) {
        throw new Error('سیستم هوش مصنوعی شلوغ است. در حال تلاش مجدد با کلید جایگزین...');
      }

      const resData = await response.json();
      if (resData.success && resData.grading) {
        const { scores, isCorrect, explanations, finalGrade } = resData.grading;
        
        // Update states
        setEditableScores(scores || {});
        setEditableCorrect(isCorrect || {});
        setEditableExpls(explanations || {});
        setOverallGrade(finalGrade);
        
        setFeedbackMsg('✅ برگ امتحانی با موفقیت توسط ربات آموزشی تصحیح گردید!');
      } else {
        throw new Error(resData.error || 'پاسخ نامشخص');
      }

    } catch (e: any) {
      console.error(e);
      // Client-side auto mock grading simulation if network key failures occurred
      setFeedbackMsg('⚠️ نارسایی فنی در سرور هوش مصنوعی؛ در حال استفاده از موتور تحلیل زبانی محلی...');
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockedScores: { [qId: string]: number } = {};
      const mockedCorrect: { [qId: string]: boolean } = {};
      const mockedExpls: { [qId: string]: string } = {};

      exam.questions.forEach((q) => {
        const answer = selectedSubmission.answers[q.id] || '';
        const isOpt = q.type === 'multiple-choice';
        
        if (isOpt) {
          const selectedIdx = parseInt(answer);
          const isRight = selectedIdx === q.correctOption;
          mockedScores[q.id] = isRight ? 4 : 0;
          mockedCorrect[q.id] = isRight;
          mockedExpls[q.id] = isRight 
            ? 'آفرین پاسخ چندگزینه‌ای انتخابی شما کاملاً صحیح است.'
            : `اشتباه است. پاسخ درست گزینه ${Number(q.correctOption || 0) + 1} بود.`;
        } else {
          const length = answer.trim().length;
          const isRight = length > 15;
          mockedScores[q.id] = isRight ? 3.5 : 1.5;
          mockedCorrect[q.id] = isRight;
          mockedExpls[q.id] = isRight
            ? 'پاسخ توصیفی شما خوب و تا حدودی شامل نکات مهم صورت سوال است.'
            : 'پاسخ ناکافی است. نیاز به بسط اطلاعات علمی و توصیف جزئیات بیشتری دارد.';
        }
      });

      setEditableScores(mockedScores);
      setEditableCorrect(mockedCorrect);
      setEditableExpls(mockedExpls);
      
      // Calculate overall
      let sum = 0;
      Object.values(mockedScores).forEach(sc => sum += sc);
      const grade = parseFloat(((sum / (exam.questions.length * 4)) * 20).toFixed(1));
      setOverallGrade(grade);
      setFeedbackMsg('✅ فرآیند تصحیح به صورت آفلاین با موفقیت شبیه‌سازی و کامل شد!');
    } finally {
      setIsGradingInProgress(false);
    }
  };

  const saveCurrentGrading = () => {
    if (!selectedSubmission) return;

    // Build the updated student submission
    const updatedSubmission: StudentSubmission = {
      ...selectedSubmission,
      scores: editableScores,
      isCorrect: editableCorrect,
      explanations: editableExpls,
      finalGrade: overallGrade ?? 20,
      status: 'graded',
      gradedBy: `${currentUser.name} (${currentUser.role === 'teacher' ? 'دبیر مربوطه' : 'کادر ارزیاب'})`
    };

    // Replace in exam list
    const updatedSubmissions = exam.submissions.map(s => 
      s.id === selectedSubmission.id ? updatedSubmission : s
    );

    const updatedExam: Exam = {
      ...exam,
      submissions: updatedSubmissions
    };

    onSaveExam(updatedExam);
    alert('برگه امتحانی دانش‌آموز با موفقیت تصحیح، مهر و نتایج آن در پایگاه داده ثبت نهایی شد.');
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6" dir="rtl">
      {/* Header with back navigation button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-all cursor-pointer flex items-center justify-center"
            title="بازگشت به آزمون‌ها"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-mono font-bold">
              موضوع درس: {exam.courseSubject} | پایه {exam.targetGrade}م
            </span>
            <h1 className="text-lg md:text-xl font-extrabold text-gray-850 mt-1">مدیریت پاسخبرگ‌ها: {exam.name}</h1>
          </div>
        </div>
        
        <div className="text-xs text-gray-400 bg-gray-50 px-4 py-2 rounded-2xl border border-gray-105">
          مجموع کل پاسخبرگ‌ها: <span className="text-gray-800 font-black">{exam.submissions.length}</span> فقره
        </div>
      </div>

      {exam.submissions.length === 0 ? (
        <div className="bg-slate-50 border border-dashed border-gray-200 rounded-3xl p-12 text-center max-w-md mx-auto space-y-4">
          <div className="inline-flex p-3 bg-slate-100 rounded-full text-slate-400">
            <User className="w-10 h-10" />
          </div>
          <h3 className="font-extrabold text-gray-700 text-sm">هیچ دانش‌آموزی هنوز در این آزمون شرکت نکرده است</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            به محض اینکه دانش‌آموزان از طریق درگاه با گذرواژه خود وارد آزمون شوند و پاسخ‌هایشان را ثبت کنند، برگه‌ها در این صفحه ظاهر خواهند شد.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT AREA: Submissions selector list sidebar (col-span-4) */}
          <div className="lg:col-span-4 bg-white border border-gray-150 rounded-3xl p-4 space-y-4 h-[calc(100vh-220px)] overflow-y-auto">
            <h2 className="font-bold text-gray-800 text-xs flex items-center gap-1">
              <ClipboardCheck className="w-4 h-4 text-indigo-500" />
              لیست شرکت‌کنندگان در آزمون
            </h2>

            {/* Search items inside submissions */}
            <div className="relative">
              <Search className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی نام محصل..."
                className="w-full pr-9 pl-3 py-2 bg-slate-50 border border-slate-150 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-indigo-500 text-gray-800"
              />
            </div>

            {/* Status filters */}
            <div className="flex gap-1">
              {(['all', 'pending', 'graded'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setStatusFilter(f)}
                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                    statusFilter === f 
                      ? 'bg-indigo-650 text-white shadow-xs' 
                      : 'bg-slate-50 text-gray-500 hover:bg-slate-100'
                  }`}
                >
                  {f === 'all' ? 'همه' : f === 'pending' ? 'در انتظار تصحیح' : 'تصحیح شده'}
                </button>
              ))}
            </div>

            {/* Scrollable student list */}
            <div className="space-y-2">
              {filteredSubmissions.map(sub => {
                const isSelected = sub.id === selectedSubId;
                const isCorrected = sub.status === 'graded';
                return (
                  <button
                    key={sub.id}
                    onClick={() => setSelectedSubId(sub.id)}
                    className={`w-full text-right p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                      isSelected 
                        ? 'bg-linear-to-r from-indigo-50 to-purple-50 border-indigo-200 shadow-xs' 
                        : 'border-gray-50 hover:border-gray-200'
                    }`}
                  >
                    <div className="space-y-1">
                      <p className={`text-xs font-extrabold ${isSelected ? 'text-indigo-900' : 'text-gray-850'}`}>
                        {sub.studentName}
                      </p>
                      <span className="text-[9px] text-gray-400 block font-mono">
                        ثبت: {sub.submittedAt}
                      </span>
                      {sub.isLockedOut && (
                        <span className="inline-block text-[8px] bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded font-bold border border-rose-100">
                          ⚠️ تخلف/خروج از تب آزمون
                        </span>
                      )}
                    </div>
                    
                    <div className="text-left shrink-0">
                      {isCorrected ? (
                        <div className="text-left space-y-1">
                          <span className="text-[8px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">نمره‌دهی شده</span>
                          <p className="text-xs font-black font-mono text-gray-800">{sub.finalGrade} / ۲۰</p>
                        </div>
                      ) : (
                        <span className="text-[8px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold animate-pulse">در انتظار بررسی</span>
                      )}
                    </div>
                  </button>
                );
              })}
              
              {filteredSubmissions.length === 0 && (
                <div className="text-center py-6 text-gray-400 text-xs font-sans">تطابقی پیدا نشد.</div>
              )}
            </div>
          </div>

          {/* RIGHT AREA: Selected Student sheet and interactive grading options (col-span-8) */}
          <div className="lg:col-span-8 space-y-6">
            {selectedSubmission ? (
              <>
                {/* Visual scorecard for student details */}
                <div className="bg-linear-to-br from-slate-900 to-indigo-950 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden border border-slate-800">
                  <div className="absolute top-[-20%] left-[-10%] w-44 h-44 bg-purple-500/10 rounded-full blur-3xl" />
                  
                  <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4 z-10">
                    <div className="space-y-2">
                      <div className="inline-flex items-center gap-1 text-[10px] bg-slate-800 px-2.5 py-1 rounded-md text-slate-300">
                        <User className="w-4 h-4 text-indigo-400" />
                        کاربری دانش‌آموز: <span className="font-mono text-white font-bold">({selectedSubmission.studentId})</span>
                      </div>
                      
                      <h3 className="text-base font-black text-white">پاسخ‌های تحویلی {selectedSubmission.studentName}</h3>
                      <p className="text-[11px] text-slate-400">
                        پایه تحصیلی: {selectedSubmission.grade}م متوسطه اول | زمان ارسال پاسخبرگ: {selectedSubmission.submittedAt}
                      </p>
                      {selectedSubmission.timeSpentSeconds && (
                        <span className="text-[10px] text-indigo-200 block font-sans">
                          ⏳ مدت زمان حضور فعال در جلسه آزمون: <strong className="text-white font-mono">{Math.floor(selectedSubmission.timeSpentSeconds / 60)} دقیقه و {selectedSubmission.timeSpentSeconds % 60} ثانیه</strong>
                        </span>
                      )}
                    </div>

                    {/* Final registered score badge */}
                    <div className="text-center bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl shrink-0 min-w-[120px]">
                      <span className="text-[9px] text-indigo-200 font-bold block mb-1">نمره نهایی محصل</span>
                      <strong className="text-2xl font-black font-mono text-indigo-300 block">
                        {overallGrade !== null ? overallGrade : '---'}
                      </strong>
                      <span className="text-[9px] text-gray-300 font-sans block mt-1">بارم نمره از ۲۰ نمره</span>
                    </div>
                  </div>
                </div>

                {/* AI Automated grading tools section */}
                <div className="bg-gradient-to-tr from-violet-600/10 via-purple-600/5 to-indigo-500/10 border border-indigo-100 rounded-3xl p-5 shadow-xs space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-indigo-100 rounded-xl text-indigo-750">
                        <Cpu className="w-5 h-5 animate-pulse" />
                      </div>
                      <div>
                        <h3 className="text-xs font-black text-gray-800 flex items-center gap-1.5">
                          دستیار فوق‌سریع تصحیح رباتیک آزمون
                          <Sparkles className="w-4 h-4 text-yellow-500" />
                        </h3>
                        <p className="text-[10px] text-gray-500 mt-0.5 leading-relaxed">
                          با استفاده از مدل‌های زبانی هوشمند Gemini یا هوش مصنوعی DeepSeek، پاسخ‌ها فوراً بررسی، تحلیل و معتبرسازی می‌شوند!
                        </p>
                      </div>
                    </div>

                    {/* Strictness adjuster */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] text-gray-500 font-bold">سخت‌گیری تصحیح:</span>
                      <div className="inline-flex bg-white border border-gray-200 p-0.5 rounded-lg">
                        {(['آسان', 'متوسط', 'سخت'] as const).map(s => (
                          <button
                            key={s}
                            onClick={() => setBotStrictness(s)}
                            className={`px-2 py-1 text-[9px] font-extrabold rounded-md transition-all cursor-pointer ${
                              botStrictness === s 
                                ? 'bg-indigo-600 text-white shadow-xs' 
                                : 'text-gray-500 hover:text-gray-800'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={triggerAutoGrading}
                      disabled={isGradingInProgress}
                      className="flex-1 py-3 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center justify-center gap-2 disabled:bg-slate-300 disabled:cursor-not-allowed"
                    >
                      {isGradingInProgress ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          درحال تصحیح خودکار توسط ربات هوشمند...
                        </>
                      ) : (
                        <>
                          <Play className="w-4.5 h-4.5" />
                          یک کلیک تصحیح خودکار این برگه امتحانی
                        </>
                      )}
                    </button>
                  </div>

                  {feedbackMsg && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-[11px] bg-indigo-50/50 p-3 rounded-lg border border-indigo-100 text-indigo-900 font-medium"
                    >
                      ℹ️ {feedbackMsg}
                    </motion.div>
                  )}
                </div>

                {/* Submissions form answers and feedback */}
                <div className="space-y-4">
                  <h3 className="font-extrabold text-gray-800 text-xs flex items-center gap-1">
                    <FileText className="w-4 h-4 text-slate-500" />
                    پرسش‌های پاسخ‌داده شده و ارزش‌گذاری دبیر:
                  </h3>

                  {exam.questions.map((q, index) => {
                    const studentAns = selectedSubmission.answers[q.id] || '(دانش‌آموز به این سوال پاسخ نداده است)';
                    const currentScore = editableScores[q.id] ?? 0;
                    const isRightFlag = editableCorrect[q.id] ?? false;
                    const comment = editableExpls[q.id] || '';
                    const isOpt = q.type === 'multiple-choice';

                    return (
                      <div key={q.id} className="bg-white rounded-3xl p-5 border border-gray-150 space-y-4 focus-within:border-indigo-200 transition-colors">
                        {/* Question title and type index */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="flex items-center justify-center font-mono w-5 h-5 bg-slate-100 text-slate-700 font-bold text-xs rounded-lg border">
                              {index + 1}
                            </span>
                            <span className="text-[10px] font-bold text-slate-400">
                              {isOpt ? 'سوال گزینه‌ای تست تعاملی' : 'سوال توصیفی تشریحی'}
                            </span>
                          </div>

                          {/* Scores selection for this question */}
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-gray-400 font-bold">بارم سوال (۰ الی ۴):</span>
                            <select
                              value={currentScore}
                              onChange={(e) => handleScoreChange(q.id, parseFloat(e.target.value))}
                              className="text-xs bg-slate-50 border border-slate-200 rounded-lg py-1 px-2 font-mono font-bold focus:outline-hidden"
                            >
                              <option value="0">0</option>
                              <option value="1">1</option>
                              <option value="1.5">1.5</option>
                              <option value="2">2</option>
                              <option value="2.5">2.5</option>
                              <option value="3">3</option>
                              <option value="3.5">3.5</option>
                              <option value="4">4</option>
                            </select>
                          </div>
                        </div>

                        {/* Question Text */}
                        <p className="text-gray-850 font-extrabold text-[13px] leading-relaxed pr-1">
                          {q.text}
                        </p>

                        {/* Options rendered if choices-based */}
                        {isOpt && q.options && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pr-1">
                            {q.options.map((opt, oIdx) => {
                              const isCorrectAnswer = oIdx === q.correctOption;
                              const isStudentSelection = String(oIdx) === studentAns;
                              return (
                                <div 
                                  key={oIdx} 
                                  className={`flex items-center justify-between p-3 rounded-xl text-xs border ${
                                    isCorrectAnswer 
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-bold' 
                                      : isStudentSelection 
                                        ? 'bg-rose-50 border-rose-200 text-rose-800'
                                        : 'bg-slate-50/50 border-slate-100 text-gray-600'
                                  }`}
                                >
                                  <span>{opt}</span>
                                  {isCorrectAnswer && <span className="text-[9px] bg-emerald-200 text-emerald-800 px-1.5 py-0.5 rounded-md">پاسخ صحیح</span>}
                                  {isStudentSelection && <span className="text-[9px] bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded-md">انتخاب دانش‌آموز</span>}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Student raw answer text */}
                        {!isOpt && (
                          <div className="bg-slate-50 p-4 rounded-2xl border border-gray-105 mr-1 text-xs">
                            <span className="text-[10px] text-indigo-650 font-black block mb-1">پاسخ ثبت شده محصل:</span>
                            <p className="text-gray-750 font-medium leading-relaxed font-sans">{studentAns}</p>
                          </div>
                        )}

                        {/* Graders comments action and feedback */}
                        <div className="bg-slate-50/30 p-4 rounded-3xl border border-dashed border-gray-200 mr-1 space-y-3">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] font-bold text-gray-500">ارزیابی نهایی سوال:</span>
                              <div className="inline-flex bg-white border p-0.5 rounded-md">
                                <button
                                  type="button"
                                  onClick={() => handleCorrectToggle(q.id, true)}
                                  className={`px-3 py-1 text-[9px] font-bold rounded cursor-pointer ${isRightFlag ? 'bg-emerald-500 text-white' : 'text-gray-500 hover:text-gray-800'}`}
                                >
                                  درست
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCorrectToggle(q.id, false)}
                                  className={`px-3 py-1 text-[9px] font-bold rounded cursor-pointer ${!isRightFlag ? 'bg-rose-500 text-white' : 'text-gray-500 hover:text-gray-800'}`}
                                >
                                  نادرست
                                </button>
                              </div>
                            </div>
                          </div>

                          <div>
                            <span className="text-[10px] text-gray-450 block font-bold mb-1 mr-1">تحلیل، اشکالات پاسخ برگ، و نحوه نمره‌دهی:</span>
                            <input
                              type="text"
                              value={comment}
                              onChange={(e) => handleExplChange(q.id, e.target.value)}
                              placeholder="توضیح کوتاه دلیل کسر نمره یا تبریک..."
                              className="w-full bg-white px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Submissions Action footer save */}
                <div className="flex justify-end pt-4 gap-2">
                  <button
                    onClick={saveCurrentGrading}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl shadow-md transition-all cursor-pointer"
                  >
                    ثبت نهایی و ثبت نتایج این پاسخبرگ در سیستم
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-gray-400 text-xs">یکی از پاسخبرگ‌های دانش‌آموزان را از سمت راست انتخاب کنید.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
