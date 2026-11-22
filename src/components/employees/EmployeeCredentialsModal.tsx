'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { usePermissions } from '@/hooks/usePermissions';

interface EmployeeCredentialsModalProps {
  user: {
    empId: number;
    empName: string;
    username: string;
    email: string;
    initialPassword?: string;
  } | null;
  onClose: () => void;
  onPasswordUpdated?: (empId: number, newPassword: string) => void;
}

export default function EmployeeCredentialsModal({
  user,
  onClose,
  onPasswordUpdated,
}: EmployeeCredentialsModalProps) {
  const { language } = useLanguage();
  const { showToast } = useToast();
  const { hasPermission } = usePermissions();

  const [showPassword, setShowPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(() => {
      setCurrentPassword(user.initialPassword || '');
      setShowPassword(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [user]);

  if (!user || typeof document === 'undefined') return null;

  const canResetPassword = hasPermission('edit_employees') || hasPermission('toggle_employee_login');

  const handleGenerateNewRandomPassword = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/admin/employees/${user.empId}/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'Accept-Language': language,
        },
        body: JSON.stringify({}),
      });

      const result = await res.json();
      if (res.ok && result.status) {
        const generated = result.initial_password || '';
        setCurrentPassword(generated);
        setShowPassword(true);
        if (onPasswordUpdated && generated) {
          onPasswordUpdated(user.empId, generated);
        }
        showToast(
          result.message || (language === 'ar' ? 'تم توليد وتحديث كلمة مرور جديدة بنجاح' : 'New random password generated successfully'),
          'success'
        );
      } else {
        showToast(
          result.message || (language === 'ar' ? 'تعذر إعادة تعيين كلمة المرور' : 'Failed to reset password'),
          'error'
        );
      }
    } catch {
      showToast(language === 'ar' ? 'خطأ في الاتصال بالخادم' : 'Connection error', 'error');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-100 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 end-5 text-slate-400 hover:text-slate-600 font-bold transition-colors"
        >
          ✕
        </button>

        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-bold">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              {language === 'ar' ? 'بيانات دخول الموظف' : 'Employee Login Credentials'}
            </h3>
            <p className="text-xs text-slate-500 font-medium">{user.empName}</p>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          {/* Username */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex items-center justify-between">
            <div>
              <span className="block text-xs font-bold text-slate-400 mb-0.5">
                {language === 'ar' ? 'اسم المستخدم' : 'Username'}
              </span>
              <span className="font-mono font-bold text-slate-800">{user.username || '-'}</span>
            </div>
            {user.username && (
              <button
                onClick={() => {
                  navigator.clipboard.writeText(user.username);
                  showToast(language === 'ar' ? 'تم نسخ اسم المستخدم' : 'Username copied', 'success');
                }}
                className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-white transition-colors"
                title={language === 'ar' ? 'نسخ' : 'Copy'}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>
            )}
          </div>

          {/* Email */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
            <span className="block text-xs font-bold text-slate-400 mb-0.5">
              {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
            </span>
            <span className="font-bold text-slate-800 break-all">
              {user.email || (language === 'ar' ? 'غير مسجل' : 'Not registered')}
            </span>
          </div>

          {/* Initial Password with Eye Toggle & Copy */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex items-center justify-between">
            <div>
              <span className="block text-xs font-bold text-slate-400 mb-0.5">
                {language === 'ar' ? 'كلمة المرور الابتدائية' : 'Initial Password'}
              </span>
              <span className="font-mono font-bold text-slate-800 tracking-wider">
                {currentPassword
                  ? showPassword
                    ? currentPassword
                    : '••••••••'
                  : language === 'ar'
                  ? 'غير محددة (اضغط إعادة تعيين بالأسفل)'
                  : 'Not set (click reset below)'}
              </span>
            </div>
            {currentPassword && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(currentPassword);
                    showToast(language === 'ar' ? 'تم نسخ كلمة المرور' : 'Password copied', 'success');
                  }}
                  className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-white transition-colors"
                  title={language === 'ar' ? 'نسخ' : 'Copy'}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-white transition-colors"
                  title={showPassword ? (language === 'ar' ? 'إخفاء' : 'Hide') : (language === 'ar' ? 'إظهار' : 'Show')}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a10.046 10.046 0 012.122-.387c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21M3 3l18 18" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* 1-Click Random 8-Digit Password Reset */}
          {canResetPassword && (
            <button
              type="button"
              disabled={saving}
              onClick={handleGenerateNewRandomPassword}
              className="w-full py-2.5 px-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-2xl font-bold text-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <svg className={`w-4 h-4 ${saving ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {saving
                ? language === 'ar'
                  ? 'جارٍ توليد كلمة مرور جديدة...'
                  : 'Generating new password...'
                : language === 'ar'
                ? 'إعادة تعيين كلمة مرور عشوائية جديدة (8 أرقام)'
                : 'Reset to New 8-Digit Random Password'}
            </button>
          )}
        </div>

        <div className="pt-1">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors"
          >
            {language === 'ar' ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
