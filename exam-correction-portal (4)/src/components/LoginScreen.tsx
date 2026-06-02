/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, BookOpen, Lock, UserCheck, ShieldAlert, CheckCircle } from 'lucide-react';
import { UserAccount, SystemConfig } from '../types';

interface LoginScreenProps {
  config: SystemConfig;
  users: UserAccount[];
  onLogin: (user: UserAccount) => void;
  onRegisterStudent: (passcode: string, fullName: string, grade: '7' | '8' | '9') => UserAccount;
}

export default function LoginScreen({ config, users, onLogin, onRegisterStudent }: LoginScreenProps) {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [registering, setRegistering] = useState(false);
  const [regName, setRegName] = useState('');
  const [regGrade, setRegGrade] = useState<'7' | '8' | '9'>('7');
  const [regPasscode, setRegPasscode] = useState('');
  const [botMessage, setBotMessage] = useState('');

  const validateFarsiName = (name: string): boolean => {
    // Only Farsi characters and spaces, no digits or English characters
    const farsiRegex = /^[\u0600-\u06FF\s]+$/;
    return farsiRegex.test(name) && name.trim().length >= 4;
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanPass = passcode.trim();

    if (!cleanPass) {
      setError('لطفاً رمز عبور اختصاصی خود را وارد نمایید.');
      return;
    }

    // Check built-in supreme Admin (احمد کیان حسینی نسب)
    if (cleanPass === config.adminPasscode) {
      const adminUser = users.find(u => u.role === 'admin') || {
        id: 'user-admin',
        username: config.adminPasscode,
        name: 'احمد کیان حسینی نسب',
        role: 'admin'
      };
      onLogin(adminUser);
      return;
    }

    // Check Principal
    if (cleanPass === config.principalPasscode) {
      const principalUser = users.find(u => u.role === 'principal') || {
        id: 'user-principal',
        username: config.principalPasscode,
        name: 'رئیس مدرسه',
        role: 'principal'
      };
      onLogin(principalUser);
      return;
    }

    // Local matching from users database
    const matchedUser = users.find(u => u.username === cleanPass);

    if (matchedUser) {
      // If it exists, check if name is empty (unassigned student)
      if (matchedUser.role === 'student' && (!matchedUser.name || matchedUser.name === 'دانش‌آموز جدید')) {
        setRegPasscode(cleanPass);
        setRegGrade(matchedUser.grade || '7');
        setRegistering(true);
        setBotMessage('سامانه تشخیص داد گذرواژه شما فاقد نام رسمی است. لطفاً نام فامیلی شریف خود را برای اولین ورود ثبت کنید.');
      } else {
        onLogin(matchedUser);
      }
      return;
    }

    // Dynamic registration check
    const isPureDigits = /^\d+$/.test(cleanPass);
    if (isPureDigits) {
      const numCode = parseInt(cleanPass, 10);
      const minLimit = config.allowedPasscodeMin ?? 1000;
      const maxLimit = config.allowedPasscodeMax ?? 9999;

      // 1. Enforce numeric boundaries
      if (numCode < minLimit || numCode > maxLimit) {
        setError(`❌ رمز عبور شریف شما خارج از محدوده مجاز تایید شده توسط دپارتمان آموزشگاه است. محدوده عددی فعال فعلی: [از ${minLimit} تا ${maxLimit}] می‌باشد.`);
        return;
      }

      // 2. Enforce minimum length of 6 characters
      if (cleanPass.length < 6) {
        setError(`❌ ناموفق: هر کاربر محلی بعد از درج نام شریفش موظف است رمزی با حداقل ۶ رقم تعیین کند. رمز ورودی شما ${cleanPass.length} رقمی است.`);
        return;
      }

      // 3. Enforce passcode uniqueness ("هر نفر یک بار")
      const isTaken = users.some(u => u.username === cleanPass);
      if (isTaken) {
        setError(`❌ این کد فعال‌سازی یا رمز عبور قبلاً توسط شخص دیگری استفاده شده است. از کدهایی با استفاده چندباره در پرتال ممانعت به عمل می‌آید.`);
        return;
      }

      const firstChar = cleanPass[0];
      const g = (firstChar === '7' || firstChar === '8' || firstChar === '9') ? firstChar : '7';
      setRegPasscode(cleanPass);
      setRegGrade(g);
      setRegistering(true);
      setBotMessage(`کد با موفقیت ممیزی شد (رعایت محدوده عددی ${minLimit} تا ${maxLimit} و حداقل ۶ رقم). لطفاً نام خانوادگی شریف خود را وارد نمایید تا پرونده تحصیلی شما صادر گردد:`);
      return;
    }

    setError('کد ورود اشتباه یا خارج از محدوده تعریف شده است و یا شامل حروف الفباست. لطفاً از رمز معتبر دارای حداقل ۶ رقم استفاده کنید.');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBotMessage('');

    const cleanName = regName.trim();
    if (!validateFarsiName(cleanName)) {
      setBotMessage('❌ خطا توسط ربات نگهبان: نام باید صرفاً شامل حروف الفبای فارسی و فاصله باشد (بدون عدد، نماد یا حروف انگلیسی) و حداقل ۴ نویسه داشته باشد.');
      return;
    }

    // Register student
    const createdUser = onRegisterStudent(regPasscode, cleanName, regGrade);
    onLogin(createdUser);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-950 via-slate-900 to-purple-950 flex flex-col justify-center items-center p-4" dir="rtl">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-slate-900/80 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl border border-slate-800 flex flex-col relative overflow-hidden"
      >
        {/* Dynamic color spots */}
        <div className="absolute -top-16 -left-16 w-36 h-36 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-16 -right-16 w-36 h-36 bg-pink-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {!registering ? (
          <>
            {/* Header Identity */}
            <div className="text-center mb-8 relative">
              <div className="inline-flex items-center justify-center p-3.5 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl text-white mb-4 shadow-xl shadow-indigo-500/20">
                <BookOpen className="w-8 h-8" />
              </div>
              <h1 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center justify-center gap-2">
                درگاه یکپارچه ورود دانش‌آموزان و دبیران
                <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse" />
              </h1>
              <p className="text-xs text-slate-400 mt-2 font-sans">
                رمز عبور شخصی خود را وارد نمایید تا به پنل ویژه‌تان هدایت شوید
              </p>
            </div>

            {/* Portal Passcode Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 mr-1" htmlFor="passcode-input">
                  رمز عبور اختصاصی پرتال (معلمان، مدیران و محصلین)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-slate-400">
                    <Lock className="w-4.5 h-4.5 text-indigo-400" />
                  </span>
                  <input
                    id="passcode-input"
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="مثال: ۱۲۳۶۵۴ یا ۷۰۰۱..."
                    className="w-full pl-4 pr-11 py-3.5 bg-slate-800/40 border border-slate-700/60 rounded-2xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-white placeholder-slate-500 text-center font-mono font-bold tracking-widest transition-all"
                    required
                  />
                </div>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs bg-rose-500/10 text-rose-400 p-3.5 rounded-xl border border-rose-500/20 font-medium leading-relaxed"
                >
                  ⚠️ {error}
                </motion.div>
              )}

              <button
                type="submit"
                id="login-submit-passcode"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-pink-650 text-white font-extrabold text-xs shadow-lg shadow-indigo-500/10 transition-all cursor-pointer"
              >
                کشف پنل و ورود به پورتال هوشمند
              </button>
            </form>

            <div className="mt-8 pt-5 border-t border-slate-800 text-center">
              <span className="text-[10px] text-slate-500 leading-relaxed font-sans block max-w-sm mx-auto">
                پایه تحصیلی شما از پیش‌شماره رمز عبور شما قابل تشخیص است. رمز دانش‌آموزان پایه هفتم با ۷، هشتم با ۸ و نهم با ۹ آغاز می‌گردد.
              </span>
            </div>
          </>
        ) : (
          /* Student Registration / First login Profile Setup */
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="space-y-6"
          >
            <div className="text-center">
              <div className="inline-flex items-center justify-center p-3.5 bg-emerald-500/10 rounded-2xl text-emerald-400 mb-4 border border-emerald-500/20 shadow-xl">
                <UserCheck className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-black text-white">ثبت‌نام و مشخصات دانش‌آموز</h2>
              <p className="text-[11px] text-emerald-400 font-bold mt-1.5">پایه {regGrade === '7' ? 'هفتم' : (regGrade === '8' ? 'هشتم' : 'نهم')}</p>
            </div>

            <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-700/40 text-xs text-slate-300 leading-relaxed space-y-2">
              <span className="font-bold flex items-center gap-1 text-yellow-400">
                <ShieldAlert className="w-4 h-4" />
                ربات ناظر و ممیزی کلمات:
              </span>
              <p>{botMessage}</p>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 mr-1" htmlFor="regname-input">
                  نام و نام خانوادگی خود را بنویسید (فارسی الزامی)
                </label>
                <input
                  id="regname-input"
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="مثال: بردیا علوی یا کیان رضوانی"
                  className="w-full px-4 py-3 bg-slate-800/60 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-400 placeholder-slate-500 font-bold"
                  required
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl transition-all shadow-md cursor-pointer"
                >
                  ثبت رسمی نام و ورود
                </button>
                <button
                  type="button"
                  onClick={() => { setRegistering(false); setRegName(''); setError(''); }}
                  className="px-4 py-3 bg-slate-800 hover:bg-slate-755 text-slate-300 text-xs font-bold rounded-xl transition-all border border-slate-700/60 cursor-pointer"
                >
                  انصراف
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
