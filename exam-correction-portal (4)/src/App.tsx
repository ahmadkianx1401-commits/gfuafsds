/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LogOut, Shield, Sparkles, BookOpen, User, 
  HelpCircle, Coffee, Compass, ArrowRightCircle, Sparkle, Eye, Layout, GraduationCap,
  Palette, BarChart3, GraduationCap as CapIcon, Cpu, BookOpenText, Flame, Tv,
  ClipboardList
} from 'lucide-react';

import { Exam, SystemConfig, UserAccount } from './types';
import { getSystemConfig, saveSystemConfig, getExams, saveExams, getUsers, saveUsers } from './data';
import LoginScreen from './components/LoginScreen';
import ExamCard from './components/ExamCard';
import ExamDetail from './components/ExamDetail';
import AdminPanel from './components/AdminPanel';
import ExamRoom from './components/ExamRoom';
import { recordAccessLog } from './tracker';
import LiteraryClub from './components/LiteraryClub';
import GradeStudyHub from './components/GradeStudyHub';
import PerformanceAnalysis from './components/PerformanceAnalysis';
import CoLearningForum from './components/CoLearningForum';
import ConferenceHall from './components/ConferenceHall';
import AssignmentsView from './components/AssignmentsView';

const THEMES = {
  'light': {
    id: 'light',
    name: '☀️ تم روشن کلاسیک',
    bg: 'from-slate-50 via-indigo-50/10 to-white text-slate-800',
    navBg: 'bg-white/95 border-gray-150 shadow-2xs',
    primary: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    textPrimary: 'text-gray-800',
    textSecondary: 'text-gray-500',
    banner: 'from-indigo-950 via-slate-900 to-indigo-900 text-white',
    accent: 'text-indigo-650',
    accentBg: 'bg-indigo-50 border-indigo-100 text-indigo-750',
    cardBorder: 'border-gray-200 hover:border-indigo-350',
    cardBg: 'bg-white',
    indicator: 'bg-indigo-50 text-indigo-700 border border-indigo-100',
    tabActive: 'bg-white text-indigo-950 shadow-xs',
  },
  'dark': {
    id: 'dark',
    name: '🌙 تم تاریک آرامش',
    bg: 'from-[#0a0f1d] via-[#111827] to-[#030712] text-slate-100',
    navBg: 'bg-slate-900/95 border-slate-800/80 shadow-md text-white',
    primary: 'bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-black',
    textPrimary: 'text-slate-100',
    textSecondary: 'text-slate-400',
    banner: 'from-[#030712] via-slate-900 to-[#1e1b4b] border border-cyan-500/15 shadow-[0_0_20px_rgba(6,182,212,0.1)] text-white',
    accent: 'text-cyan-400',
    accentBg: 'bg-cyan-950/40 border-cyan-900 text-cyan-300',
    cardBorder: 'border-slate-800 hover:border-cyan-500/35',
    cardBg: 'bg-slate-900/90 backdrop-blur-md text-white',
    indicator: 'bg-slate-850 text-cyan-400 border border-slate-800',
    tabActive: 'bg-slate-800 text-cyan-300 shadow-xs',
  },
  'royal-indigo': {
    id: 'royal-indigo',
    name: '👑 لاجوردی سلطنتی',
    bg: 'from-indigo-50/20 via-pink-50/10 to-white text-slate-850',
    navBg: 'bg-white/90 border-gray-200/80',
    primary: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    textPrimary: 'text-slate-800',
    textSecondary: 'text-gray-500',
    banner: 'from-indigo-950 via-slate-900 to-indigo-900 text-white',
    accent: 'text-indigo-650',
    accentBg: 'bg-indigo-50 border-indigo-100 text-indigo-750',
    cardBorder: 'border-gray-200 hover:border-indigo-300',
    cardBg: 'bg-white',
    indicator: 'bg-indigo-50 text-indigo-700 border border-indigo-100',
    tabActive: 'bg-white text-indigo-950 shadow-xs',
  },
  'emerald-oasis': {
    id: 'emerald-oasis',
    name: '🌿 زمردین کویر (سبز)',
    bg: 'from-emerald-50/20 via-teal-50/10 to-white text-slate-850',
    navBg: 'bg-emerald-50/90 border-emerald-100',
    primary: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    textPrimary: 'text-slate-850',
    textSecondary: 'text-slate-500',
    banner: 'from-emerald-950 via-zinc-900 to-teal-900 text-white',
    accent: 'text-emerald-650',
    accentBg: 'bg-emerald-50 border-emerald-100 text-emerald-750',
    cardBorder: 'border-emerald-100 hover:border-emerald-400',
    cardBg: 'bg-white',
    indicator: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
    tabActive: 'bg-white text-emerald-950 shadow-xs',
  },
  'cyber-berry': {
    id: 'cyber-berry',
    name: '🌸 تمشک دیجیتال (صورتی)',
    bg: 'from-pink-50/20 via-purple-50/10 to-white text-slate-850',
    navBg: 'bg-pink-50/90 border-pink-100',
    primary: 'bg-pink-600 hover:bg-pink-700 text-white',
    textPrimary: 'text-slate-855',
    textSecondary: 'text-gray-500',
    banner: 'from-rose-950 via-purple-900 to-purple-950 text-white',
    accent: 'text-pink-650',
    accentBg: 'bg-pink-50 border-pink-100 text-pink-750',
    cardBorder: 'border-pink-100 hover:border-pink-400',
    cardBg: 'bg-white',
    indicator: 'bg-pink-50 text-pink-700 border border-pink-100',
    tabActive: 'bg-white text-pink-950 shadow-xs',
  },
  'galactic-obsidian': {
    id: 'galactic-obsidian',
    name: '🌌 کیهان تاریک',
    bg: 'from-gray-950 via-slate-900 to-black text-white',
    navBg: 'bg-slate-950/90 border-slate-800 text-white',
    primary: 'bg-cyan-600 hover:bg-cyan-700 text-white',
    textPrimary: 'text-gray-100',
    textSecondary: 'text-gray-400',
    banner: 'from-[#030712] via-slate-900 to-[#1e1b4b] border border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.15)] text-white',
    accent: 'text-cyan-400',
    accentBg: 'bg-cyan-950/50 border-cyan-900 text-cyan-400',
    cardBorder: 'border-slate-800 hover:border-cyan-500/50',
    cardBg: 'bg-slate-950/80',
    indicator: 'bg-slate-900 text-cyan-400 border border-slate-800',
    tabActive: 'bg-slate-800 text-cyan-300 shadow-xs',
  }
};

type ThemeKeyType = keyof typeof THEMES;

function getUserThemeKey(user: any): ThemeKeyType {
  if (user && user.id) {
    const saved = localStorage.getItem(`portal_current_theme_key_${user.id}`);
    if (saved && THEMES[saved as ThemeKeyType]) return saved as ThemeKeyType;
  }
  const globalSaved = localStorage.getItem('portal_current_theme_key');
  if (globalSaved && THEMES[globalSaved as ThemeKeyType]) return globalSaved as ThemeKeyType;
  return 'light';
}

export default function App() {
  const [config, setConfig] = useState<SystemConfig>(getSystemConfig());
  const [exams, setExams] = useState<Exam[]>(getExams());
  const [users, setUsers] = useState<UserAccount[]>(getUsers());
  
  // Track logged-in physical user state
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const stored = localStorage.getItem('current_school_user');
    return stored ? JSON.parse(stored) : null;
  });

  // Track current active theme choice
  const [themeKey, setThemeKey] = useState<ThemeKeyType>(() => {
    return getUserThemeKey(currentUser);
  });

  // Sync theme whenever currentUser updates
  useEffect(() => {
    setThemeKey(getUserThemeKey(currentUser));
  }, [currentUser]);

  const handleChangeTheme = (k: ThemeKeyType) => {
    setThemeKey(k);
    if (currentUser) {
      localStorage.setItem(`portal_current_theme_key_${currentUser.id}`, k);
    } else {
      localStorage.setItem('portal_current_theme_key', k);
    }
  };

  const activeTheme = THEMES[themeKey] || THEMES['light'];

  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'exams' | 'analysis' | 'study-hub' | 'literary' | 'forum' | 'assignments' | 'settings' | 'conference'>('exams');

  const [studentProfileName, setStudentProfileName] = useState('');
  const [studentProfilePasscode, setStudentProfilePasscode] = useState('');
  const [studentProfileSuccess, setStudentProfileSuccess] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setStudentProfileName(currentUser.name);
      setStudentProfilePasscode(currentUser.username);
    }
  }, [currentUser]);

  const handleUpdateCurrentUser = (updatedUser: UserAccount) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('current_school_user', JSON.stringify(updatedUser));
    const nextUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    setUsers(nextUsers);
    saveUsers(nextUsers);
  };

  const handleSaveStudentProfile = () => {
    if (!currentUser || !studentProfileName.trim() || !studentProfilePasscode.trim()) return;
    
    const cleanPass = studentProfilePasscode.trim();
    if (currentUser.role === 'student') {
      const isPureDigits = /^\d+$/.test(cleanPass);
      if (!isPureDigits) {
        alert('خطا: رمز عبور باید کلا حاوی اعداد انگلیسی باشد.');
        return;
      }

      const numCode = parseInt(cleanPass, 10);
      const minLimit = config.allowedPasscodeMin ?? 1000;
      const maxLimit = config.allowedPasscodeMax ?? 9999;

      if (numCode < minLimit || numCode > maxLimit) {
        alert(`خطا: رمز عبور انتخابی شما خارج از محدوده عددی مجاز دپارتمان آموزشگاه است [از ${minLimit} تا ${maxLimit}]`);
        return;
      }

      if (cleanPass.length < 6) {
        alert(`خطا: طبق قوانین پرتال صفی، فیلد رمز عبور شریف شما باید حداقل شامل ۶ رقم باشد (طول فعلی: ${cleanPass.length} رقم).`);
        return;
      }

      const isDuplicate = users.some(u => u.id !== currentUser.id && u.username === cleanPass);
      if (isDuplicate) {
        alert('خطا: این رمز عبور یا کد فعال‌سازی شریف قبلاً توسط محصل ثبت‌نام شده دیگری در سرور رزرو شده است. از کدی یکتا استفاده نمایید.');
        return;
      }
    }

    const history = currentUser.passwordHistory || [];
    const isPassChanged = currentUser.username !== studentProfilePasscode;
    const updatedHistory = isPassChanged 
      ? [...history, { timestamp: new Date().toLocaleDateString('fa-IR') + ' - ' + new Date().toLocaleTimeString('fa-IR'), oldVal: currentUser.username, newVal: studentProfilePasscode }]
      : history;

    const updatedUser: UserAccount = {
      ...currentUser,
      name: studentProfileName,
      username: studentProfilePasscode,
      passwordHistory: updatedHistory
    };

    handleUpdateCurrentUser(updatedUser);
    setStudentProfileSuccess(true);
    recordAccessLog(
      updatedUser.name,
      updatedUser.role,
      'password_changed',
      `به‌روزرسانی موفق اطلاعات کاربری توسط دانش‌آموز (تغییر نام یا گذرواژه به رمز منسجم جدید)`
    );
    setTimeout(() => setStudentProfileSuccess(false), 4000);
  };

  // Sync state modifications
  useEffect(() => {
    saveSystemConfig(config);
  }, [config]);

  useEffect(() => {
    saveExams(exams);
  }, [exams]);

  useEffect(() => {
    saveUsers(users);
  }, [users]);

  // Track initial anonymous visit
  useEffect(() => {
    if (!currentUser) {
      recordAccessLog('کاربر ناشناس', 'anonymous', 'initial_visit', 'بازدید ویترین بیرونی پورتال مدرسه');
    }
  }, [currentUser]);

  // Handle Dispatch event bridge from AdminPanel to view full grading detail of an exam
  useEffect(() => {
    const handleOpenExamGrading = (e: Event) => {
      const examId = (e as CustomEvent).detail;
      setSelectedExamId(examId);
    };
    window.addEventListener('open-exam-grading', handleOpenExamGrading);
    return () => {
      window.removeEventListener('open-exam-grading', handleOpenExamGrading);
    };
  }, []);

  // Handle Login success
  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUser(user);
    localStorage.setItem('current_school_user', JSON.stringify(user));
    recordAccessLog(user.name, user.role, 'login', `ورود موفقیت‌آمیز به کلوب کاربریِ نقش ${user.role}`);
  };

  // Sign out
  const handleLogout = () => {
    if (currentUser) {
      recordAccessLog(currentUser.name, currentUser.role, 'logout', 'خروج آگاهانه از پرتال همگام');
    }
    setCurrentUser(null);
    localStorage.removeItem('current_school_user');
    setSelectedExamId(null);
  };

  const handleUpdateConfig = (newConfig: SystemConfig) => {
    setConfig(newConfig);
  };

  const handleAddExamByTeacher = (newExam: Exam) => {
    const updated = [newExam, ...exams];
    setExams(updated);
    saveExams(updated);
  };

  const handleDeleteExamByTeacher = (examId: string) => {
    const updated = exams.filter(e => e.id !== examId);
    setExams(updated);
    saveExams(updated);
  };

  const handleUpdateExamByTeacher = (updatedExam: Exam) => {
    const updated = exams.map(e => e.id === updatedExam.id ? updatedExam : e);
    setExams(updated);
    saveExams(updated);
  };

  // Guard routing if user has not entered his passcode
  if (currentUser === null) {
    return (
      <LoginScreen 
        config={config} 
        users={users}
        onLogin={handleLoginSuccess} 
        onRegisterStudent={(passcode, fullName, grade) => {
          const newStudent: UserAccount = {
            id: `student-${Date.now()}`,
            username: passcode,
            name: fullName,
            role: 'student',
            grade: grade,
            passwordHistory: []
          };
          const nextUsers = [...users, newStudent];
          setUsers(nextUsers);
          saveUsers(nextUsers);
          return newStudent;
        }}
      />
    );
  }

  // Active exam selected details
  const activeExam = exams.find(e => e.id === selectedExamId);

  // 1. RENDER K-12 INTERACTIVE STUDENT VIEWS
  if (currentUser.role === 'student') {
    const activeExam = exams.find(e => e.id === selectedExamId);
    
    // If student is currently taking an exam
    if (activeExam) {
      return (
        <div className="min-h-screen bg-slate-50">
          <ExamRoom
            exam={activeExam}
            currentUser={currentUser}
            onBack={() => setSelectedExamId(null)}
            onSubmitExam={(updated) => {
              const nextExams = exams.map(e => e.id === updated.id ? updated : e);
              setExams(nextExams);
              saveExams(nextExams);
              setSelectedExamId(null);
            }}
          />
        </div>
      );
    }

    // Filter exams assigned to specifically matched student grade level (7,8,9)
    const assignedExams = exams.filter(e => e.targetGrade === currentUser.grade);

    return (
      <div className={`min-h-screen bg-gradient-to-b ${activeTheme.bg} transition-all duration-500`} dir="rtl">
        {/* Navigation panel */}
        <nav className={`${activeTheme.navBg} backdrop-blur-md border-b sticky top-0 z-30 transition-all duration-500`}>
          <div className="max-w-6xl mx-auto px-4 md:px-6 py-3.5 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`p-2.5 rounded-2xl ${activeTheme.primary}`}>
                <GraduationCap className="w-5.5 h-5.5" />
              </div>
              <div>
                <h2 className="text-sm font-black tracking-tight">پرتال آزمون و ارزیابی محصلین</h2>
                <p className="text-[9.5px] opacity-70 font-sans font-black">خوش آمدید، کلاس پایه {currentUser.grade} متوسطه اول</p>
              </div>
            </div>

            {/* View Switchers */}
            <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-2xl border">
              <button
                onClick={() => setCurrentView('exams')}
                className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                  currentView === 'exams' ? activeTheme.tabActive : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                کتابچه آزمون‌ها
              </button>
              <button
                onClick={() => setCurrentView('analysis')}
                className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                  currentView === 'analysis' ? activeTheme.tabActive : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                کارنامه و رفع اشکال
              </button>
              <button
                onClick={() => setCurrentView('study-hub')}
                className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                  currentView === 'study-hub' ? activeTheme.tabActive : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                پایگاه فرمول و درسنامه
              </button>
              <button
                onClick={() => setCurrentView('literary')}
                className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                  currentView === 'literary' ? activeTheme.tabActive : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                <Sparkle className="w-3 h-3 text-amber-500 inline mr-1 animate-pulse" />
                کارگاه لغت (۷-۸-۹)
              </button>
              <button
                onClick={() => setCurrentView('forum')}
                className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                  currentView === 'forum' ? activeTheme.tabActive : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-orange-555 inline mr-1 animate-pulse" />
                تالار گفتگو و امتیاز (+Munta)
              </button>
              <button
                onClick={() => setCurrentView('conference')}
                className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                  currentView === 'conference' ? activeTheme.tabActive : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                <Tv className="w-3.5 h-3.5 text-cyan-600 inline mr-1 animate-pulse" />
                سالن همایش و اخبار
              </button>
              
              {(config.enableAssignments !== false) && (
                <button
                  onClick={() => setCurrentView('assignments')}
                  className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                    currentView === 'assignments' ? activeTheme.tabActive : 'text-teal-605 hover:text-teal-900 font-extrabold'
                  }`}
                >
                  <ClipboardList className="w-3.5 h-3.5 inline mr-1" />
                  دفترچه تکالیف برخط
                </button>
              )}

              <button
                onClick={() => setCurrentView('settings')}
                className={`px-3 py-1.5 text-[10.5px] font-black rounded-xl transition-all cursor-pointer ${
                  currentView === 'settings' ? activeTheme.tabActive : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                تنظیمات کاربری
              </button>
            </div>

            {/* Premium Theme Selector and profile status */}
            <div className="flex items-center gap-2.5 flex-wrap">
              
              {/* Theme selection dropdown */}
              <div className="flex items-center bg-white/70 border px-3 py-1 rounded-xl gap-1.5 shadow-2xs">
                <Palette className="w-3.5 h-3.5 text-gray-400" />
                <select 
                  value={themeKey} 
                  onChange={(e) => {
                    const k = e.target.value as any;
                    handleChangeTheme(k);
                  }}
                  className="bg-transparent text-[10.5px] font-bold text-gray-750 focus:outline-hidden cursor-pointer"
                >
                  <option value="light">☀️ تم روشن کلاسیک</option>
                  <option value="dark">🌙 تم تاریک آرامش</option>
                  <option value="royal-indigo">👑 تم لاجوردی سلطنتی</option>
                  <option value="emerald-oasis">🌿 تم سبز زمردین</option>
                  <option value="cyber-berry">🌸 تم صورتی دیجیتال</option>
                  <option value="galactic-obsidian">🌌 تم کیهان تاریک</option>
                </select>
              </div>

              <span className="text-[10px] bg-white/80 border px-3 py-1.5 rounded-xl text-gray-700 font-bold hidden lg:inline-block">
                پرونده: <strong>{currentUser.name}</strong>
              </span>

              <button
                onClick={handleLogout}
                className="p-2.5 bg-rose-50 hover:bg-rose-100 text-rose-500 rounded-xl transition-all border border-rose-150 cursor-pointer"
                title="خروج از حساب دانش‌آموز"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </nav>

        {/* Content body based on selections */}
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-8">
          <AnimatePresence mode="wait">
            
            {/* 1. LITERARY CLUB VIEW */}
            {currentView === 'literary' && (
              <motion.div
                key="literary-club-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <LiteraryClub />
              </motion.div>
            )}

            {/* 1.1 CO-LEARNING COMMUNITY FORUM VIEW */}
            {currentView === 'forum' && (
              <motion.div
                key="co-learning-forum-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <CoLearningForum currentUser={currentUser} />
              </motion.div>
            )}

            {/* 2. GRADE-SPECIFIC STUDY GUIDE PORTAL */}
            {currentView === 'study-hub' && (
              <motion.div
                key="study-hub-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <GradeStudyHub currentUser={currentUser} exams={exams} />
              </motion.div>
            )}

            {/* 3. PERFORMANCE OR SCORE STATISTICS & MISTRIAL REFLECTION */}
            {currentView === 'analysis' && (
              <motion.div
                key="analysis-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <PerformanceAnalysis currentUser={currentUser} exams={exams} />
              </motion.div>
            )}

            {/* 3.1 CONFERENCE HALL BOARD & ATTENDANCE TRACKER */}
            {currentView === 'conference' && (
              <motion.div
                key="conference-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <ConferenceHall currentUser={currentUser} users={users} />
              </motion.div>
            )}

            {/* 3.2 HOMEWORK & INTERACTIVE CLASS ASSIGNMENTS PROGRESS */}
            {currentView === 'assignments' && (
              <motion.div
                key="assignments-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <AssignmentsView currentUser={currentUser} />
              </motion.div>
            )}

            {/* 3.5 STUDENT PERSONAL SETTINGS PORTAL */}
            {currentView === 'settings' && (
              <motion.div
                key="student-settings-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="max-w-2xl mx-auto"
              >
                <div className="bg-white border rounded-3xl p-6.5 space-y-6 shadow-xs text-right">
                  <div className="border-b pb-4">
                    <h2 className="text-sm font-black text-slate-800">تنظیمات و شخصی‌سازی پروفایل تحصیلی</h2>
                    <p className="text-[10.5px] text-gray-400 mt-1">تغییر نام نمایشی کاربری، رمز عبور اصلی عددی، و تغییر پوسته‌های کلاسی</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black text-gray-500 mb-1.5">نام و نام‌خانوادگی دانش‌آموز:</label>
                      <input 
                        type="text"
                        value={studentProfileName}
                        onChange={(e) => setStudentProfileName(e.target.value)}
                        className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs font-bold text-gray-800 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                        placeholder="مثل: آیدا تهرانی"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-gray-500 mb-1.5">گذرواژه اصلی ورود (عددی):</label>
                      <input 
                        type="text"
                        value={studentProfilePasscode}
                        onChange={(e) => setStudentProfilePasscode(e.target.value)}
                        className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs font-mono font-bold text-gray-800 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                        placeholder="مثل: 1234"
                      />
                    </div>

                    {/* Premium Themes Visual Selection Grid */}
                    <div className="pt-2">
                      <label className="block text-[10px] font-black text-gray-500 mb-2">انتخاب تم و پوسته بصری اختصاصی پورتال:</label>
                      <div className="grid grid-cols-2 gap-3">
                        {Object.values(THEMES).map((thm) => (
                          <button
                            key={thm.id}
                            onClick={() => {
                              handleChangeTheme(thm.id as any);
                            }}
                            className={`p-3.5 border rounded-2xl text-right transition-all cursor-pointer relative ${
                              themeKey === thm.id 
                                ? 'border-indigo-600 bg-indigo-50/15 shadow-2xs' 
                                : 'border-gray-200 hover:border-gray-300 bg-slate-50/40'
                            }`}
                          >
                            <span className="text-[11px] font-black text-gray-800 block">{thm.name}</span>
                            <span className="text-[9px] text-gray-400 mt-1 block">اعمال سراسری روی تمامی پنل‌ها</span>
                            {themeKey === thm.id && (
                              <span className="absolute top-2 left-2 w-2 h-2 bg-indigo-600 rounded-full" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-amber-55/10 border border-amber-200 p-4 rounded-2xl text-[9.5px] text-amber-900 leading-relaxed font-sans">
                      ⚠️ <strong>توصیه دبیرخانه آموزشگاه:</strong> رمز عبور شما بلافاصله در پایگاه داده ثبت می‌شود. کادر مدرسه قادر به بازرسی تاریخچه ورودهای ناموفق و تغییر پسوردها در پورتال اصلی خواهند بود.
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                      <button
                        onClick={handleSaveStudentProfile}
                        className="px-6 py-3 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md transition-all cursor-pointer"
                      >
                        ذخیره و همگام‌سازی اطلاعات پرونده
                      </button>
                      {studentProfileSuccess && (
                        <span className="text-[11px] text-emerald-600 font-extrabold">✓ تغییرات با موفقیت در مخزن ثبت شد!</span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 4. ACTIVE EXAMS BOOKLET PORTLET */}
            {currentView === 'exams' && (
              <motion.div
                key="exams-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-8"
              >
                {/* Splash greeting banner */}
                <div className={`bg-gradient-to-tr ${activeTheme.banner} text-white rounded-3xl p-6.5 relative overflow-hidden shadow-xl transition-all duration-500`}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
                  <div className="relative space-y-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-indigo-100 text-[9.5px] font-bold uppercase">
                      <Sparkles className="w-3.5 h-3.5 text-yellow-355 animate-pulse" />
                      سامانه یکپارچه ممیزی دپارتمان متوسطه اول
                    </span>
                    <h1 className="text-xl md:text-2xl font-black">سلام {currentUser.name}! آماده پاسخگویی به سوالات کلاسی هستی؟</h1>
                    <p className="text-xs text-indigo-150/90 max-w-2xl leading-relaxed font-sans">
                      سیستم نگهبان پرتال با ضبط تلو تلو خوردن ماوس و تغییر وضعیت به صورت کاملاً زنده در طول برگزاری فعال آزمونها بر سلامت تحصیلی نظارت دارد. لطفا قبل از تایید نهایی برگه خود قوانین برگزاری را دقیقا مرور فرمایید.
                    </p>
                  </div>
                </div>

                {/* Title list */}
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <span className="text-[10px] bg-slate-100 border rounded-md px-2.5 py-1 text-slate-700 font-bold">پایه تحصیلی {currentUser.grade}م دوره اول متوسطه</span>
                    <h2 className="text-sm font-black text-gray-800 mt-2.5 font-sans">آزمون‌های تخصصی جاری دپارتمان صفی:</h2>
                  </div>
                  
                  {/* Subject labels mini guidance */}
                  <div className="flex gap-2 text-[9px] font-bold">
                    <span className="bg-orange-50 text-orange-600 px-2 py-1 rounded border border-orange-100">ریاضیات</span>
                    <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded border border-blue-100">علوم تجربی</span>
                    <span className="bg-emerald-50 text-emerald-600 px-2 py-1 rounded border border-emerald-100">ادبیات فارسی</span>
                  </div>
                </div>

                {/* Active Assigned dynamic exam listings */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {assignedExams.map(exam => {
                    const studentSub = exam.submissions.find(s => s.studentId === currentUser.id);
                    const isGraded = studentSub?.status === 'graded';

                    return (
                      <div 
                        key={exam.id} 
                        className={`bg-white border rounded-3xl p-5 hover:shadow-md transition-all flex flex-col justify-between h-56 relative overflow-hidden ${
                          studentSub ? 'opacity-85 border-transparent bg-slate-50/50' : 'border-gray-200'
                        } ${activeTheme.cardBorder}`}
                      >
                        {/* Upper color ribbon matching subjects */}
                        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${
                          exam.courseSubject === 'ریاضی' ? 'from-orange-400 to-amber-500' :
                          exam.courseSubject === 'علوم' ? 'from-indigo-500 to-sky-500' : 'from-emerald-400 to-teal-500'
                        }`} />

                        <div className="pt-2">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[9.5px] bg-slate-100/60 text-slate-700 px-2 py-0.5 rounded font-bold font-sans border">
                              دکترین {exam.courseSubject}
                            </span>
                            <span className="text-[9.5px] text-gray-400 font-mono font-black">ساعت امتحان: {exam.timeLimit} دقیقه</span>
                          </div>

                          <h3 className="font-extrabold text-slate-900 text-xs lines-clamp-1 mt-1.5">{exam.name}</h3>
                          <p className="text-[10.5px] text-gray-500 mt-1.5 lines-clamp-2 leading-relaxed">{exam.description || 'امتحان جامع سنجش مستمر نوبت اول متوسطه'}</p>
                          
                          {/* Display beautiful start and end scheduling dates clearly */}
                          {exam.startDate && exam.endDate && (
                            <div className="text-[9px] bg-slate-50/80 border border-gray-100/70 px-2.5 py-1 rounded-lg text-gray-500 font-sans mt-2 flex items-center justify-between">
                              <span className="font-bold">📅 مهلت پاسخگویی:</span>
                              <span className="font-mono font-bold text-gray-700">{exam.startDate} الی {exam.endDate}</span>
                            </div>
                          )}
                        </div>

                        {/* Complete status box or Play button */}
                        <div className="pt-3.5 border-t mt-4 flex items-center justify-between">
                          {studentSub ? (
                            <div className="text-[10px]">
                              {isGraded ? (
                                <div className="flex items-center gap-1.5">
                                  <span className="bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded font-black border border-emerald-200">
                                    نمره نهایی: {studentSub.finalGrade} / ۲۰
                                  </span>
                                </div>
                              ) : (
                                <span className="text-amber-600 font-extrabold bg-amber-50/10 px-2 py-1 rounded text-[9.5px] border border-amber-200 animate-pulse">در انتظار معلم...</span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[10px] text-indigo-700 font-bold bg-indigo-50 border border-indigo-100 px-2 py-1 rounded">جلسه آزمون خام</span>
                          )}

                          <button
                            onClick={() => setSelectedExamId(exam.id)}
                            className={`px-4 py-2 text-[10px] font-black rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                              studentSub 
                                ? 'bg-slate-100 hover:bg-slate-200 text-gray-700' 
                                : 'bg-indigo-650 hover:bg-indigo-700 text-white shadow-xs'
                            }`}
                          >
                            {studentSub ? 'برگه و بازخوردها' : 'ورود به آزمون و شروع'}
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {assignedExams.length === 0 && (
                    <div className="col-span-full bg-white border p-12 text-center rounded-3xl text-gray-400 text-xs font-medium">
                      هیچ آزمون سازمان‌یافته‌ای هم اکنون برای پایه تحصیلی شما بارگذاری نشده است.
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Unified minimal school Footer */}
        <footer className="mt-20 border-t py-8 text-center bg-white/60">
          <p className="text-xs text-slate-400 flex items-center justify-center gap-1.5 font-sans">
            <span>پورتال جامع برگزاری و تحلیل هوشمند آزمون‌های کتبی صفی</span>
            <Sparkles className="w-4 h-4 text-pink-500 animate-pulse" />
          </p>
          <p className="text-[10px] text-slate-400 mt-1">طراحی ممتاز و ارتقا یافته با پوسته‌های سفارشی، کادر تبارشناسی و تحلیل‌گر تکرارها</p>
        </footer>
      </div>
    );
  }

  // 2. RENDER TEACHERS, PRINCIPALS & SUPREME OWNER ADMIN VIEW (Directly inside integrated panels)
  if (activeExam) {
    return (
      <div className={`min-h-screen bg-gradient-to-b ${activeTheme.bg} transition-all duration-500`} dir="rtl">
        <ExamDetail
          exam={activeExam}
          currentUser={currentUser}
          config={config}
          onBack={() => setSelectedExamId(null)}
          onSaveExam={handleUpdateExamByTeacher}
        />
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-b ${activeTheme.bg} transition-all duration-500`} dir="rtl">
      <AdminPanel
        exams={exams}
        users={users}
        currentUser={currentUser}
        config={config}
        onUpdateConfig={handleUpdateConfig}
        onUpdateUsers={(updatedUsers) => {
          setUsers(updatedUsers);
          saveUsers(updatedUsers);
        }}
        onAddExam={handleAddExamByTeacher}
        onUpdateExam={handleUpdateExamByTeacher}
        onDeleteExam={handleDeleteExamByTeacher}
        onLogout={handleLogout}
        themeKey={themeKey}
        onChangeTheme={(k) => {
          setThemeKey(k as any);
          localStorage.setItem('portal_current_theme_key', k);
        }}
        onUpdateCurrentUser={handleUpdateCurrentUser}
      />
    </div>
  );
}
