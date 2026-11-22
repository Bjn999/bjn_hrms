'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/contexts/LanguageContext';

interface MobileAppDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileAppDownloadModal({ isOpen, onClose }: MobileAppDownloadModalProps) {
  const { language } = useLanguage();
  const isRtl = language === 'ar';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const downloadUrl = process.env.NEXT_PUBLIC_APK_DOWNLOAD_URL || '/downloads/bjn-hrms.apk';
  const isExternalUrl = /^https?:\/\//i.test(downloadUrl);

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in"
      dir={isRtl ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 end-5 w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header */}
        <div className="flex items-center gap-3.5 border-b border-slate-100 pb-4 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-1.0004 0-.5518.4482-1.0004.9993-1.0004.5518 0 1.0004.4486 1.0004 1.0004 0 .5518-.4486 1.0004-1.0004 1.0004m-11.046 0c-.5518 0-1.0004-.4486-1.0004-1.0004 0-.5518.4486-1.0004 1.0004-1.0004.5511 0 .9993.4486.9993 1.0004 0 .5518-.4482 1.0004-.9993 1.0004m11.4045-6.02l1.9973-3.4592a.416.416 0 00-.1521-.5676.416.416 0 00-.5676.1521l-2.0223 3.503C15.5902 8.4116 13.8533 8.125 12 8.125c-1.8533 0-3.5902.2866-5.1368.8247L4.8409 5.4467a.4161.4161 0 00-.5676-.1521.4157.4157 0 00-.1521.5676l1.9973 3.4592C2.6889 11.1867.3438 14.6581.3438 18.7247h23.3125c0-4.0666-2.3452-7.538-5.7758-9.4033z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              {isRtl ? 'تطبيق الجوال (BJN HRMS)' : 'BJN HRMS Mobile App'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isRtl
                ? 'حمّل التطبيق الرسمي لأجهزة الأندرويد مباشرة'
                : 'Download the official app directly for Android devices'}
            </p>
          </div>
        </div>

        {/* Simple Download Card */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold text-slate-700">
              {isRtl ? 'نسخة الأندرويد الشاملة (APK)' : 'Universal Android Package (APK)'}
            </span>
            <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-600 font-mono font-semibold">
              54.8 MB
            </span>
          </div>

          <a
            href={downloadUrl}
            download={isExternalUrl ? undefined : 'bjn-hrms.apk'}
            target={isExternalUrl ? '_blank' : undefined}
            rel={isExternalUrl ? 'noopener noreferrer' : undefined}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>{isRtl ? 'تحميل التطبيق الآن (APK)' : 'Download App Now (APK)'}</span>
          </a>

          <p className="text-[11px] text-center text-slate-400">
            {isRtl
              ? 'الإصدار 1.0.0 • متوافق مع جميع هواتف وأجهزة تابلت الأندرويد'
              : 'Version 1.0.0 • Compatible with all Android phones & tablets'}
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}
