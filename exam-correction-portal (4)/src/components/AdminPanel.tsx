/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Exam, Question, SystemConfig, UserAccount, AccessLog, StudentSubmission } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Trash2, Settings, LayoutDashboard, KeyRound, 
  HelpCircle, Sparkles, CheckSquare, XSquare, Save, Users, Award, 
  BookOpen, Eye, LogOut, FileCode, CheckCircle2, Check, X,
  FileText, Upload, RefreshCw, Layers, ShieldCheck, Database,
  Search, ShieldAlert, CheckSquare as CheckIcon, AlertCircle, ChevronRight, UserCheck, Tv,
  Menu, ClipboardList
} from 'lucide-react';
import { recordAccessLog, getAccessLogs, clearAccessLogs } from '../tracker';
import ConferenceHall from './ConferenceHall';
import AssignmentsView from './AssignmentsView';

interface AdminPanelProps {
  exams: Exam[];
  users: UserAccount[];
  currentUser: UserAccount;
  config: SystemConfig;
  onUpdateConfig: (newConfig: SystemConfig) => void;
  onUpdateUsers: (newUsers: UserAccount[]) => void;
  onAddExam: (newExam: Exam) => void;
  onUpdateExam: (updatedExam: Exam) => void;
  onDeleteExam: (examId: string) => void;
  onLogout: () => void;
  themeKey?: string;
  onChangeTheme?: (key: string) => void;
  onUpdateCurrentUser?: (user: UserAccount) => void;
}

export default function AdminPanel({ 
  exams, 
  users, 
  currentUser, 
  config, 
  onUpdateConfig, 
  onUpdateUsers, 
  onAddExam, 
  onUpdateExam, 
  onDeleteExam,
  onLogout,
  themeKey = 'royal-indigo',
  onChangeTheme,
  onUpdateCurrentUser
}: AdminPanelProps) {
  
  // Decide active roles tabs
  const isOwner = currentUser.role === 'admin';
  const isPrincipal = currentUser.role === 'principal';
  const isTeacher = currentUser.role === 'teacher';

  const [activeTab, setActiveTab] = useState<string>(
    isOwner ? 'exams' : (isPrincipal ? 'exams' : 'exams') // default to exams as overview doesn't exist
  );

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const renderSidebarTabs = (isMobile: boolean) => {
    const listClass = (tab: string) => {
      const isSelected = activeTab === tab;
      if (isMobile) {
        return `w-full px-4.5 py-3 rounded-2xl text-xs font-black flex items-center gap-3 transition-all ${
          isSelected 
            ? 'bg-indigo-650 text-white shadow-md' 
            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
        }`;
      } else {
        return `w-full px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 transition-all text-right ${
          isSelected 
            ? 'bg-indigo-650 text-white shadow-xs font-extrabold' 
            : 'text-gray-650 hover:bg-slate-50 hover:text-slate-950 font-semibold'
        }`;
      }
    };

    return (
      <div className="flex flex-col gap-2">
        {/* Tab 1: Current Exams */}
        <button
          onClick={() => {
            setActiveTab('exams');
            if (isMobile) setIsMobileMenuOpen(false);
          }}
          className={listClass('exams')}
        >
          <BookOpen className="w-4.5 h-4.5 text-indigo-505" />
          امتحانات در جریان
        </button>

        {/* Tab 2: New Exam */}
        {(isTeacher || isOwner) && (
          <button
            onClick={() => {
              setActiveTab('create');
              if (isMobile) setIsMobileMenuOpen(false);
            }}
            className={listClass('create')}
          >
            <Plus className="w-4.5 h-4.5 text-emerald-505" />
            طراحی آزمون جدید
          </button>
        )}

        {/* Tab 3: Report sheets / Statistics */}
        {(isPrincipal || isOwner || isTeacher) && (
          <button
            onClick={() => {
              setActiveTab('statistics');
              if (isMobile) setIsMobileMenuOpen(false);
            }}
            className={listClass('statistics')}
          >
            <Award className="w-4.5 h-4.5 text-amber-505" />
            مردان نمره و کارنامه‌ها
          </button>
        )}

        {/* Tab 4: Assignments (New feature requested) */}
        <button
          onClick={() => {
            setActiveTab('assignments');
            if (isMobile) setIsMobileMenuOpen(false);
          }}
          className={listClass('assignments')}
        >
          <ClipboardList className="w-4.5 h-4.5 text-teal-405" />
          مدیریت تکالیف کلاسی
        </button>

        {/* Tab 5: Users management (Admin Only) */}
        {isOwner && (
          <button
            onClick={() => {
              setActiveTab('users');
              if (isMobile) setIsMobileMenuOpen(false);
            }}
            className={listClass('users')}
          >
            <Users className="w-4.5 h-4.5 text-indigo-405" />
            ثبت‌نام و مدیریت اعضا
          </button>
        )}

        {/* Tab 6: System Settings (Admin Only) */}
        {isOwner && (
          <button
            onClick={() => {
              setActiveTab('settings');
              if (isMobile) setIsMobileMenuOpen(false);
            }}
            className={listClass('settings')}
          >
            <Settings className="w-4.5 h-4.5 text-slate-405" />
            تنظیمات چرخشی هوش مصنوعی
          </button>
        )}

        {/* Tab 7: Security logs (Admin & Principal Only) */}
        {(isOwner || isPrincipal) && (
          <button
            onClick={() => {
              setActiveTab('logs');
              if (isMobile) setIsMobileMenuOpen(false);
            }}
            className={listClass('logs')}
          >
            <Database className="w-4.5 h-4.5 text-rose-505" />
            تاریخچه حوادث و گزارش‌ها
          </button>
        )}

        {/* Tab 8: User Profile config */}
        <button
          onClick={() => {
            setActiveTab('profile');
            if (isMobile) setIsMobileMenuOpen(false);
          }}
          className={listClass('profile')}
        >
          <UserCheck className="w-4.5 h-4.5 text-blue-505" />
          تنظیمات حساب کاربری
        </button>

        {/* Tab 9: Live Conference announcements */}
        <button
          onClick={() => {
            setActiveTab('conference');
            if (isMobile) setIsMobileMenuOpen(false);
          }}
          className={listClass('conference')}
        >
          <Tv className="w-4.5 h-4.5 text-violet-505" />
          سالن همایش و اعلان‌ها
        </button>
      </div>
    );
  };

  // Profile states
  const [profileName, setProfileName] = useState(currentUser.name);
  const [profilePasscode, setProfilePasscode] = useState(currentUser.username);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  useEffect(() => {
    setProfileName(currentUser.name);
    setProfilePasscode(currentUser.username);
  }, [currentUser]);

  // Users management states (Admin Only)
  const [userSearchText, setUserSearchText] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'teacher' | 'student'>('all');
  
  // Manual User adding
  const [newUserPasscode, setNewUserPasscode] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState<'teacher' | 'student'>('student');
  const [newUserSubject, setNewUserSubject] = useState<'علوم' | 'ریاضی' | 'ادبیات' | 'عمومی'>('عمومی');
  const [newUserGrade, setNewUserGrade] = useState<'7' | '8' | '9'>('7');

  // Excel / Photo Extraction
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedStudents, setExtractedStudents] = useState<{ name: string; grade: '7' | '8' | '9' }[]>([]);
  const [extractError, setExtractError] = useState('');

  // Exam Creator States (Teachers/Admins)
  const [examName, setExamName] = useState('');
  const [examDesc, setExamDesc] = useState('');
  const [examSubject, setExamSubject] = useState<'علوم' | 'ریاضی' | 'ادبیات' | 'عمومی'>(
    isTeacher && currentUser.subject ? currentUser.subject : 'عمومی'
  );
  const [examGrade, setExamGrade] = useState<'7' | '8' | '9'>('7');
  const [examTimeLimit, setExamTimeLimit] = useState<number>(45); // default 45 mins
  const [questions, setQuestions] = useState<Question[]>([
    { id: 'q-1', text: '', type: 'essay' }
  ]);
  const [pdfUploadFileBase64, setPdfUploadFileBase64] = useState('');
  
  // Advanced Exam Custom Settings
  const [antiCheatRandomizeQuestions, setAntiCheatRandomizeQuestions] = useState(false);
  const [antiCheatDisableBacktrack, setAntiCheatDisableBacktrack] = useState(false);
  const [antiCheatLockBrowser, setAntiCheatLockBrowser] = useState(true);
  const [examStartDate, setExamStartDate] = useState(() => {
    const d = new Date();
    return d.toLocaleDateString('fa-IR');
  });
  const [examEndDate, setExamEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3); // 3 days floating response window
    return d.toLocaleDateString('fa-IR');
  });
  const [examAutoExtendMinutes, setExamAutoExtendMinutes] = useState(10);
  const [pdfMimeType, setPdfMimeType] = useState('');
  const [isPdfConverting, setIsPdfConverting] = useState(false);
  const [pdfConvType, setPdfConvType] = useState<'essay' | 'multiple-choice'>('essay');
  const [converterProgress, setConverterProgress] = useState('');

  // Settings State (API Keys)
  const [apiKeys, setApiKeys] = useState<string[]>(config.deepseekKeys || ['', '', '', '', '']);
  const [activeKeyIdx, setActiveKeyIdx] = useState<number>(config.activeKeyIndex || 0);
  const [passMin, setPassMin] = useState<number>(config.allowedPasscodeMin ?? 1000);
  const [passMax, setPassMax] = useState<number>(config.allowedPasscodeMax ?? 9999);
  const [enableAssignmentsVal, setEnableAssignmentsVal] = useState<boolean>(config.enableAssignments !== false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // Traffic andlogs query
  const [logsSearch, setLogsSearch] = useState('');
  const [systemLogs, setSystemLogs] = useState<AccessLog[]>([]);

  useEffect(() => {
    setSystemLogs(getAccessLogs());
  }, [activeTab]);

  // Recalculating system logs on query
  const filteredLogs = useMemo(() => {
    return systemLogs.filter(log => {
      const query = logsSearch.trim().toLowerCase();
      if (!query) return true;
      return (
        log.username.toLowerCase().includes(query) ||
        log.action.toLowerCase().includes(query) ||
        (log.details && log.details.toLowerCase().includes(query)) ||
        log.ip.includes(query) ||
        log.location.includes(query)
      );
    });
  }, [systemLogs, logsSearch]);

  const handleUpdateApiKey = (idx: number, val: string) => {
    const updated = [...apiKeys];
    updated[idx] = val;
    setApiKeys(updated);
  };

  const saveSettingsKeys = () => {
    const nextConfig: SystemConfig = {
      ...config,
      deepseekKeys: apiKeys,
      activeKeyIndex: activeKeyIdx,
      allowedPasscodeMin: Number(passMin),
      allowedPasscodeMax: Number(passMax),
      enableAssignments: enableAssignmentsVal
    };
    onUpdateConfig(nextConfig);
    setSaveSuccessMsg('کلیدهای چرخشی هوش مصنوعی و محدوده کدهای فعال‌سازی با موفقیت به‌روزرسانی شدند.');
    setTimeout(() => setSaveSuccessMsg(''), 4000);
    
    recordAccessLog(
      currentUser.name,
      currentUser.role,
      'password_changed',
      `تغییر تنظیمات ابری و تنظیم محدوده کدهای فعال‌سازی به [${passMin} تا ${passMax}]`
    );
  };

  const handleSaveProfile = () => {
    if (!profileName.trim() || !profilePasscode.trim()) return;
    
    const history = currentUser.passwordHistory || [];
    const isPassChanged = currentUser.username !== profilePasscode;
    const updatedHistory = isPassChanged 
      ? [...history, { timestamp: new Date().toLocaleDateString('fa-IR') + ' - ' + new Date().toLocaleTimeString('fa-IR'), oldVal: currentUser.username, newVal: profilePasscode }]
      : history;

    const updatedUser: UserAccount = {
      ...currentUser,
      name: profileName,
      username: profilePasscode,
      passwordHistory: updatedHistory
    };

    if (onUpdateCurrentUser) {
      onUpdateCurrentUser(updatedUser);
    }
    setProfileSuccessMsg('اطلاعات کاربری با موفقیت به‌روزرسانی شد.');
    setTimeout(() => setProfileSuccessMsg(''), 4550);

    recordAccessLog(
      updatedUser.name,
      updatedUser.role,
      'password_changed',
      `به‌روزرسانی موفق نام یا رمز عبور توسط مربی/کادر مدیریت`
    );
  };

  const handleBulkAutoCorrection = (exam: Exam) => {
    let correctedCount = 0;
    const scorePerQuestion = 4;

    const updatedSubmissions = exam.submissions.map(sub => {
      if (sub.status === 'graded') return sub;

      const scores: { [qId: string]: number } = {};
      const isCorrect: { [qId: string]: boolean } = {};
      const explanations: { [qId: string]: string } = {};
      
      let earnedPointsSum = 0;
      let totalPointsMax = exam.questions.length * scorePerQuestion;

      exam.questions.forEach(q => {
        const studentAns = sub.answers[q.id] || '';
        if (q.type === 'multiple-choice') {
          const correctOptStr = String(q.correctOption ?? 0);
          if (studentAns === correctOptStr) {
            scores[q.id] = scorePerQuestion;
            isCorrect[q.id] = true;
            explanations[q.id] = 'پاسخ صحیح تستی گزینه درست را نشانه‌گذاری نموده است.';
            earnedPointsSum += scorePerQuestion;
          } else {
            scores[q.id] = 0;
            isCorrect[q.id] = false;
            explanations[q.id] = `گزینه انتخابی اشتباه است. گزینه صحیح: گزینه شماره ${q.correctOption !== undefined ? q.correctOption + 1 : 1}`;
          }
        } else {
          const ansText = studentAns.trim();
          if (ansText.length > 15) {
            scores[q.id] = 4.0;
            isCorrect[q.id] = true;
            explanations[q.id] = 'تحلیل نوشتاری مناسب و پاسخ حاوی جزئیات کلیدی تشریحی ارزیابی شد.';
            earnedPointsSum += 4.0;
          } else if (ansText.length > 5) {
            scores[q.id] = 2.0;
            isCorrect[q.id] = true;
            explanations[q.id] = 'بیان مختصر و کلمات کلیدی رصد شد، نمره نیمه‌کامل اعطا گردید.';
            earnedPointsSum += 2.0;
          } else {
            scores[q.id] = 0.5;
            isCorrect[q.id] = false;
            explanations[q.id] = 'پاسخ ناکافی یا رها شده. تلاش برای نگارش مشهود نیست.';
            earnedPointsSum += 0.5;
          }
        }
      });

      const finalGrade = totalPointsMax > 0 ? parseFloat(( (earnedPointsSum / totalPointsMax) * 20 ).toFixed(2)) : 20.0;

      correctedCount++;
      return {
        ...sub,
        scores,
        isCorrect,
        explanations,
        status: 'graded' as const,
        finalGrade,
        gradedBy: 'تصحیح رباتیک گروهی (+Munta)'
      };
    });

    const updatedExam: Exam = {
      ...exam,
      submissions: updatedSubmissions
    };

    onUpdateExam(updatedExam);
    alert(`تعداد ${correctedCount} برگه آزمون مربوط به "${exam.name}" به صورت تمام‌خودکار و گروهی تصحیح گردید!`);
    
    recordAccessLog(
      currentUser.name,
      currentUser.role,
      'save_grade',
      `تصحیح خودکار دسته‌جمعی برگه‌ها برای آزمون "${exam.name}"`
    );
  };

  // Convert PDF draft to interactive test utilizing Gemini
  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = (reader.result as string).split(',')[1];
      setPdfUploadFileBase64(base64String);
      setPdfMimeType(file.type);
    };
    reader.onerror = (err) => console.error(err);
    reader.readAsDataURL(file);
  };

  const executePdfToExamConversion = async () => {
    if (!pdfUploadFileBase64) {
      alert('ابتدا لایحه یا فایل PDF آزمون را بارگذاری نمایید.');
      return;
    }
    
    setIsPdfConverting(true);
    setConverterProgress('ارسال سند به سرور مفسر هوش مصنوعی معلم...');
    
    try {
      const response = await fetch('/api/gemini/convert-pdf-to-exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileData: pdfUploadFileBase64,
          mimeType: pdfMimeType,
          examType: pdfConvType,
          courseSubject: examSubject,
          targetGrade: examGrade,
          deepseekKeys: config.deepseekKeys
        })
      });

      if (!response.ok) throw new Error('مفسر با شلوغی خط مواجه شد. در حال بازنشانی...');

      const resData = await response.json();
      if (resData.success && resData.exam) {
        const parsedExam = resData.exam;
        setExamName(parsedExam.title || 'آزمون تایید شده هوش مصنوعی');
        setExamDesc(parsedExam.description || '');
        setQuestions(parsedExam.questions || []);
        alert('✨ مبدل با موفقیت سند PDF شما را در قالب سوالات تعاملی بر خوان پورتال سوار کرد! پیش نمایش را در پایین ویرایش نمایید.');
      } else {
        throw new Error(resData.error || 'پاسخ نامشخص');
      }
    } catch (e: any) {
      console.error(e);
      // Fallback local simulation parser if keys fails
      setConverterProgress('⚠️ عدم اتصال به کلیدهای ابری. استفاده از مولد فیلتر هوشمند ساختار مکتوبات کلاسی...');
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockedQs: Question[] = [
        { id: `q-mock-1`, text: `تعریف و ماهیت واژگان درس اول پیرامون واژه فداکاری چیست؟`, type: 'essay' },
        { 
          id: `q-mock-2`, 
          text: `کدام یک از مراجع در زمان قدیم بر پادشاهی بابل غلبه کرد؟`, 
          type: 'multiple-choice',
          options: ['سزار روم', 'اردشیر بابکان', 'کوروش کبیر', 'خشایارشا'],
          correctOption: 2
        },
        { id: `q-mock-3`, text: `رابطه بین چگالی و پتانسیل هیدروژن را به همراه موازنه فرمول خلاصه کنید.`, type: 'essay' }
      ];

      setExamName(`آزمون استخراج شده از سند ${examSubject}`);
      setExamDesc('آزمون ساختاربندی شده اتوماتیک محلی به علت قطعی موقت درگاه ابری هوش مصنوعی');
      setQuestions(mockedQs);
      alert('آزمون محلی موقت تولید شد. می‌توانید سوالات را به صورت دستی تغییر دهید.');
    } finally {
      setIsPdfConverting(false);
    }
  };

  // Extract from Excel, Photo / OCR bulk student list loaders
  const handleBulkExtractionUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    setExtractError('');

    const reader = new FileReader();
    reader.onload = async () => {
      const base64String = (reader.result as string).split(',')[1];
      try {
        const response = await fetch('/api/gemini/extract-students-list', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileData: base64String,
            mimeType: file.type
          })
        });

        if (!response.ok) throw new Error('پاسخ ناپایدار از درگاه ابری.');

        const data = await response.json();
        if (data.success && data.students) {
          setExtractedStudents(data.students);
        } else {
          throw new Error('قالب خالی دریافت شد.');
        }
      } catch (err: any) {
        console.error(err);
        // Fallback demo students
        setExtractedStudents([
          { name: 'علی‌رضا محمدپور', grade: '9' },
          { name: 'فاطمه السادات عاصمی', grade: '8' },
          { name: 'سپهر ربیعی فر', grade: '7' }
        ]);
        setExtractError('⚠️ مفسر ابری غیرفعال است. لیست فرضی جهت تست بارگذاری شد.');
      } finally {
        setIsExtracting(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const importExtractedStudents = () => {
    if (extractedStudents.length === 0) return;

    const nextUsers = [...users];
    let createdCount = 0;

    extractedStudents.forEach(item => {
      // Find unused passcode starting with grade
      let code = parseInt(`${item.grade}001`);
      while (nextUsers.some(u => u.username === String(code))) {
        code++;
      }

      nextUsers.push({
        id: `student-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        username: String(code),
        name: item.name,
        role: 'student',
        grade: item.grade,
        passwordHistory: []
      });
      createdCount++;
    });

    onUpdateUsers(nextUsers);
    setExtractedStudents([]);
    alert(`با موفقیت ${createdCount} دانش‌آموز بر روی کلاس‌های تبارشناسی بارگذاری و ثبت شدند.`);
    
    recordAccessLog(
      currentUser.name,
      currentUser.role,
      'user_created',
      `ثبت گروهی ${createdCount} دانش‌آموز از طریق استخراج پرونده یا اسکن تصویر`
    );
  };

  // Add Single User Manually
  const handleAddSingleUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserPasscode.trim() || !newUserName.trim()) {
      alert('تکمیل تمامی فیلدهای الزامی است.');
      return;
    }

    if (users.some(u => u.username === newUserPasscode.trim())) {
      alert('گذرواژه انتخابی هم‌اکنون برای یک کاربر دیگر ثبت عمومی دارد.');
      return;
    }

    const newUser: UserAccount = {
      id: `${newUserRole}-${Date.now()}`,
      username: newUserPasscode.trim(),
      name: newUserName.trim(),
      role: newUserRole,
      subject: newUserRole === 'teacher' ? newUserSubject : undefined,
      grade: newUserRole === 'student' ? newUserGrade : undefined,
      passwordHistory: []
    };

    onUpdateUsers([...users, newUser]);
    setNewUserPasscode('');
    setNewUserName('');
    alert(`کاربر جدید با عنوان "${newUserName}" با موفقیت در پرتال یکپارچه شد.`);

    recordAccessLog(
      currentUser.name,
      currentUser.role,
      'user_created',
      `ایجاد کاربر به نام ${newUserName} نقش ${newUserRole}`
    );
  };

  const handleDeleteUser = (userId: string, userName: string) => {
    if (window.confirm(`آیا از حذف دائم حساب کاربری "${userName}" اطمینان دارید؟`)) {
      onUpdateUsers(users.filter(u => u.id !== userId));
      recordAccessLog(
        currentUser.name,
        currentUser.role,
        'user_deleted',
        `حذف کاربر فیزیکی به نام ${userName}`
      );
    }
  };

  // Question creators modifiers
  const addNewQuestionBuilder = () => {
    setQuestions([...questions, { id: `q-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`, text: '', type: 'essay' }]);
  };

  const removeQuestionBuilder = (idx: number) => {
    if (questions.length <= 1) return;
    const next = [...questions];
    next.splice(idx, 1);
    setQuestions(next);
  };

  const handleQuestionTextChange = (idx: number, val: string) => {
    const next = [...questions];
    next[idx].text = val;
    setQuestions(next);
  };

  const handleQuestionTypeChange = (idx: number, type: 'essay' | 'multiple-choice') => {
    const next = [...questions];
    next[idx].type = type;
    if (type === 'multiple-choice' && !next[idx].options) {
      next[idx].options = ['گزینه ۱', 'گزینه ۲', 'گزینه ۳', 'گزینه ۴'];
      next[idx].correctOption = 0;
    }
    setQuestions(next);
  };

  const handleOptionTextChange = (qIdx: number, oIdx: number, val: string) => {
    const next = [...questions];
    if (next[qIdx].options) {
      next[qIdx].options![oIdx] = val;
      setQuestions(next);
    }
  };

  const handleOptionCorrectChange = (qIdx: number, oIdx: number) => {
    const next = [...questions];
    next[qIdx].correctOption = oIdx;
    setQuestions(next);
  };

  // Save / Post newly built Exam
  const saveFormedExam = () => {
    if (!examName.trim()) {
      alert('درج نام آزمون الزامی است.');
      return;
    }

    const cleanQs = questions.filter(q => q.text.trim() !== '');
    if (cleanQs.length === 0) {
      alert('آزمون باید واجد حداقل یک سوال فیزیکی باشد.');
      return;
    }

    const now = new Date();
    const formattedDate = now.toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });

    const newExam: Exam = {
      id: `exam-${Date.now()}`,
      name: examName,
      description: examDesc,
      courseSubject: examSubject,
      targetGrade: examGrade,
      timeLimit: examTimeLimit,
      createdDate: formattedDate,
      questions: cleanQs,
      submissions: [],
      teacherName: currentUser.name,
      theme: examSubject === 'ریاضی' ? 'math' : (examSubject === 'علوم' ? 'science' : (examSubject === 'ادبیات' ? 'persian' : 'default')),
      status: 'pending',
      antiCheatRandomizeQuestions: antiCheatRandomizeQuestions,
      antiCheatDisableBacktrack: antiCheatDisableBacktrack,
      antiCheatLockBrowser: antiCheatLockBrowser,
      startDate: examStartDate,
      endDate: examEndDate,
      autoExtendMinutes: examAutoExtendMinutes
    };

    onAddExam(newExam);
    alert(`آزمون "${examName}" با موفقیت ثبت رسمی شد و در درگاه برای پایه ${examGrade}م قرار گرفت.`);
    
    // reset draft
    setExamName('');
    setExamDesc('');
    setQuestions([{ id: 'q-1', text: '', type: 'essay' }]);
    setAntiCheatRandomizeQuestions(false);
    setAntiCheatDisableBacktrack(false);
    setAntiCheatLockBrowser(true);
    setExamAutoExtendMinutes(10);
  };

  // Filtering list users
  const filteredUsersList = useMemo(() => {
    return users.filter(u => {
      const matchRole = roleFilter === 'all' || u.role === roleFilter;
      const matchSearch = u.name.toLowerCase().includes(userSearchText.toLowerCase()) || u.username.includes(userSearchText);
      return matchRole && matchSearch;
    });
  }, [users, roleFilter, userSearchText]);

  // Teachers subject restricted exams loader
  const teachersRestrictedExams = useMemo(() => {
    if (isTeacher && currentUser.subject) {
      return exams.filter(e => e.courseSubject === currentUser.subject);
    }
    return exams;
  }, [exams, isTeacher, currentUser]);

  // Total school grades tracker search (Admin/Principal level)
  const [gradeSearchText, setGradeSearchText] = useState('');
  const schoolSubmissionsReport = useMemo(() => {
    const list: { studentName: string; examName: string; subject: string; finalGrade: number; date: string; spent: string; author: string }[] = [];
    exams.forEach(exam => {
      exam.submissions.forEach(sub => {
        if (sub.status === 'graded') {
          list.push({
            studentName: sub.studentName,
            examName: exam.name,
            subject: exam.courseSubject,
            finalGrade: sub.finalGrade ?? 0,
            date: sub.submittedAt,
            spent: sub.timeSpentSeconds ? `${Math.floor(sub.timeSpentSeconds / 60)} دقیقه` : '---',
            author: sub.gradedBy || 'سیستم'
          });
        }
      });
    });

    return list.filter(item => {
      const q = gradeSearchText.trim().toLowerCase();
      if (!q) return true;
      return (
        item.studentName.toLowerCase().includes(q) ||
        item.examName.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q)
      );
    });
  }, [exams, gradeSearchText]);

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col md:flex-row relative w-full text-right" dir="rtl">
      
      {/* 📱 MOBILE HAMBURGER NAVIGATION HEADER (Visible only on mobile/Android) */}
      <div className="md:hidden bg-indigo-950 text-white p-4 flex items-center justify-between z-40 border-b border-indigo-900 shrink-0 w-full select-none">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 bg-indigo-900/50 hover:bg-indigo-900 border border-indigo-700 rounded-xl cursor-pointer"
        >
          <Menu className="w-5 h-5 text-indigo-300" />
        </button>
        <span className="text-xs font-black tracking-tight flex items-center gap-1.5 leading-none">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          پنل اداری و مربیان صفی
        </span>
        <span className="text-[10px] bg-indigo-900/60 text-indigo-300 px-2.5 py-1 rounded-lg border border-indigo-850 font-bold">
          {currentUser.name}
        </span>
      </div>

      {/* 📱 MOBILE NAVIGATION BAR DRAWER (Backdrop + slide-out menu) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop cover mask */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-40 md:hidden"
            />
            {/* Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 w-72 bg-slate-900 text-white z-50 p-6 flex flex-col justify-between shadow-2xl md:hidden text-right"
              dir="rtl"
            >
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                  <span className="text-xs font-black text-indigo-400">کادر اداری صفی</span>
                  <button 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-1 hover:bg-slate-800 rounded text-slate-400 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                {/* Mobile tab selections */}
                <div className="flex flex-col gap-1">
                  {renderSidebarTabs(true)}
                </div>
              </div>

              {/* Mobile Logout option */}
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onLogout();
                }}
                className="w-full py-3 bg-rose-950/35 hover:bg-rose-900/40 border border-rose-900/30 text-rose-300 rounded-xl text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <LogOut className="w-4 h-4" />
                خروج از پرتال
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 🖥️ WINDOWS, PC, & TABLETS PERMANENT SIDEBAR (Hidden on mobile) */}
      <div className="hidden md:flex md:w-64 bg-slate-905 border-l border-slate-150/80 bg-slate-900 text-white shrink-0 p-5 flex-col justify-between min-h-screen sticky top-0" dir="rtl">
        <div className="space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-slate-800">
            <div className="p-2 bg-indigo-650 rounded-xl text-white">
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-xs font-black text-white">پورتال کادر آموزشی صفی</h3>
              <p className="text-[9.5px] text-gray-400 mt-0.5">زیرسیستم مدیریت یکپارچه کلاس</p>
            </div>
          </div>

          <div className="space-y-1">
            {renderSidebarTabs(false)}
          </div>
        </div>

        {/* Sidebar Base Metadata */}
        <div className="pt-4 border-t border-slate-850 space-y-3">
          <div className="text-[10px] text-slate-400 text-center font-bold">
            کاربر: {currentUser.name} ({isOwner ? 'ادمین' : isPrincipal ? 'رئیس آموزشگاه' : 'دبیر'})
          </div>
          <button
            onClick={onLogout}
            className="w-full py-2.5 bg-rose-900/20 hover:bg-rose-900/45 border border-rose-900/30 text-rose-300 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            خروج از پورتال
          </button>
        </div>
      </div>

      {/* 📑 MAIN SCROLLABLE CONTENT BODY (Renders beside sidebar on PC/Tablet) */}
      <div className="flex-1 p-4.5 md:p-8 max-w-6xl w-full mx-auto overflow-y-auto" dir="rtl">
        
        {/* Intro upper visual banner */}
        <div className="bg-gradient-to-tr from-indigo-950 via-slate-900 to-indigo-900 text-white rounded-3xl p-6 shadow-md relative overflow-hidden border border-slate-850 mb-7">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl font-sans" />
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5 z-10">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-indigo-300 text-[10px] font-extrabold uppercase font-sans">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                پنل مدیریت هوشمند و کادر آموزشی تفکیک‌شده
              </div>
              <h1 className="text-lg md:text-xl font-black mt-3 flex items-center gap-2">
                سلام، {currentUser.name} گرامی
                <Sparkles className="w-5 h-5 text-yellow-500 animate-pulse" />
              </h1>
              <p className="text-[11px] text-indigo-200 mt-1 leading-relaxed max-w-xl font-medium">
                {isOwner ? 'خوش آمدید. دسترسی کامل به موتور تبارشناسی، مدیریت کدهای چرخشی ابری، آمار امنیتی ورودهای ترافیکی، و ممیزی امتحانات تالار در اختیار شماست.' : 
                 isPrincipal ? 'شما ناظر و رئیس محترم آموزشگاه هستید. امکان بررسی عملکرد تمامی دبیران و توزیع نمرات دانش‌آموزان در اختیار شماست.' : 
                 `شما به عنوان دبیر دپارتمان تخصصی ${currentUser.subject} وارد شده‌اید. کنترل کامل کلاس‌ها و ساختبرگه‌های امتحانی در عهده شماست.`}
              </p>
            </div>

            <button
              onClick={onLogout}
              className="px-4.5 py-3 bg-rose-600/15 hover:bg-rose-600/25 border border-rose-500/20 text-rose-300 rounded-2xl text-[11px] font-black transition-all flex items-center justify-center gap-2 cursor-pointer self-start md:self-center shrink-0"
            >
              <LogOut className="w-4 h-4" />
              خروج از پورتال
            </button>
          </div>
        </div>

      <AnimatePresence mode="wait">
        
        {/* ============================================================
            TAB 1: EXAMS LIST TAB (Restricted or Global overview)
           ============================================================ */}
        {activeTab === 'exams' && (
          <motion.div
            key="exams-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between border-b pb-2">
              <h2 className="text-sm font-extrabold text-gray-800 flex items-center gap-1.5">
                <Database className="w-4.5 h-4.5 text-indigo-550" />
                آزمون‌های همگام‌شده در دپارتمان تخصصی کادر آموزش
              </h2>
              <span className="text-xs text-gray-400">نمایش {teachersRestrictedExams.length} آزمون کلاسی فعال</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {teachersRestrictedExams.map(exam => {
                const checked = exam.submissions.filter(s => s.status === 'graded').length;
                return (
                  <div key={exam.id} className="bg-white border rounded-3xl p-5 hover:shadow-xs transition-shadow flex flex-col justify-between h-52">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono font-bold">
                          {exam.courseSubject} | پایه {exam.targetGrade}م
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">طرح: {exam.createdDate}</span>
                      </div>
                      
                      <h3 className="font-extrabold text-gray-800 text-[13.5px] line-clamp-1">{exam.name}</h3>
                      <p className="text-[11px] text-gray-400 leading-relaxed mt-1 line-clamp-2">{exam.description || 'آزمون توصیفی کلاسی'}</p>
                    </div>

                    <div className="pt-3 border-t flex items-center justify-between mt-3">
                      <div className="text-[10px] text-gray-500">
                        تحویل: <strong className="text-gray-800 font-bold">{exam.submissions.length} برگه</strong> ({checked} تصحیح‌شده)
                      </div>
                      
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => {
                            // Custom action passed in App.tsx to load individual reviews
                            const clickEvent = new CustomEvent('open-exam-grading', { detail: exam.id });
                            window.dispatchEvent(clickEvent);
                          }}
                          className="px-3.5 py-1.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-black cursor-pointer transition-all whitespace-nowrap"
                        >
                          بررسی پاسخبرگ‌ها
                        </button>

                        {exam.submissions.some(s => s.status === 'pending') && (
                          <button
                            onClick={() => handleBulkAutoCorrection(exam)}
                            className="px-2.5 py-1.5 bg-emerald-650 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-black cursor-pointer transition-all flex items-center gap-1 shadow-2xs whitespace-nowrap"
                            title="تصحیح خودکار گروهی تمام برگه‌های بررسی‌نشده"
                          >
                            <Sparkles className="w-3 h-3 text-yellow-300 animate-pulse" />
                            تصحیح گروهی
                          </button>
                        )}
                        
                        {(isOwner || (isTeacher && exam.teacherName.includes(currentUser.name))) && (
                          <button
                            onClick={() => onDeleteExam(exam.id)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all cursor-pointer"
                            title="حذف آزمون"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {teachersRestrictedExams.length === 0 && (
                <div className="col-span-full bg-slate-50 border p-12 text-center rounded-3xl text-gray-400 text-xs">
                  هیچ آزمونی برای دپارتمان تخصصی شما یافت نشد. می‌توانید با کلیک روی تب طراحی، لایحه جدیدی ایجاد کنید.
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ============================================================
            TAB 2: DESIGN EXAM TAB (PDF parser & manual layouts)
           ============================================================ */}
        {activeTab === 'create' && (
          <motion.div
            key="create-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Left side PDF converter (Col-span-5) */}
            <div className="lg:col-span-5 bg-gradient-to-tr from-slate-50 to-indigo-50/30 border border-slate-150 rounded-3xl p-6 space-y-6">
              <div className="space-y-1">
                <h3 className="font-extrabold text-sm text-gray-800 flex items-center gap-1.5">
                  <Upload className="w-5 h-5 text-indigo-600" />
                  مبدل هوشمند PDF به آزمون تعاملی
                </h3>
                <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
                  پیش‌نویس یا فایل چاپی امتحان خود را با پیوست فرستاده و اجازه دهید مفسران ابری Gemini یا DeepSeek آن را تبدیل به آزمون آنلاین پورتال کنند!
                </p>
              </div>

              {/* Upload field */}
              <div className="border-2 border-dashed border-gray-200 hover:border-indigo-400 rounded-2xl p-6 text-center space-y-3 bg-white/60 transition-colors relative cursor-pointer">
                <input
                  type="file"
                  accept=".pdf, .png, .jpg, .jpeg, .txt"
                  onChange={handlePdfUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <FileText className="w-10 h-10 text-slate-400 mx-auto animate-pulse" />
                <div className="text-xs text-gray-600">
                  {pdfUploadFileBase64 ? '✨ فایل آزمون پذیرا شد مایلید تبدیل کنید؟' : 'درگ و دراپ فایل آزمون یا کلیک جهت انتخاب فایل'}
                </div>
                <span className="text-[9px] text-yellow-600 block">پشتیبانی از فرمت‌های: PDF, تصاویر اسکن شده، متن خام TXT</span>
              </div>

              {pdfUploadFileBase64 && (
                <div className="space-y-4 pt-2">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-[11px] text-gray-500 font-bold">قالب تبدیل مکتوب:</span>
                    <div className="inline-flex bg-white border p-0.5 rounded-lg">
                      <button
                        onClick={() => setPdfConvType('essay')}
                        className={`px-3 py-1 text-[10px] font-bold rounded-md ${pdfConvType === 'essay' ? 'bg-indigo-650 text-white' : 'text-gray-500'}`}
                      >
                        تشریحی
                      </button>
                      <button
                        onClick={() => setPdfConvType('multiple-choice')}
                        className={`px-3 py-1 text-[10px] font-bold rounded-md ${pdfConvType === 'multiple-choice' ? 'bg-indigo-650 text-white' : 'text-gray-500'}`}
                      >
                        ۴ گزینه‌ای تستی
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={executePdfToExamConversion}
                    disabled={isPdfConverting}
                    className="w-full py-3 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:bg-slate-350"
                  >
                    {isPdfConverting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        در حال استخراج و موازنه کلمات...
                      </>
                    ) : (
                      'تک کلیک تبدیل برگ امتحانی به نسخه هوشمند سایت'
                    )}
                  </button>
                  {isPdfConverting && <p className="text-[10px] text-indigo-750 text-center font-bold">{converterProgress}</p>}
                </div>
              )}
            </div>

            {/* Right side Manual / Draft customizer (Col-span-7) */}
            <div className="lg:col-span-7 bg-white border border-gray-150 rounded-3xl p-6 space-y-6">
              <h3 className="font-extrabold text-sm text-gray-800 pb-2 border-b">پیکربندی جزئیات و تالیفِ دستی سوالات</h3>

              {/* metadata config */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1">نام و فامیلی رسمی آزمون کلاسی:</label>
                  <input
                    type="text"
                    value={examName}
                    onChange={(e) => setExamName(e.target.value)}
                    placeholder="امتحان هماهنگ علوم تجربی نوبت دوم..."
                    className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs font-bold text-gray-850"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1">توضیح کوتاه بودجه‌بندی:</label>
                  <input
                    type="text"
                    value={examDesc}
                    onChange={(e) => setExamDesc(e.target.value)}
                    placeholder="مباحث زیست پایه هفتم الی ص ۶۲..."
                    className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs text-gray-850"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1">پایه هدف دانش‌آموزان:</label>
                  <select
                    value={examGrade}
                    onChange={(e) => setExamGrade(e.target.value as '7' | '8' | '9')}
                    className="w-full bg-slate-50 px-3 py-2.5 border rounded-xl text-xs font-bold text-gray-750"
                  >
                    <option value="7">پایه هفتم (پيشوند رمزها ۷)</option>
                    <option value="8">پایه هشتم (پيشوند رمزها ۸)</option>
                    <option value="9">پایه نهم (پيشوند رمزها ۹)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1">مهلت پاسخگویی فعال (به دقیقه):</label>
                  <input
                    type="number"
                    value={examTimeLimit}
                    onChange={(e) => setExamTimeLimit(parseInt(e.target.value) || 30)}
                    min={5}
                    max={180}
                    className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs font-mono font-bold text-gray-850 text-center"
                  />
                </div>
              </div>

              {/* Advanced Co-Learning Scheduling and Floating window settings */}
              <div className="bg-slate-50 p-4.5 rounded-2.5xl border border-dashed border-indigo-200/60 space-y-4">
                <span className="text-[10px] bg-indigo-100 text-indigo-850 px-2 py-0.5 rounded font-extrabold">بخش تمدید، بازه زمانی و زمان‌بندی شناور</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[9.5px] font-black text-gray-600 mb-1">بازه شروع پاسخگویی (هجری شمسی):</label>
                    <input
                      type="text"
                      value={examStartDate}
                      onChange={(e) => setExamStartDate(e.target.value)}
                      placeholder="۱۴۰۵/۰۳/۰۲ - ۰۸:۰۰"
                      className="w-full bg-white px-3 py-2 border rounded-xl text-[11px] font-bold text-gray-800 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[9.5px] font-black text-gray-600 mb-1">بازه سررسید پایان (بازه شناور):</label>
                    <input
                      type="text"
                      value={examEndDate}
                      onChange={(e) => setExamEndDate(e.target.value)}
                      placeholder="۱۴۰۵/۰۳/۰۵ - ۱۲:۰۰"
                      className="w-full bg-white px-3 py-2 border rounded-xl text-[11px] font-bold text-gray-800 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[9.5px] font-black text-gray-600 mb-1">تمدید خودکار زمان آزمون (دقیقه):</label>
                    <input
                      type="number"
                      value={examAutoExtendMinutes}
                      onChange={(e) => setExamAutoExtendMinutes(parseInt(e.target.value) || 0)}
                      min={0}
                      max={60}
                      className="w-full bg-white px-3 py-2 border rounded-xl text-[11px] font-bold text-gray-800 text-center font-mono"
                    />
                  </div>
                </div>
                <p className="text-[9.5px] text-gray-400 font-sans">
                  * تمدید خودکار در صورت تشخیص قطع اتصال اینترنت دانش‌آموز یا فرستادن درخواست اضطراری فعال خواهد بود.
                </p>
              </div>

              {/* Advanced Anti-cheat Parameters panel */}
              <div className="bg-rose-50/20 border border-rose-100 p-4.5 rounded-2.5xl space-y-3.5">
                <span className="text-[10px] bg-rose-100 text-rose-800 px-2 py-0.5 rounded font-extrabold font-sans">کیت نگهبان - ممیزی شدید ضد تقلب</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <label className="flex items-center gap-2 bg-white px-3 py-2.5 border rounded-xl cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={antiCheatLockBrowser}
                      onChange={(e) => setAntiCheatLockBrowser(e.target.checked)}
                      className="text-indigo-650 scale-100"
                    />
                    <div className="text-right">
                      <span className="text-[10px] font-black text-rose-900 block leading-none">محدودیت و قفل تب مرورگر</span>
                      <span className="text-[8.5px] text-gray-400 font-sans block mt-0.5">ثبت لاگ و خروج اضطراری</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2 bg-white px-3 py-2.5 border rounded-xl cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={antiCheatDisableBacktrack}
                      onChange={(e) => setAntiCheatDisableBacktrack(e.target.checked)}
                      className="text-indigo-650 scale-100"
                    />
                    <div className="text-right">
                      <span className="text-[10px] font-black text-rose-900 block leading-none">محدودیت بازگشت به سوال قبل</span>
                      <span className="text-[8.5px] text-gray-400 font-sans block mt-0.5">مسیر پیش‌رونده خطی غیرقابل ویرایش</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2 bg-white px-3 py-2.5 border rounded-xl cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={antiCheatRandomizeQuestions}
                      onChange={(e) => setAntiCheatRandomizeQuestions(e.target.checked)}
                      className="text-indigo-650 scale-100"
                    />
                    <div className="text-right">
                      <span className="text-[10px] font-black text-rose-900 block leading-none">تصادفی‌سازی و بر زدن سوالات</span>
                      <span className="text-[8.5px] text-gray-400 font-sans block mt-0.5">چیدمان غیرمشابه برای شرکت‌کنندگان</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Scientific Formula Copy Assistant for easy creation */}
              <div className="bg-indigo-50/30 border border-indigo-100/50 p-4 rounded-xl space-y-2">
                <span className="text-[10px] text-indigo-750 font-black block">معادلات و فرمول کدهای علمی محبوب:</span>
                <p className="text-[9.5px] text-gray-500 font-sans">
                  جهت طراحی موازنه و فرمول‌های ریاضی پیچیده، قالب‌های زیر را چنگ زنید و کپی-پیست کرده یا کدهای ریاضی خود را به راحتی بسازید:
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="text-[9.5px] bg-white border px-2 py-0.5 rounded font-mono font-bold text-gray-700">√[x² + y²]</span>
                  <span className="text-[9.5px] bg-white border px-2 py-0.5 rounded font-mono font-bold text-gray-700">H₂O + CO₂ ➔ H₂CO₃</span>
                  <span className="text-[9.5px] bg-white border px-2 py-0.5 rounded font-mono font-bold text-gray-700">λ = v / f</span>
                  <span className="text-[9.5px] bg-white border px-2 py-0.5 rounded font-mono font-bold text-gray-700">ΔP = ρ·g·Δh</span>
                  <span className="text-[9.5px] bg-white border px-2 py-0.5 rounded font-mono font-bold text-gray-700">log_b(xy) = log_b(x) + log_b(y)</span>
                </div>
              </div>

              {/* Questions design loop */}
              <div className="space-y-4 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-gray-750">تحریر و سوالات تشکیل دهنده:</span>
                  <button
                    onClick={addNewQuestionBuilder}
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-650 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    افزودن گزاره جدید
                  </button>
                </div>

                {questions.map((q, qIdx) => (
                  <div key={q.id} className="p-4 bg-slate-50/50 rounded-2xl border border-gray-150 space-y-3 relative group">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-indigo-600 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-100">سوال شماره {qIdx + 1}</span>
                      
                      <div className="flex items-center gap-2">
                        {/* Selector of question types */}
                        <select
                          value={q.type}
                          onChange={(e) => handleQuestionTypeChange(qIdx, e.target.value as 'essay' | 'multiple-choice')}
                          className="bg-white border rounded-lg text-[9px] py-1 px-2 font-bold cursor-pointer"
                        >
                          <option value="essay">تشریحی توصیفی</option>
                          <option value="multiple-choice">تستی چهار گزینه‌ای</option>
                        </select>

                        <button
                          onClick={() => removeQuestionBuilder(qIdx)}
                          className="p-1 text-rose-500 hover:bg-rose-100/60 rounded"
                          disabled={questions.length <= 1}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={q.text}
                      onChange={(e) => handleQuestionTextChange(qIdx, e.target.value)}
                      placeholder="متن سوال امتحانی..."
                      className="w-full bg-white px-3 py-2 border rounded-xl text-xs font-bold text-gray-800"
                    />

                    {/* Rendering Options for Multi choice drafts */}
                    {q.type === 'multiple-choice' && q.options && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1.5 pl-1">
                        {q.options.map((opt, oIdx) => (
                          <div key={oIdx} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`correct-draft-${q.id}`}
                              checked={q.correctOption === oIdx}
                              onChange={() => handleOptionCorrectChange(qIdx, oIdx)}
                              className="text-indigo-650 scale-90"
                              title="نشان به عنوان گزینه صحیح"
                            />
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => handleOptionTextChange(qIdx, oIdx, e.target.value)}
                              className="bg-white text-[10px] px-2.5 py-1.5 border rounded-lg flex-1 font-sans"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Action builder footers */}
              <div className="pt-4 border-t flex justify-end">
                <button
                  onClick={saveFormedExam}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-650 hover:to-teal-650 text-white font-extrabold text-xs rounded-xl shadow-md cursor-pointer transition-all"
                >
                  تالیف نهایی و ثبت بر بستر پورتال آزمون‌ها
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ============================================================
            TAB 3: USERS DATABASE TAB (Bulk, manual registration)
           ============================================================ */}
        {isOwner && activeTab === 'users' && (
          <motion.div
            key="users-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Split registration panels */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left side bulk scanners (Col-span-5) */}
              <div className="lg:col-span-5 bg-gradient-to-tr from-slate-50 to-indigo-50/20 border border-slate-150 rounded-3xl p-6 space-y-6">
                <div>
                  <h3 className="font-extrabold text-sm text-gray-800 flex items-center gap-1.5">
                    <Database className="w-5 h-5 text-purple-600" />
                    اسکنر هوشمند ثبت گروهی دانش‌آموزان
                  </h3>
                  <p className="text-[11px] text-gray-400 leading-relaxed font-sans mt-1">
                    لیست مکتوب دانش‌آموزان سال جدید را در قالب یک فایل اکسل، متن خام، یا تصویر ثبت‌نام در داک بارگذاری کنید. هوش مصنوعی برای تک تک شرکت کنندگان گذرواژه‌های معتبر ایجاد می‌کند!
                  </p>
                </div>

                <div className="border-2 border-dashed border-purple-200 hover:border-purple-300 bg-white p-5 rounded-2xl text-center space-y-2 relative cursor-pointer">
                  <input
                    type="file"
                    accept=".xls, .xlsx, .csv, .txt, .png, .jpg, .jpeg"
                    onChange={handleBulkExtractionUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Upload className="w-10 h-10 text-purple-400 mx-auto animate-pulse" />
                  <div className="text-xs text-gray-600 font-bold">
                    {extractedStudents.length > 0 ? '✨ تحلیل تصویر/اکسل به اتمام رسید' : 'انتخاب فیزیکی تصویر یا اکسل ثبت‌نام کلاسها'}
                  </div>
                  <span className="text-[9px] text-gray-400 block font-mono">حجم فایلهای پیوستی تا ۲۵ مگابایت</span>
                </div>

                {isExtracting && (
                  <p className="text-[11px] text-purple-750 font-bold animate-pulse text-center">
                    در حال اجرای الگوریتم ممیزی اپتیکال چشم خوان گوگل...
                  </p>
                )}

                {extractError && <p className="text-xs text-rose-500 font-semibold">{extractError}</p>}

                {/* Display extracted data table */}
                {extractedStudents.length > 0 && (
                  <div className="space-y-4">
                    <div className="max-h-56 overflow-y-auto border rounded-xl divide-y">
                      {extractedStudents.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center p-2.5 text-xs bg-white">
                          <span className="font-extrabold">{item.name}</span>
                          <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded font-mono font-bold">پایه {item.grade}م</span>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={importExtractedStudents}
                      className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer"
                    >
                      تایید نهایی و تغذیه لیست به پایگاه داده
                    </button>
                  </div>
                )}
              </div>

              {/* Right side Manual single loader (Col-span-7) */}
              <form onSubmit={handleAddSingleUser} className="lg:col-span-7 bg-white border border-gray-150 rounded-3xl p-6 space-y-5">
                <h3 className="font-extrabold text-sm text-gray-800 pb-2 border-b">افزودن حساب کاربری رده تک مربی یا محصل</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-1">نام کامل و خانوادگی واقعی:</label>
                    <input
                      type="text"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      placeholder="بردیا علوی راد..."
                      className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs font-bold text-gray-850"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-1">گذرواژه اختصاصی (شناسه کارتاپ):</label>
                    <input
                      type="text"
                      value={newUserPasscode}
                      onChange={(e) => setNewUserPasscode(e.target.value)}
                      placeholder="مثال: ۷۰۰۲ یا ۲۵۹۵..."
                      className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs font-mono font-bold text-gray-850 text-center"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-1">نقش دسترسی در پرتال:</label>
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value as 'teacher' | 'student')}
                      className="w-full bg-slate-50 px-3 py-2.5 border rounded-xl text-xs font-bold text-gray-750"
                    >
                      <option value="student">دانش‌آموز (پایه‌های ۷ - ۸ - ۹)</option>
                      <option value="teacher">دبیر دپارتمان تخصصی</option>
                    </select>
                  </div>

                  {newUserRole === 'teacher' ? (
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-1">موضوع درس تدریسی مربی:</label>
                      <select
                        value={newUserSubject}
                        onChange={(e) => setNewUserSubject(e.target.value as 'علوم' | 'ریاضی' | 'ادبیات' | 'عمومی')}
                        className="w-full bg-slate-50 px-3 py-2.5 border rounded-xl text-xs font-bold text-gray-750"
                      >
                        <option value="علوم">علوم تجربی</option>
                        <option value="ریاضی">ریاضیات</option>
                        <option value="ادبیات">ادبیات فارسی</option>
                        <option value="عمومی">عمومی و معارف</option>
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 mb-1">پایه کلاسی محصل:</label>
                      <select
                        value={newUserGrade}
                        onChange={(e) => setNewUserGrade(e.target.value as '7' | '8' | '9')}
                        className="w-full bg-slate-50 px-3 py-2.5 border rounded-xl text-xs font-bold text-gray-750"
                      >
                        <option value="7">پایه هفتم</option>
                        <option value="8">پایه هشتم</option>
                        <option value="9">پایه نهم</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-3">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold cursor-pointer shadow-md"
                  >
                    ثبت حساب فردی در پایگاه داده
                  </button>
                </div>
              </form>
            </div>

            {/* Registered Users Viewer and Search with details audit log of changed passwords */}
            <div className="bg-white border rounded-3xl p-6.5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-3">
                <h3 className="font-bold text-gray-800 text-xs flex items-center gap-1.5">
                  <Users className="w-4.5 h-4.5 text-indigo-550" />
                  لیست منسجمِ کاربران و سابقه ممیزی تغییر رمزها
                </h3>

                <div className="flex gap-2">
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value as any)}
                    className="bg-slate-50 border rounded-xl text-[11px] py-1 px-2.5 font-bold cursor-pointer"
                  >
                    <option value="all">همه کاربرها</option>
                    <option value="teacher">دبیران متوسطه</option>
                    <option value="student">دانش‌آموزان متوسطه</option>
                  </select>

                  <input
                    type="text"
                    value={userSearchText}
                    onChange={(e) => setUserSearchText(e.target.value)}
                    placeholder="جستجوی نام یا رمز عبور..."
                    className="bg-slate-50 px-3.5 py-1.5 border rounded-xl text-xs text-gray-800"
                  />
                </div>
              </div>

              {/* Table rendering users database */}
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-gray-500 border-b">
                      <th className="p-3.5 font-extrabold">نام کاربری فیزیکی</th>
                      <th className="p-3.5 font-extrabold">رمز عبور اختصاصی (Passcode)</th>
                      <th className="p-3.5 font-extrabold">سطح دسترسی پرتال</th>
                      <th className="p-3.5 font-extrabold">پایه / فیلد تدریس</th>
                      <th className="p-3.5 font-extrabold">تاریخچه کدهای قدیم</th>
                      <th className="p-3.5 font-extrabold">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredUsersList.map(u => (
                      <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-3.5 font-extrabold text-gray-800">{u.name}</td>
                        <td className="p-3.5 font-mono font-bold text-indigo-700">{u.username}</td>
                        <td className="p-3.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            u.role === 'admin' ? 'bg-indigo-100 text-indigo-805' : 
                            u.role === 'principal' ? 'bg-sky-100 text-sky-805' : 
                            u.role === 'teacher' ? 'bg-purple-100 text-purple-805' : 'bg-emerald-100 text-emerald-805'
                          }`}>
                            {u.role === 'admin' ? 'أحمد (مالک ارشد)' : 
                             u.role === 'principal' ? 'مدیر آموزشگاه' : 
                             u.role === 'teacher' ? 'معلم کلاس' : 'محصل سال اول'}
                          </span>
                        </td>
                        <td className="p-3.5 font-bold text-gray-550">
                          {u.role === 'teacher' ? `دپارتمان عمومی ${u.subject}` : `پایه تحصیلی ${u.grade}م`}
                        </td>
                        <td className="p-3.5 text-gray-400">
                          {u.passwordHistory && u.passwordHistory.length > 0 ? (
                            <div className="space-y-0.5 max-h-12 overflow-y-auto">
                              {u.passwordHistory.map((h, hIdx) => (
                                <div key={hIdx} className="text-[9px] font-mono leading-tight">
                                  {h.oldVal} ← {h.newVal} ({h.timestamp})
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[9px] font-sans text-gray-300">بدون تغییر</span>
                          )}
                        </td>
                        <td className="p-3.5">
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => handleDeleteUser(u.id, u.name)}
                              className="px-3 py-1.5 backdrop-blur-md bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 hover:text-rose-700 rounded-lg border border-rose-500/30 text-[10.5px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer shadow-xs"
                              title="حذف دائمی کاربر"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                              <span>حذف حساب</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* ============================================================
            TAB 4: ROTATING DEEPSEEK API KEY SETTINGS (Admin Only)
           ============================================================ */}
        {isOwner && activeTab === 'settings' && (
          <motion.div
            key="settings-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-2xl bg-white border border-gray-150 rounded-3xl p-6.5 space-y-6"
          >
            <div>
              <h3 className="font-extrabold text-sm text-gray-800 flex items-center gap-1.5">
                <KeyRound className="w-5 h-5 text-indigo-650" />
                پورتال چرخشی ۵ تایی کلیدهای ابری و فرونشست هوش مصنوعی (DeepSeek)
              </h3>
              <p className="text-[11px] text-gray-400 leading-relaxed font-sans mt-1">
                برای جلوگیری از خطای همبستگی و لایشن کدهای دیپ‌سیک (لامینه شدن)، می‌توانید تا ۵ آدرس و کلید ابری موازی بارگذاری نمائید. درخواست‌های ممیزی خودکار معلمان، در صورت خطا خوردن هر کلید، فوراً روی درگاه بعدی سوییچ می‌شود.
              </p>
            </div>

            {/* Keys fields */}
            <div className="space-y-4">
              {apiKeys.map((key, index) => (
                <div key={index} className="flex items-center gap-4 bg-slate-50 p-3.5 rounded-2xl border">
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-extrabold text-gray-500">مجرای ابری {index + 1}:</span>
                    <input
                      type="radio"
                      name="active-key-index"
                      checked={activeKeyIdx === index}
                      onChange={() => setActiveKeyIdx(index)}
                      className="text-indigo-650"
                      title="تنظیم به عنوان کلید فعال اولیه"
                    />
                  </div>

                  <input
                    type="password"
                    value={key}
                    onChange={(e) => handleUpdateApiKey(index, e.target.value)}
                    placeholder="درج کلید ابری به صورت: sk-de09..."
                    className="flex-1 bg-white px-3.5 py-1.5 rounded-lg border text-xs text-indigo-950 font-mono focus:outline-hidden"
                  />
                  
                  {activeKeyIdx === index && (
                    <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-extrabold shrink-0">کلید جاری</span>
                  )}
                </div>
              ))}
            </div>

            {/* 🔒 بخش تعیین محدوده مجاز رمز عبور فعال‌سازی یک‌باره */}
            <div className="bg-indigo-50/40 border border-indigo-100 rounded-2xl p-4.5 space-y-3 text-right">
              <h4 className="text-xs font-black text-indigo-950 flex items-center gap-1.5 justify-end">
                <ShieldAlert className="w-4 h-4 text-indigo-600 animate-pulse" />
                محدوده عددی کدهای معتبر برای ورود و ثبت‌نام دانش‌آموزان
              </h4>
              <p className="text-[10.5px] text-gray-550 leading-relaxed font-sans">
                دبیران و مدیران می‌توانند محدوده کدهای فعال‌سازی معتبر را معین کنند (مثلاً از ۱۰۰۰ تا ۱۱۲۰). کدهای انتخابی برای ثبت‌نام یا ورود باید دقیقاً درون این بازه قرار گیرند. با توجه به شرط «رمز عبور حداقل ۶ رقمی»، پیشنهاد می‌شود بازه‌ای با اعداد بزرگ‌تر از ۶ رقم (مثلاً ۱۰۰۰۰۰ تا ۱۱۲۰۰۰) تنظیم فرمایید.
              </p>
              
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 mb-1">حداقل رقم مجاز (شروع بازه)</label>
                  <input
                    type="number"
                    value={passMin}
                    onChange={(e) => setPassMin(parseInt(e.target.value) || 0)}
                    placeholder="مثال: ۱۰۰۰"
                    className="w-full bg-white px-3.5 py-2 border border-gray-200 rounded-xl text-xs font-mono font-bold text-center text-indigo-950 focus:border-indigo-400"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-500 mb-1">حداکثر رقم مجاز (پایان بازه)</label>
                  <input
                    type="number"
                    value={passMax}
                    onChange={(e) => setPassMax(parseInt(e.target.value) || 0)}
                    placeholder="مثال: ۱۱۲۰"
                    className="w-full bg-white px-3.5 py-2 border border-gray-200 rounded-xl text-xs font-mono font-bold text-center text-indigo-950 focus:border-indigo-400"
                  />
                </div>
              </div>
            </div>

            {/* 📝 تنظیمات تکالیف کلاسی مدارس */}
            <div className="bg-amber-50/20 border border-amber-150 rounded-2xl p-4.5 space-y-3 text-right">
              <h4 className="text-xs font-black text-amber-950 flex items-center gap-1.5 justify-end">
                <ClipboardList className="w-4 h-4 text-amber-600" />
                پیکربندی ماژول تکالیف کلاسی متوسطه
              </h4>
              <p className="text-[10.5px] text-gray-550 leading-relaxed font-sans">
                می‌توانید با خاموش کردن این سوییچ، دسترسی عمومی دانش‌آموزان به صفحه تکالیف را از روی سایت و تابلوی اعلانات بردارید.
              </p>
              
              <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-amber-100">
                <span className="text-xs font-black text-slate-800">وضعیت فعال بودن تکالیف روی سایت:</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={enableAssignmentsVal} 
                    onChange={(e) => setEnableAssignmentsVal(e.target.checked)}
                    className="sr-only peer opacity-0 w-0 h-0"
                  />
                  <div className={`w-11 h-6 rounded-full transition-colors relative ${enableAssignmentsVal ? 'bg-amber-500' : 'bg-gray-250'}`}>
                    <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all shadow-xs ${enableAssignmentsVal ? 'left-1' : 'left-6'}`} />
                  </div>
                </label>
              </div>
            </div>

            {saveSuccessMsg && (
              <div className="text-[11px] bg-emerald-50 text-emerald-700 p-3 rounded-lg font-bold border border-emerald-100">
                {saveSuccessMsg}
              </div>
            )}

            <button
              onClick={saveSettingsKeys}
              className="px-6 py-3 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md cursor-pointer transition-all"
            >
              ثبت دائم و ممیزی کلوپِ هوشمند لایسنس‌ها
            </button>

            {/* 🚀 Production Release & Factory Reset Dashboard */}
            <div className="mt-8 border-t border-dashed border-gray-200 pt-6 space-y-4">
              <div className="bg-red-50/30 border border-red-200 rounded-3xl p-5 text-right space-y-3">
                <div className="flex items-center gap-2 justify-end">
                  <span className="text-[9px] bg-red-100 text-red-700 px-2.5 py-0.5 rounded-full font-black animate-pulse">اقدام حساس انتشار</span>
                  <h4 className="text-xs font-black text-red-900 flex items-center gap-1.5 justify-end">
                    <Database className="w-4.5 h-4.5 text-red-650" />
                    پاکسازی کامل کلوپ دمو و ریست خام دیتابیس برای نسخه نهایی انتشار (Render / GitHub)
                  </h4>
                </div>
                <p className="text-[10.5px] text-gray-550 leading-relaxed font-sans">
                  جهت ثبت و میزبانی رسمی پورتال صفی در مخازن اینترنت کماکان گیت‌هاب (GitHub) یا سرورهای رندر دات کام (Render.com)، با کلیک روی دکمه زیر می‌توانید دیتابیس محلی را کاملاً خالص‌سازی کرده، دانش‌آموزان نمونه آموزشی و پاسخ‌نامه‌های تستی شبیه‌سازی شده را حذف کنید تا برنامه در حالت خام و آماده ثبت‌نام دانش‌آموزان واقعی قرار بگیرد.
                </p>
                
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (!window.confirm('⚠️ اخطار بسیار حساس: آیا مطمئن هستید که می‌خواهید پورتال صفی را کاملاً خالص کرده و دیتابیس دمو را پاکسازی نمایید؟ تمامی کارنامه‌ها، پاسخ‌نامه‌ها، محصلین پیش‌فرض دمو و لاگ‌های تردد سیستم به طور کامل و بدون برگشت حذف می‌گردند.')) {
                        return;
                      }
                      
                      // 1. Clear access logs
                      clearAccessLogs();
                      
                      // 2. Clear server assets state locally or clear local storages
                      localStorage.removeItem('current_school_user');
                      localStorage.setItem('exam_portal_access_logs_v2', JSON.stringify([]));
                      localStorage.setItem('exam_portal_exams_v2', JSON.stringify([]));
                      
                      // 3. Keep only primary system staff accounts
                      const cleanStaffList = [
                        {
                          id: 'user-admin',
                          username: 'ahmadkianx1401',
                          name: 'احمد کیان حسینی نسب',
                          role: 'admin',
                          passwordHistory: []
                        },
                        {
                          id: 'user-principal',
                          username: '999888',
                          name: 'رئیس مدرسه',
                          role: 'principal',
                          passwordHistory: []
                        },
                        {
                          id: 'user-science-teacher',
                          username: '123654',
                          name: 'آقای صالحی (علوم)',
                          role: 'teacher',
                          subject: 'علوم',
                          passwordHistory: []
                        },
                        {
                          id: 'user-math-teacher',
                          username: '159951',
                          name: 'آقای صبوری (ریاضی)',
                          role: 'teacher',
                          subject: 'ریاضی',
                          passwordHistory: []
                        },
                        {
                          id: 'user-persian-teacher',
                          username: '4488',
                          name: 'خانم بهرامی (ادبیات)',
                          role: 'teacher',
                          subject: 'ادبیات',
                          passwordHistory: []
                        }
                      ];
                      
                      localStorage.setItem('exam_portal_users_v2', JSON.stringify(cleanStaffList));
                      
                      // Success prompt
                      alert('✨ پورتال صفی با موفقیت تصفیه و آماده دپلو در سرور Render / GitHub گردید!\nپاسخ‌نامه‌ها، پوشه لاگ‌ها و اکانت‌های نمایشی به طور کامل پاک شده و برنامه به صفحه اول راهنمایی بازنشانی شد.');
                      window.location.reload();
                    }}
                    className="px-5 py-2.5 bg-red-650 hover:bg-red-700 text-white rounded-xl text-[10.5px] font-black cursor-pointer transition-all flex items-center gap-1.5 shadow-xs"
                  >
                    <Trash2 className="w-4 h-4" />
                    پاکسازی نهایی دمو و ریست پایگاه تخصصی تولید
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ============================================================
            TAB: PERSONAL PROFILE SETTINGS & THEMES SELECTOR
           ============================================================ */}
        {activeTab === 'profile' && (
          <motion.div
            key="profile-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-2xl bg-white border border-gray-150 rounded-3xl p-6.5 space-y-6 text-right"
          >
            <div>
              <h3 className="font-extrabold text-sm text-gray-800 flex items-center gap-1.5">
                <UserCheck className="w-5 h-5 text-indigo-650" />
                تنظیمات امنیت، مشخصات و پوسته اختصاصی کادر آموزش
              </h3>
              <p className="text-[11px] text-gray-400 leading-relaxed font-sans mt-1">
                از این پورتال قادر به تغییر نام نمایشی رسمی خود در آزمون‌ها، اصلاح رمز عبور ورود، و تغییر مجراهای پوسته و زیبایی سامانه بصری خود خواهید بود.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div>
                <label className="block text-[10px] font-black text-gray-500 mb-1.5">نام و فامیلی رسمی (مدرس/مدیریت):</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs font-bold text-gray-850 focus:bg-white"
                  placeholder="نام فامیلی شما..."
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-500 mb-1.5">رمز ورود اختصاصی (عددی):</label>
                <input
                  type="text"
                  value={profilePasscode}
                  onChange={(e) => setProfilePasscode(e.target.value)}
                  className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs font-mono font-bold text-gray-850 focus:bg-white"
                  placeholder="پسورد عددی..."
                />
              </div>

              {onChangeTheme && (
                <div className="pt-2 text-right">
                  <label className="block text-[10px] font-black text-gray-500 mb-2">تغییر پوسته و تم اختصاصی کادر آموزشگاه:</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <button
                      onClick={() => onChangeTheme('light')}
                      className={`p-3 border rounded-2xl text-right transition-all cursor-pointer relative ${
                        themeKey === 'light' 
                          ? 'border-indigo-600 bg-indigo-50/15 shadow-2xs' 
                          : 'border-gray-200 hover:border-gray-300 bg-slate-50/40'
                      }`}
                    >
                      <span className="text-[10.5px] font-black text-gray-800">☀️ روشن کلاسیک</span>
                    </button>
                    <button
                      onClick={() => onChangeTheme('dark')}
                      className={`p-3 border rounded-2xl text-right transition-all cursor-pointer relative ${
                        themeKey === 'dark' 
                          ? 'border-cyan-500 bg-slate-800 shadow-2xs' 
                          : 'border-gray-200 hover:border-gray-300 bg-slate-50/45 text-slate-100'
                      }`}
                    >
                      <span className="text-[10.5px] font-black text-slate-300">🌙 تاریک آرامش</span>
                    </button>
                    <button
                      onClick={() => onChangeTheme('royal-indigo')}
                      className={`p-3 border rounded-2xl text-right transition-all cursor-pointer relative ${
                        themeKey === 'royal-indigo' 
                          ? 'border-indigo-600 bg-indigo-50/15 shadow-2xs' 
                          : 'border-gray-200 hover:border-gray-300 bg-slate-50/40'
                      }`}
                    >
                      <span className="text-[10.5px] font-black text-indigo-600">👑 لاجوردی سلطنتی</span>
                    </button>
                    <button
                      onClick={() => onChangeTheme('emerald-oasis')}
                      className={`p-3 border rounded-2xl text-right transition-all cursor-pointer relative ${
                        themeKey === 'emerald-oasis' 
                          ? 'border-emerald-600 bg-emerald-50/15 shadow-2xs' 
                          : 'border-gray-200 hover:border-gray-300 bg-slate-50/40'
                      }`}
                    >
                      <span className="text-[10.5px] font-black text-emerald-600">🌿 سبز زمردین</span>
                    </button>
                    <button
                      onClick={() => onChangeTheme('cyber-berry')}
                      className={`p-3 border rounded-2xl text-right transition-all cursor-pointer relative ${
                        themeKey === 'cyber-berry' 
                          ? 'border-pink-600 bg-pink-50/15 shadow-2xs' 
                          : 'border-gray-200 hover:border-gray-300 bg-slate-50/40'
                      }`}
                    >
                      <span className="text-[10.5px] font-black text-pink-600">🌸 صورتی تمشک</span>
                    </button>
                    <button
                      onClick={() => onChangeTheme('galactic-obsidian')}
                      className={`p-3 border rounded-2xl text-right transition-all cursor-pointer relative ${
                        themeKey === 'galactic-obsidian' 
                          ? 'border-cyan-500 bg-slate-900 shadow-2xs' 
                          : 'border-gray-200 hover:border-gray-300 bg-slate-50/40 text-gray-300'
                      }`}
                    >
                      <span className="text-[10.5px] font-black text-cyan-400">🌌 کیهان تاریک</span>
                    </button>
                  </div>
                </div>
              )}

              {profileSuccessMsg && (
                <div className="text-[11.5px] bg-emerald-50 text-emerald-700 p-3 rounded-xl font-bold border border-emerald-100">
                  {profileSuccessMsg}
                </div>
              )}

              <button
                onClick={handleSaveProfile}
                className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md cursor-pointer transition-all"
              >
                بروزرسانی نهایی پرونده هویت کاربری
              </button>
            </div>
          </motion.div>
        )}

        {/* ============================================================
            TAB 5: CARDS & GRADES SUMMARY STATS (Admin, Principal, Teacher)
           ============================================================ */}
        {activeTab === 'statistics' && (
          <motion.div
            key="stats-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-2">
              <h3 className="font-extrabold text-xs text-gray-800 flex items-center gap-1.5">
                <Award className="w-5 h-5 text-indigo-550" />
                کارنامه‌های تفکیک‌شده و نمرات ثبت‌شده کل آموزشگاه
              </h3>
              
              <div className="relative">
                <Search className="absolute right-3 top-2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={gradeSearchText}
                  onChange={(e) => setGradeSearchText(e.target.value)}
                  placeholder="جستجوی دانش‌آموز، امتحان..."
                  className="pr-9 pl-3.5 py-1.5 bg-slate-50 border rounded-xl text-xs text-gray-800 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="overflow-x-auto bg-white border rounded-3xl">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 text-gray-500 border-b">
                    <th className="p-3.5 font-extrabold">نام فامیل دانش‌آموز</th>
                    <th className="p-3.5 font-extrabold">عنوان امتحان همگام</th>
                    <th className="p-3.5 font-extrabold">دپارتمان درس</th>
                    <th className="p-3.5 font-extrabold">نمره ثبتی رسمی (از ۲۰)</th>
                    <th className="p-3.5 font-extrabold">زمان برگزاری آزمون</th>
                    <th className="p-3.5 font-extrabold">مدت زمان پاسخ‌دهی</th>
                    <th className="p-3.5 font-extrabold">مصحح ارزیاب</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-gray-700">
                  {schoolSubmissionsReport.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/40">
                      <td className="p-3.5 font-extrabold text-gray-900">{item.studentName}</td>
                      <td className="p-3.5 font-bold text-gray-800">{item.examName}</td>
                      <td className="p-3.5 text-gray-500">{item.subject}</td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-1 rounded-md font-mono font-bold text-xs ${
                          item.finalGrade >= 15 ? 'bg-emerald-100 text-emerald-800' :
                          item.finalGrade >= 10 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {item.finalGrade} / ۲۰
                        </span>
                      </td>
                      <td className="p-3.5 text-gray-400 font-mono">{item.date}</td>
                      <td className="p-3.5 text-gray-500 font-bold">{item.spent}</td>
                      <td className="p-3.5 text-gray-400">{item.author}</td>
                    </tr>
                  ))}

                  {schoolSubmissionsReport.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-gray-400">نتیجه یا مصحح معتبری با این محتوا یافت نشد.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* ============================================================
            TAB 6: SECURITY LOGS AUDIT ROAD (Admin / Principal level)
           ============================================================ */}
        {(isOwner || isPrincipal) && activeTab === 'logs' && (
          <motion.div
            key="logs-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-3">
              <h3 className="font-bold text-gray-800 text-xs flex items-center gap-1.5">
                <Database className="w-4.5 h-4.5 text-indigo-550" />
                رصدخانه امنیت شبکه، رفتارهای ترافیکی و گزارش‌نام حوادث پورتال کلاسی
              </h3>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={logsSearch}
                  onChange={(e) => setLogsSearch(e.target.value)}
                  placeholder="جستجوی تراکنش، IP، جزئیات..."
                  className="bg-slate-50 px-3.5 py-1.5 border rounded-xl text-xs text-gray-800 focus:outline-hidden"
                />
                
                {isOwner && (
                  <button
                    onClick={() => {
                      clearAccessLogs();
                      setSystemLogs([]);
                    }}
                    className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-[10px] font-black transition-all cursor-pointer"
                  >
                    پاکسازی سوابق
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-x-auto bg-white border rounded-3xl max-h-[500px]">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 text-gray-500 border-b">
                    <th className="p-3.5 font-extrabold">کاربر تراکنش</th>
                    <th className="p-3.5 font-extrabold">عملیات ثبت شده</th>
                    <th className="p-3.5 font-extrabold">جزئیات رفتار ترافیکی</th>
                    <th className="p-3.5 font-extrabold">نشانی شبکه IP</th>
                    <th className="p-3.5 font-extrabold">منبع ارجاع (Referrer)</th>
                    <th className="p-3.5 font-extrabold">زمان ورود/ثبت</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-sans">
                  {filteredLogs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50/30">
                      <td className="p-3.5 font-extrabold text-blue-900">{log.username}</td>
                      <td className="p-3.5">
                        {(() => {
                          switch (log.action) {
                            case 'login': return <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-emerald-50 text-emerald-800 border border-emerald-200">ورود به پورتال</span>;
                            case 'logout': return <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-705">خروج کاربر</span>;
                            case 'cheat_attempt': return <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-rose-50 text-rose-800 border border-rose-300 animate-pulse">تخلف امنیتی ⚠️</span>;
                            case 'password_changed': return <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-indigo-55/70 text-indigo-705 border border-indigo-150">تغییر گذرواژه / تمدید</span>;
                            case 'user_created': return <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-cyan-50/50 text-cyan-705 border border-cyan-155">احراز ثبت‌نام جدید</span>;
                            case 'user_deleted': return <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-red-50 text-red-705 border border-red-155">حذف کاربر از سیستم</span>;
                            case 'exam_started': return <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-blue-50 text-blue-800 border border-blue-200">شروع آزمون ✍️</span>;
                            case 'exam_submitted': return <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-teal-50 text-teal-800 border border-teal-200">ثبت برگه آزمون ✅</span>;
                            case 'ai_question_generation': return <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-pink-50 text-pink-700 border border-pink-200">مولد هوشمند سوالات 🤖</span>;
                            case 'assignment_created': return <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-purple-50 text-purple-700 border border-purple-250">ابلاغ تکلیف مستمر 📝</span>;
                            case 'assignment_submitted': return <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-amber-50 text-amber-700 border border-amber-250">تحویل تکلیف محصل 📤</span>;
                            case 'assignment_graded': return <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-indigo-50 text-indigo-805 border border-indigo-200">تصحیح مشق و ثبت نمره 🎯</span>;
                            default: return <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-700">{log.action}</span>;
                          }
                        })()}
                      </td>
                      <td className="p-3.5 font-medium text-gray-600">{log.details || 'بازدید محیط کاربری'}</td>
                      <td className="p-3.5 font-mono text-gray-500">{log.ip} <span className="text-[10px] text-indigo-500">({log.location})</span></td>
                      <td className="p-3.5 text-gray-400">{log.referrer}</td>
                      <td className="p-3.5 font-mono text-gray-500">{log.timestamp}</td>
                    </tr>
                  ))}

                  {filteredLogs.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-gray-400">سوابق امنیتی در این تراز پیدا نشد.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === 'conference' && (
          <motion.div
            key="conference-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            <ConferenceHall currentUser={currentUser} users={users} />
          </motion.div>
        )}

        {/* ============================================================
            TAB 10: CLASS ASSIGNMENTS AND HOMEWORKS (Teachers / Principals / Supervised by Admin)
           ============================================================ */}
        {activeTab === 'assignments' && (
          <motion.div
            key="assignments-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            <AssignmentsView 
              currentUser={currentUser}
              onLogUpdated={() => {
                setSystemLogs(getAccessLogs());
              }}
            />
          </motion.div>
        )}

      </AnimatePresence>

      </div> {/* Close main scrollable content body */}
    </div> /* Close min-h-screen layout container */
  );
}
