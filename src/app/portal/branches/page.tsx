'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { useConfirm } from '@/contexts/ConfirmContext';
import LoadingScreen from '@/components/ui/LoadingScreen';
import { Branch } from '@/types';
import { usePermissions } from '@/hooks/usePermissions';
import BranchModal, { BranchFormPayload } from '@/components/branches/BranchModal';

interface BranchItem extends Branch {
  counterUsed?: number;
}

export default function BranchesPage() {
  const { t, language } = useLanguage();
  const { showToast } = useToast();
  const { confirm } = useConfirm();
  const { hasPermission } = usePermissions();
  
  const [data, setData] = useState<BranchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('add');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingItem, setEditingItem] = useState<BranchItem | null>(null);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/admin/branches`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'Accept-Language': language
        }
      });
      const result = await res.json();
      if (result.status) {
        setData(result.data);
      }
    } catch {
      showToast(t('fetch_failed'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const handleOpenModal = (type: string, item: BranchItem | null = null) => {
    setModalType(type);
    if (type === 'edit' && item) {
      setEditingId(item.id);
      setEditingItem(item);
    } else {
      setEditingId(null);
      setEditingItem(null);
    }
    setShowModal(true);
  };

  const handleSubmit = async (submitData: BranchFormPayload) => {
    try {
      const token = localStorage.getItem('auth_token');
      const url = modalType === 'add' 
        ? `${process.env.NEXT_PUBLIC_API_URL || ''}/admin/branches` 
        : `${process.env.NEXT_PUBLIC_API_URL || ''}/admin/branches/${editingId}`;
      const method = modalType === 'add' ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'Accept-Language': language
        },
        body: JSON.stringify(submitData)
      });
      
      const result = await res.json();
      if (result.status) {
        setShowModal(false);
        fetchData();
        showToast(result.message, 'success');
      } else {
        showToast(result.message, 'error');
      }
    } catch {
      showToast(t('conn_error'), 'error');
    }
  };

  const handleDelete = async (id: number) => {
    const isConfirmed = await confirm({
      title: t('confirm_delete'),
      description: t('cannot_delete_used'),
      icon: 'danger'
    });
    if (!isConfirmed) return;

    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/admin/branches/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'Accept-Language': language
        }
      });
      const result = await res.json();
      if (result.status) {
        fetchData();
        showToast(result.message, 'success');
      } else {
        showToast(result.message, 'error');
      }
    } catch {
      showToast(t('conn_error'), 'error');
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <>
      <div className="animate-fade-in-up pb-10">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">{t('branches')}</h2>
          </div>
          {hasPermission('create_branches') && (
            <button 
              onClick={() => handleOpenModal('add')}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-2.5 rounded-xl hover:shadow-lg hover:shadow-indigo-500/30 hover:-translate-y-0.5 transition-all duration-300 font-bold flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              {t('add_branch')}
            </button>
          )}
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-l from-indigo-500 to-purple-500"></div>
          <div className="p-6 overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 text-slate-700 uppercase border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">{t('branch_name')}</th>
                  <th className="px-6 py-4">{t('branch_phone')}</th>
                  <th className="px-6 py-4">{t('status')}</th>
                  <th className="px-6 py-4">{t('added_by')}</th>
                  <th className="px-6 py-4">{t('updated_by')}</th>
                  <th className="px-6 py-4 text-center">{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 && !loading && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500 font-bold">{t('no_data')}</td>
                  </tr>
                )}
                {data.map((item: BranchItem) => (
                  <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900">{item.name}</td>
                    <td className="px-6 py-4 text-slate-900">{item.phones}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${item.active == 1 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {item.active == 1 ? t('active') : t('inactive')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-900 font-medium whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-indigo-600 text-xs font-black">{item.added?.name || '---'}</span>
                        <span className="text-[10px] text-slate-500">{item.created_at ? new Date(item.created_at).toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US') : '---'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-900 font-medium whitespace-nowrap">
                      {item.updatedby ? (
                        <div className="flex flex-col">
                          <span className="text-amber-600 text-xs font-black">{item.updatedby.name}</span>
                          <span className="text-[10px] text-slate-500">{item.updated_at ? new Date(item.updated_at).toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US') : ''}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs font-bold italic">{t('not_updated')}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {hasPermission('edit_branches') && (
                          <button 
                            onClick={() => handleOpenModal('edit', item)} 
                            className="p-2 text-amber-500 hover:bg-amber-50 rounded-lg transition-colors"
                            title={t('edit')}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                        )}
                        {hasPermission('delete_branches') && !(item.counterUsed && item.counterUsed > 0) && (
                          <button 
                            onClick={() => handleDelete(item.id)} 
                            className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                            title={t('delete')}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <BranchModal
          isOpen={showModal}
          modalType={modalType as 'add' | 'edit'}
          editingItem={editingItem}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
}
