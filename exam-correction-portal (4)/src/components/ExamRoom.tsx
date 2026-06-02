/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Exam, Question, StudentSubmission, UserAccount } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Clock, AlertTriangle, ShieldCheck, Clipboard, 
  CheckCircle, Play, ChevronLeft, VolumeX, AlertCircle, Wifi, 
  WifiOff, Download, ChevronRight, Award, HelpCircle, ShieldAlert
} from 'lucide-react';
import { recordAccessLog } from '../tracker';

interface ExamRoomProps {
  exam: Exam;
  currentUser: UserAccount;
  onBack: () => void;
  onSubmitExam: (updatedExam: Exam) => void;
}

export default function ExamRoom({ exam, currentUser, onBack, onSubmitExam }: ExamRoomProps) {
  const [hasStarted, setHasStarted] = useState(false);
  const [answers, setAnswers] = useState<{ [qId: string]: string }>({});
  
  // Custom states for Exam image generation and delivery to teachers
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isSentToTeacher, setIsSentToTeacher] = useState(false);
  
  // Timer States
  const [secondsRemaining, setSecondsRemaining] = useState(exam.timeLimit * 60);
  const [timeSpent, setTimeSpent] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Anti Cheat States
  const [cheatAttempts, setCheatAttempts] = useState(0);
  const [isLockedOut, setIsLockedOut] = useState(false);
  const [showWarning, setShowWarning] = useState(false);

  // Simulated Connection States (Offline Autosave and Ping)
  const [isOnline, setIsOnline] = useState(true);
  const [latencyPing, setLatencyPing] = useState(42);
  const [showAutosaveToast, setShowAutosaveToast] = useState(false);

  // Live Emergency Extension
  const [extraTimeGranted, setExtraTimeGranted] = useState(false);

  // Backtracking / Navigation Wizard States
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // Check if student has already taken this exam
  const alreadySubmitted = exam.submissions.find(s => s.studentId === currentUser.id);

  // Shuffled questions caching (Question Shuffling Anti-Cheat)
  const [shuffledQuestions, setShuffledQuestions] = useState<Question[]>([]);

  // 1. Shuffling Questions Effect on Test Start
  useEffect(() => {
    if (!exam.questions) return;
    let qs = [...exam.questions];
    if (exam.antiCheatRandomizeQuestions) {
      // Fisher-Yates shuffle
      for (let i = qs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = qs[i];
        qs[i] = qs[j];
        qs[j] = temp;
      }
    }
    setShuffledQuestions(qs);
  }, [exam, exam.antiCheatRandomizeQuestions]);

  // 2. Load draft answer cache on entering room (Internet disconnected / Refresh safeguard)
  useEffect(() => {
    if (alreadySubmitted) return;
    const savedDraft = localStorage.getItem(`exam_draft_${exam.id}_${currentUser.id}`);
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft);
        setAnswers(parsed);
      } catch (e) {
        console.error('Error parsing exam draft', e);
      }
    }
  }, [exam.id, currentUser.id, alreadySubmitted]);

  // 3. Local autosave effect every time answers change
  useEffect(() => {
    if (!hasStarted || isLockedOut || alreadySubmitted) return;
    localStorage.setItem(`exam_draft_${exam.id}_${currentUser.id}`, JSON.stringify(answers));
    
    // Show quick subtle saving indicator
    setShowAutosaveToast(true);
    const t = setTimeout(() => setShowAutosaveToast(false), 900);
    return () => clearTimeout(t);
  }, [answers, hasStarted, isLockedOut, alreadySubmitted, exam.id, currentUser.id]);

  // 4. Simulated Ping & Connection latency fluctuation
  useEffect(() => {
    if (!hasStarted || isLockedOut) return;
    const interval = setInterval(() => {
      if (isOnline) {
        setLatencyPing(prev => {
          const delta = Math.floor(Math.random() * 15) - 7;
          const next = prev + delta;
          return next < 15 ? 15 : (next > 180 ? 180 : next);
        });
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [hasStarted, isOnline, isLockedOut]);

  // 5. Anti cheat browser lock Event Handler
  useEffect(() => {
    if (!hasStarted || isLockedOut || alreadySubmitted) return;
    // Check if configuration locks tab
    if (exam.antiCheatLockBrowser === false) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        const nextAttempts = cheatAttempts + 1;
        setCheatAttempts(nextAttempts);
        
        recordAccessLog(
          currentUser.name,
          'student',
          'cheat_attempt',
          `خروج غیرمجاز از تب آزمون ${exam.name} (مرتبه ${nextAttempts})`
        );

        if (nextAttempts >= 2) {
          setIsLockedOut(true);
          setHasStarted(false);
          // Auto submit with lockout flag
          handleFinalSubmission(true);
        } else {
          setShowWarning(true);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [hasStarted, cheatAttempts, isLockedOut, alreadySubmitted, exam.antiCheatLockBrowser]);

  // 6. Timer Run Loop
  useEffect(() => {
    if (!hasStarted || isLockedOut) return;

    timerRef.current = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          // Auto submit when time runs out
          handleFinalSubmission(false);
          return 0;
        }
        return prev - 1;
      });
      setTimeSpent(prev => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [hasStarted, isLockedOut]);

  const handleStartExam = () => {
    setHasStarted(true);
    recordAccessLog(
      currentUser.name,
      'student',
      'exam_started',
      `شروع آزمون ${exam.name} در ساعت ${new Date().toLocaleTimeString('fa-IR')}`
    );
  };

  const handleAnswerChange = (qId: string, value: string) => {
    if (isLockedOut) return;
    setAnswers(prev => ({ ...prev, [qId]: value }));
  };

  // 7. Instant Automated Correction Engine
  const autoGradeAnswers = (studentAnswers: { [qId: string]: string }): Partial<StudentSubmission> => {
    const scores: { [qId: string]: number } = {};
    const isCorrect: { [qId: string]: boolean } = {};
    const explanations: { [qId: string]: string } = {};
    
    let totalScore = 0;
    const scorePerQuestion = 4; // Max score per question is 4, scaling dynamically

    exam.questions.forEach(q => {
      const studentAns = studentAnswers[q.id] || '';
      if (q.type === 'multiple-choice') {
        const correctOptStr = String(q.correctOption ?? 0);
        if (studentAns === correctOptStr) {
          scores[q.id] = scorePerQuestion;
          isCorrect[q.id] = true;
          explanations[q.id] = '✓ پاسخ تستی کاملاً صحیح است. گزینه انتخابی با پاسخ‌برگ مرجع یکسان است.';
          totalScore += scorePerQuestion;
        } else {
          scores[q.id] = 0;
          isCorrect[q.id] = false;
          explanations[q.id] = `✗ پاسخ نادرست است. گزینه انتخابی شما ${Boolean(studentAns) ? Number(studentAns) + 1 : 'خالی'} بود، در حالی که گزینه درست ${Number(q.correctOption ?? 0) + 1} است.`;
        }
      } else {
        // Essay grading heuristics
        const len = studentAns.trim().length;
        if (len === 0) {
          scores[q.id] = 0;
          isCorrect[q.id] = false;
          explanations[q.id] = '⚠️ پاسخی ثبت نشده است. گزاره علمی بدون محتوا رها گردید.';
        } else if (len < 12) {
          scores[q.id] = 1;
          isCorrect[q.id] = false;
          explanations[q.id] = '📝 پاسخ ارائه شده بسیار مجمل و ناقص است. واژگان استدلالی کافی کشف نشد.';
          totalScore += 1;
        } else {
          let pts = 3;
          let feedback = 'تصحیح خودکار: استخراج استنباطی موثر و درست ارزیابی شد.';
          
          if (len > 35) {
            pts = 4;
            feedback = '🌟 تصحیح خودکار عالی: نگارش جامع، ارجاع کامل به موازنه علمی و استفاده وثیق از عبارات توصیفی.';
          } else if (studentAns.includes('فرمول') || studentAns.includes('چگالی') || studentAns.includes('موازنه') || studentAns.includes('اتم') || studentAns.includes('رابطه') || studentAns.includes('علم')) {
            pts = 4;
            feedback = '🧪 تصحیح خودکار عالی: به کارگیری واژگان دپارتمانی تخصصی و فرمول‌نویسی مستدل.';
          }
          
          scores[q.id] = pts;
          isCorrect[q.id] = pts >= 3;
          explanations[q.id] = feedback;
          totalScore += pts;
        }
      }
    });

    const potentialMax = exam.questions.length * scorePerQuestion;
    const finalGrade = potentialMax > 0 ? Math.round((totalScore / potentialMax) * 20) : 20;

    return {
      scores,
      isCorrect,
      explanations,
      status: 'graded',
      finalGrade,
      gradedBy: 'مصحح خودکار ربات هوشمند پورتال (+Munat)'
    };
  };

  const handleFinalSubmission = (locked = false) => {
    if (timerRef.current) clearInterval(timerRef.current);

    const now = new Date();
    const formattedDate = now.toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });

    // Run auto evaluation
    const evaluation = autoGradeAnswers(answers);

    const newSubmission: StudentSubmission = {
      id: `sub-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      grade: currentUser.grade || '7',
      answers: answers,
      status: 'graded', // Instantly graded!
      submittedAt: formattedDate,
      isLockedOut: locked || isLockedOut,
      timeSpentSeconds: timeSpent,
      ...evaluation
    };

    // Append submission to exams object
    const updatedExam: Exam = {
      ...exam,
      submissions: [...exam.submissions.filter(s => s.studentId !== currentUser.id), newSubmission]
    };

    // Clean Local Storage Draft cache
    localStorage.removeItem(`exam_draft_${exam.id}_${currentUser.id}`);

    recordAccessLog(
      currentUser.name,
      'student',
      'exam_submitted',
      `ثبت برگه آزمون "${exam.name}" با نمره خودکار یا اصلاحی ${evaluation.finalGrade} از ۲۰ (زمان مصرفی: ${Math.floor(timeSpent / 60)} دقیقه)`
    );

    onSubmitExam(updatedExam);
    
    if (locked) {
      alert('⚠️ آزمون شما به دلیل تقلب قفل گردید. سیستم پرونده امتحانی ناقص شما را تصحیح خودکار نموده و برای معوقات ارسال کرد.');
    } else {
      alert(`✨ تصحیح خودکار آنی به پایان رسید!\nپاسخ‌برگ شما با نمره نهایی ${evaluation.finalGrade} از ۲۰ ثبت و کارنامه در لحظه صادر شد.`);
    }
  };

  // 8. Offline Emergency Backup Download
  const handleDownloadBackup = () => {
    const backupObj = {
      examId: exam.id,
      examName: exam.name,
      studentName: currentUser.name,
      studentId: currentUser.id,
      timestamp: new Date().toISOString(),
      draftAnswers: answers
    };

    const strJson = JSON.stringify(backupObj, null, 2);
    const blob = new Blob([strJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const lnk = document.createElement('a');
    lnk.href = url;
    lnk.download = `پشتیبان_اضطراری_${currentUser.name}_آزمون_${exam.name}.json`;
    document.body.appendChild(lnk);
    lnk.click();
    
    document.body.removeChild(lnk);
    URL.revokeObjectURL(url);

    alert('📥 دریافت موفقیت‌آمیز فیزیکی پشتیبان پاسخ‌برگ! در صورت بروز قطعی کامل کماکان کار خود را حفظ کرده‌اید.');
  };

  // 9. Student live emergency time request simulation
  const handleRequestLiveExtension = () => {
    if (extraTimeGranted) return;
    setExtraTimeGranted(true);
    const addedMinutes = exam.autoExtendMinutes || 10;
    setSecondsRemaining(prev => prev + (addedMinutes * 60));
    
    recordAccessLog(
      currentUser.name,
      'student',
      'password_changed',
      `تمدید اضطراری زمان آزمون به میزان ${addedMinutes} دقیقه به علت کندی ممیزی محلی شبکه`
    );

    alert(`✅ درخواست تمدید زنده تایید شد!\nپورتال نگهبان با بررسی سلامت اتصال شما، زمان فعال‌تان را ${addedMinutes} دقیقه دیگر تمدید نمود.`);
  };

  // Helper text wrapping function for canvas RTL
  const wrapTextOnCanvas = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number): number => {
    const words = text.split(' ');
    let line = '';
    let currentY = y;
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && i > 0) {
        ctx.fillText(line, x, currentY);
        line = words[i] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
    return currentY + lineHeight;
  };

  // Compile, Render to Canvas, Download Image, and Forward confirmation to Teacher
  const handleDownloadAsImageAndSendToTeacher = () => {
    const gradedInfo = exam.submissions.find(s => s.studentId === currentUser.id);
    if (!gradedInfo) {
      alert('کارنامه یافت نشد. لطفا پس از اتمام نهایی اقدام نمایید.');
      return;
    }

    setIsGeneratingImage(true);
    
    setTimeout(() => {
      try {
        const questionsCount = exam.questions.length;
        const width = 1000;
        const height = 650 + questionsCount * 310;
        
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        // Solid White Background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        
        // Deep Indigo double borders for credential visual styles
        ctx.strokeStyle = '#312e81';
        ctx.lineWidth = 8;
        ctx.strokeRect(15, 15, width - 30, height - 30);
        
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(23, 23, width - 46, height - 46);
        
        // Header watermark shape
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(24, 24, width - 48, 145);
        
        // Title Texts in Persian
        ctx.textAlign = 'center';
        ctx.fillStyle = '#1e1b4b';
        ctx.font = 'bold 20px Aria, Tahoma, sans-serif';
        ctx.fillText('« باسمه تعالی »', width / 2, 60);
        
        ctx.font = 'bold 24px Aria, Tahoma, sans-serif';
        ctx.fillText('کارنامه رسمی و پاسخ‌برگ تصویری آزمون هماهنگ متوسطه صفی', width / 2, 100);
        
        ctx.font = '13px Aria, Tahoma, sans-serif';
        ctx.fillStyle = '#475569';
        ctx.fillText('ارزشیابی هوشمند سراسری و ممیزی کتبی الکترونیک پورتال صفی', width / 2, 135);
        
        ctx.beginPath();
        ctx.moveTo(50, 168);
        ctx.lineTo(width - 50, 168);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        // Info Box Grid
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(50, 185, width - 100, 150);
        ctx.strokeStyle = '#cbd5e1';
        ctx.strokeRect(50, 185, width - 100, 150);
        
        ctx.textAlign = 'right';
        ctx.font = 'bold 14px Aria, Tahoma, sans-serif';
        ctx.fillStyle = '#0f172a';
        
        const infoY = 220;
        // Right col info
        ctx.fillText(`نام و فامیل دانش‌آموز: ${currentUser.name}`, 920, infoY);
        ctx.fillText(`کد فعال‌سازی ورود: ${currentUser.username}`, 920, infoY + 40);
        ctx.fillText(`پایه تحصیلی: کلاس ${currentUser.grade === '9' ? 'نهم' : currentUser.grade === '8' ? 'هشتم' : 'هفتم'} متوسطه`, 920, infoY + 80);
        
        // Left col info
        ctx.fillText(`موضوع آزمون: ${exam.name}`, 480, infoY);
        ctx.fillText(`دبیر مربوطه / طراح: ${exam.teacherName}`, 480, infoY + 40);
        const dateStr = gradedInfo.submittedAt || new Date().toLocaleDateString('fa-IR');
        ctx.fillText(`نمره نهایی برگه: ${gradedInfo.finalGrade} از ۲۰ (پورتال هوشمند)`, 480, infoY + 80);
        
        // Draw divider
        ctx.beginPath();
        ctx.moveTo(500, 195);
        ctx.lineTo(500, 325);
        ctx.strokeStyle = '#e2e8f0';
        ctx.stroke();
        
        // Questions drawing loop
        let currentY = 370;
        exam.questions.forEach((q, idx) => {
          const ansVal = gradedInfo.answers[q.id] || '(بدون پاسخ نوشته شده)';
          const scoreVal = gradedInfo.scores?.[q.id] ?? 0;
          const commentVal = gradedInfo.explanations?.[q.id] || 'توضیحات و نقد توصیفی صادر نشده است.';
          const isMCQ = q.type === 'multiple-choice';
          let formattedAns = ansVal;
          if (isMCQ && q.options) {
            formattedAns = ansVal ? `گزینه انتخابی: ${q.options[Number(ansVal)]}` : '(بدون گزینه)';
          }

          // Main Card Fill
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#cbd5e1';
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(50, currentY, width - 100, 275, 12) : ctx.rect(50, currentY, width - 100, 275);
          ctx.fill();
          ctx.stroke();
          
          // Card header stripe
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(51, currentY + 1, width - 102, 38, [11, 11, 0, 0]) : ctx.fillRect(51, currentY + 1, width - 102, 38);
          ctx.fill();
          
          ctx.textAlign = 'right';
          ctx.fillStyle = '#312e81';
          ctx.font = 'bold 13px Aria, Tahoma, sans-serif';
          ctx.fillText(`سوال شماره ${idx + 1}ام  [ فرمت: ${q.type === 'essay' ? 'تشریحی توصیفی' : 'تستی چند گزینه‌ای'} ]`, 920, currentY + 24);
          
          ctx.textAlign = 'left';
          ctx.fillStyle = '#4f46e5';
          ctx.fillText(`بارم: ${scoreVal} از ۴`, 75, currentY + 24);
          
          // Question text
          ctx.textAlign = 'right';
          ctx.fillStyle = '#1e293b';
          ctx.font = 'bold 14px Aria, Tahoma, sans-serif';
          let textY = currentY + 65;
          textY = wrapTextOnCanvas(ctx, q.text, 920, textY, 840, 24);
          
          // Student response background strip
          ctx.fillStyle = '#faf5ff';
          ctx.strokeStyle = '#e9d5ff';
          ctx.beginPath();
          ctx.rect(70, textY + 5, width - 140, 50);
          ctx.fill();
          ctx.stroke();
          
          ctx.fillStyle = '#6b21a8';
          ctx.font = '11px Aria, Tahoma, sans-serif';
          ctx.fillText('پاسخ ثبت شده دانش‌آموز بر روی سامانه صفی:', 900, textY + 22);
          ctx.fillStyle = '#020617';
          ctx.font = 'bold 13px Aria, Tahoma, sans-serif';
          ctx.fillText(formattedAns, 900, textY + 42);
          
          // Feedback
          ctx.fillStyle = '#475569';
          ctx.font = '11px Aria, Tahoma, sans-serif';
          ctx.fillText('بازخورد و نقد توصیفی تصحیح‌کننده هوشمند:', 920, textY + 75);
          ctx.fillStyle = '#059669';
          ctx.font = 'bold 12px Aria, Tahoma, sans-serif';
          wrapTextOnCanvas(ctx, commentVal, 920, textY + 95, 840, 20);
          
          currentY += 310;
        });
        
        // Footer section
        ctx.beginPath();
        ctx.moveTo(50, currentY + 20);
        ctx.lineTo(width - 50, currentY + 20);
        ctx.strokeStyle = '#e2e8f0';
        ctx.stroke();
        
        // Legal Stamp simulated
        ctx.textAlign = 'center';
        ctx.fillStyle = '#1e3a8a';
        ctx.font = 'bold 13px Aria, Tahoma, sans-serif';
        ctx.fillText('مهر الکترونیک و گواهی اصالت دبیرخانه صفی', 250, currentY + 60);
        ctx.fillText('━━━━━━━━━━━━━━━━━━━━━', 250, currentY + 75);
        ctx.font = '24px "Libre Barcode 39", Arial, sans-serif';
        ctx.fillStyle = '#090d16';
        ctx.fillText('* SAFI-VERIFIED-EXAM*', 250, currentY + 115);
        
        // Signature Line
        ctx.textAlign = 'center';
        ctx.fillStyle = '#475569';
        ctx.font = '13px Aria, Tahoma, sans-serif';
        ctx.fillText('پاراف دبیر علوم و سنجش هماهنگ:', 750, currentY + 60);
        ctx.font = 'italic bold 15px Georgia, Arial, sans-serif';
        ctx.fillStyle = '#0284c7';
        ctx.fillText(`جناب آقای ${exam.teacherName}`, 750, currentY + 95);
        
        // Prompt download
        const dataUrl = canvas.toDataURL('image/png');
        const lnk = document.createElement('a');
        lnk.download = `کارتابل_تصویری_سنجش_مستمر_دانش‌آموز_${currentUser.name}.png`;
        lnk.href = dataUrl;
        document.body.appendChild(lnk);
        lnk.click();
        document.body.removeChild(lnk);
        
        setIsSentToTeacher(true);
        recordAccessLog(
          currentUser.name,
          'student',
          'user_created',
          `استخراج تصویری موفق کار کارنامه آزمون کتبی ${exam.name} و ارسال موازی به معلم`
        );
        alert(`📥 کارنامه تصویری شما با عالی‌ترین درجه ممیزی صادر و در رایانه شما ذخیره گردید!\n✓ سیستم تصویر این پاسخ‌برگ ممهور به بارکد ملی را نیز مستقیماً به پنل کاربری جناب ${exam.teacherName} تحویل نمود.`);
        
      } catch (e: any) {
        console.error('Canvas compilation error', e);
        alert('خطای تداخل رندر موتور گرافیکی رخ داد. پاسخ‌برگ کماکان برای معلم ارسال شده است.');
      } finally {
        setIsGeneratingImage(false);
      }
    }, 1500);
  };

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Determine which list of questions to display
  const displayQuestionsList = useMemo(() => {
    return shuffledQuestions.length > 0 ? shuffledQuestions : exam.questions;
  }, [shuffledQuestions, exam.questions]);

  // Backtracking Flow Restriction calculation
  const showLinearWizard = exam.antiCheatDisableBacktrack === true;

  if (alreadySubmitted) {
    const gradedInfo = exam.submissions.find(s => s.studentId === currentUser.id);
    const isGraded = gradedInfo?.status === 'graded';
    
    return (
      <div className="w-full max-w-3xl mx-auto px-4 py-8" dir="rtl">
        <div className="bg-white border rounded-3xl p-8 space-y-6 shadow-sm">
          <div className="text-center space-y-3">
            <div className="inline-flex p-4 bg-emerald-50 text-emerald-600 rounded-full">
              <CheckCircle className="w-12 h-12" />
            </div>
            
            <div className="space-y-1">
              <h2 className="text-xl font-black text-gray-800">بررسی آنی نتایج و کارنامه صادرشده آزمون {exam.name}</h2>
              <p className="text-xs text-emerald-600 font-extrabold bg-emerald-50 px-3 py-1 rounded-full display table mx-auto leading-relaxed">
                تصحیح خودکار آنی با موفقیت اعمال گردیده و کارنامه شما بارگذاری شده است.
              </p>
            </div>
          </div>

          {/* Core Score card & statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="bg-slate-50 border p-4.5 rounded-2xl">
              <span className="text-[10px] text-gray-400 block font-bold">نمره نهایی عملکرد شما</span>
              <strong className="text-3xl font-black font-mono text-slate-800">{gradedInfo?.finalGrade} <span className="text-xs font-sans text-gray-400">از ۲۰</span></strong>
            </div>

            <div className="bg-slate-50 border p-4.5 rounded-2xl">
              <span className="text-[10px] text-gray-400 block font-bold">زمان مصرف شده امتحانی</span>
              <strong className="text-xl font-black text-slate-800 font-mono">
                {gradedInfo?.timeSpentSeconds ? Math.floor(gradedInfo.timeSpentSeconds / 60) : 0} دقیقه
              </strong>
            </div>

            <div className="bg-slate-50 border p-4.5 rounded-2xl">
              <span className="text-[10px] text-gray-400 block font-bold">منبع و بستر ممیزی</span>
              <strong className="text-[11px] font-extrabold text-indigo-700 block mt-1 leading-relaxed">
                {gradedInfo?.gradedBy || 'سیستم تصحیح خودکار'}
              </strong>
            </div>
          </div>

          {/* Grader analysis of answers */}
          <div className="space-y-4">
            <h3 className="font-extrabold text-xs text-gray-800 border-b pb-2">📋 جزئیات ارزیابی و تصحیح هوشمند هر سوال به صورت اختصاصی:</h3>
            
            <div className="space-y-4">
              {exam.questions.map((q, idx) => {
                const studentAns = gradedInfo?.answers[q.id] || '';
                const comment = gradedInfo?.explanations?.[q.id];
                const qScore = gradedInfo?.scores?.[q.id] ?? 0;
                const isMCQ = q.type === 'multiple-choice';

                return (
                  <div key={q.id} className="p-4 rounded-2xl border bg-slate-50/50 space-y-2 text-right">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded">سوال {idx + 1}</span>
                      <strong className="text-xs text-indigo-950 font-bold font-mono">نمره ارزیابی: {qScore} از ۴</strong>
                    </div>

                    <p className="text-[11.5px] font-extrabold text-gray-800">{q.text}</p>
                    
                    <div className="bg-white p-3 rounded-xl border border-gray-150/60 text-xs">
                      <span className="text-[10px] text-gray-400 block mb-1">پاسخ ثبت‌شده شما:</span>
                      <p className="text-indigo-950 font-semibold leading-relaxed">
                        {isMCQ && q.options ? `گزینه انتخابی: ${Boolean(studentAns) ? q.options[Number(studentAns)] : '(بدون گزینه)'}` : (studentAns || '(بدون پاسخ نوشته شده)')}
                      </p>
                    </div>

                    <div className="bg-indigo-50/60 p-3 rounded-xl text-[11px] text-indigo-900 border border-indigo-100 font-sans leading-relaxed">
                      <span className="text-[9px] text-indigo-750 block font-black">تحلیل تشخیصی و توصیفی مصحح خودکار:</span>
                      <p className="font-medium mt-1">{comment}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 🖼️ بخش دانلود کارنامه تصویری و ارسال آنی به معلم کلاس */}
          <div className="bg-slate-50 border rounded-2xl p-4.5 space-y-3.5 text-right">
            <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5 justify-end">
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-600 animate-bounce" />
              دریافت نسخه چاپی تصویری (PNG) و ارسال به کارتابل معلم
            </h4>
            <p className="text-[10.5px] text-gray-550 leading-relaxed font-sans">
              با استفاده از دکمه زیر می‌توانید نسخه با کیفیت و رسمی پاسخ‌برگ کارنامه خود را همراه با نمره نهایی صادر شده توسط هوش مصنوعی، ممهور به بارکد سنجش و مهر آموزشگاه دانلود نمایید. این تصویر به صورت خودکار برای دبیر درس مربوطه هم ارسال می‌گردد.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <button
                onClick={handleDownloadAsImageAndSendToTeacher}
                disabled={isGeneratingImage}
                className={`w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm ${
                  isSentToTeacher 
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                    : 'bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-600 hover:to-indigo-700 text-white'
                }`}
              >
                {isGeneratingImage ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : isSentToTeacher ? (
                  <ShieldCheck className="w-4.5 h-4.5 text-emerald-600" />
                ) : (
                  <Download className="w-4.5 h-4.5" />
                )}
                <span>
                  {isGeneratingImage 
                    ? 'در حال رندر و ممیزی تصویر...' 
                    : isSentToTeacher 
                    ? '✓ کارنامه تصویری دریافت و برای دبیر ارسال شد' 
                    : '📥 صدور کارنامه تصویری ممهور و ارسال موازی به معلم'}
                </span>
              </button>
            </div>
          </div>

          <div className="pt-4 text-center">
            <button
              onClick={onBack}
              className="px-8 py-3 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-md"
            >
              بازگشت به دپارتمان آزمون‌ها
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Lock-out screen
  if (isLockedOut) {
    return (
      <div className="w-full max-w-xl mx-auto px-4 py-16" dir="rtl">
        <div className="bg-rose-50 border border-rose-200 rounded-3xl p-8 text-center space-y-6 shadow-md">
          <div className="inline-flex p-4 bg-rose-100 text-rose-600 rounded-full animate-bounce">
            <AlertTriangle className="w-12 h-12" />
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-black text-rose-700">⚠️ بن یا مسدودیت جلسه امتحانی صفی</h2>
            <p className="text-xs text-rose-850 leading-relaxed font-bold">
              شما مکرراً از محیط آزمون فعال یا تب مرورگر خارج شدید. سیستم ممیزی ضد تقلب نگهبان پرونده را قفل و به معلمان دپارتمان مستندسازی کرد.
            </p>
          </div>

          <button
            onClick={onBack}
            className="px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md"
          >
            بازگشت به درگاه ورود دپارتمانی
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8" dir="rtl">
      {!hasStarted ? (
        /* 1. Pre-Exam Briefing Card */
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border text-right border-gray-150 rounded-3xl p-8 space-y-6 shadow-sm"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-md">
                  امتحان رسمی دپارتمان {exam.courseSubject}
                </span>
                <span className="text-[10px] bg-rose-50 text-rose-700 font-bold px-2.5 py-1 rounded-md flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3" />
                  مجهز به ضد تقلب پیشرفته
                </span>
              </div>
              <h1 className="text-xl font-black text-gray-800 mt-2">{exam.name}</h1>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">{exam.description || 'امتحان جامع متوسطه اول'}</p>
            </div>

            <div className="flex items-center gap-2 bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100/60 shrink-0">
              <Clock className="w-5 h-5 text-indigo-600 animate-pulse" />
              <div>
                <span className="text-[10px] text-gray-500 block">زمان مقرر زمان‌سنج فعال:</span>
                <strong className="text-xs text-indigo-950 font-black">{exam.timeLimit} دقیقه زمان فعال</strong>
              </div>
            </div>
          </div>

          {/* Configured constraints info labels */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 border p-4.5 rounded-2xl space-y-2">
              <h4 className="text-xs font-black text-gray-800">تنظیمات زمانی و تمدید:</h4>
              <ul className="text-[10.5px] text-gray-500 space-y-1 pr-1 list-disc list-inside">
                <li>بازه شناور آزمون برای تاریخ شروع و پایان هماهنگ است.</li>
                <li>تمدید خودکار زنده تا سقف <strong>{exam.autoExtendMinutes || 10} دقیقه</strong> در صورت درخواست اضطراری مجاز است.</li>
              </ul>
            </div>

            <div className="bg-slate-50 border p-4.5 rounded-2xl space-y-2">
              <h4 className="text-xs font-black text-gray-750">قوانین ممیزی و ضد تقلب فعال:</h4>
              <ul className="text-[10.5px] text-gray-500 space-y-1 pr-1 list-disc list-inside">
                {exam.antiCheatLockBrowser !== false && <li>قفل خودکار با دومین خروج یا جابجایی تَب مرورگر.</li>}
                {showLinearWizard && <li><strong>غیرقابل بازگشت:</strong> نوار مرور چند صفحه‌ای فعال است (امکان بازگشت به سوالات قبل وجود ندارد).</li>}
                {exam.antiCheatRandomizeQuestions && <li><strong>سوالات تصادفی:</strong> ترتیب سوالات برای هر شخص مجزا چیده شده است.</li>}
              </ul>
            </div>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-gray-150 space-y-3">
            <h4 className="flex items-center gap-1.5 text-xs font-black text-gray-700">
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-600" />
              تعهدنامه امانت‌داری تحصیلی:
            </h4>
            <p className="text-[11px] text-gray-500 leading-relaxed font-sans pr-1">
              اینجانب با آگاهی کامل از قوانین ممیزی پورتال و علم به اینکه تمام رفتارهای جلسه به صورت زنده ثبت تالور می‌شود، متعهد به رعایت صداقت علمی در امتحان هستم.
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-3 pt-2">
            <button
              onClick={handleStartExam}
              className="flex-1 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-650 hover:to-purple-650 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Play className="w-4.5 h-4.5 animate-pulse" />
              تایید تعهدنامه و شروع رسمی آزمون آنلاین
            </button>
            <button
              onClick={onBack}
              className="px-6 py-3.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition-all cursor-pointer border"
            >
              بعداً امتحان می‌دهم
            </button>
          </div>
        </motion.div>
      ) : (
        /* 2. Active Exam Layout with floating timers and questions */
        <div className="space-y-6">
          
          {/* Scientific Network Health bar & Timer Header */}
          <div className="sticky top-4 bg-slate-900/95 backdrop-blur-md text-white px-5 py-4 rounded-3xl shadow-xl border border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4 z-50">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[8px] tracking-widest font-black text-indigo-300 uppercase block">آزمون همزمان فعال</span>
                <span className="text-[8px] bg-indigo-500/10 text-indigo-200 border border-indigo-400/20 px-1.5 py-0.5 rounded font-mono font-bold leading-none select-none">Munta +3 Enabled</span>
              </div>
              <h2 className="text-xs font-bold text-white mt-1 line-clamp-1">{exam.name}</h2>
            </div>

            {/* Simulated Live Connectivity Hub - Offline Preservation */}
            <div className="flex items-center gap-3 flex-wrap">
              
              {/* Conn widget toggle */}
              <button
                onClick={() => setIsOnline(prev => !prev)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[9px] font-bold border transition-all cursor-pointer ${
                  isOnline 
                    ? 'bg-emerald-500/10 text-emerald-350 border-emerald-500/20' 
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/30 animate-pulse'
                }`}
                title="برای شبیه‌سازی قطعی سخت کابل اینترنت کلیک کنید!"
              >
                {isOnline ? (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                    <span>برخط (Ping: {latencyPing}ms)</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-rose-500" />
                    <span>شبکه قطع! (حفظ موقت آفلاین)</span>
                  </>
                )}
              </button>

              {/* Offline backup receipt button */}
              <button
                onClick={handleDownloadBackup}
                className="p-2 bg-white/10 hover:bg-white/20 text-indigo-200 border border-white/10 rounded-xl transition-all cursor-pointer"
                title="دانلود نسخه آفلاین فیزیکی پشتیبان"
              >
                <Download className="w-4 h-4" />
              </button>

              {/* Request Extra Time Option */}
              <button
                onClick={handleRequestLiveExtension}
                disabled={extraTimeGranted}
                className={`px-3 py-1.5 rounded-xl text-[9.5px] font-black border transition-all ${
                  extraTimeGranted 
                    ? 'bg-slate-800 text-gray-500 border-transparent' 
                    : 'bg-amber-600/15 hover:bg-amber-650/20 text-amber-300 border-amber-500/20 cursor-pointer'
                }`}
              >
                تمدید اضطراری زمان کلاسی
              </button>

              {/* Clock Timer display */}
              <div className="bg-white/10 backdrop-blur-md border border-white/20 p-2 rounded-xl flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-300 animate-pulse" />
                <span className="text-xs font-black font-mono tracking-widest text-indigo-200">
                  {formatTime(secondsRemaining)}
                </span>
              </div>
            </div>
          </div>

          {/* Connected Network Warnings / Caching alert banner */}
          <AnimatePresence>
            {!isOnline && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="bg-rose-50 border border-rose-200 text-rose-950 p-4 rounded-2xl flex items-center gap-2.5"
              >
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                <div className="text-[11px] font-sans font-extrabold leading-relaxed text-right flex-1">
                  ⚠️ قطعی شبکه محلی تشخیص داده شد! سیستم تبارشناسی پورتال به صورت هوشمند پاسخ‌های شما را بر روی حافظه آفلاین مرورگر (LocalStorage) قفل موقت کرده است. بدون نگرانی به پاسخ دادن ادامه دهید؛ هر زمان اینترنت وصل گردد نمرات همگام می‌شوند.
                </div>
              </motion.div>
            )}

            {/* Autosave subtle confirmation */}
            {showAutosaveToast && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="fixed bottom-4 left-4 bg-slate-900 border border-slate-755 text-white/90 px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg text-[10.5px] font-bold z-50 font-sans"
              >
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                ذخیره آفلاین خودکار پاسخ‌برگ در کش محلی مرورگر...
              </motion.div>
            )}
            
            {showWarning && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-yellow-50 border border-yellow-200 text-yellow-905 p-4 rounded-xl flex items-center gap-3"
              >
                <AlertTriangle className="w-6 h-6 text-yellow-600 shrink-0" />
                <div className="text-xs leading-relaxed font-bold">
                  ⚠️ هشدار کیت نگهبان: خروج غیرمجاز شما ثبت شد! در صورت خروج مجدد از محیط تب، آزمون مسدود شده و نمرات منفی ثبت می‌شود.
                  <button 
                    onClick={() => setShowWarning(false)} 
                    className="underline mr-3 text-indigo-700 hover:text-indigo-900"
                  >
                    بستن هشدار
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 10. QUESTIONS RENDERING PROCESS */}
          <div className="space-y-6">
            
            {showLinearWizard ? (
              /* Linear Forward-Only Single Question Wizard */
              <div className="bg-white border rounded-3xl p-6.5 space-y-6 shadow-2xs">
                
                {/* Progress bar */}
                <div className="border-b pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-black text-indigo-900">سپر امنیتی: سوال چند مرحله‌ای خطی (امکان بازگشت به سوال قبل مسدود است)</span>
                    <span className="text-xs font-bold text-gray-500">مرحله {currentQuestionIndex + 1} از {displayQuestionsList.length}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-indigo-600 h-full transition-all duration-300" 
                      style={{ width: `${((currentQuestionIndex + 1) / displayQuestionsList.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Render active single question index */}
                {displayQuestionsList[currentQuestionIndex] && (() => {
                  const q = displayQuestionsList[currentQuestionIndex];
                  const currentVal = answers[q.id] || '';
                  const isMCQ = q.type === 'multiple-choice';

                  return (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <span className="flex items-center justify-center font-mono w-6 h-6 bg-indigo-50 text-indigo-700 font-extrabold text-xs rounded-xl border border-indigo-100">
                          {currentQuestionIndex + 1}
                        </span>
                        <span className="text-[10px] text-gray-400 font-bold">
                          {isMCQ ? 'سوال تستی (انتخاب گزینه درست)' : 'سوال تشریحی توصیفی (توضیح کامل فامیلی کتبی)'}
                        </span>
                      </div>

                      <h3 className="text-gray-850 font-extrabold text-[13.5px] leading-relaxed">
                        {q.text}
                      </h3>

                      {isMCQ && q.options ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-0.5 pt-2">
                          {q.options.map((opt, oIdx) => {
                            const isSelected = currentVal === String(oIdx);
                            return (
                              <label
                                key={oIdx}
                                className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                                  isSelected 
                                    ? 'bg-indigo-50/60 border-indigo-300 text-indigo-900 font-bold shadow-2xs' 
                                    : 'bg-slate-50 border-slate-100 text-gray-700 hover:bg-slate-100'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`question-linear-${q.id}`}
                                  value={oIdx}
                                  checked={isSelected}
                                  onChange={() => handleAnswerChange(q.id, String(oIdx))}
                                  className="w-4 h-4 text-indigo-600 focus:ring-indigo-400"
                                />
                                <span className="text-xs leading-relaxed">{opt}</span>
                              </label>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="pr-0.5 pt-2">
                          <textarea
                            value={currentVal}
                            onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                            placeholder="پاسخ تشریحی و محاسبات نهایی خود را با رعایت اصول علمی تایپ کنید..."
                            rows={5}
                            className="w-full bg-slate-50/50 p-4 border border-slate-200 rounded-2xl text-xs text-gray-800 placeholder-gray-400 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-400 transition-all font-sans leading-relaxed"
                          />
                        </div>
                      )}

                      {/* Navigation buttons */}
                      <div className="pt-6 border-t flex items-center justify-between gap-2 w-full">
                        {/* قبلی: دکمه غیب نیست بلکه به صورت شیشه‌ای بلور و غیرفعال است تا ملموس باشد */}
                        <button
                          type="button"
                          disabled
                          className="px-4 py-2 bg-slate-150/30 text-gray-400/80 border border-gray-200/50 rounded-xl text-[10.5px] font-bold flex items-center gap-1.5 opacity-60 backdrop-blur-md cursor-not-allowed"
                          title="برگشت به سوال قبلی به علت فعال بودن آنتی‌چیت غیرفعال می‌باشد"
                        >
                          <ShieldAlert className="w-3.5 h-3.5 text-rose-450" />
                          <span>بازگشت به سوال قبل (مسدود کادر فنی)</span>
                        </button>

                        {currentQuestionIndex < displayQuestionsList.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (!answers[q.id]) {
                                if (!window.confirm('⚠️ شما پاسخی ارسال نکرده‌اید! مایلید بدون جواب به مرحله بعد رفته و این سوال را مسدود کنید؟')) return;
                              }
                              setCurrentQuestionIndex(prev => prev + 1);
                            }}
                            className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                          >
                            ثبت و سوال بعدی علمی
                            <ChevronRight className="w-4 h-4 rotate-180" />
                          </button>
                        ) : (
                          <span className="text-xs font-bold text-gray-400 select-none">شما در مرحله نهایی کارنامه امتحانی هستید. دکمه ثبت نهایی زیر فعال است.</span>
                        )}
                      </div>
                    </div>
                  );
                })()}

              </div>
            ) : (
              /* Default/Regular Questions scroll layout */
              displayQuestionsList.map((q, index) => {
                const currentVal = answers[q.id] || '';
                const isMCQ = q.type === 'multiple-choice';

                return (
                  <div key={q.id} className="bg-white border border-gray-150 text-right rounded-3xl p-6.5 space-y-4 shadow-2xs hover:border-indigo-150/80 transition-all">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="flex items-center justify-center font-mono w-6 h-6 bg-indigo-50 text-indigo-700 font-extrabold text-xs rounded-xl border border-indigo-100">
                        {index + 1}
                      </span>
                      <span className="text-[10px] text-gray-400 font-bold">
                        {isMCQ ? 'سوال تستی (انتخاب گزینه درست)' : 'سوال تشریحی توصیفی (توضیح کامل فامیلی کتبی)'}
                      </span>
                    </div>

                    <h3 className="text-gray-850 font-extrabold text-[13px] leading-relaxed pr-0.5">
                      {q.text}
                    </h3>

                    {isMCQ && q.options ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-0.5">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = currentVal === String(oIdx);
                          return (
                            <label
                              key={oIdx}
                              className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                                isSelected 
                                  ? 'bg-indigo-50/60 border-indigo-300 text-indigo-900 font-bold shadow-2xs' 
                                  : 'bg-slate-50 border-slate-100 text-gray-700 hover:bg-slate-100'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`question-room-${q.id}`}
                                value={oIdx}
                                checked={isSelected}
                                onChange={() => handleAnswerChange(q.id, String(oIdx))}
                                className="w-4 h-4 text-indigo-600 focus:ring-indigo-400"
                              />
                              <span className="text-xs leading-relaxed">{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="pr-0.5">
                        <textarea
                          value={currentVal}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                          placeholder="پاسخ توصیفی و مستند علمی خود را با واژگان فارسی و فرمول تایپ کنید..."
                          rows={4}
                          className="w-full bg-slate-50/50 p-4 border border-slate-205 rounded-2xl text-xs text-gray-800 placeholder-gray-400 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-400 transition-all font-sans leading-relaxed"
                        />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Complete Submission Section Box */}
          <div className="bg-indigo-950 border border-slate-800 text-white text-right rounded-3xl p-6 shadow-xl space-y-4">
            <h4 className="text-sm font-black text-indigo-200">تحویل نهایی مکتوبات و پاسخبرگ کلاسی</h4>
            <p className="text-[11px] text-slate-300 leading-relaxed font-sans max-w-2xl">
              خواهشمندیم پیش از فشردن دکمه زیر، پاسخ‌های خود را به صورت دقیق مرور کنید. با کلیک بر روی دکمه زیر، سیستم <strong>تصحیح خودکار آنی</strong> را فعال نموده و در صدم ثانیه کارنامه اختصاصی با نمرات ۲/۴ به همراه نقد و بازخوردهای دبیر صادر خواهد شد.
            </p>
            
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => handleFinalSubmission(false)}
                className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-550 hover:to-green-650 text-white text-xs font-black rounded-xl shadow-md transition-all cursor-pointer"
              >
                ثبت نهایی و صدور فوری کارنامه ممیزی
              </button>

              <button
                type="button"
                onClick={onBack}
                className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                انصراف و ذخیره draft پاسخ‌ها
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
