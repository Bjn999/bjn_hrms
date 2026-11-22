'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Branch } from '@/types';

interface BranchItem extends Branch {
  counterUsed?: number;
}

export interface BranchFormPayload {
  name: string;
  address: string;
  phones: string;
  email: string;
  active: string;
  latitude: string;
  longitude: string;
  geofence_radius: string;
}

interface BranchModalProps {
  isOpen: boolean;
  modalType: 'add' | 'edit';
  editingItem: BranchItem | null;
  onClose: () => void;
  onSubmit: (formData: BranchFormPayload) => Promise<void>;
}

export default function BranchModal({
  isOpen,
  modalType,
  editingItem,
  onClose,
  onSubmit,
}: BranchModalProps) {
  const { t, language } = useLanguage();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);

  const [formData, setFormData] = useState<BranchFormPayload>({
    name: '',
    address: '',
    phones: '',
    email: '',
    active: '1',
    latitude: '',
    longitude: '',
    geofence_radius: '100',
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      if (modalType === 'edit' && editingItem) {
        setFormData({
          name: editingItem.name || '',
          address: editingItem.address || '',
          phones: editingItem.phones || '',
          email: editingItem.email || '',
          active: String(editingItem.active ?? 1),
          latitude: editingItem.latitude !== null && editingItem.latitude !== undefined ? String(editingItem.latitude) : '',
          longitude: editingItem.longitude !== null && editingItem.longitude !== undefined ? String(editingItem.longitude) : '',
          geofence_radius: editingItem.geofence_radius ? String(editingItem.geofence_radius) : '100',
        });
      } else {
        setFormData({
          name: '',
          address: '',
          phones: '',
          email: '',
          active: '1',
          latitude: '',
          longitude: '',
          geofence_radius: '100',
        });
      }
      setLocationNotice(null);
    }, 0);
    return () => clearTimeout(timer);
  }, [modalType, editingItem, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationNotice(language === 'ar' ? 'متصفحك لا يدعم تحديد الموقع الجغرافي' : 'Geolocation is not supported by your browser');
      return;
    }

    setIsLocating(true);
    setLocationNotice(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const accuracy = Math.round(pos.coords.accuracy);
        setFormData((prev) => ({
          ...prev,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
        setIsLocating(false);
        const accuracyMsg = accuracy > 1000
          ? (language === 'ar' 
              ? `تم الجلب عبر تقريب شبكة الاتصال/IP بدقة تقريبية (±${(accuracy / 1000).toFixed(1)} كم). يفضل فتح خرائط Google والتأكد من موقع الفرع الدقيق.`
              : `Fetched via network/IP with approx accuracy (±${(accuracy / 1000).toFixed(1)} km). Please verify on Google Maps.`)
          : (language === 'ar' 
              ? `تم جلب إحداثيات موقعك بنجاح (دقة: ±${accuracy} متر)`
              : `Location fetched successfully (accuracy: ±${accuracy}m)`);
        setLocationNotice(accuracyMsg);
      },
      (err) => {
        setIsLocating(false);
        let msg = language === 'ar' ? 'تعذر جلب الموقع الجغرافي' : 'Failed to retrieve location';
        if (err.code === 1) {
          msg = language === 'ar' ? 'يرجى إعطاء الإذن للمتصفح للوصول إلى الموقع' : 'Permission denied to access location';
        }
        setLocationNotice(msg);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl p-6 sm:p-8 animate-zoom-in relative overflow-hidden my-8 max-h-[90vh] flex flex-col">
        <div className="absolute top-0 right-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-teal-500 to-purple-500"></div>

        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">
                {modalType === 'add' ? t('add_branch') : t('edit_branch')}
              </h3>
              <p className="text-xs text-slate-500">
                {language === 'ar' ? 'بيانات الفرع وتحديد النطاق الجغرافي لبصمة الموبايل' : 'Branch details and geofencing for mobile attendance'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto px-1 flex-1">
          {/* Branch Basic Info */}
          <div>
            <label className="block text-sm font-black text-slate-900 mb-1.5">{t('branch_name')} *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder={language === 'ar' ? 'مثال: الفرع الرئيسي - الرياض' : 'e.g. Main Branch - Riyadh'}
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-black text-slate-900 mb-1.5">{t('branch_address')} *</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              placeholder={language === 'ar' ? 'مثال: حي العليا - طريق الملك فهد' : 'e.g. King Fahd Road, Olaya'}
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-black text-slate-900 mb-1.5">{t('branch_phone')} *</label>
              <input
                type="text"
                name="phones"
                value={formData.phones}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-black text-slate-900 mb-1.5">{t('branch_email')}</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* GPS Geofencing Section */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-teal-100 text-teal-700 rounded-lg">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </span>
                <span className="text-sm font-black text-slate-900">
                  {language === 'ar' ? 'الموقع الجغرافي لبصمة الموبايل (GPS)' : 'Mobile Attendance Geofence'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleGetCurrentLocation}
                disabled={isLocating}
                className="px-3 py-1.5 text-xs font-bold bg-white text-indigo-600 hover:bg-indigo-50 border border-indigo-200 rounded-lg shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-50"
              >
                {isLocating ? (
                  <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <circle cx="12" cy="12" r="10" strokeWidth="4" className="opacity-25" />
                    <path d="M4 12a8 8 0 018-8" strokeWidth="4" className="opacity-75" />
                  </svg>
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
                {language === 'ar' ? 'تحديد موقعي الحالي' : 'Use Current Location'}
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              {language === 'ar'
                ? 'يمكنك نسخ خطوط الطول والعرض مباشرة من خرائط Google Maps (وهي الطريقة الأدق للفرع) أو الضغط على "تحديد موقعي الحالي" إذا كان جهازك يدعم GPS حقيقي.'
                : 'Copy coordinates from Google Maps (recommended for exact branch location) or click "Use Current Location".'}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={
                  formData.latitude && formData.longitude
                    ? `https://www.google.com/maps?q=${formData.latitude},${formData.longitude}`
                    : 'https://www.google.com/maps'
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg shadow-sm transition-all"
              >
                <svg className="w-4 h-4 text-rose-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/>
                </svg>
                {formData.latitude && formData.longitude
                  ? (language === 'ar' ? 'معاينة الموقع على Google Maps' : 'Preview on Google Maps')
                  : (language === 'ar' ? 'فتح Google Maps لنسخ الإحداثيات' : 'Open Google Maps')}
              </a>
            </div>

            {locationNotice && (
              <div className="text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 p-2 rounded-lg">
                {locationNotice}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'ar' ? 'خط العرض (Latitude)' : 'Latitude'}
                </label>
                <input
                  type="number"
                  step="any"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleChange}
                  placeholder="e.g. 24.713552"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 font-bold focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'ar' ? 'خط الطول (Longitude)' : 'Longitude'}
                </label>
                <input
                  type="number"
                  step="any"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleChange}
                  placeholder="e.g. 46.675296"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 font-bold focus:ring-2 focus:ring-teal-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'ar' ? 'نصف القطر المسموح للبصمة (بالمتر)' : 'Allowed Radius (in meters)'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="10"
                  max="5000"
                  name="geofence_radius"
                  value={formData.geofence_radius}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 font-bold focus:ring-2 focus:ring-teal-500 outline-none"
                />
                <span className="text-xs font-black text-slate-500 whitespace-nowrap">
                  {language === 'ar' ? 'متر' : 'Meters'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {language === 'ar' ? 'الافتراضي 100 متر حول مبنى الفرع (ينصح بـ 50 إلى 200 متر).' : 'Default 100m around branch (recommended 50m - 200m).'}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-black text-slate-900 mb-1.5">{t('status')}</label>
            <select
              name="active"
              value={formData.active}
              onChange={handleChange}
              disabled={modalType === 'edit' && (editingItem?.counterUsed || 0) > 0}
              className={`w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${modalType === 'edit' && (editingItem?.counterUsed || 0) > 0 ? 'bg-slate-50 cursor-not-allowed opacity-70' : ''}`}
            >
              <option value="1">{t('active')}</option>
              <option value="0">{t('inactive')}</option>
            </select>
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-black hover:bg-indigo-700 shadow-md transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting && (
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <circle cx="12" cy="12" r="10" strokeWidth="4" className="opacity-25" />
                  <path d="M4 12a8 8 0 018-8" strokeWidth="4" className="opacity-75" />
                </svg>
              )}
              {t('save')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-all"
            >
              {t('cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

