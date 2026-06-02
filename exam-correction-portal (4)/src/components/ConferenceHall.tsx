/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Megaphone, Users, Check, X, Clock, Calendar, Sparkles, 
  Send, Layers, Activity, UserCheck, AlertTriangle, Bell, Tv, BadgeAlert, Award
} from 'lucide-react';
import { UserAccount, Announcement, AttendanceRecord } from '../types';

interface ConferenceHallProps {
  currentUser: UserAccount;
  users: UserAccount[];
}

export default function ConferenceHall({ currentUser, users }: ConferenceHallProps) {
  const isManager = currentUser.role === 'admin' || currentUser.role === 'principal' || currentUser.role === 'teacher';
  
  // Announcements States
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isSubmitAnnLoading, setIsSubmitAnnLoading] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annText, setAnnText] = useState('');
  const [annImportance, setAnnImportance] = useState<'urgent' | 'normal'>('normal');
  const [annError, setAnnError] = useState('');
  const [annSuccess, setAnnSuccess] = useState('');

  // Attendance States
  const [attendanceList, setAttendanceList] = useState<AttendanceRecord[]>([]);
  const [selectedGrade, setSelectedGrade] = useState<'7' | '8' | '9'>('9');
  const [tempStatuses, setTempStatuses] = useState<{ [studentId: string]: 'present' | 'absent' | 'late' }>({});
  const [isSavingAttendance, setIsSavingAttendance] = useState(false);
  const [attendanceSuccess, setAttendanceSuccess] = useState('');

  // Fetch from Express API
  const fetchAnnouncements = async () => {
    try {
      const res = await fetch('/api/announcements');
      const data = await res.json();
      if (data.success) {
        setAnnouncements(data.announcements);
      }
    } catch (err) {
      console.error("Error fetching announcements:", err);
    }
  };

  const fetchAttendance = async () => {
    try {
      const res = await fetch('/api/attendance');
      const data = await res.json();
      if (data.success) {
        setAttendanceList(data.attendance);
      }
    } catch (err) {
      console.error("Error fetching attendance:", err);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
    fetchAttendance();
  }, []);

  // Submit announcement to server
  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annText.trim()) {
      setAnnError('لطفاً عنوان و متن اطلاعیه را وارد نمایید.');
      return;
    }
    setAnnError('');
    setIsSubmitAnnLoading(true);

    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: annTitle,
          text: annText,
          importance: annImportance,
          authorName: currentUser.name
        })
      });
      const data = await res.json();
      if (data.success) {
        setAnnouncements(data.announcements);
        setAnnSuccess('اطلاعیه مدیریت با موفقیت صادر و روی بورد سالن همایش پین شد!');
        setAnnTitle('');
        setAnnText('');
        setAnnImportance('normal');
        setTimeout(() => setAnnSuccess(''), 4000);
      } else {
        setAnnError(data.error || 'خطایی در ثبت اطلاعیه رخ داد.');
      }
    } catch (err) {
      setAnnError('اتصال به سرور قطع شده است.');
    } finally {
      setIsSubmitAnnLoading(false);
    }
  };

  // Keep a local dictionary of statuses when admin clicks them
  const handleMarkLocalStatus = (studentId: string, status: 'present' | 'absent' | 'late') => {
    setTempStatuses(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  // Submit local marked statuses to Express Server
  const handleSaveAttendanceToServer = async () => {
    setIsSavingAttendance(true);
    setAttendanceSuccess('');

    const recordsToPayload = studentsOfSelectedGrade.map(st => {
      const status = tempStatuses[st.id] || 'present'; // Default present if not marked
      return {
        studentId: st.id,
        studentName: st.name,
        grade: st.grade || selectedGrade,
        status,
        date: new Date().toLocaleDateString('fa-IR'),
        markedBy: currentUser.name
      };
    });

    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records: recordsToPayload })
      });
      const data = await res.json();
      if (data.success) {
        setAttendanceList(data.attendance);
        setAttendanceSuccess(`لیست حضور و غیاب دانش‌آموزان پایه ${selectedGrade} با موفقیت در سرور با تاریخ امروز ثبت گردید.`);
        setTimeout(() => setAttendanceSuccess(''), 4500);
      }
    } catch (err) {
      console.error("Error saving attendance", err);
    } finally {
      setIsSavingAttendance(false);
    }
  };

  // List of students from the complete users prop
  const studentsOfSelectedGrade = users.filter(usr => usr.role === 'student' && usr.grade === selectedGrade);

  // For students: calculate their personalized stats based on total logged attendance DB
  const myAttendanceRecords = attendanceList.filter(rec => rec.studentId === currentUser.id);
  const myPresents = myAttendanceRecords.filter(r => r.status === 'present').length;
  const myAbsents = myAttendanceRecords.filter(r => r.status === 'absent').length;
  const myLates = myAttendanceRecords.filter(r => r.status === 'late').length;
  const totalDays = myAttendanceRecords.length;
  const attendanceRate = totalDays > 0 ? Math.round((myPresents / totalDays) * 100) : 100;

  return (
    <div className="space-y-8 text-right" dir="rtl">
      
      {/* Visual Header Banner - Glassmorphism TV Lounge style */}
      <div className="bg-slate-900 border border-slate-800 text-white rounded-3xl p-6 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-pink-500/10 rounded-full blur-2xl -ml-20 -mb-20 pointer-events-none" />
        
        <div className="relative z-15 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-cyan-950 to-slate-850 border border-cyan-800/40 rounded-full text-cyan-400 text-[10px] font-bold">
              <Tv className="w-3.5 h-3.5 animate-pulse" />
              برد آنلاین ارتباط کادر مدرسه و دانش‌آموزان
            </div>
            <h1 className="text-xl font-black text-gray-100 flex items-center gap-2">
              سالن همایش مجازی و اعلان‌های صفی
            </h1>
            <p className="text-xs text-gray-400 font-sans leading-relaxed max-w-2xl">
              در این فضا می‌توانید اطلاعیه‌های صادر شده از طرف مدیریت گرامی را رصد نموده و در درگاه هوشمند حضور و غیاب انضباطی شرکت نمایید.
            </p>
          </div>
          
          <div className="flex gap-3 bg-slate-950/60 border border-slate-800 rounded-2xl p-3 text-center shrink-0">
            <div>
              <span className="text-[9px] text-gray-500 block">تاریخ بورد</span>
              <strong className="text-xs text-cyan-400 block mt-0.5 font-mono">{new Date().toLocaleDateString('fa-IR')}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* RIGHT COLUMN: SMART ANNOUNCEMENTS BULLETINS (8 Units) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-955 rounded-3xl border border-slate-800/80 p-6 shadow-xl relative text-right">
            
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-6">
              <h3 className="font-extrabold text-xs text-cyan-400 flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-pink-550 animate-bounce" />
                تابلوی اعلانات هوشمند مدیر مدرسه (Smart Board)
              </h3>
              <span className="text-[10px] text-gray-500 font-sans">تعداد: {announcements.length} اطلاعیه</span>
            </div>

            {/* If manager/principal logged in, show add form */}
            {isManager && (
              <form onSubmit={handleCreateAnnouncement} className="bg-slate-900 border border-slate-800/70 rounded-2.5xl p-5 mb-6 space-y-4">
                <span className="text-[10px] bg-cyan-950/60 border border-cyan-800/40 text-cyan-350 px-3 py-1 rounded-md font-bold inline-block">
                  ✍️ کارتابل نگارش ابلاغیه جدید دبیرستان
                </span>
                
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-8">
                    <label className="block text-[10px] font-extrabold text-slate-400 mb-1.5">موضوع / عنوان اطلاعیه:</label>
                    <input 
                      type="text"
                      value={annTitle}
                      onChange={(e) => setAnnTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 font-bold focus:border-cyan-500/50 focus:outline-hidden"
                      placeholder="مثال: لغو کلاس ادبیات چهارشنبه به علت مسابقات دوندگی"
                    />
                  </div>
                  
                  <div className="md:col-span-4">
                    <label className="block text-[10px] font-extrabold text-slate-400 mb-1.5">اهمیت ابلاغیه:</label>
                    <select 
                      value={annImportance}
                      onChange={(e) => setAnnImportance(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 font-bold focus:border-cyan-500 focus:outline-hidden"
                    >
                      <option value="normal">🟢 عادی کلاسی</option>
                      <option value="urgent">🔴 فوری و اضطراری</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 mb-1.5">متن تفصیلی اطلاعیه:</label>
                  <textarea 
                    value={annText}
                    onChange={(e) => setAnnText(e.target.value)}
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 font-bold focus:border-cyan-500/50 focus:outline-hidden leading-relaxed"
                    placeholder="جرئیات کامل، ساعت برگزاری، و الزامات دانش‌آموزان در این امتحان را مرقوم بفرمایید..."
                  />
                </div>

                {annError && (
                  <p className="text-[11px] text-pink-400 bg-pink-950/20 border border-pink-900/40 p-2.5 rounded-lg">{annError}</p>
                )}
                {annSuccess && (
                  <p className="text-[11px] text-emerald-400 bg-emerald-950/20 border border-emerald-900/40 p-2.5 rounded-lg">{annSuccess}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitAnnLoading}
                  className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-teal-650 hover:from-cyan-500 hover:to-teal-550 text-white rounded-xl text-xs font-black shadow-md cursor-pointer flex items-center gap-1.5 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSubmitAnnLoading ? 'در حال انتشار ابلاغیه...' : 'پین کردن بر روی برد هوشمند مدرسه'}
                </button>
              </form>
            )}

            {/* List of active bulletins inside board */}
            <div className="space-y-4">
              <AnimatePresence>
                {announcements.map((ann) => (
                  <motion.div
                    key={ann.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`p-5 rounded-2.5xl text-right relative overflow-hidden transition-all ${
                      ann.importance === 'urgent' 
                        ? 'bg-red-950/15 border border-red-900/40 shadow-[0_0_15px_rgba(239,68,68,0.05)]' 
                        : 'bg-slate-900 border border-slate-800 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 flex-wrap border-b border-slate-850/50 pb-3 mb-3.5">
                      <div className="flex items-center gap-2">
                        {ann.importance === 'urgent' ? (
                          <span className="flex items-center gap-1 px-2.5 py-0.5 bg-red-900/50 border border-red-700/40 rounded-full text-red-400 text-[9.5px] font-black animate-pulse">
                            <BadgeAlert className="w-3 h-3 text-red-400" />
                            فوری و کلیدی
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 px-2.5 py-0.5 bg-cyan-900/30 border border-cyan-800/40 rounded-full text-cyan-300 text-[9.5px] font-black">
                            <Bell className="w-3 h-3 text-cyan-400" />
                            اطلاعیه عمومی
                          </span>
                        )}
                        <h4 className="font-extrabold text-xs text-gray-200">{ann.title}</h4>
                      </div>

                      <div className="flex items-center gap-2 text-[10px] text-gray-500 font-mono">
                        <Clock className="w-3 h-3 text-gray-500" />
                        <span>{ann.date}</span>
                      </div>
                    </div>

                    <p className="text-xs text-gray-300 leading-relaxed font-sans font-medium whitespace-pre-wrap">
                      {ann.text}
                    </p>

                    <div className="mt-4 pt-2.5 border-t border-slate-850/50 flex justify-between items-center text-[10px] text-gray-500">
                      <span>صادرکننده: <strong className="text-gray-300">{ann.authorName}</strong></span>
                      <span className="italic font-sans">دبیرستان راهنمایی صفی</span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {announcements.length === 0 && (
                <div className="text-center py-12 text-gray-500 border border-dashed border-slate-800 rounded-2.5xl space-y-2">
                  <Megaphone className="w-8 h-8 text-slate-700 mx-auto" />
                  <p className="text-xs font-bold font-sans">هیچ اطلاعیه فعالی بر روی تابلو ثبت نگردیده است.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* LEFT COLUMN: SCHOOL ATTENDANCE SYSTEM (5 Units) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* A: Student Attendance Tracker Block */}
          <div className="bg-white border rounded-3xl p-6 shadow-xs">
            <div className="border-b pb-4 mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-xs text-gray-800 flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-indigo-600" />
                  حضور و غیاب هوشمند دبیرستان صفی
                </h3>
                <p className="text-[10px] text-gray-400 font-sans mt-0.5 leading-relaxed">
                  {isManager 
                    ? 'ناظم گرامی، لطفاً کلاس مربوطه را انتخاب کرده و بر روی دکمه‌های وضعیت کلیک کنید.' 
                    : 'درگاه پرونده و غیبت‌های دانش‌آموز ثبت‌شده'}
                </p>
              </div>
            </div>

            {/* Display status for STUDENTS */}
            {!isManager ? (
              <div className="space-y-5 text-right font-sans">
                <div className="bg-slate-50 border rounded-2xl p-4 flex justify-between items-center">
                  <div className="space-y-1">
                    <span className="text-[9.5px] text-gray-400 font-extrabold block">کلاس تحصیلی شما</span>
                    <strong className="text-xs text-gray-800">پایه تحصیلی {currentUser.grade || '۹'} همگام</strong>
                  </div>
                  <div className="bg-indigo-50 border border-indigo-150 px-3 py-1.5 rounded-xl text-center">
                    <span className="text-[9.5px] text-indigo-500 block font-bold">میزان حضور مستمر</span>
                    <strong className="text-sm font-black text-indigo-700 font-mono">{attendanceRate}٪</strong>
                  </div>
                </div>

                {/* Score indicators */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3 text-center">
                    <span className="text-[9.5px] text-emerald-600 block font-bold">حاضر</span>
                    <strong className="text-lg font-mono font-black text-emerald-700 mt-1 block">{myPresents} روز</strong>
                  </div>
                  <div className="bg-red-50 border border-red-100 rounded-2xl p-3 text-center">
                    <span className="text-[9.5px] text-red-600 block font-bold">غایب غیرموجه</span>
                    <strong className="text-lg font-mono font-black text-red-700 mt-1 block">{myAbsents} روز</strong>
                  </div>
                  <div className="bg-yellow-50 border border-yellow-100 rounded-1.5xl p-3 text-center">
                    <span className="text-[9.5px] text-yellow-600 block font-bold">تأخیر کلاسی</span>
                    <strong className="text-lg font-mono font-black text-yellow-650 mt-1 block">{myLates} روز</strong>
                  </div>
                </div>

                {/* Attendance detailed list */}
                <div className="space-y-2.5 pt-2">
                  <h4 className="text-[10px] font-black text-gray-500">تاریخچه حضور و غیاب کلاسی شما:</h4>
                  <div className="max-h-56 overflow-y-auto space-y-2 pr-0.5 custom-scrollbar">
                    {myAttendanceRecords.map((item) => (
                      <div key={item.id} className="bg-slate-50/50 border rounded-xl p-3 flex justify-between items-center text-xs">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          <span className="font-mono text-gray-700">{item.date}</span>
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                          {item.status === 'present' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-black">
                              <Check className="w-3 h-3 text-emerald-700" /> حاضر در کلاس
                            </span>
                          )}
                          {item.status === 'absent' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-100 text-red-700 rounded-full text-[10px] font-black">
                              <X className="w-3 h-3 text-red-700" /> غیبت کلاسی
                            </span>
                          )}
                          {item.status === 'late' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-yellow-100 text-yellow-700 rounded-full text-[10px] font-black">
                              <Clock className="w-3 h-3 text-yellow-700" /> با تأخیر
                            </span>
                          )}
                          <span className="text-[9px] text-gray-400">توسط {item.markedBy}</span>
                        </div>
                      </div>
                    ))}

                    {myAttendanceRecords.length === 0 && (
                      <p className="text-center py-8 text-gray-400 text-[11px] leading-relaxed">
                        هنوز رکوردی بر حضور یا غیاب شما ثبت نشده است. ناظم به زودی وضعیت حضور شما در امتحانات را پین خواهد کرد.
                      </p>
                    )}
                  </div>
                </div>

                {attendanceRate >= 90 && (
                  <div className="bg-indigo-50/50 border border-dashed rounded-2xl p-4 flex gap-3 items-center">
                    <div className="w-10 h-10 bg-amber-50 rounded-full border flex items-center justify-center text-amber-500 shrink-0">
                      <Award className="w-5.5 h-5.5" />
                    </div>
                    <div className="space-y-0.5">
                      <strong className="text-[11px] text-indigo-900 block font-black">انضباط شایسته دریافت نمره ۲۰!</strong>
                      <span className="text-[10px] text-indigo-600 block">شما راندمان حضور ممتاز در تمامی روزهای کلاسی صفی دارید.</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              // Display interactive list for TEACHERS / MANAGERS
              <div className="space-y-4">
                
                {/* Selector for grade bases */}
                <div className="flex gap-2">
                  {(['7', '8', '9'] as const).map((gr) => (
                    <button
                      key={gr}
                      type="button"
                      onClick={() => {
                        setSelectedGrade(gr);
                        setTempStatuses({}); // Reset state transitions when switching
                      }}
                      className={`flex-1 py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${
                        selectedGrade === gr 
                          ? 'bg-indigo-650 hover:bg-indigo-700 text-white shadow-xs' 
                          : 'bg-slate-100 text-gray-500 hover:bg-slate-200'
                      }`}
                    >
                      پایه {gr === '7' ? 'هفتم' : gr === '8' ? 'هشتم' : 'نهم'}
                    </button>
                  ))}
                </div>

                <div className="bg-amber-50 border border-amber-100 text-amber-800 text-[10.5px] p-3 rounded-xl leading-relaxed space-y-1">
                  <strong>📌 راهنما برای ناظر کلاسی:</strong>
                  <p>تغییرات وضعیت‌ها مستقیماً با رنگ‌ها مشخص شده است. برای پین و ذخیره در دیتابیس پشتیبان، در پایان دکمه شیک آبی را کلیک فرمایید.</p>
                </div>

                {/* Grid List of students */}
                <div className="max-h-96 overflow-y-auto space-y-3 pr-0.5 custom-scrollbar font-sans text-xs pt-1">
                  {studentsOfSelectedGrade.map((student) => {
                    const status = tempStatuses[student.id] || 'present'; // default present
                    
                    return (
                      <div key={student.id} className="p-3 border rounded-2xl bg-slate-50/50 hover:bg-slate-50 flex items-center justify-between gap-4">
                        <div className="space-y-0.5">
                          <strong className="text-gray-800 font-black">{student.name}</strong>
                          <span className="block text-[9.5px] text-gray-400">گذرواژه اصلی: {student.username}</span>
                        </div>

                        {/* Interactive Status buttons */}
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleMarkLocalStatus(student.id, 'present')}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                              status === 'present' 
                                ? 'bg-emerald-600 text-white font-extrabold shadow-2xs' 
                                : 'bg-slate-100 hover:bg-slate-200 text-gray-500'
                            }`}
                          >
                            حاضر
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => handleMarkLocalStatus(student.id, 'absent')}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                              status === 'absent' 
                                ? 'bg-rose-600 text-white font-extrabold shadow-2xs' 
                                : 'bg-slate-100 hover:bg-slate-200 text-gray-500'
                            }`}
                          >
                            غایب
                          </button>

                          <button
                            type="button"
                            onClick={() => handleMarkLocalStatus(student.id, 'late')}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                              status === 'late' 
                                ? 'bg-amber-500 text-white font-extrabold shadow-2xs' 
                                : 'bg-slate-100 hover:bg-slate-200 text-gray-500'
                            }`}
                          >
                            تأخیر
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {studentsOfSelectedGrade.length === 0 && (
                    <div className="text-center py-10 text-gray-400 text-xs">
                      هیچ کاربری با ردیف نقش کلاسی «دانش‌آموز» در پایه تحصیلی {selectedGrade} روی پورتال تعریف نشده است.
                    </div>
                  )}
                </div>

                {attendanceSuccess && (
                  <div className="text-[11px] bg-emerald-50 text-emerald-800 p-3 rounded-xl border border-emerald-100 font-bold leading-relaxed">
                    {attendanceSuccess}
                  </div>
                )}

                {studentsOfSelectedGrade.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSaveAttendanceToServer}
                    disabled={isSavingAttendance}
                    className="w-full py-3 bg-indigo-650 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center justify-center gap-1.5"
                  >
                    <UserCheck className="w-4.5 h-4.5" />
                    {isSavingAttendance ? 'درحال ثبت نهایی...' : `ثبت نهایی لیست حضور غیاب پایه ${selectedGrade}`}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
