/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Exam } from '../types';
import { motion } from 'motion/react';
import { HelpCircle, CheckCircle2, AlertCircle, FileText, Calendar, Users, GraduationCap } from 'lucide-react';

interface ExamCardProps {
  key?: string | number;
  exam: Exam;
  onClick: () => void;
}

export default function ExamCard({ exam, onClick }: ExamCardProps) {
  // Determine cute styling depending on the subject or theme
  const hasSubmissions = exam.submissions.length > 0;
  const gradedCount = exam.submissions.filter(s => s.status === 'graded').length;
  const allGraded = hasSubmissions && gradedCount === exam.submissions.length;
  
  let cardTheme = {
    bg: 'from-pink-50 to-rose-50 border-pink-100',
    iconColor: 'text-pink-600 bg-pink-100',
    tagBg: 'bg-pink-100/60 text-pink-700'
  };

  if (exam.courseSubject === 'ریاضی') {
    cardTheme = {
      bg: 'from-blue-50 to-sky-50 border-blue-105',
      iconColor: 'text-blue-600 bg-blue-100',
      tagBg: 'bg-blue-100/60 text-blue-700'
    };
  } else if (exam.courseSubject === 'علوم') {
    cardTheme = {
      bg: 'from-emerald-50 to-teal-50 border-emerald-100',
      iconColor: 'text-emerald-600 bg-emerald-100',
      tagBg: 'bg-emerald-100/60 text-emerald-700'
    };
  } else if (exam.courseSubject === 'ادبیات') {
    cardTheme = {
      bg: 'from-purple-50 to-indigo-50 border-purple-100',
      iconColor: 'text-purple-600 bg-purple-100',
      tagBg: 'bg-purple-100/60 text-purple-700'
    };
  } else {
    cardTheme = {
      bg: 'from-slate-50 to-slate-100 border-slate-200',
      iconColor: 'text-slate-600 bg-slate-200',
      tagBg: 'bg-slate-200 text-slate-705'
    };
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -3 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative cursor-pointer rounded-3xl p-6 bg-linear-to-b ${cardTheme.bg} border shadow-xs transition-all flex flex-col justify-between h-52 overflow-hidden group`}
    >
      {/* Decorative cute circle in background */}
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/30 rounded-full blur-xl group-hover:scale-125 transition-transform" />

      <div>
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-[9px] bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-full text-gray-500 flex items-center gap-1 border border-gray-100 font-mono">
            <Calendar className="w-3 h-3 text-slate-400" />
            {exam.createdDate}
          </span>
          
          <div className="flex gap-1">
            <span className={`text-[9px] px-2.5 py-0.5 rounded-full font-bold flex items-center gap-0.5 ${cardTheme.tagBg}`}>
              <GraduationCap className="w-3 h-3" />
              پایه {exam.targetGrade}م
            </span>
            {hasSubmissions ? (
              allGraded ? (
                <span className="text-[9px] bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-0.5 shadow-xs">
                  <CheckCircle2 className="w-3 h-3" />
                  همه تصحیح‌شده
                </span>
              ) : (
                <span className="text-[9px] bg-amber-100 text-amber-700 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-0.5 shadow-xs">
                  <AlertCircle className="w-3 h-3" />
                  تصحیح نشده ({exam.submissions.length - gradedCount})
                </span>
              )
            ) : (
              <span className="text-[9px] bg-slate-200 text-slate-500 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                فاقد شرکت‌کننده
              </span>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className={`p-2.5 rounded-2xl ${cardTheme.iconColor} shadow-inner shrink-0`}>
            <FileText className="w-5.5 h-5.5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-800 text-[14px] leading-relaxed group-hover:text-gray-900 transition-colors">
              آزمون {exam.name}
            </h3>
            <p className="text-[11px] text-gray-400 leading-relaxed mt-1 line-clamp-2">
              {exam.description || 'آزمون درس تخصصی و تعاملی'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-white/50 flex items-center justify-between">
        <span className="text-[10px] text-gray-450 font-bold flex items-center gap-1 font-sans">
          <Users className="w-3.5 h-3.5 text-slate-400" />
          {exam.submissions.length} پاسخبرگ تحویل شده
        </span>
        
        <span className="text-[10px] text-indigo-600 font-extrabold group-hover:translate-x-[-2px] transition-transform flex items-center gap-0.5">
          ورود به آزمون ←
        </span>
      </div>
    </motion.div>
  );
}
