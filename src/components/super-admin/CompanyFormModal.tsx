'use client';

import { createPortal } from 'react-dom';
import { useLanguage } from '@/contexts/LanguageContext';

interface CompanyFormData {
  company_name: string;
  company_code: string;
  domain: string;
  is_active: number;
  admin_name: string;
  auth_username: string;
  admin_email: string;
  admin_password: string;
}

interface CompanyFormModalProps {
  isOpen: boolean;
  editingId: number | null;
  formData: CompanyFormData;
  setFormData: React.Dispatch<React.SetStateAction<CompanyFormData>>;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function CompanyFormModal({
  isOpen,
  editingId,
  formData,
  setFormData,
  submitting,
  onClose,
  onSubmit,
}: CompanyFormModalProps) {
  const { language } = useLanguage();

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto text-white">
        <div className="p-6 border-b border-slate-700 flex items-center justify-between sticky top-0 bg-slate-800 z-10">
          <h2 className="text-2xl font-bold text-white">
            {editingId
              ? language === 'ar'
                ? 'تعديل شركة'
                : 'Edit Company'
              : language === 'ar'
              ? 'إضافة شركة جديدة'
              : 'Add New Company'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-6">
          {/* Company Information */}
          <div>
            <h3 className="text-lg font-semibold text-blue-400 mb-4 pb-2 border-b border-slate-700/50">
              {language === 'ar' ? 'بيانات الشركة' : 'Company Details'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  {language === 'ar' ? 'اسم الشركة *' : 'Company Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.company_name}
                  onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  {language === 'ar' ? 'النطاق (Domain)' : 'Domain'}
                </label>
                <input
                  type="text"
                  value={formData.domain}
                  onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="e.g. company.example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  {language === 'ar' ? 'حالة الشركة' : 'Company Status'}
                </label>
                <select
                  value={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: parseInt(e.target.value) })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option value={1}>{language === 'ar' ? 'نشط' : 'Active'}</option>
                  <option value={0}>{language === 'ar' ? 'غير نشط' : 'Inactive'}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Admin Information (Only on Create) */}
          {!editingId && (
            <div>
              <h3 className="text-lg font-semibold text-emerald-400 mb-4 pb-2 border-b border-slate-700/50 mt-4">
                {language === 'ar' ? 'بيانات مدير الشركة (Admin)' : 'Company Admin Details'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    {language === 'ar' ? 'الاسم الكامل *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    required={!editingId}
                    value={formData.admin_name}
                    onChange={(e) => setFormData({ ...formData, admin_name: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    {language === 'ar' ? 'اسم المستخدم (للدخول) *' : 'Username (for login) *'}
                  </label>
                  <input
                    type="text"
                    required={!editingId}
                    value={formData.auth_username}
                    onChange={(e) => setFormData({ ...formData, auth_username: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    {language === 'ar' ? 'البريد الإلكتروني *' : 'Email Address *'}
                  </label>
                  <input
                    type="email"
                    required={!editingId}
                    value={formData.admin_email}
                    onChange={(e) => setFormData({ ...formData, admin_email: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">
                    {language === 'ar' ? 'كلمة المرور *' : 'Password *'}
                  </label>
                  <input
                    type="password"
                    required={!editingId}
                    minLength={6}
                    value={formData.admin_password}
                    onChange={(e) => setFormData({ ...formData, admin_password: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
              <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                <p className="text-sm text-blue-300 flex items-start gap-2">
                  <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  {language === 'ar'
                    ? 'سيتم إنشاء حساب مدير لهذه الشركة بهذه البيانات، وسيتم إنشاء نظام حضور وانصراف (Area) لها في BioTime تلقائياً.'
                    : 'An admin account will be created with these credentials, and a corresponding BioTime Area will be created automatically.'}
                </p>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-700">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl font-medium text-slate-300 hover:bg-slate-700 transition-colors disabled:opacity-50"
            >
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-blue-500/30 flex items-center gap-2 disabled:opacity-50"
            >
              {submitting && (
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              )}
              {language === 'ar' ? 'حفظ البيانات' : 'Save Details'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

