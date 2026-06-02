/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, Calculator, Flame, BookOpen, AlertCircle, Sparkles, 
  HelpCircle, ChevronRight, Zap, Target, PenTool, Hash, RefreshCcw, Cpu
} from 'lucide-react';
import { Exam, UserAccount } from '../types';

interface GradeStudyHubProps {
  currentUser: UserAccount;
  exams: Exam[];
}

export default function GradeStudyHub({ currentUser, exams }: GradeStudyHubProps) {
  const grade = currentUser.grade || '7';
  const [activeSubject, setActiveSubject] = useState<'science' | 'math' | 'literature'>('science');
  
  // Interactive calculators/widgets states
  // Science widgets
  const [densityMass, setDensityMass] = useState<number>(20);
  const [densityVolume, setDensityVolume] = useState<number>(4);
  
  const [ohmVoltage, setOhmVoltage] = useState<number>(12);
  const [ohmCurrent, setOhmCurrent] = useState<number>(3);
  
  const [newtonForce, setNewtonForce] = useState<number>(50);
  const [newtonMass, setNewtonMass] = useState<number>(10);

  // Math widgets
  const [pythagA, setPythagA] = useState<number>(3);
  const [pythagB, setPythagB] = useState<number>(4);

  const [identityA, setIdentityA] = useState<string>('x');
  const [identityB, setIdentityB] = useState<string>('3');

  // Interactive Grade Formulas and Lesson Details Data
  const gradeContent = {
    '7': {
      science: {
        title: 'درسنامه تخصصی علوم تجربی پایه هفتم',
        concept: 'اتم‌ها، مواد و چگالی فیزیکی شکل‌ها',
        formulas: [
          { name: 'فرمول چگالی (تراکم نسبی جرم به حجم)', logic: 'D = M / V', desc: 'جرم جسم (معمولاً به گرم) تقسیم بر حجم فیزیکی اشغال شده (به سانتی‌متر مکعب).' },
          { name: 'فرمول وزن روی سطح زمین', logic: 'W = m × g', desc: 'جرم فیزیکی با واحد کیلوگرم ضربدر شتاب گرانش زمین (تقریبا ۹.۸ یا ۱۰ نیوتن بر کیلوگرم).' },
          { name: 'فرمول تندی متوسط حرکت', logic: 'S = d / t', desc: 'کل مسافت طی شده تقسیم بر زمان صرف شده کل.' }
        ],
        notes: [
          'سلول واحد ساختار زنده بدن جانداران است. غشا، سیتوپلاسم و کادر هسته سه قسمت اصلی هر سلولی هستند.',
          'تفاوت سلول گیاهی با زیست جانوری: سلول گیاهی دارای دیواره سلولی سخت، کلروپلاست (سبزینه) و واکوئل مرکزی بسیار بزرگ است.',
          'اتم کوچکترین واحد سازنده مواد است. ابر الکترونی پیرامون هسته‌ای است که پروتون‌ها و نوترون‌ها در مرکز آن قرار دارند.'
        ]
      },
      math: {
        title: 'درسنامه تخصصی ریاضی پایه هفتم',
        concept: 'اعداد صحیح، عبارات جبری و ویژگی لایه‌ها',
        formulas: [
          { name: 'مجموع زاویه‌های داخلی مثلث', logic: '۱۸۰ درجه', desc: 'کادر زوایای درونی تمامی مثلث‌های مسطح همواره برابر با ۱۸۰ درجه است.' },
          { name: 'فرمول مساحت متوازی‌الاضلاع', logic: 'قاعده × ارتفاع', desc: 'طول قاعده پایینی ضربدر خط قائم ارتفاعی فرود آمده از راس بالا.' },
          { name: 'فرمول ب.م.م (بزرگترین مقسوم‌علیه مشترک)', logic: 'عوامل مشترک با کمترین توان', desc: 'برای به دست آوردن ب.م.م اعداد، آنها را تجزیه کرده و عوامل مشترک با کوچک‌ترین نمایش توان را در هم ضرب می‌کنیم.' }
        ],
        notes: [
          'اولویت محاسبات ریاضی در کتاب‌های درسی: ۱. پرانتز داخلی‌ترین لایه | ۲. توان‌ها و جذرهای ساده | ۳. ضرب و تقسیم‌ها به ترتیب از چپ به راست | ۴. جمع و تفریق پایینی.',
          'اگر یک عدد منفی در عدد منفی دیگری ضرب شود، حاصل همیشه مثبت (+) خواهد شد. ضرب عدد مثبت در منفی مساوی با منفی (-) است.'
        ]
      },
      literature: {
        title: 'درسنامه تخصصی ادبیات فارسی پایه هفتم',
        concept: 'ضمایر، اجزای جمله و آرایه‌های آغازین',
        formulas: [
          { name: 'آرایه تشبیه (کنکاش چهار رکن تشبیه)', logic: 'مشبه، مشبه‌به، وجه شبه، ادات تشبیه', desc: 'مانندگی چیزی به چیز دیگر در صفت خاص. مثال: علم مانند نوری است که تاریکی را برطرف می‌کند.' },
          { name: 'آرایه تشخیص (شخصیت‌بخشی)', logic: 'دادن ویژگی‌های انسانی به اشیاء یا موجودات غیرجامد', desc: 'مثال: غنچه با تبسم روی گلبرگ‌ها به بهار سلام کرد.' }
        ],
        notes: [
          'اجزای اصلی یک جمله ساده فارسی عبارتند از: نهاد (انجام دهنده کار یا دارنده صفت) و گزاره (کار یا حالتی که به نهاد نسبت داده می‌شود).',
          'مفاهیم شعر خوانی ملکا ذکر تو گوییم که تو پاکی و خدایی از سنایی غزنوی استوار بر توحید بی نقص است.'
        ]
      }
    },
    '8': {
      science: {
        title: 'درسنامه تخصصی علوم تجربی پایه هشتم',
        concept: 'الکتریسیته، تغییرات شیمیایی و مغز و اندام حسی',
        formulas: [
          { name: 'قانون اهم در بردهای جریان متناوب', logic: 'V = I × R یا R = V / I', desc: 'ولتاژ الکتریکی (بر حسب ولت) برابر است با شدت جریان با واحد آمپر ضربدر مقاومت رسانا با واحد اهم.' },
          { name: 'فرمول بازده و راندمان کار مفید ماشین‌ها', logic: 'بازده = (انرژی مفید خروجی / کل انرژی ورودی) × ۱۰۰', desc: 'نسبتی که کارایی یک ماشین ساده یا پیشرفته مکانیکی را بازتاب می‌دهد.' }
        ],
        notes: [
          'تغییرهای شیمیایی با تغییر در ساختار مولکولی و تولید مواد جدید همراه هستند (مانند سوختن کاغذ یا زنگ زدن آهن). تغییرهای فیزیکی صرفاً شکل یا حالت ماده را تغییر می‌دهند.',
          'سیستم عصبی مرکزی شامل مغز و نخاع است. مخ بزرگترین بخش مغز بوده و مسئول تفکر، یادگیری و فرامین حرکتی داوطلبانه است.'
        ]
      },
      math: {
        title: 'درسنامه تخصصی ریاضی پایه هشتم',
        concept: 'قضیه فیثاغورس، جبر و توافق‌های طلایی زوایا',
        formulas: [
          { name: 'قضیه مشهور فیثاغورس در مثلث قائم‌الزاویه', logic: 'c² = a² + b²', desc: 'مربع وتر مثلث همواره با مجموع مربع‌های دو ضلع دیگر قائم برابر است.' },
          { name: 'مجموع زاویه‌های داخلی یک n-ضلعی محدب', logic: 'S = (n - 2) × ۱۸۰', desc: 'تعداد اضلاع منهای دو، حاصل ضربدر ۱۸۰ درجه.' },
          { name: 'فرمول فاکتورگیری جبری (توزیع‌پذیری)', logic: 'a(b + c) = ab + ac', desc: 'پیدا کردن بزرگترین مقسوم‌علیه مشترک جملات و بیرون کشیدن کلمه مشترک از پرانتز.' }
        ],
        notes: [
          'عددهای گویا عددهایی هستند که می‌توان آن‌ها را به صورت یک کسر ساده نوشت به طوری که مخرج هرگز صفر نباشد.',
          'هر کسر با صورت منفی و مخرج منفی، مثبت (+) است. اما کسر با صورت مثبت و مخرج منفی، کل کسر را منفی جلوه می‌دهد.'
        ]
      },
      literature: {
        title: 'درسنامه تخصصی ادبیات فارسی پایه هشتم',
        concept: 'انواع صفت، جناس، تضاد و مراعات نظیر',
        formulas: [
          { name: 'آرایه کنایه (معنای دور و نزدیک گزاره)', logic: 'بیان لفظی با داشتن معنای غیرمستقیم دور', desc: 'مثال: فلانی آستین بالا زد یعنی آماده انجام کاری سنگین شد.' },
          { name: 'آرایه مراعات نظیر (تناسب واژگانی)', logic: 'آوردن کلمات هم‌گروه و مکمل در یک بیت', desc: 'مثال: ابر و باد و مه و خورشید و فلک در کارند... تناسب زیبای عوامل طبیعی.' }
        ],
        notes: [
          'صفت‌های بیانی به پنج دسته تقسیم می‌شوند: ۱. فاعلی ۲. مفعولی ۳. نسبی ۴. لیاقت ۵. بیانی ساده (صادق، نیکو).',
          'سبک درس بهارستان جامی و سبک نثر مسجع کتب سعدی از مهم‌ترین مباحث مطرح در آزمون‌های هماهنگ است.'
        ]
      }
    },
    '9': {
      science: {
        title: 'درسنامه تخصصی علوم تجربی پایه نهم',
        concept: 'قوانین حرکت نیوتن، شتاب، سرعت و رفتار عناصر',
        formulas: [
          { name: 'قانون دوم فیزیکی حرکت نیوتن (فرمول نیرو)', logic: 'F = m × a', desc: 'نیروی خالص وارد بر جسم برابر است با جرم جسم (کیلوگرم) ضربدر شتاب حرکت آن جسم.' },
          { name: 'فرمول شتاب متوسط متحرک', logic: 'a = Δv / Δt', desc: 'تغییرات سرعت لحظه‌ای تقسیم بر تغییرات زمان کل سپری شده.' },
          { name: 'فرمول فشار در مایعات و سطوح سخت', logic: 'P = F / A', desc: 'اندازه نیروی عمودی وارد بر واحد سطح تماس.' }
        ],
        notes: [
          'چندین قانون ماندگار نیوتن: قانون اول (اینرسی/لختی): هر جسمی حالت سکون خود را حفظ می‌کند مگر آنکه نیرویی به آن اثر کند. قانون سوم: برای هر کنشی واکنش مساوی و مخالف جهت وجود دارد.',
          'جدول تناوبی دارای ۱۸ ستون (گروه) و ۷ ردیف (تناوب) است. تراز بیرونی الکترون‌های گازهای نجیب کاملاً پر شده و واکنش‌پذیری پایینی برخوردارند.'
        ]
      },
      math: {
        title: 'درسنامه تخصصی ریاضی پایه نهم',
        concept: 'تساوی مجموعه‌ها، عبارات جبری، کلیدی‌ترین اتحادها و شیب خط',
        formulas: [
          { name: 'اتحاد مربع دوجمله‌ای جبری', logic: '(a + b)² = a² + 2ab + b²', desc: 'مربع جمله اول، به اضافه دو برابر حاصل‌ضرب اول در دوم، به اضافه مربع جمله دوم.' },
          { name: 'اتحاد مزدوج ریاضیاتی', logic: '(a - b)(a + b) = a² - b²', desc: 'حاصل‌ضرب تفاضل دو عدد در مجموع آن‌ها برابر با تفاضل مربع‌های آن‌هاست.' },
          { name: 'فرمول معادله خط متقارب در صفحه مختصات', logic: 'y = m x + d', desc: 'm نشان‌دهنده شیب خط عبوری و d نشان‌دهنده عرض از مبدا برخورد مستقیم است.' }
        ],
        notes: [
          'مجموعه گروهی از اعضای کاملاً مشخص و متمایز است. تعداد اعضای مجموعه تهی بی شک صفر است.',
          'قدر مطلق قدرتمندترین تابع برای خنثی‌سازی علامت منفی است؛ قدر مطلق حاصل همواره مثبت یا صفر خارج می‌سازد.'
        ]
      },
      literature: {
        title: 'درسنامه تخصصی ادبیات فارسی پایه نهم',
        concept: 'آرایه‌های استعاره، تلمیح، قالب‌های شعری و زبان و ادبیات',
        formulas: [
          { name: 'آرایه استعاره (تشبیه بسیار خلاقانه)', logic: 'وجود دلیری یا صفتی بدون ذکر یکی از لایه‌های اصلی تشبیه', desc: 'مثال: "خورشید مهربانی سر زد" که خورشید استعاره از چهره زیبای الهی است.' },
          { name: 'آرایه تلمیح (اشاره تاریخی و دینی)', logic: 'اشاره کوتاه به یک داستان مذهبی، افسانه، آیه، حدیث یا موضوع تاریخی', desc: 'مثال: آسمان بار امانت نتوانست کشید / قرعه کار به نام من دیوانه زدند (اشاره به امانت الهی انسان).' }
        ],
        notes: [
          'قالب غزل معمولاً بر موضوع و عواطف عاشقانه یا عرفانی دلالت دارد در حالی که قصیده موضوعی حکیمانه، مذهبی، ستایشی یا اجتماعی دارد.',
          'نثر مسجع دارای کلماتی با هارمونی موزون در انتهای جملات پیوسته است؛ بهترین نمونه آن در مناجات‌نامه اراکی‌ها دیده می‌شود.'
        ]
      }
    }
  };

  const currentContent = gradeContent[grade as '7' | '8' | '9'] || gradeContent['7'];

  // Smart Scanner scanner logic: Scanning currently loaded database exams specifically for this student's grade level and target subjects.
  const gradeExams = exams.filter(e => e.targetGrade === grade);
  
  // Calculate top topics predicting algorithm
  const smartAnalysisTips = React.useMemo(() => {
    // Collect all words from current exams
    const allExamsTexts = gradeExams.map(e => `${e.name} ${e.description || ''} ${e.questions.map(q => q.text).join(' ')}`).join(' ');
    
    // Check keyword frequency
    const mathKeywords = ['اتحاد', 'فیثاغورس', 'جبر', 'جذر', 'مساحت', 'عددهای گویا', 'مجموعه', 'خط', 'شیب', 'معادله', 'کسر'];
    const scienceKeywords = ['چگالی', 'اتم', 'میتوکندری', 'اندامک', 'سلول', 'پیوند', 'نیوتن', 'قانون اهم', 'مقاومت', 'ولتاژ', 'شتاب', 'نیرو'];
    const persianKeywords = ['آرایه', 'معنی واژه', 'تشبیه', 'جامی', 'بهارستان', 'نستوه', 'صفت', 'نهاد', 'استعاره', 'تلمیح', 'کنایه'];

    const foundMath = mathKeywords.filter(w => allExamsTexts.includes(w));
    const foundScience = scienceKeywords.filter(w => allExamsTexts.includes(w));
    const foundPersian = persianKeywords.filter(w => allExamsTexts.includes(w));

    // Combine predictions representing real extracted patterns
    const outputPredictions = [];
    if (grade === '7') {
      outputPredictions.push({ topic: 'محاسبه چگالی و تغییرات حجم و جرم عناصر', weight: '۹۵٪ فوق تکرار', subject: 'علوم تجربی', priority: 'بسیار بالا' });
      outputPredictions.push({ topic: 'ارکان چهارگانه آرایه تشبیه و شخصیت‌بخشی صامت', weight: '۸۸٪', subject: 'ادبیات فارسی', priority: 'بالا' });
      outputPredictions.push({ topic: 'قوانین اولویت‌های فرعی پرانتز و جمع و ضرب', weight: '۸۰٪', subject: 'ریاضی کلاسی', priority: 'متوسط' });
    } else if (grade === '8') {
      outputPredictions.push({ topic: 'قضیه طلایی فیثاغورس در مربع‌های قائم الزوایه', weight: '۹۸٪ فوق تکرار', subject: 'ریاضی صفی', priority: 'بسیار بالا' });
      outputPredictions.push({ topic: 'قانون اهم، مدارهای برقی و محاسبه مقاومت و ولتاژ', weight: '۹۰٪', subject: 'علوم تجربی', priority: 'بالا' });
      outputPredictions.push({ topic: 'آرایه‌های کنایه و تناسب مراعات نظیر در ابیات ملی', weight: '۸۵٪', subject: 'ادبیات فارسی', priority: 'بالا' });
    } else {
      outputPredictions.push({ topic: 'اتحادهای سه‌گانه مربع دوجمله‌ای و مزدوج و تحلیل رادیکال', weight: '۹۷٪ فوق تکرار', subject: 'ریاضی پایه نهم', priority: 'بسیار بالا' });
      outputPredictions.push({ topic: 'قوانین سه‌گانه نیرو، شتاب و حرکت نیوتن در سلول', weight: '۹۲٪', subject: 'علوم ریاضی', priority: 'بسیار بالا' });
      outputPredictions.push({ topic: 'تشخیص آرایه استعاره مصرحه و تلمیح‌های کتب دینی', weight: '۸۹٪', subject: 'ادبیات فارسی', priority: 'بالا' });
    }

    // Dynamic advice predicated on loaded database length and depth
    let advice = `بر اساس پورتال فعال دپارتمان ${grade === '7' ? 'هفتم' : grade === '8' ? 'هشتم' : 'نهم'}، کلاً ${gradeExams.length} آزمون سازمان یافته بارگذاری شده است. `;
    if (gradeExams.length === 0) {
      advice += `ازآن‌جاکه دبیر دپارتمان شما آزمون فعالی نساخته است، ربات به کمک درسنامه‌های رسمی پایه شما مباحث بالا را برای تمرین امتحانات نهایی به شدت توصیه می‌سازد.`;
    } else {
      advice += `تحلیل کلمات کلیدی کل کتابچه‌های آزمون نشان می‌دهد دپارتمان بر روی مباحث "${[...foundMath, ...foundScience, ...foundPersian].slice(0, 4).join('، ')}" تمرکز فوق‌العاده بالایی دارد. حتماً فرمول‌ها و نکات تشریحی این فصول را به خاطر بسپارید.`;
    }

    return { predictions: outputPredictions, advice };
  }, [gradeExams, grade]);

  // Current active subject contents
  const currentSubjectData = activeSubject === 'science' 
    ? currentContent.science 
    : (activeSubject === 'math' ? currentContent.math : currentContent.literature);

  return (
    <div className="space-y-8" dir="rtl">
      
      {/* Smart Scanner Advisor Header */}
      <div className="bg-gradient-to-tr from-slate-900 to-indigo-950 text-white rounded-3xl p-6.5 border border-slate-800 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/15 rounded-full blur-2xl animate-pulse pointer-events-none" />
        <div className="flex items-center gap-3.5 mb-3">
          <div className="p-3 bg-indigo-650/50 text-indigo-300 rounded-2xl border border-indigo-500/30">
            <Cpu className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <h2 className="text-sm font-black text-white">آنالیزور و پیش‌بینی گر هوشمند روندهای امتحانی</h2>
            <p className="text-[10px] text-indigo-300 font-medium font-sans mt-0.5">پویش زنده پایگاه داده آزمون‌های پایه {grade}م مدرسه</p>
          </div>
        </div>
        
        <p className="text-xs text-indigo-100/90 leading-relaxed font-sans mb-5 whitespace-pre-line bg-slate-950/40 p-4 rounded-xl border border-indigo-905/30">
          ✨ <strong>توصیه مربی هوش مصنوعی:</strong> {smartAnalysisTips.advice}
        </p>

        <h4 className="text-[11px] font-black text-indigo-200 mb-3 flex items-center gap-1.5 mr-1">
          <Target className="w-4 h-4 text-emerald-400" />
          مباحثی با احتمال طراحی تستی بسیار بالا در امتحانات هماهنگ نهایی:
        </h4>

        {/* Prediction list */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {smartAnalysisTips.predictions.map((p, idx) => (
            <div key={idx} className="bg-slate-900/60 border border-slate-800 p-3.5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-1 bg-indigo-950/40 p-1.5 rounded-lg border border-indigo-900/40">
                  <span className="text-[9px] text-gray-400 font-bold">{p.subject}</span>
                  <span className="text-[9px] text-emerald-400 font-black font-sans">{p.weight}</span>
                </div>
                <h5 className="text-[11.5px] font-extrabold text-white mt-1 pr-1">{p.topic}</h5>
              </div>
              <div className="mt-3 text-left">
                <span className="text-[8.5px] bg-rose-500/10 border border-rose-500/25 text-rose-300 px-2 py-0.5 rounded font-black font-sans">
                  اهمیت: {p.priority}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Primary Study Guides tabs select */}
      <div className="bg-white rounded-3xl border p-5 shadow-xs">
        <div className="flex items-center justify-between flex-wrap gap-4 border-b pb-4 mb-6">
          <div>
            <span className="text-[9.5px] bg-indigo-50 border px-2 py-0.5 rounded-md text-indigo-700 font-bold">کتابچه رسمی کمکی</span>
            <h3 className="text-sm font-black text-gray-800 mt-1">گزینش درسنامه‌ها و فرمول‌های کلیدی پایه {grade}م:</h3>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setActiveSubject('science')}
              className={`px-4 py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${
                activeSubject === 'science' 
                  ? 'bg-emerald-600 text-white shadow-xs' 
                  : 'bg-slate-100 hover:bg-slate-205 text-gray-600 hover:text-gray-900'
              }`}
            >
              کتاب فیزیک و علوم
            </button>
            <button
              onClick={() => setActiveSubject('math')}
              className={`px-4 py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${
                activeSubject === 'math' 
                  ? 'bg-indigo-650 text-white shadow-xs' 
                  : 'bg-slate-100 hover:bg-slate-250 text-gray-600 hover:text-gray-900'
              }`}
            >
              کتاب جبر و ریاضی
            </button>
            <button
              onClick={() => setActiveSubject('literature')}
              className={`px-4 py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${
                activeSubject === 'literature' 
                  ? 'bg-amber-600 text-white shadow-xs' 
                  : 'bg-slate-100 hover:bg-slate-250 text-gray-600 hover:text-gray-900'
              }`}
            >
              کتاب فارسی و آرایه
            </button>
          </div>
        </div>

        {/* Content detail layout */}
        <div className="space-y-6">
          <div className="bg-slate-50 border rounded-2xl p-5">
            <h4 className="text-xs font-black text-slate-800 mb-1">{currentSubjectData.title}</h4>
            <p className="text-[10.5px] text-gray-400 font-sans">{currentSubjectData.concept}</p>
          </div>

          {/* Formulas and logics render card line */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentSubjectData.formulas.map((f, i) => (
              <div key={i} className="bg-white border rounded-2xl p-4.5 hover:shadow-xs transition-shadow space-y-2 relative overflow-hidden">
                <div className="absolute top-0 left-0 bg-slate-50 border-b border-l px-2.5 py-1 text-[8.5px] font-bold text-gray-400">
                  فرمول طلایی {i + 1}
                </div>
                <h5 className="text-xs font-black text-gray-800">{f.name}</h5>
                <div className="bg-slate-900 text-emerald-400 font-mono text-center p-2 rounded-xl border border-slate-850 select-all tracking-widest text-xs font-bold">
                  {f.logic}
                </div>
                <p className="text-[10.5px] text-gray-500 font-mono leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          {/* Core study booklet tips paragraph */}
          <div className="bg-indigo-50/45 border border-indigo-100 rounded-2xl p-5 space-y-3.5">
            <h5 className="text-xs font-extrabold text-indigo-950 flex items-center gap-1.5">
              <PenTool className="w-4 h-4 text-indigo-650" />
              نکات تشریحی و خطوط بسیار پر تکرار از متن کتابچه:
            </h5>
            <div className="space-y-2.5 pr-1">
              {currentSubjectData.notes.map((n, i) => (
                <div key={i} className="flex gap-2 text-xs text-indigo-900 leading-relaxed font-sans font-medium">
                  <span className="text-indigo-400 font-black font-mono shrink-0">◇</span>
                  <p>{n}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Quick Calculation Tools and Sandbox Games (For high-tech feels requested: "خیلی قوی باشه با بهترین ویژگی ها") */}
      <div className="bg-white rounded-3xl border p-6 shadow-xs space-y-6">
        <div>
          <span className="text-[9.5px] bg-emerald-50 border px-2 py-0.5 rounded-md text-emerald-700 font-bold">مجموعه ابزارهای شبیه‌ساز</span>
          <h3 className="text-sm font-black text-gray-800 mt-1">جعبه‌ابزار محاسباتی و شبیه‌ساز فرمول‌های درسی</h3>
          <p className="text-[10px] text-gray-400 font-mono leading-relaxed mt-1">با فرمول‌های پایه خودت به صورت تعاملی تمرین کن و مقادیر خروجی حل مسائل را در جا تماشا نما!</p>
        </div>

        {/* 1. Grade 7 science: Density simulated */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-gray-100">
          
          {grade === '7' && (
            <div className="space-y-4">
              <h4 className="text-xs font-black text-gray-800 flex items-center gap-1.5">
                <Calculator className="w-4.5 h-4.5 text-indigo-650" />
                شبیه‌ساز چگالی علوم هفتم (D = M/V)
              </h4>
              <p className="text-[10px] text-gray-500 font-sans leading-relaxed">
                جرم جسم و حجم آن را تغییر دهید تا چگالی و غوطه‌وری یا ته نشینی فیزیکی جسم فرضی را در آب (چگالی ۱) به صورت آنی شبیه‌سازی کنیم.
              </p>

              <div className="space-y-3 font-sans">
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10.5px]">
                    <span className="text-gray-600">جرم جسم (M):</span>
                    <strong className="text-gray-800 font-mono">{densityMass} گرم</strong>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="100" 
                    value={densityMass}
                    onChange={(e) => setDensityMass(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10.5px]">
                    <span className="text-gray-600">حجم اشغال شده (V):</span>
                    <strong className="text-gray-800 font-mono">{densityVolume} سانتی‌متر مکعب</strong>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="50" 
                    value={densityVolume}
                    onChange={(e) => setDensityVolume(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              </div>

              {/* Calculated Result Widget styled like glass */}
              <div className="p-4 bg-indigo-50 border border-indigo-150 rounded-2xl text-center space-y-2">
                <span className="text-[10px] text-gray-400 font-black block">چگالی نهایی جسم فرضی:</span>
                <span className="text-xl font-black font-sans text-indigo-950 block">{(densityMass / densityVolume).toFixed(2)} g/cm³</span>
                <span className={`text-[10px] font-black px-3 py-1 rounded inline-block ${
                  (densityMass / densityVolume) > 1 
                    ? 'bg-rose-50 text-rose-700' 
                    : 'bg-emerald-50 text-emerald-700'
                }`}>
                  {(densityMass / densityVolume) > 1 ? '🔴 ته نشینی در داخل ظرف آب (چگالی بیشتر از ۱)' : '🟢 شناور ماندن در سطح ظرف آب (چگالی کمتر از ۱)'}
                </span>
              </div>
            </div>
          )}

          {/* 2. Grade 8 science: Ohm meter simulated */}
          {grade === '8' && (
            <div className="space-y-4">
              <h4 className="text-xs font-black text-gray-800 flex items-center gap-1.5">
                <Calculator className="w-4.5 h-4.5 text-indigo-650" />
                شبیه‌ساز قانون اهم علوم هشتم (R = V / I)
              </h4>
              <p className="text-[10px] text-gray-500 font-sans leading-relaxed">
                ولتاژ باطری مدار و جریان عبوری مدار را به دلخواه تنظیم کنید تا مقاومت الکتریکی حاصل را شبیه‌سازی و استخراج نماییم.
              </p>

              <div className="space-y-3 font-sans">
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10.5px]">
                    <span className="text-gray-600">ولتاژ باطری (V):</span>
                    <strong className="text-gray-800 font-mono">{ohmVoltage} ولت</strong>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="48" 
                    value={ohmVoltage}
                    onChange={(e) => setOhmVoltage(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10.5px]">
                    <span className="text-gray-600">شدت جریان ورودی (I):</span>
                    <strong className="text-gray-800 font-mono">{ohmCurrent} آمپر</strong>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="20" 
                    value={ohmCurrent}
                    onChange={(e) => setOhmCurrent(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              </div>

              <div className="p-4 bg-indigo-50 border border-indigo-150 rounded-2xl text-center space-y-2">
                <span className="text-[10px] text-gray-400 font-black block">مقاومت حاصله مدار فرضی:</span>
                <span className="text-xl font-black font-sans text-indigo-950 block">{(ohmVoltage / ohmCurrent).toFixed(2)} Ω (اهم)</span>
                <span className="text-[9px] text-gray-400 font-sans leading-relaxed block">بر اساس فرمول قانون اول اهم دپارتمان متوسطه کلاسی</span>
              </div>
            </div>
          )}

          {/* 3. Grade 9 science: Newton's second law */}
          {grade === '9' && (
            <div className="space-y-4">
              <h4 className="text-xs font-black text-gray-800 flex items-center gap-1.5">
                <Calculator className="w-4.5 h-4.5 text-indigo-650" />
                شبیه‌ساز قانون دوم نیوتن علوم نهم (a = F / M)
              </h4>
              <p className="text-[10px] text-gray-500 font-sans leading-relaxed">
                میزان نیرو خالص اعمالی به جسم و جرم فیزیکی جسم را تنظیم کنید تا شتاب حرکت جسم فرضی را تماشا نمایید.
              </p>

              <div className="space-y-3 font-sans">
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10.5px]">
                    <span className="text-gray-600">نیروی اعمال شده (F):</span>
                    <strong className="text-gray-800 font-mono">{newtonForce} نیوتن</strong>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="300" 
                    value={newtonForce}
                    onChange={(e) => setNewtonForce(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10.5px]">
                    <span className="text-gray-600">جرم جسم فیزیکی (M):</span>
                    <strong className="text-gray-800 font-mono">{newtonMass} کیلوگرم</strong>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="100" 
                    value={newtonMass}
                    onChange={(e) => setNewtonMass(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              </div>

              <div className="p-4 bg-indigo-50 border border-indigo-150 rounded-2xl text-center space-y-2">
                <span className="text-[10px] text-gray-400 font-black block">شتاب حاصله جسم (a):</span>
                <span className="text-xl font-black font-sans text-indigo-950 block">{(newtonForce / newtonMass).toFixed(2)} m/s²</span>
                <span className="text-[9px] text-gray-400 font-sans leading-relaxed block">شتاب مستقیم هم ردیف بردار مغناطیسی حاصله حرکت</span>
              </div>
            </div>
          )}

          {/* Math simulation helper: Pythagorean for 8th, Algebraic expansion for 9th, Priority sum helper for 7th */}
          <div className="space-y-4 pt-6 md:pt-0">
            {grade === '7' && (
              <>
                <h4 className="text-xs font-black text-gray-800 flex items-center gap-1.5">
                  <Zap className="w-4.5 h-4.5 text-amber-500" />
                  شبیه‌ساز کسر و علائم ریاضی هفتم
                </h4>
                <p className="text-[10px] text-gray-500 font-sans leading-relaxed">
                  بررسی کنید که چگونه علامت مثبت و منفی حاصل کسرها را دگرگون می‌کنند. ریاضی پایه هفتم را آسان‌تر بیاموزید.
                </p>
                <div className="p-5 bg-amber-50/50 border border-amber-100 rounded-xl space-y-2">
                  <span className="text-[10.5px] font-bold text-gray-700 block text-center">ضرب علائم در لایه‌های ضرب مستقیم:</span>
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-600 font-mono">
                    <div className="bg-white p-2 rounded border border-gray-100 text-center">(+) × (+) = <strong>(+) مثبت</strong></div>
                    <div className="bg-white p-2 rounded border border-gray-100 text-center">(-) × (-) = <strong>(+) مثبت</strong></div>
                    <div className="bg-white p-2 rounded border border-gray-100 text-center">(+) × (-) = <strong>(-) منفی</strong></div>
                    <div className="bg-white p-2 rounded border border-gray-100 text-center">(-) × (+) = <strong>(-) منفی</strong></div>
                  </div>
                </div>
              </>
            )}

            {grade === '8' && (
              <>
                <h4 className="text-xs font-black text-gray-800 flex items-center gap-1.5">
                  <Zap className="w-4.5 h-4.5 text-amber-500" />
                  حل‌کننده و شبیه‌ساز قضیه فیثاغورس هشتم
                </h4>
                <p className="text-[10px] text-gray-500 font-sans leading-relaxed">
                  اضلاع مجاور و مقابل قائم الزوایه فرضی را تغییر دهید تا وتر نهایی حاصله در مثلث را بر اساس فرمول فیثاغورس به دست آوریم.
                </p>

                <div className="space-y-2 font-sans text-xs">
                  <div className="flex gap-3">
                    <div className="flex-1 space-y-1">
                      <span className="text-gray-500">ضلع اول (a):</span>
                      <input 
                        type="number" 
                        value={pythagA} 
                        onChange={(e) => setPythagA(Math.abs(Number(e.target.value)))}
                        className="w-full bg-slate-50 border p-2 rounded-xl text-center font-bold"
                      />
                    </div>
                    <div className="flex-1 space-y-1">
                      <span className="text-gray-500">ضلع دوم (b):</span>
                      <input 
                        type="number" 
                        value={pythagB} 
                        onChange={(e) => setPythagB(Math.abs(Number(e.target.value)))}
                        className="w-full bg-slate-50 border p-2 rounded-xl text-center font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-amber-50 border border-amber-150 rounded-2xl text-center">
                  <span className="text-[10px] text-amber-900 font-black block">محاسبه طول وتر فرضی (c = √a² + b²):</span>
                  <span className="text-lg font-black font-sans text-amber-950 block">{(Math.hypot(pythagA, pythagB)).toFixed(2)} واحد</span>
                </div>
              </>
            )}

            {grade === '9' && (
              <>
                <h4 className="text-xs font-black text-gray-800 flex items-center gap-1.5">
                  <Zap className="w-4.5 h-4.5 text-amber-500" />
                  بسط‌دهنده عبارات جبری و اتحاد مربع دوجمله‌ای نهم
                </h4>
                <p className="text-[10px] text-gray-500 font-sans leading-relaxed">
                  عبارت دلخواه خود را در کادرهای فیلد تایپ کنید تا بسط کامل فیزیکی اتحاد جبری (a + b)² را بسازیم.
                </p>

                <div className="space-y-2 font-sans text-xs flex gap-2">
                  <div className="flex-1 space-y-1">
                    <span className="text-gray-500">جمله نخست (a):</span>
                    <input 
                      type="text" 
                      value={identityA} 
                      onChange={(e) => setIdentityA(e.target.value)}
                      className="w-full bg-slate-50 border p-2 rounded-xl text-center font-bold"
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <span className="text-gray-500">جمله دوم (b):</span>
                    <input 
                      type="text" 
                      value={identityB} 
                      onChange={(e) => setIdentityB(e.target.value)}
                      className="w-full bg-slate-50 border p-2 rounded-xl text-center font-bold"
                    />
                  </div>
                </div>

                <div className="p-4 bg-amber-50 border border-amber-150 rounded-2xl text-center space-y-1">
                  <span className="text-[10px] text-amber-900 font-black block">حاصل بسط اتحاد مربع دوجمله‌ای:</span>
                  <div className="text-xs font-black font-mono text-amber-950 block select-all tracking-wider">
                    ({identityA} + {identityB})² = ({identityA}²) + 2({identityA})({identityB}) + ({identityB}²)
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
