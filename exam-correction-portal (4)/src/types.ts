/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Question {
  id: string;
  text: string;
  type: 'essay' | 'multiple-choice';
  options?: string[]; // For 4-choice questions
  correctOption?: number; // Index of correct option (0-3)
}

export interface StudentSubmission {
  id: string;
  studentId: string;
  studentName: string;
  grade: '7' | '8' | '9';
  answers: { [questionId: string]: string }; // Maps question ID to student's answer text or selected option index
  isCorrect?: { [questionId: string]: boolean };
  scores?: { [questionId: string]: number };
  explanations?: { [questionId: string]: string };
  status: 'pending' | 'graded';
  finalGrade?: number;
  submittedAt: string;
  isLockedOut: boolean; // True if they exited during test
  timeSpentSeconds?: number;
  gradedBy?: string; // Teacher name or "ربات هوش مصنوعی (DeepSeek)" or "ربات هوش مصنوعی (Gemini)"
}

export interface Exam {
  id: string;
  name: string; // e.g. "امتحان فیزیک نوبت اول"
  description?: string;
  courseSubject: 'علوم' | 'ریاضی' | 'ادبیات' | 'عمومی';
  targetGrade: '7' | '8' | '9';
  timeLimit: number; // in minutes
  createdDate: string;
  questions: Question[];
  submissions: StudentSubmission[];
  teacherName: string;
  theme?: 'math' | 'science' | 'persian' | 'default';
  status: 'pending' | 'graded'; // General exam level status
  antiCheatRandomizeQuestions?: boolean;
  antiCheatDisableBacktrack?: boolean;
  antiCheatLockBrowser?: boolean;
  startDate?: string;
  endDate?: string;
  autoExtendMinutes?: number;
}

export interface UserAccount {
  id: string;
  username: string; // Passcode used to log in (e.g., "123654", "159951", "7001")
  name: string;
  role: 'admin' | 'principal' | 'teacher' | 'student';
  subject?: 'علوم' | 'ریاضی' | 'ادبیات' | 'عمومی'; // For teachers
  grade?: '7' | '8' | '9'; // For students
  passwordHistory?: { timestamp: string; oldVal: string; newVal: string }[];
}

export interface SystemConfig {
  adminPasscode: string; // Default: 'ahmadkianx1401'
  principalPasscode: string; // Default: '999888'
  deepseekKeys: string[]; // Up to 5 keys config
  activeKeyIndex: number;
  allowedPasscodeMin?: number; // Minimum range of allowed registration codes
  allowedPasscodeMax?: number; // Maximum range of allowed registration codes
  enableAssignments?: boolean; // Toggle state for Assignments feature
}

export interface AccessLog {
  id: string;
  username: string;
  role: 'admin' | 'principal' | 'teacher' | 'student' | 'anonymous';
  action: 'login' | 'logout' | 'initial_visit' | 'view_exam' | 'save_grade' | 'cheat_attempt' | 'password_changed' | 'user_created' | 'user_deleted' | 'exam_started' | 'exam_submitted' | 'ai_question_generation' | 'assignment_created' | 'assignment_submitted' | 'assignment_graded';
  timestamp: string; // Persian formatted date and time
  ip: string;
  location: string;
  referrer: string;
  userAgent: string;
  details?: string; // Custom log message
}

export interface Announcement {
  id: string;
  title: string;
  text: string;
  importance: 'urgent' | 'normal';
  date: string;
  authorName: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  grade: '7' | '8' | '9';
  status: 'present' | 'absent' | 'late';
  date: string; // Standard Persian date e.g. "1405/03/12"
  markedBy: string;
}

export interface AssignmentSubmission {
  id: string;
  studentId: string;
  studentName: string;
  studentGrade: '7' | '8' | '9';
  submittedText: string;
  submittedAt: string;
  attachmentName?: string;
  attachmentData?: string; // simulation file
  teacherFeedback?: string;
  grade?: number; // score out of 20
  status: 'pending' | 'reviewed';
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  deadline: string; // Persian date e.g. "1405/03/25"
  courseSubject: 'علوم' | 'ریاضی' | 'ادبیات' | 'عمومی';
  targetGrade: '7' | '8' | '9';
  createdAt: string;
  creatorName: string;
  submissions: AssignmentSubmission[];
}

