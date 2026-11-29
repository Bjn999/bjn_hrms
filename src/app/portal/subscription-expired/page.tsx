'use client';

import { useRouter } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';

export default function SubscriptionExpiredPage() {
  const { language } = useLanguage();
  const router = useRouter();
  const isAr = language === 'ar';

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_role');
    localStorage.removeItem('auth_permissions');
    router.replace('/login');
  };

  return (
    <div
      className="min-h-[75vh] flex items-center justify-center p-6"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 max-w-lg w-full p-8 text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black text-slate-900">
            {isAr ? 'انتهى اشتراك الشركة مؤقتاً' : 'Company Subscription Expired'}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isAr
              ? 'تم إيقاف خدمات النظام مؤقتاً بسبب انتهاء أو إلغاء باقة الاشتراك الخاصة بشركتك. يمكنك تقديم طلب تجديد أو ترقية لاستعادة الوصول الكامل فوراً.'
              : 'System services have been paused because your company subscription has expired or been canceled. You can submit a renewal or upgrade request to restore full access.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.push('/portal/settings')}
            className="flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            {isAr ? 'تجديد / ترقية الاشتراك' : 'Renew / Upgrade Plan'}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex-1 py-3 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-all cursor-pointer"
          >
            {isAr ? 'تسجيل الخروج' : 'Sign Out'}
          </button>
        </div>
      </div>
    </div>
  );
}
