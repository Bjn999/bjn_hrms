'use client';

import { createPortal } from 'react-dom';
import { useLanguage } from '@/contexts/LanguageContext';

interface PlanOption {
  id: number;
  name: string;
  price_monthly: number;
  price_yearly: number;
  max_users: number;
}

interface SubFormState {
  plan_id: string;
  start_date: string;
  end_date: string;
  billing_cycle: 'monthly' | 'yearly' | 'lifetime' | 'free' | 'custom';
  price: number;
  currency: string;
  status: 'active' | 'expired' | 'canceled' | 'trial';
  notes: string;
}

interface CompanySubscriptionModalProps {
  isOpen: boolean;
  companyName: string;
  availablePlans: PlanOption[];
  subForm: SubFormState;
  setSubForm: React.Dispatch<React.SetStateAction<SubFormState>>;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onPlanChange: (planIdStr: string) => void;
  onBillingCycleChange: (cycle: SubFormState['billing_cycle']) => void;
}

export default function CompanySubscriptionModal({
  isOpen,
  companyName,
  availablePlans,
  subForm,
  setSubForm,
  submitting,
  onClose,
  onSubmit,
  onPlanChange,
  onBillingCycleChange,
}: CompanySubscriptionModalProps) {
  const { language, t } = useLanguage();

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div
        className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-slate-700 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white">{t('change_subscription_title')}</h3>
            <p className="text-slate-400 text-xs mt-0.5">{companyName}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">{t('plan_name')} *</label>
            <select
              required
              value={subForm.plan_id}
              onChange={(e) => onPlanChange(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500 text-sm"
            >
              <option value="">{language === 'ar' ? 'اختر الباقة...' : 'Select Plan...'}</option>
              {availablePlans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.max_users >= 999999 ? t('unlimited') : `${p.max_users} ${t('users_label')}`} - ${p.price_monthly}/mo)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">{t('billing_cycle')} *</label>
              <select
                value={subForm.billing_cycle}
                onChange={(e) => onBillingCycleChange(e.target.value as SubFormState['billing_cycle'])}
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500 text-sm"
              >
                <option value="monthly">{t('cycle_monthly')}</option>
                <option value="yearly">{t('cycle_yearly')}</option>
                <option value="free">{t('cycle_free')}</option>
                <option value="lifetime">{t('cycle_lifetime')}</option>
                <option value="custom">{t('cycle_custom')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">{t('amount')} ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={subForm.price}
                onChange={(e) => setSubForm({ ...subForm, price: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">{t('start_date')} *</label>
              <input
                type="date"
                required
                value={subForm.start_date}
                onChange={(e) => setSubForm({ ...subForm, start_date: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">{t('end_date')}</label>
              <input
                type="date"
                value={subForm.end_date}
                onChange={(e) => setSubForm({ ...subForm, end_date: e.target.value })}
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500 text-sm"
              />
              <p className="text-[11px] text-slate-500 mt-1">{t('no_end_date')}</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">{t('status')} *</label>
            <select
              value={subForm.status}
              onChange={(e) => setSubForm({ ...subForm, status: e.target.value as SubFormState['status'] })}
              className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500 text-sm"
            >
              <option value="active">{t('sub_status_active')}</option>
              <option value="trial">{t('sub_status_trial')}</option>
              <option value="expired">{t('sub_status_expired')}</option>
              <option value="canceled">{t('sub_status_canceled')}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">{t('notes')}</label>
            <textarea
              rows={2}
              value={subForm.notes}
              onChange={(e) => setSubForm({ ...subForm, notes: e.target.value })}
              placeholder={language === 'ar' ? 'ملاحظات حول سبب الترقية أو تفاصيل الفاتورة...' : 'Notes regarding subscription or invoice...'}
              className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500 text-sm"
            ></textarea>
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-sm transition-all"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl text-sm transition-all disabled:opacity-50"
            >
              {submitting ? t('saving') : t('save')}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

