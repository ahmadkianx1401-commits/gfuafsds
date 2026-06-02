/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, PlusCircle, CheckCircle, Flame, Sparkles, 
  Search, ThumbsUp, Send, User, Award, HelpCircle, BookOpen, 
  Trash2, AlertCircle, Quote, Plus, Cpu, Filter, BookOpenText
} from 'lucide-react';
import { UserAccount } from '../types';

interface ForumComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: 'student' | 'teacher';
  text: string;
  createdAt: string;
  isAccepted: boolean;
  scoreReward: number;
}

interface ForumQuestion {
  id: string;
  authorId: string;
  authorName: string;
  authorGrade?: '7' | '8' | '9';
  subject: 'علوم' | 'ریاضی' | 'ادبیات' | 'عمومی';
  title: string;
  text: string;
  createdAt: string;
  likes: number;
  likedBy: string[]; // List of userIds who liked
  comments: ForumComment[];
  isSolved: boolean;
  pointsAwarded: number;
}

interface CoLearningForumProps {
  currentUser: UserAccount;
}

const SCIENTIFIC_FORMULA_TEMPLATES = [
  { label: 'فرمول ریشه دوم (ریاضی)', code: '√[b² - 4ac] / 2a' },
  { label: 'اتحاد مربع (ریاضی)', code: '(a + b)² = a² + 2ab + b²' },
  { label: 'موازنه هیدروژن (شیمی)', code: '2H₂ + O₂ ➔ 2H₂O' },
  { label: 'انرژی جادویی انیشتین (فیزیک)', code: 'E = m · c²' },
  { label: 'سرعت متوسط (فیزیک)', code: 'v = Δx / Δt' },
  { label: 'چگالی ماده (علوم)', code: 'ρ = m / V' },
  { label: 'فشار مایعات', code: 'P = ρ · g · h' },
];

export default function CoLearningForum({ currentUser }: CoLearningForumProps) {
  // Forums persistence key
  const [questions, setQuestions] = useState<ForumQuestion[]>(() => {
    const saved = localStorage.getItem('school_forum_questions');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    // Seed default fun questions for Munta +3 educational vibes
    return [
      {
        id: 'fq-1',
        authorId: 'student-seed-1',
        authorName: 'پرهام طاهری',
        authorGrade: '9',
        subject: 'ریاضی',
        title: 'چگونه ریشه‌های حقیقی معادله درجه دوم را در حالت دلتا منفی تجسم کنیم؟',
        text: 'دبیر ریاضی امروز اشاره کرد که اگر دلتا منفی باشد ریشه حقیقی نداریم ولی در دنیای اعداد مختلط جواب‌ها کماکان وجود دارند. کسی می‌تونه با فرمول نویسی برامون باز کنه؟',
        createdAt: '۱۴۰۵/۰۳/۰۱ - ۱۱:۳۰',
        likes: 12,
        likedBy: [],
        isSolved: true,
        pointsAwarded: 5,
        comments: [
          {
            id: 'fc-1',
            authorId: 'student-seed-2',
            authorName: 'کیمیا علیزاده',
            authorRole: 'student',
            text: 'پرهام سلام! وقتی دلتا منفی میشه یعنی سهمی محور xها رو قطع نمیکنه. در متوسطه دوم بحث مختلط رو با اضافه شدن شناسه i که به صورت i² = -1 تعریف میشه یاد میگیرم. فرمول کلی ریشه‌ها تبدیل میشه به: x = [-b ± i√|Δ|] / 2a که جوابش دو عدد هم‌نهشت غیرحقیقی هست.',
            createdAt: '۱۴۰۵/۰۳/۰۱ - ۱۲:۱۵',
            isAccepted: true,
            scoreReward: 5
          }
        ]
      },
      {
        id: 'fq-2',
        authorId: 'student-seed-3',
        authorName: 'سهراب اسدی',
        authorGrade: '8',
        subject: 'علوم',
        title: 'راز موازنه سریع واکنش اکسایش فیزیکی آهن در رطوبت چیست؟',
        text: 'برای امتحان نهایی فردا موازنه فرمول 4Fe + 3O₂ ➔ 2Fe₂O₃ همیشه یادم میره. آيا روش تستی برای محاسبات ضریب کسرها وجود داره؟',
        createdAt: '۱۴۰۵/۰۳/۰۲ - ۰۹:۱۵',
        likes: 7,
        likedBy: [],
        isSolved: false,
        pointsAwarded: 0,
        comments: [
          {
            id: 'fc-2',
            authorId: 'teacher-seed-1',
            authorName: 'دبیر ملکی',
            authorRole: 'teacher',
            text: 'یک قانون ساده در علوم هست سهراب جان: همواره از پیچیده‌ترین ترکیب شروع کن (یعنی Fe₂O₃). در مولکول ۳ اتم اکسیژن داریم، پس ضریب O₂ را ۳/۲ می‌گذاریم و بعد کل معادله را در ۲ ضرب می‌کنیم تا موازنه ساده و کسری حل شود!',
            createdAt: '۱۴۰۵/۰۳/۰۲ - ۱۰:۰۰',
            isAccepted: false,
            scoreReward: 0
          }
        ]
      }
    ];
  });

  // Track student reward scores
  const [userProfilePoints, setUserProfilePoints] = useState<number>(() => {
    const saved = localStorage.getItem(`points_reward_${currentUser.id}`);
    return saved ? parseInt(saved) || 20 : 20; // Default base reward points
  });

  // UI Filter states
  const [subjectFilter, setSubjectFilter] = useState<'all' | 'علوم' | 'ریاضی' | 'ادبیات' | 'عمومی'>('all');
  const [searchText, setSearchText] = useState('');
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);

  // New question form state
  const [newTitle, setNewTitle] = useState('');
  const [newText, setNewText] = useState('');
  const [newSubject, setNewSubject] = useState<'علوم' | 'ریاضی' | 'ادبیات' | 'عمومی'>('ریاضی');

  // Comment reply state (mapped by question ID)
  const [newCommentText, setNewCommentText] = useState<{ [qId: string]: string }>({});

  // Sync back to local storage
  useEffect(() => {
    localStorage.setItem('school_forum_questions', JSON.stringify(questions));
  }, [questions]);

  useEffect(() => {
    localStorage.setItem(`points_reward_${currentUser.id}`, String(userProfilePoints));
  }, [userProfilePoints, currentUser.id]);

  // Insert Formula directly into textbox
  const insertFormulaToQuestion = (code: string) => {
    setNewText(prev => prev + ` [ ${code} ] `);
  };

  const insertFormulaToComment = (qId: string, code: string) => {
    setNewCommentText(prev => ({
      ...prev,
      [qId]: (prev[qId] || '') + ` [ ${code} ] `
    }));
  };

  // Submit New Question (Earns +1 Reward Point)
  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newText.trim()) {
      alert('لطفاً عنوان و متن پرسش علمی خود را بنویسید.');
      return;
    }

    const now = new Date();
    const formattedDate = now.toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });

    const newQ: ForumQuestion = {
      id: `fq-${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorGrade: currentUser.grade,
      subject: newSubject,
      title: newTitle.trim(),
      text: newText.trim(),
      createdAt: formattedDate,
      likes: 0,
      likedBy: [],
      comments: [],
      isSolved: false,
      pointsAwarded: 0
    };

    setQuestions([newQ, ...questions]);
    setUserProfilePoints(prev => prev + 1); // +1 core point for asking!
    
    // Reset Form
    setNewTitle('');
    setNewText('');
    setIsAddingQuestion(false);
    
    alert('✨ پرسش شما در تالار ثبت گردید! امتیاز پورتال شما +۱ افزایش یافت.');
  };

  // Delete Question (Author only)
  const handleDeleteQuestion = (qId: string) => {
    if (window.confirm('آیا از حذف این پرسش علمی مطمئن هستید؟')) {
      setQuestions(prev => prev.filter(q => q.id !== qId));
    }
  };

  // Upvote / Like question
  const handleLikeQuestion = (qId: string) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === qId) {
        const alreadyLiked = q.likedBy.includes(currentUser.id);
        const nextLikedBy = alreadyLiked 
          ? q.likedBy.filter(id => id !== currentUser.id)
          : [...q.likedBy, currentUser.id];
        const nextLikes = alreadyLiked ? q.likes - 1 : q.likes + 1;
        return {
          ...q,
          likes: nextLikes,
          likedBy: nextLikedBy
        };
      }
      return q;
    }));
  };

  // Post Comment on Question (If student, earns nothing immediately. If approved, earns +5)
  const handlePostComment = (qId: string) => {
    const text = newCommentText[qId]?.trim() || '';
    if (!text) return;

    const now = new Date();
    const formattedDate = now.toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });

    const newComment: ForumComment = {
      id: `fc-${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.role === 'student' ? 'student' : 'teacher',
      text: text,
      createdAt: formattedDate,
      isAccepted: false,
      scoreReward: 0
    };

    setQuestions(prev => prev.map(q => {
      if (q.id === qId) {
        return {
          ...q,
          comments: [...q.comments, newComment]
        };
      }
      return q;
    }));

    // Reset specific textfield
    setNewCommentText(prev => ({ ...prev, [qId]: '' }));
  };

  // Accept Answer / Approve Answer (Winner earns +5 Reward Points!)
  const handleAcceptAnswer = (qId: string, commentId: string, responderId: string) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === qId) {
        return {
          ...q,
          isSolved: true,
          comments: q.comments.map(c => {
            if (c.id === commentId) {
              return { ...c, isAccepted: true, scoreReward: 5 };
            }
            return c;
          })
        };
      }
      return q;
    }));

    // Raise points of the responder
    if (responderId === currentUser.id) {
      setUserProfilePoints(prev => prev + 5);
    } else {
      // Temporarily store peer points in localStorage
      const prevPoints = parseInt(localStorage.getItem(`points_reward_${responderId}`) || '20');
      localStorage.setItem(`points_reward_${responderId}`, String(prevPoints + 5));
    }

    alert('🏆 پاسخ علمی برگذیده پذیرفته شد! نمره طلا +۵ برای پاسخ‌دهنده در کارنامه پورتال ثبت گردید.');
  };

  // Compile Leaderboard of forum users based on questions and answers
  const leaderboard = useMemo(() => {
    const usersMap: { [name: string]: { points: number; solvedCount: number; questionsCount: number } } = {};
    
    // Add seed users
    usersMap['پرهام طاهری'] = { points: 28, solvedCount: 2, questionsCount: 4 };
    usersMap['کیمیا علیزاده'] = { points: 35, solvedCount: 4, questionsCount: 2 };
    usersMap['سهراب اسدی'] = { points: 22, solvedCount: 1, questionsCount: 3 };

    // Update with current user points dynamically
    usersMap[currentUser.name] = { 
      points: userProfilePoints, 
      solvedCount: questions.filter(q => q.authorId === currentUser.id && q.isSolved).length,
      questionsCount: questions.filter(q => q.authorId === currentUser.id).length
    };

    return Object.entries(usersMap)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.points - a.points);
  }, [questions, userProfilePoints, currentUser]);

  // Handle filtrations
  const filteredQuestions = useMemo(() => {
    return questions.filter(q => {
      const matchSubject = subjectFilter === 'all' || q.subject === subjectFilter;
      const matchSearch = q.title.toLowerCase().includes(searchText.toLowerCase()) || 
                          q.text.toLowerCase().includes(searchText.toLowerCase());
      return matchSubject && matchSearch;
    });
  }, [questions, subjectFilter, searchText]);

  return (
    <div className="space-y-8" dir="rtl">
      
      {/* Upper Status Cards Overview */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* User Points Profile Panel */}
        <div className="md:col-span-4 bg-gradient-to-tr from-purple-950 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-indigo-900 flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[10px] text-indigo-300 font-extrabold tracking-widest block uppercase">سیستم امتیاز هم‌افزایی کلاسی (+Munat)</span>
            <div className="flex items-center gap-3 mt-1">
              <div className="p-3 bg-white/10 rounded-2xl">
                <Award className="w-8 h-8 text-yellow-300 animate-bounce" />
              </div>
              <div>
                <span className="text-[10px] text-indigo-200 block">امتیاز انباشته شده شما:</span>
                <strong className="text-3xl font-extrabold font-sans text-yellow-300">{userProfilePoints} امتیاز علمی</strong>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-4 mt-6 text-[11px] text-indigo-200 leading-relaxed font-sans space-y-1">
            <p className="flex items-center gap-1">
              <span className="text-yellow-400">●</span>
              ایجاد هر چالش و سوال جدید در تالار: <strong className="text-white">+۱ امتیاز</strong>
            </p>
            <p className="flex items-center gap-1">
              <span className="text-emerald-400">●</span>
              پاسخ علمی صحیح (مورد تایید معلم یا همکلاسی): <strong className="text-white">+۵ امتیاز طلا</strong>
            </p>
          </div>
        </div>

        {/* Co-Learning Instructions Rule Card */}
        <div className="md:col-span-5 bg-white border border-gray-150 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <BookOpenText className="w-5 h-5 text-indigo-650" />
              <h3 className="text-xs font-black text-gray-800">تالار هم‌افزایی و تبارشناسی همگام چیست؟</h3>
            </div>
            <p className="text-[11px] text-gray-500 leading-relaxed font-sans">
              این پورتال یک تالار تعاملی برای اشتراک‌گذاری، برطرف کردن اشکالات درسی و حل معادلات و موازنه کتب فیزیک و هندسه است. پاسخ‌های تاییدشده توسط معلمان مستقیماً بر نمرات مستر مستمر کلاسی تاثیر خواهد دشت!
            </p>
          </div>

          <div className="bg-slate-50 border p-3 rounded-2xl flex items-center gap-2 mt-4">
            <HelpCircle className="w-4 h-4 text-indigo-600 animate-pulse" />
            <span className="text-[11px] text-gray-700 font-bold">فرمول نویسی آسان با کلک‌ابزارهای علمی پایین فعال است!</span>
          </div>
        </div>

        {/* Leaderboard Top Helper Champions widgets */}
        <div className="md:col-span-3 bg-white border border-gray-150 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[9.5px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded font-black">قهرمانان دپارتمان</span>
            <h4 className="text-xs font-black text-slate-800 mt-2 mb-3">رده‌بندی فعالین تالار:</h4>
            
            <div className="space-y-2.5 max-h-40 overflow-y-auto">
              {leaderboard.map((user, idx) => (
                <div key={idx} className="flex items-center justify-between text-[11px] font-sans">
                  <div className="flex items-center gap-2">
                    <span className={`w-5 h-5 flex items-center justify-center font-bold font-mono rounded-full text-[9px] ${
                      idx === 0 ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                      idx === 1 ? 'bg-slate-100 text-slate-800' : 'bg-orange-50 text-orange-850'
                    }`}>
                      {idx + 1}
                    </span>
                    <span className="font-extrabold text-gray-700">{user.name}</span>
                  </div>
                  <strong className="text-gray-500 font-mono">{user.points}pt</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Main Forum Interaction Canvas */}
      <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-xs">
        
        {/* Actions bar and Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 mb-6">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs font-black text-gray-800">تفکیک موضوعی تالار:</span>
            
            <div className="flex gap-1.5 flex-wrap">
              {(['all', 'علوم', 'ریاضی', 'ادبیات', 'عمومی'] as const).map(sub => (
                <button
                  key={sub}
                  onClick={() => setSubjectFilter(sub)}
                  className={`px-3.5 py-1.5 text-[10.5px] font-bold rounded-xl cursor-pointer border transition-all ${
                    subjectFilter === sub 
                      ? 'bg-purple-650 text-white border-purple-600 shadow-2xs' 
                      : 'bg-slate-50 hover:bg-slate-100 text-gray-600 border-slate-100'
                  }`}
                >
                  {sub === 'all' ? 'همه موضوعات' : `دپارتمان ${sub}`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute right-3 top-2.5" />
              <input
                type="text"
                placeholder="جستجو در سوالات تالار..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="bg-slate-50 px-3.5 py-2 pr-9 border rounded-xl text-xs w-52 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-purple-400"
              />
            </div>

            {/* Trigger Create Question UI Toggle */}
            <button
              onClick={() => setIsAddingQuestion(prev => !prev)}
              className="px-4 py-2 bg-gradient-to-r from-purple-650 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
            >
              <PlusCircle className="w-4.5 h-4.5" />
              طرح پرسش جدید
            </button>
          </div>
        </div>

        {/* 1. Expandable add question box */}
        <AnimatePresence>
          {isAddingQuestion && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-b pb-6 mb-6"
            >
              <form onSubmit={handleCreateQuestion} className="bg-slate-50 border border-slate-150 rounded-2xl p-5 space-y-4 max-w-4xl">
                <div className="flex items-center justify-between border-b pb-2">
                  <h4 className="text-xs font-black text-gray-800 flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-purple-600" />
                    نگارش چالش یا ابهام درسی در پورتال
                  </h4>
                  <span className="text-[10px] text-gray-400">کسب +۱ نمره به ازای پیوست به تالار</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-8">
                    <label className="block text-[10px] font-bold text-gray-500 mb-1">عنوان پرسش (رسا و خلاصه):</label>
                    <input
                      type="text"
                      placeholder="امروز در مبحث فیزیک، تفاوت بین مسافت طی شده و جابجایی برام گنگ بود..."
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-white px-3.5 py-2.5 border rounded-xl text-xs font-bold text-gray-850 focus:outline-hidden focus:ring-1 focus:ring-purple-450"
                    />
                  </div>

                  <div className="md:col-span-4">
                    <label className="block text-[10px] font-bold text-gray-500 mb-1">موضوع درسی مربوطه:</label>
                    <select
                      value={newSubject}
                      onChange={(e) => setNewSubject(e.target.value as any)}
                      className="w-full bg-white px-3 py-2.5 border rounded-xl text-xs font-bold text-gray-700 focus:outline-hidden"
                    >
                      <option value="علوم">علوم تجربی (فیزیک، شیمی، زیست)</option>
                      <option value="ریاضی">ریاضیات (محاسبات، اتحاد، ریشه)</option>
                      <option value="ادبیات">ادبیات فارسی (قوانین آرایه، دستور)</option>
                      <option value="عمومی">عمومی پورتال</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1">متن تفصیلی و بارگذاری فرمول:</label>
                  <textarea
                    placeholder="جزئیات اشکال علمی خود را بنویسید. برای درج موازنه شیمیایی یا توانهای ریاضی می‌توانید از کلیک بر جعبه‌ابزار دکمه‌های علمی ذیل استفاده کنید تا به راحتی کپی شوند..."
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                    rows={4}
                    className="w-full bg-white p-3 border rounded-xl text-xs text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-purple-450 leading-relaxed font-sans"
                  />
                </div>

                {/* Formula Quick Insertion Buttons */}
                <div className="space-y-1.5">
                  <span className="text-[9.5px] text-gray-400 font-bold">باکس درج سریع فرمول‌های علمی و علائم هندسی:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {SCIENTIFIC_FORMULA_TEMPLATES.map((tmpl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => insertFormulaToQuestion(tmpl.code)}
                        className="px-2.5 py-1 bg-white hover:bg-indigo-50 hover:text-indigo-700 text-gray-600 border border-slate-200 rounded-lg text-[9.5px] font-bold font-mono transition-all cursor-pointer"
                        title="درج مستقیم کدهای نویسی"
                      >
                        {tmpl.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingQuestion(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 transition-all cursor-pointer"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-purple-650 hover:bg-purple-700 text-white text-xs font-black rounded-xl shadow-sm transition-all cursor-pointer"
                  >
                    ثبت رسمی چالش در تالار
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 2. Questions Listing Canvas */}
        <div className="space-y-6">
          {filteredQuestions.length > 0 ? (
            filteredQuestions.map((q) => (
              <div 
                key={q.id} 
                className={`border rounded-2xl p-5.5 space-y-4 hover:shadow-xs transition-shadow ${
                  q.isSolved 
                    ? 'border-emerald-100 bg-emerald-50/5' 
                    : 'border-slate-150 bg-slate-50/20'
                }`}
              >
                
                {/* Question Info Header */}
                <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b">
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] px-2.5 py-0.5 rounded-md font-bold ${
                      q.subject === 'علوم' ? 'bg-sky-50 text-sky-700 border border-sky-100' :
                      q.subject === 'ریاضی' ? 'bg-orange-50 text-orange-700 border border-orange-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                    }`}>
                      دپارتمان {q.subject}
                    </span>
                    <h4 className="font-extrabold text-[12.5px] text-slate-900">{q.title}</h4>
                    {q.isSolved && (
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-black flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        حل شده علمی
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[10.5px] text-gray-400">
                    <span>توسط: <strong className="text-gray-600 font-bold">{q.authorName}</strong> (پایه {q.authorGrade}م)</span>
                    <span className="text-gray-300">|</span>
                    <span>{q.createdAt}</span>
                    
                    {q.authorId === currentUser.id && (
                      <button
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="p-1 text-rose-500 hover:bg-rose-50 rounded transition-colors mr-2 cursor-pointer"
                        title="حذف پرسش"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Text Body */}
                <div className="bg-slate-50/40 p-4 rounded-xl border border-slate-150/50">
                  <p className="text-[12px] text-slate-700 leading-relaxed font-sans font-medium whitespace-pre-wrap">
                    {q.text}
                  </p>
                </div>

                {/* Comment replies feed and like counts */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      
                      {/* Upvote Button */}
                      <button
                        onClick={() => handleLikeQuestion(q.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10.5px] font-bold border transition-all cursor-pointer ${
                          q.likedBy.includes(currentUser.id)
                            ? 'bg-purple-50 text-purple-750 border-purple-200'
                            : 'bg-white text-gray-500 hover:bg-slate-50 border-gray-150'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        پسندیدم ({q.likes})
                      </button>

                      <span className="text-[11px] text-gray-400 font-bold flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5 text-gray-450" />
                        {q.comments.length} پاسخ نگاشته شده
                      </span>
                    </div>
                  </div>

                  {/* Rendering comments lists */}
                  {q.comments.length > 0 && (
                    <div className="space-y-3 pl-2 md:pl-6 border-r-2 border-slate-100 pr-2 pt-1">
                      {q.comments.map((comment) => (
                        <div 
                          key={comment.id}
                          className={`rounded-xl p-3.5 text-xs font-sans space-y-2 relative border ${
                            comment.isAccepted 
                              ? 'bg-emerald-50/40 border-emerald-200' 
                              : 'bg-white border-slate-200/70'
                          }`}
                        >
                          <div className="flex items-center justify-between flex-wrap gap-2 text-[10.5px]">
                            <div className="flex items-center gap-1.5 font-bold">
                              <span className={`w-2 h-2 rounded-full ${comment.authorRole === 'teacher' ? 'bg-indigo-600' : 'bg-gray-400'}`} />
                              <span className="text-gray-800">{comment.authorName}</span>
                              <span className="text-gray-400 font-medium">({comment.authorRole === 'teacher' ? 'دبیر دپارتمان مربوطه' : 'دانش‌آموز صفی'})</span>
                            </div>

                            <div className="flex items-center gap-2 text-gray-400">
                              <span>{comment.createdAt}</span>
                              
                              {/* Option to accept answer by original question author or teacher */}
                              {!q.isSolved && (q.authorId === currentUser.id || currentUser.role === 'teacher') && comment.authorId !== currentUser.id && (
                                <button
                                  onClick={() => handleAcceptAnswer(q.id, comment.id, comment.authorId)}
                                  className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-[9.5px] font-black cursor-pointer transition-all mr-2"
                                >
                                  ✓ تایید به عنوان بهترین پاسخ علمی (+۵ نمره)
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="text-gray-700 font-medium leading-relaxed bg-slate-50/30 p-2 rounded-md">{comment.text}</p>
                          
                          {comment.isAccepted && (
                            <div className="text-[10px] text-emerald-700 font-extrabold flex items-center gap-1 bg-emerald-50/70 px-2 py-0.5 rounded max-w-xs">
                              <Award className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                              برنده طلای علمی با کسب +۵ تراز پورتال صفی
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Answer / Reply input box */}
                  <div className="flex items-center gap-2.5 pt-2 max-w-3xl">
                    <input
                      type="text"
                      placeholder="دیدگاه علمی در قالب گزینه‌های متنی یا کسر بنویسید..."
                      value={newCommentText[q.id] || ''}
                      onChange={(e) => setNewCommentText(prev => ({ ...prev, [q.id]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handlePostComment(q.id);
                      }}
                      className="bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs flex-1 text-gray-800 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-purple-400 font-sans"
                    />

                    {/* Quick formula template dropdown for comments */}
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          insertFormulaToComment(q.id, e.target.value);
                          e.target.value = ''; // Reset select
                        }
                      }}
                      className="bg-slate-50 border rounded-xl text-[10px] py-2 px-2.5 font-bold cursor-pointer text-gray-600"
                    >
                      <option value="">➕ درج فرمول علمی تستی</option>
                      {SCIENTIFIC_FORMULA_TEMPLATES.map((tmpl, idx) => (
                        <option key={idx} value={tmpl.code}>{tmpl.label}</option>
                      ))}
                    </select>

                    <button
                      onClick={() => handlePostComment(q.id)}
                      className="p-2.5 bg-purple-650 hover:bg-purple-700 text-white rounded-xl transition-all cursor-pointer shadow-2xs"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>

                </div>

              </div>
            ))
          ) : (
            <div className="text-center text-gray-400 py-12 border-2 border-dashed rounded-3xl">
              <HelpCircle className="w-12 h-12 text-slate-350 mx-auto animate-pulse mb-3" />
              <h4 className="text-xs font-black text-slate-800">هیچ پرسش یا چالش درسی یافت نشد</h4>
              <p className="text-[11px] text-gray-400 leading-relaxed font-sans mt-1">پس از ایجاد چالش جدید یا تغییر فیلترهای موضوعی، نتایج در این قاب پدیدار خواهند شد.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
