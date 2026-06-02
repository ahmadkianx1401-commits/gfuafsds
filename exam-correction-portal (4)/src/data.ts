/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Exam, SystemConfig, UserAccount, Assignment } from './types';

export const DEFAULT_CONFIG: SystemConfig = {
  adminPasscode: 'ahmadkianx1401',
  principalPasscode: '999888',
  deepseekKeys: [
    'sk-b373227c1d1f4716a1d93c1b42cd315c', // DeepSeek Key 1
    'sk-37fc58617e9a4d5ea42aa39a3cc5a22e', // DeepSeek Key 2
    'sk-cca5f4f6d3564de3b0776ac5413d374d', // DeepSeek Key 3
    'sk-ad57e86749b94e4aafc7d21ed4766182', // DeepSeek Key 4
    'sk-de0937a0642445038a8f192b49e5d4cb'  // Seed key 5
  ],
  activeKeyIndex: 0,
  allowedPasscodeMin: 1000,
  allowedPasscodeMax: 9999
};

export const INITIAL_USERS: UserAccount[] = [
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
  },
  // Default Seed Students (Grades matched to passcode prefixes: 7, 8, 9)
  {
    id: 'student-701',
    username: '7001',
    name: 'امیرعلی کریمی',
    role: 'student',
    grade: '7',
    passwordHistory: []
  },
  {
    id: 'student-801',
    username: '8001',
    name: 'بردیا علوی',
    role: 'student',
    grade: '8',
    passwordHistory: []
  },
  {
    id: 'student-901',
    username: '9001',
    name: 'کیان حسینی نسب',
    role: 'student',
    grade: '9',
    passwordHistory: []
  }
];

export const INITIAL_EXAMS: Exam[] = [
  {
    id: 'exam-1',
    name: 'آزمون ادبیات فارسی نوبت اول',
    description: 'سنجش خلاق واژگان، آرایه‌ها، مفاهیم عرفانی بهارستان جامی و سبک‌شناسی ادبی',
    courseSubject: 'ادبیات',
    targetGrade: '8',
    timeLimit: 30, // 30 minutes
    createdDate: '1405/03/10',
    theme: 'persian',
    status: 'pending',
    teacherName: 'خانم بهرامی (ادبیات)',
    questions: [
      { id: 'q1', text: 'عبارت صحیح و غلط را مشخص کنید: بهارستان اثری از جامی شاعر نامدار ایرانی است.', type: 'essay' },
      { id: 'q2', text: 'معنی واژگان مقابل را بنویسید: نستوه، مرشد، استعداد', type: 'essay' },
      { id: 'q3', text: 'بیت مقابل را معنی کنید: «ماه برق کوچکی از تاج او / هر ستاره پولکی از تاج او»', type: 'essay' },
      {
        id: 'q4',
        text: 'کدام کتاب نمونه‌ای برجسته در قالب "مثنوی" حماسی است؟',
        type: 'multiple-choice',
        options: ['شاهنامه فردوسی', 'گلستان سعدی', 'دیوان حافظ', 'بهارستان جامی'],
        correctOption: 0
      }
    ],
    submissions: [
      {
        id: 'sub-1',
        studentId: 'student-801',
        studentName: 'بردیا علوی',
        grade: '8',
        answers: {
          q1: 'صحیح است. بهارستان جامی کتاب معروفی است.',
          q2: 'نستوه: خستگی‌ناپذیر | مرشد: راهنما و پیر | استعداد: توانایی سرشتی',
          q3: 'آسمان و تمام ستاره‌ها و ماه مانند تزیینات کوچکی بر روی عظمت خداوند هستند.',
          q4: '0'
        },
        status: 'graded',
        finalGrade: 19.5,
        submittedAt: '1405/03/11 10:15',
        isLockedOut: false,
        timeSpentSeconds: 1205,
        gradedBy: 'خانم بهرامی (ادبیات)',
        isCorrect: { q1: true, q2: true, q3: true, q4: true },
        scores: { q1: 5, q2: 5, q3: 5, q4: 4.5 },
        explanations: {
          q1: 'احسنت! کاملاً درست است.',
          q2: 'ترجمه و واژه‌شناسی عالی و بی نقص بود.',
          q3: 'تفسیر بسیار شاعرانه و درستی ارائه دادید.',
          q4: 'آفرین! انتخاب اول صحیح بود.'
        }
      }
    ]
  },
  {
    id: 'exam-2',
    name: 'آزمون ریاضیات مستمر ترم دوم',
    description: 'مباحث اتحادها، جبر، عبارات رادیکالی، جذرها و فرجه‌های پایه نهم متوسطه',
    courseSubject: 'ریاضی',
    targetGrade: '9',
    timeLimit: 45,
    createdDate: '1405/03/12',
    theme: 'math',
    status: 'graded',
    teacherName: 'آقای صبوری (ریاضی)',
    questions: [
      { id: 'q1', text: 'تعریف خط مماس بر دایره چیست و رابطه آن با شعاع دایره در نقطه تماس را شرح دهید.', type: 'essay' },
      { id: 'q2', text: 'ساده شده رادیکال جذر ۲۴ را محاسبه کرده و مقدار تقریبی آن را بنویسید.', type: 'essay' },
      {
        id: 'q3',
        text: 'معکوس عدد صفر (0) کدام است؟',
        type: 'multiple-choice',
        options: ['یک (1)', 'منفی یک (-1)', 'خود صفر', 'تعریف نشده است'],
        correctOption: 3
      }
    ],
    submissions: [
      {
        id: 'sub-2',
        studentId: 'student-901',
        studentName: 'کیان حسینی نسب',
        grade: '9',
        answers: {
          q1: 'خطی است که فقط و فقط در یک نقطه با دایره برخورد دارد و در همان نقطه بر شعاع عمود است.',
          q2: 'رادیکال ۲۴ برابر با ۲ رادیکال ۶ است.',
          q3: '3'
        },
        status: 'graded',
        finalGrade: 18.0,
        submittedAt: '1405/03/13 14:22',
        isLockedOut: false,
        timeSpentSeconds: 1540,
        gradedBy: 'آقای صبوری (ریاضی)',
        isCorrect: { q1: true, q2: true, q3: true },
        scores: { q1: 6, q2: 6, q3: 6 },
        explanations: {
          q1: 'بسیار تئوری دقیقی نوشتید.',
          q2: 'محاسبه ریاضی صحیح است.',
          q3: 'صفر معکوس‌پذیر نیست و تعریف نشده است. عالی‌ست.'
        }
      }
    ]
  },
  {
    id: 'exam-3',
    name: 'آزمون زیست‌شناسی و علوم تجربی',
    description: 'پتانسیل هیدروژن، جدول تناوبی عناصر و ساختار سلول‌های جانوری و گیاهی',
    courseSubject: 'علوم',
    targetGrade: '7',
    timeLimit: 25,
    createdDate: '1405/03/15',
    theme: 'science',
    status: 'pending',
    teacherName: 'آقای صالحی (علوم)',
    questions: [
      { id: 'q1', text: 'وظیفه و رسالت میتوکندری در سلول‌های زنده جانوری را بنویسید.', type: 'essay' },
      {
        id: 'q2',
        text: 'کدام گزینه اندامک اصلی برای ساخت پروتئین در سلول است؟',
        type: 'multiple-choice',
        options: ['میتوکندری', 'ریبوزوم', 'هسته', 'واکوئل'],
        correctOption: 1
      }
    ],
    submissions: []
  }
];

export function getSystemConfig(): SystemConfig {
  const stored = localStorage.getItem('exam_portal_config_v2');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      const keys = parsed.deepseekKeys || [];
      const hasAnyNewKey = keys.some((k: string) => 
        k === 'sk-b373227c1d1f4716a1d93c1b42cd315c' || 
        k === 'sk-37fc58617e9a4d5ea42aa39a3cc5a22e' || 
        k === 'sk-cca5f4f6d3564de3b0776ac5413d374d' || 
        k === 'sk-ad57e86749b94e4aafc7d21ed4766182'
      );
      if (!hasAnyNewKey) {
        parsed.deepseekKeys = DEFAULT_CONFIG.deepseekKeys;
        localStorage.setItem('exam_portal_config_v2', JSON.stringify(parsed));
      }
      return parsed;
    } catch (e) {
      return DEFAULT_CONFIG;
    }
  }
  return DEFAULT_CONFIG;
}

export function saveSystemConfig(config: SystemConfig) {
  localStorage.setItem('exam_portal_config_v2', JSON.stringify(config));
}

export function getUsers(): UserAccount[] {
  const stored = localStorage.getItem('exam_portal_users_v2');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return INITIAL_USERS;
    }
  }
  localStorage.setItem('exam_portal_users_v2', JSON.stringify(INITIAL_USERS));
  return INITIAL_USERS;
}

export function saveUsers(users: UserAccount[]) {
  localStorage.setItem('exam_portal_users_v2', JSON.stringify(users));
}

export function getExams(): Exam[] {
  const stored = localStorage.getItem('exam_portal_exams_v2');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return INITIAL_EXAMS;
    }
  }
  localStorage.setItem('exam_portal_exams_v2', JSON.stringify(INITIAL_EXAMS));
  return INITIAL_EXAMS;
}

export function saveExams(exams: Exam[]) {
  localStorage.setItem('exam_portal_exams_v2', JSON.stringify(exams));
}

export function getAssignments(): Assignment[] {
  const stored = localStorage.getItem('exam_portal_assignments_v2');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return [];
    }
  }
  return [];
}

export function saveAssignments(assignments: Assignment[]) {
  localStorage.setItem('exam_portal_assignments_v2', JSON.stringify(assignments));
}
