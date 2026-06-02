/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ClipboardList, Plus, Calendar, FileText, CheckCircle, 
  AlertCircle, Trash2, Send, MessageSquare, Shield, Award, 
  ChevronLeft, Library, UserCheck, CloudUpload, Clock, Sparkles
} from 'lucide-react';
import { Assignment, AssignmentSubmission, UserAccount } from '../types';
import { getAssignments, saveAssignments, getUsers } from '../data';
import { recordAccessLog } from '../tracker';

interface AssignmentsViewProps {
  currentUser: UserAccount;
  onLogUpdated?: () => void;
}

export default function AssignmentsView({ currentUser, onLogUpdated }: AssignmentsViewProps) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [activeTab, setActiveTab] = useState<'list' | 'create' | 'review'>('list');
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  
  // Create New Assignment form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [courseSubject, setCourseSubject] = useState<'علوم' | 'ریاضی' | 'ادبیات' | 'عمومی'>('ریاضی');
  const [targetGrade, setTargetGrade] = useState<'7' | '8' | '9'>('7');
  const [successMsg, setSuccessMsg] = useState('');

  // Student response submission form state
  const [studentResponseText, setStudentResponseText] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Teacher feedback scoring form state
  const [feedbackText, setFeedbackText] = useState('');
  const [studentScore, setStudentScore] = useState<string>('20');
  const [saveGradingSuccess, setSaveGradingSuccess] = useState('');

  // Load assignments
  useEffect(() => {
    setAssignments(getAssignments());
  }, []);

  const handleSaveAssignments = (newAssignments: Assignment[]) => {
    setAssignments(newAssignments);
    saveAssignments(newAssignments);
  };

  const isTeacher = currentUser.role === 'teacher';
  const isPrincipal = currentUser.role === 'principal';
  const isAdmin = currentUser.role === 'admin';
  const isStudent = currentUser.role === 'student';
  const canModify = isTeacher || isPrincipal; // Administrators supervise/监察, they don't necessarily author course assignments

  // Create new academic assignment
  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !deadline.trim()) return;

    const newAssignment: Assignment = {
      id: `assign-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      deadline: deadline.trim(),
      courseSubject,
      targetGrade,
      createdAt: new Date().toLocaleDateString('fa-IR'),
      creatorName: currentUser.name,
      submissions: []
    };

    const updated = [newAssignment, ...assignments];
    handleSaveAssignments(updated);
    
    // Log this action
    recordAccessLog(
      currentUser.name,
      currentUser.role,
      'assignment_created',
      `ایجاد تکلیف خانگی جدید: [${courseSubject} پایه ${targetGrade}] تحت عنوانِ "${title}"`
    );
    if (onLogUpdated) onLogUpdated();

    setTitle('');
    setDescription('');
    setDeadline('');
    setSuccessMsg('✓ تکلیف جدید با موفقیت ثبت و به پورتال کلاس ابلاغ گردید.');
    setTimeout(() => {
      setSuccessMsg('');
      setActiveTab('list');
    }, 2500);
  };

  // Student submits homework assignment response
  const handleStudentSubmit = (assignmentId: string) => {
    if (!studentResponseText.trim()) {
      alert('بیانیه پاسخ نمی‌تواند کاملاً خالی باشد.');
      return;
    }

    const updated = assignments.map(as => {
      if (as.id === assignmentId) {
        const alreadySubmitted = as.submissions.some(s => s.studentId === currentUser.id);
        if (alreadySubmitted) return as;

        const submission: AssignmentSubmission = {
          id: `submit-${Date.now()}`,
          studentId: currentUser.id,
          studentName: currentUser.name,
          studentGrade: currentUser.grade || '7',
          submittedText: studentResponseText.trim(),
          submittedAt: new Date().toLocaleDateString('fa-IR') + ' - ' + new Date().toLocaleTimeString('fa-IR'),
          attachmentName: attachmentName || undefined,
          status: 'pending'
        };

        return {
          ...as,
          submissions: [...as.submissions, submission]
        };
      }
      return as;
    });

    handleSaveAssignments(updated);
    recordAccessLog(
      currentUser.name,
      currentUser.role,
      'assignment_submitted',
      `ارسال پاسخ تکلیف توسط محصل پایه ${currentUser.grade} برای مبحثِ "${selectedAssignment?.title}"`
    );
    if (onLogUpdated) onLogUpdated();

    // Clear submission inputs
    setStudentResponseText('');
    setAttachmentName('');
    
    // Update active view
    const refetched = updated.find(as => as.id === assignmentId);
    if (refetched) setSelectedAssignment(refetched);

    alert('✓ تکلیف شریف شما در مخزن کلاس ثبت گردید و در صف ممیزی مربیان قرار گرفت.');
  };

  // Simulated file attachment upload
  const handleSimulatedUpload = () => {
    setIsUploading(true);
    setTimeout(() => {
      const mockFiles = ['پاسخ_نامه_تشریحی.pdf', 'حل_المسائل_علوم_زیست.docx', 'دست_نویس_اتحاد_جبر.png', 'تحلیل_متون_بهارستان.pdf'];
      const randomFile = mockFiles[Math.floor(Math.random() * mockFiles.length)];
      setAttachmentName(randomFile);
      setIsUploading(false);
    }, 1200);
  };

  // Teacher evaluates/grades student homework submission
  const handleReviewSubmission = (assignmentId: string, submissionId: string) => {
    const scoreVal = parseFloat(studentScore);
    if (isNaN(scoreVal) || scoreVal < 0 || scoreVal > 20) {
      alert('نمره انتخابی باید بین محدوده ۰ تا ۲۰ باشد.');
      return;
    }

    const updated = assignments.map(as => {
      if (as.id === assignmentId) {
        const subs = as.submissions.map(sub => {
          if (sub.id === submissionId) {
            return {
              ...sub,
              grade: scoreVal,
              teacherFeedback: feedbackText.trim() || undefined,
              status: 'reviewed' as const
            };
          }
          return sub;
        });
        return { ...as, submissions: subs };
      }
      return as;
    });

    handleSaveAssignments(updated);
    recordAccessLog(
      currentUser.name,
      currentUser.role,
      'assignment_graded',
      `تصحیح و ثبت نمره تکلیف دانش‌آموز توسط مربی: نمره ${scoreVal} نهایی شد.`
    );
    if (onLogUpdated) onLogUpdated();

    setFeedbackText('');
    setSaveGradingSuccess('✓ ارزشیابی ثبت و نمره تکلیف محصل با موفقیت قفل گردید.');
    setTimeout(() => setSaveGradingSuccess(''), 3000);

    // Sync selected screen details
    const refetchedAssign = updated.find(as => as.id === assignmentId);
    if (refetchedAssign) setSelectedAssignment(refetchedAssign);
  };

  // Admin/Teacher can delete an assignment
  const handleDeleteAssignment = (id: string, name: string) => {
    if (!window.confirm(`⚠️ آیا مطمئن هستید که می‌خواهید تکلیف "${name}" را حذف نمایید؟`)) {
      return;
    }

    const updated = assignments.filter(as => as.id !== id);
    handleSaveAssignments(updated);
    
    recordAccessLog(
      currentUser.name,
      currentUser.role,
      'user_deleted', // using standard general deleted state
      `حذف تکلیف خانگی "${name}" از پنل نظارتی عمومی`
    );
    if (onLogUpdated) onLogUpdated();

    if (selectedAssignment?.id === id) {
      setSelectedAssignment(null);
    }
  };

  // Filter listings based on user authorization class
  const filteredAssignments = assignments.filter(as => {
    if (isStudent) {
      return as.targetGrade === currentUser.grade;
    }
    return true; // Admin, Principal and Teachers can see all assignments
  });

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Upper Title Ribbon */}
      <div className="bg-white border text-slate-800 rounded-3xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] bg-indigo-50 border border-indigo-150 px-3 py-1 rounded-full text-indigo-700 font-extrabold flex items-center gap-1.5 w-fit">
            <ClipboardList className="w-4 h-4" />
            سیستم پیشرفته مشق شبانه و تکالیف کلاسی صفی
          </span>
          <h2 className="text-sm font-black text-gray-800 mt-2.5 font-sans">
            تکالیف درسی و ارزشیابی مستمر متوسطه اول
          </h2>
          <p className="text-[11px] text-gray-400 font-medium">
            ارسال صورت مشق توسط مربیان و مدیران، ارائه پاسخ‌برگ تصویری محصلین، و بازخورد کیفی متقابل دبیرخانه
          </p>
        </div>

        {/* Action controls */}
        <div className="flex gap-2">
          {canModify && (
            <button
              onClick={() => {
                setActiveTab(activeTab === 'create' ? 'list' : 'create');
                setSelectedAssignment(null);
              }}
              className="px-4 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              {activeTab === 'create' ? 'بازگشت به تکالیف' : 'تعریف تکلیف جدید'}
            </button>
          )}
          <button
            onClick={() => {
              setActiveTab('list');
              setSelectedAssignment(null);
            }}
            className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 border text-slate-700 rounded-xl text-xs font-black cursor-pointer transition-all"
          >
            لیست کل تکالیف ({filteredAssignments.length})
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        
        {/* =========================================
            VIEW 1: FORM TO CREATE NEW ASSIGNMENT 
           ========================================= */}
        {activeTab === 'create' && canModify && (
          <motion.div
            key="create-assignment"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="max-w-2xl mx-auto bg-white border rounded-3xl p-6.5 space-y-5"
          >
            <div className="border-b pb-3">
              <h3 className="font-extrabold text-xs text-gray-800">فرم صدور و ارسال تکلیف کلاسی متوسطه اول</h3>
              <p className="text-[10.5px] text-gray-400 mt-0.5">صورت مسئله، مهلت مقرر و پایه تحصیلی را معین فرمایید.</p>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-4 text-right">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 mb-1.5">عنوان شیوا تکلیف:</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="مثال: تکالیف هفته دوم فصل عبارات جبری"
                    className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs font-bold text-gray-800 focus:bg-white focus:ring-1 focus:ring-indigo-650"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-500 mb-1.5">مهلت ارسال (تاریخ شمسی):</label>
                  <input
                    type="text"
                    required
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    placeholder="مثال: ۱۴۰۵/۰۳/۲۰"
                    className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs font-mono font-bold text-gray-800 focus:bg-white focus:ring-1 focus:ring-indigo-650"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-500 mb-1.5">درس مربوطه:</label>
                  <select
                    value={courseSubject}
                    onChange={(e) => setCourseSubject(e.target.value as any)}
                    className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs font-bold text-gray-850 cursor-pointer focus:bg-white focus:ring-1 focus:ring-indigo-650"
                  >
                    <option value="ریاضی">ریاضی</option>
                    <option value="علوم">علوم تجربی</option>
                    <option value="ادبیات">ادبیات فارسی</option>
                    <option value="عمومی">عمومی / متفرقه</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-500 mb-1.5">مخاطبین پایه تحصیلی:</label>
                  <select
                    value={targetGrade}
                    onChange={(e) => setTargetGrade(e.target.value as any)}
                    className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs font-bold text-gray-850 cursor-pointer focus:bg-white focus:ring-1 focus:ring-indigo-650"
                  >
                    <option value="7">پایه هفتم هفتم متوسطه د.اول</option>
                    <option value="8">پایه هشتم هشتم متوسطه د.اول</option>
                    <option value="9">پایه نهم نهم متوسطه د.اول</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-500 mb-1.5">شرح مشق، مسائل مرجع و دستورالعمل امتحان کلاسی:</label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="سربرگ و پیوند تمرینات از کتاب درسی شریف را وارد نمایید. به عنوان مثال: ممیزی صفحه ۳۱ الی ۳۵ تمرینات ۱ و ۵ آگاهانه حل شود..."
                  className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs font-medium text-gray-800 focus:bg-white focus:ring-1 focus:ring-indigo-650 leading-relaxed"
                />
              </div>

              {successMsg && (
                <div className="text-[11px] bg-emerald-50 text-emerald-800 p-3 rounded-xl border border-emerald-150">
                  {successMsg}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-indigo-650 hover:bg-indigo-750 text-white rounded-xl text-xs font-black shadow-md cursor-pointer transition-all"
              >
                ثبت و الصاق تکلیف به کارنامه دانش‌آموزان
              </button>
            </form>
          </motion.div>
        )}

        {/* =========================================
            VIEW 2: LISTING OF ASSIGNMENTS
           ========================================= */}
        {activeTab === 'list' && !selectedAssignment && (
          <motion.div
            key="assignments-list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {filteredAssignments.map((as) => {
              const mySub = as.submissions.find(s => s.studentId === currentUser.id);
              const totalSubs = as.submissions.length;
              const pendingSubs = as.submissions.filter(s => s.status === 'pending').length;

              return (
                <div
                  key={as.id}
                  className="bg-white border border-gray-200/80 hover:border-indigo-400 rounded-3xl p-5 hover:shadow-md transition-all flex flex-col justify-between h-56 relative overflow-hidden"
                >
                  {/* Decorative tag ribbons matching subject */}
                  <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${
                    as.courseSubject === 'ریاضی' ? 'from-orange-400 to-amber-500' :
                    as.courseSubject === 'علوم' ? 'from-indigo-500 to-sky-500' : 'from-emerald-400 to-teal-500'
                  }`} />

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[9.5px] bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md font-bold font-sans border">
                        پایه {as.targetGrade}م متوسطه
                      </span>
                      <span className="text-[9.5px] text-gray-400 font-mono font-bold flex items-center gap-1">
                        <Clock className="w-3 h-3 text-red-500" />
                        تا: {as.deadline}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-slate-900 text-xs lines-clamp-1 mt-2.5">
                      {as.title}
                    </h3>
                    <p className="text-[10.5px] text-gray-500 mt-1 lines-clamp-2 leading-relaxed">
                      {as.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t mt-4 flex items-center justify-between">
                    <div>
                      {isStudent ? (
                        mySub ? (
                          mySub.status === 'reviewed' ? (
                            <span className="text-[9.5px] bg-emerald-50 text-emerald-805 px-2.5 py-1 rounded-lg border border-emerald-150 font-black">
                              نمره: {mySub.grade} / ۲۰
                            </span>
                          ) : (
                            <span className="text-[9.5px] bg-amber-50 text-amber-705 px-2.5 py-1 rounded-lg border border-amber-150 font-bold animate-pulse">
                              فرستاده شده - در انتظار تصحیح
                            </span>
                          )
                        ) : (
                          <span className="text-[9.5px] bg-rose-50 text-rose-600 px-2.5 py-1 rounded-lg border border-rose-150 font-bold">
                            ارسال نشده
                          </span>
                        )
                      ) : (
                        <span className="text-[10px] text-gray-500 font-bold font-sans">
                          {totalSubs} ارسال شده
                          {pendingSubs > 0 && (
                            <span className="text-amber-600 ml-1">({pendingSubs} منتظر نمره)</span>
                          )}
                        </span>
                      )}
                    </div>

                    <div className="flex gap-1.5">
                      {/* Delete logic for management/Admin/Principal */}
                      {(isTeacher || isPrincipal || isAdmin) && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteAssignment(as.id, as.title);
                          }}
                          className="p-1 px-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all border border-rose-200 cursor-pointer"
                          title="حذف تکلیف"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      
                      <button
                        onClick={() => setSelectedAssignment(as)}
                        className="px-3.5 py-1.5 bg-indigo-650 hover:bg-indigo-755 text-white rounded-lg text-[10.5px] font-black cursor-pointer shadow-2xs transition-all"
                      >
                        {isStudent ? (mySub ? 'مشاهده بازخورد' : 'حل تکلیف') : 'بررسی نتایج'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredAssignments.length === 0 && (
              <div className="col-span-full bg-white border p-12 text-center rounded-3xl text-gray-400 text-xs font-medium">
                هیچ برگه تکلیفی برای کلاس شما تا به این لحظه صادر نشده است.
              </div>
            )}
          </motion.div>
        )}

        {/* =========================================
            VIEW 3: ASSIGNMENT DETAIL & ACTIONS
           ========================================= */}
        {selectedAssignment && (
          <motion.div
            key="assignment-detail"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Left/Main Column - Instructions & Submissions */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Card 1: Assignment Header Information */}
              <div className="bg-white border rounded-3xl p-6.5 space-y-4">
                <div className="flex items-center justify-between border-b pb-3.5 flex-wrap gap-2">
                  <span className="bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1 rounded-full text-[10px] font-black">
                    درس تخصصی: {selectedAssignment.courseSubject}
                  </span>
                  <div className="flex gap-2">
                    <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded text-[10px] font-bold">
                      تاریخ ابلاغ: {selectedAssignment.createdAt}
                    </span>
                    <span className="bg-rose-50 border border-rose-200 text-rose-700 px-2.5 py-1 rounded text-[10px] font-bold">
                      مهلت تا: {selectedAssignment.deadline}
                    </span>
                  </div>
                </div>

                <h3 className="text-sm font-black text-slate-900 leading-snug">{selectedAssignment.title}</h3>
                <div className="text-xs text-gray-650 leading-relaxed font-medium bg-slate-50 p-4.5 rounded-2xl border border-gray-100 whitespace-pre-line">
                  {selectedAssignment.description}
                </div>
                <p className="text-[10px] text-gray-400 font-bold font-sans">ایجاد شده توسط: {selectedAssignment.creatorName}</p>
              </div>

              {/* Card 2: Student Panel: Write & Submit Response */}
              {isStudent && (
                <div className="bg-white border rounded-3xl p-6.5 space-y-4">
                  <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    <CloudUpload className="w-4 h-4 text-indigo-600" />
                    پاسخ‌برگ الکترونیکی شما
                  </h4>

                  {(() => {
                    const mySub = selectedAssignment.submissions.find(s => s.studentId === currentUser.id);
                    
                    if (mySub) {
                      return (
                        <div className="space-y-4 font-sans text-xs">
                          <div className="bg-emerald-50/20 border border-emerald-100 p-4 rounded-2xl space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] text-emerald-850 font-black">✓ تکالیف شما با موفقیت ارسال شد</span>
                              <span className="text-[9.5px] text-gray-400 font-mono">{mySub.submittedAt}</span>
                            </div>
                            <div className="text-slate-700 mt-2 p-2.5 bg-white border border-gray-100 rounded-lg">
                              {mySub.submittedText}
                            </div>
                            {mySub.attachmentName && (
                              <div className="text-[9px] bg-slate-100 text-slate-600 px-2 py-1 rounded inline-block">
                                📂 ضمیمه: {mySub.attachmentName}
                              </div>
                            )}
                          </div>

                          {/* Teacher evaluation/mark feedback */}
                          {mySub.status === 'reviewed' ? (
                            <div className="bg-indigo-50/35 border border-indigo-100 p-4.5 rounded-2xl space-y-2">
                              <h5 className="font-extrabold text-[#111827] flex items-center justify-between text-[11px]">
                                <span className="flex items-center gap-1 text-slate-800">
                                  <Award className="w-4 h-4 text-amber-500 animate-pulse" />
                                  نتیجه تصحیح دبیر کادر آموزشی:
                                </span>
                                <span className="text-indigo-950 font-black bg-indigo-100/60 px-3 py-1 rounded-xl border border-indigo-150">
                                  نمره مأخوذه: {mySub.grade} / ۲۰
                                </span>
                              </h5>
                              {mySub.teacherFeedback ? (
                                <p className="text-gray-600 leading-relaxed pt-1 flex gap-1 items-start bg-white/70 p-3 rounded-lg border border-indigo-100/40 mt-1">
                                  <MessageSquare className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                                  بازخورد معلم مربی: {mySub.teacherFeedback}
                                </p>
                              ) : (
                                <p className="text-gray-400 text-[10px] italic">هیچ بازخورد توصیفی ثبت نشده است.</p>
                              )}
                            </div>
                          ) : (
                            <p className="text-[10.5px] text-amber-600 font-bold bg-amber-50/15 p-3 rounded-xl border border-amber-200 flex items-center gap-1 w-fit">
                              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping" />
                              برگه ارسال شده است و به محض ممیزی و تصحیح توسط مربی، نمره نهایی در اینجا قفل خواهد شد.
                            </p>
                          )}
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-black text-gray-500 mb-1.5 col-span-full">پاسخ تشریحی، فرمول‌ها یا متن پاسخ‌نامه مشق:</label>
                          <textarea
                            rows={5}
                            value={studentResponseText}
                            onChange={(e) => setStudentResponseText(e.target.value)}
                            placeholder="متن کامل پاسخ خود را شرافتمندانه در این محل مرقوم فرمایید..."
                            className="w-full bg-slate-50 px-3.5 py-2.5 border rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:ring-1 focus:ring-indigo-650"
                          />
                        </div>

                        {/* Simulated attachment field */}
                        <div className="flex items-center justify-between bg-slate-50 border p-3.5 rounded-2xl">
                          <div>
                            <p className="text-[10.5px] font-black text-gray-700">ضمیمه کردن پاسخ‌نامه تصویری / عکس جزوه:</p>
                            <p className="text-[9.5px] text-gray-400 font-sans">سیستم برای تست به شما یک فایل شبیه‌سازی می‌دهد.</p>
                            {attachmentName && (
                              <p className="text-[10px] text-emerald-600 font-bold mt-1.5">
                                ✓ الصاق شد: {attachmentName}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={handleSimulatedUpload}
                            disabled={isUploading}
                            className="px-3.5 py-1.5 bg-white hover:bg-slate-100 border text-gray-600 rounded-xl text-[10px] font-extrabold cursor-pointer transition-all shrink-0"
                          >
                            {isUploading ? 'درحال بارگذاری...' : 'انتخاب تصویر تکالیف (Simulation)'}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleStudentSubmit(selectedAssignment.id)}
                          className="w-full py-3 bg-indigo-650 hover:bg-indigo-750 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer flex items-center justify-center gap-2"
                        >
                          <Send className="w-4 h-4" />
                          ارسال و مهر نهایی پاسخ‌برگ به دفتر مدرسه
                        </button>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Card 3: Teachers/Admin panel: Review & grade submissions List */}
              {!isStudent && (
                <div className="bg-white border rounded-3xl p-5 space-y-4">
                  <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5 border-b pb-2">
                    <UserCheck className="w-4.5 h-4.5 text-indigo-600" />
                    پاسخ‌برگ‌های ارسالی دانش‌آموزان ({selectedAssignment.submissions.length})
                  </h4>

                  <div className="divide-y space-y-4">
                    {selectedAssignment.submissions.map((sub) => {
                      const isGraded = sub.status === 'reviewed';

                      return (
                        <div key={sub.id} className="pt-4  first:pt-0 space-y-3 font-sans text-xs">
                          <div className="flex justify-between items-center flex-wrap gap-2">
                            <div>
                              <strong className="text-blue-900 text-xs">{sub.studentName}</strong>
                              <span className="text-[9px] bg-slate-100 border text-gray-500 px-2 py-0.5 rounded ml-2">کلاس {sub.studentGrade}</span>
                            </div>
                            <span className="text-[10px] text-gray-400 font-mono font-bold">زمان ارسال: {sub.submittedAt}</span>
                          </div>

                          <div className="p-3.5 bg-slate-55/40 text-gray-700 rounded-xl border leading-relaxed">
                            {sub.submittedText}
                          </div>

                          {sub.attachmentName && (
                            <div className="text-[9.5px] bg-slate-100 border px-2 py-1 rounded inline-block text-gray-600">
                              📂 ضمیمه دانش‌آموز: <strong className="text-indigo-900">{sub.attachmentName}</strong>
                            </div>
                          )}

                          {/* Evaluation box */}
                          <div className="bg-slate-50/50 p-4 border rounded-2xl">
                            {isGraded ? (
                              <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded text-[10px] font-black border border-emerald-200">وضعیت: تصحیح شده</span>
                                  <strong className="text-xs text-indigo-950 bg-indigo-50 border border-indigo-150 px-2.5 py-0.5 rounded">نمره: {sub.grade} از ۲۰</strong>
                                </div>
                                {sub.teacherFeedback && (
                                  <p className="text-gray-550 text-[10.5px] leading-relaxed pt-1.5 flex gap-1 items-start">
                                    <MessageSquare className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                                    بازخورد ثبت شده: {sub.teacherFeedback}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                  <span className="bg-amber-150 text-amber-800 px-2 py-0.5 rounded text-[9.5px] font-bold animate-pulse">در انتظار نمره مربی</span>
                                  <span className="text-[10.5px] text-gray-400">تصحیح سریع پاسخ محصل:</span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
                                  <div className="md:col-span-3">
                                    <input
                                      type="text"
                                      placeholder="بازخورد توصیفی (موفقیت‌آمیز، عالی، نیاز به تکرار و...)"
                                      value={feedbackText}
                                      onChange={(e) => setFeedbackText(e.target.value)}
                                      className="w-full bg-white px-3 py-1.5 border rounded-lg text-xs"
                                    />
                                  </div>
                                  <div className="flex gap-2">
                                    <input
                                      type="number"
                                      min={0}
                                      max={20}
                                      step={0.5}
                                      value={studentScore}
                                      onChange={(e) => setStudentScore(e.target.value)}
                                      className="w-16 bg-white px-2 py-1.5 border rounded-lg text-xs text-center font-bold"
                                      title="نمره از ۲۰"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleReviewSubmission(selectedAssignment.id, sub.id)}
                                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-black cursor-pointer shadow-2xs transition-all flex-1 text-center"
                                    >
                                      ردیف نمره
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {saveGradingSuccess && (
                              <div className="text-[10px] text-emerald-600 font-extrabold mt-2 text-center">
                                {saveGradingSuccess}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {selectedAssignment.submissions.length === 0 && (
                      <p className="text-gray-450 text-[11px] text-center py-6 font-medium">هیچ دانش‌آموزی تا به این لحظه پاسخی برای این تکلیف ارسال نکرده است.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Status, Metadata, Sidebar overview */}
            <div className="space-y-6">
              
              {/* Card 1: Sidebar Metadata */}
              <div className="bg-white border rounded-3xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b pb-2">
                  <Library className="w-5 h-5 text-indigo-650" />
                  <h4 className="font-extrabold text-[#111827] text-xs">خلاصه وضعیت تکالیف</h4>
                </div>

                <div className="space-y-2.5 text-xs text-gray-650 font-sans">
                  <div className="flex justify-between items-center">
                    <span>پایه مخاطب:</span>
                    <strong className="text-slate-800">کلاس {selectedAssignment.targetGrade}م متوسطه اول</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>تعداد ارسال شده:</span>
                    <strong className="text-[#0ea5e9] bg-sky-50 px-2 py-0.5 rounded text-[10px] border border-sky-100">{selectedAssignment.submissions.length} برگه</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>موعد تحویل:</span>
                    <strong className="text-rose-600 font-mono text-[10px]">{selectedAssignment.deadline}</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>صادر کننده:</span>
                    <strong className="text-slate-700 text-[10px]">{selectedAssignment.creatorName}</strong>
                  </div>
                </div>

                {isAdmin && (
                  <div className="bg-orange-50/20 border border-orange-100 p-3.5 rounded-2xl text-[9.5px] text-orange-900 leading-relaxed space-y-2 mt-4">
                    <p className="font-black flex items-center gap-1">
                      <Shield className="w-4 h-4 text-orange-650 animate-pulse" />
                      نظارت عالیه احمد کیان (ادمین):
                    </p>
                    <p>شما به عنوان مالک و ناظر کل به محتوای تکالیف و نمرات صادر شده توسط تمامی دبیران دسترسی دائم دارید.</p>
                  </div>
                )}
              </div>

              {/* Back Button */}
              <button
                onClick={() => setSelectedAssignment(null)}
                className="w-full py-3 bg-slate-50 hover:bg-slate-100 border text-slate-700 rounded-3xl text-xs font-black shadow-3xs cursor-pointer flex items-center justify-center gap-1 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
                بازگشت به لیست کل تکالیف
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
