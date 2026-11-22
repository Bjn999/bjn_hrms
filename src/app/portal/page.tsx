'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';

interface DashboardUser {
  name?: string;
  role?: string;
  permissions?: string[];
  employee?: {
    emp_code?: string | number;
    employee_code?: string | number;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface RecentLeaveRequest {
  id: number | string;
  emp_name: string;
  vacation_type: string;
  start_date: string;
  end_date: string;
  days_count: number;
  status: string;
}

interface DashboardData {
  employee?: {
    emp_name?: string;
    emp_code?: string | number;
    employee_code?: string | number;
    emp_start_date?: string;
    emp_salary?: number;
    job_name?: string;
    department_name?: string;
    branch_name?: string;
  };
  attendance?: {
    current_month?: string;
    current_year_month?: string;
    present?: number;
    absent?: number;
    present_days?: number;
    absent_days?: number;
    late_days?: number;
    total_hours?: number;
  };
  financials?: {
    net_salary?: number | null;
    basic_salary?: number;
    total_benefits?: number;
    total_additions?: number;
    total_deductions?: number;
    salary_record_id?: number | string | null;
    has_salary_permission?: boolean;
    permission_message?: string;
  };
  vacations?: {
    remaining_days?: number;
    used_days?: number;
    pending_days?: number;
    pending_requests?: number;
  };
  company_overview?: {
    total_employees?: number;
    active_employees?: number;
    present_today?: number;
    absent_today?: number;
    pending_leave_requests?: number;
    branches_count?: number;
    departments_count?: number;
    total_branches?: number;
    total_departments?: number;
    monthly_payroll?: number;
    recent_leave_requests?: RecentLeaveRequest[];
    [key: string]: number | string | boolean | RecentLeaveRequest[] | null | undefined;
  };
}

export default function DashboardPage() {
  const { t, language } = useLanguage();
  const { showToast } = useToast();
  const router = useRouter();
  const [adminUser, setAdminUser] = useState<DashboardUser | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'company' | 'personal'>('company');

  const canViewCompanyDashboard = useCallback((user: DashboardUser | null) => {
    if (!user) return false;
    return user.role === 'company_admin' || 
           user.role === 'hr_manager' || 
           user.permissions?.includes('view_company_dashboard');
  }, []);

  const fetchEmployeeDashboardData = useCallback(async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) return;

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/user/personal-dashboard`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'Accept-Language': language
        }
      });
      const data = await res.json();
      if (data.status) {
        setDashboardData(data.data);
      }
    } catch (error) {
      console.error('Error fetching personal dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [language]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (typeof window !== 'undefined') {
        const userStr = localStorage.getItem('auth_user');
        if (userStr) {
          try {
            const user = JSON.parse(userStr) as DashboardUser;
            setAdminUser(user);
            
            const hasCompanyAccess = canViewCompanyDashboard(user);
            if (!hasCompanyAccess) {
              setActiveTab('personal');
            } else {
              setActiveTab('company');
            }
            
            // Fetch personal employee data for all users
            fetchEmployeeDashboardData();
          } catch (e) {
            console.error(e);
            setLoading(false);
          }
        } else {
          setLoading(false);
        }
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [canViewCompanyDashboard, fetchEmployeeDashboardData]);

  const handleViewSalaryDetails = () => {
    if (dashboardData?.financials?.has_salary_permission === false) {
      showToast(dashboardData.financials.permission_message || (language === 'ar' ? 'ليس لديك صلاحية رؤية تفاصيل الراتب' : 'You do not have permission to view salary details'), 'error');
      return;
    }

    if (!dashboardData?.financials?.salary_record_id) {
      showToast(language === 'ar' ? 'لم يتم احتساب أو فتح مسير الراتب للشهر الحالي بعد' : 'Salary record is not available for the current month yet', 'warning');
      return;
    }

    router.push(`/portal/employee-salaries/print/${dashboardData.financials.salary_record_id}`);
  };

  if (loading) {
    return <div className="text-center mt-20 text-slate-500 font-bold">{t('loading')}</div>;
  }

  const hasCompanyStatsView = canViewCompanyDashboard(adminUser);

  return (
    <div className="animate-fade-in-up">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">{t('overview')}</h2>
          <p className="text-slate-500 mt-1">{t('welcome')} {adminUser?.name}</p>
        </div>
        <div className="hidden sm:block">
          <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-slate-600">{t('system_online')}</span>
          </div>
        </div>
      </div>

      {/* Tabs Header for users with company dashboard permissions */}
      {hasCompanyStatsView && (
        <div className="flex bg-slate-200/70 p-1.5 rounded-2xl mb-8 border border-slate-200 max-w-md shadow-inner">
          <button
            onClick={() => setActiveTab('company')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold transition-all duration-200 ${
              activeTab === 'company'
                ? 'bg-white text-indigo-600 shadow-md'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
            {language === 'ar' ? 'إحصائيات الشركة' : 'Company Overview'}
          </button>
          <button
            onClick={() => setActiveTab('personal')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold transition-all duration-200 ${
              activeTab === 'personal'
                ? 'bg-white text-indigo-600 shadow-md'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            {language === 'ar' ? 'ملخصي الشخصي' : 'My Personal Summary'}
          </button>
        </div>
      )}

      {activeTab === 'company' && hasCompanyStatsView ? (
        <>
          {/* Admin Stats Cards Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              {
                title: t('total_employees'),
                value: Number(dashboardData?.company_overview?.total_employees ?? 0).toLocaleString(),
                subtitle: language === 'ar'
                  ? `نشط: ${dashboardData?.company_overview?.active_employees ?? 0}`
                  : `Active: ${dashboardData?.company_overview?.active_employees ?? 0}`,
                icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
                circleBg: 'bg-indigo-500/10',
                iconBox: 'bg-indigo-50 text-indigo-600'
              },
              {
                title: t('current_month_salaries'),
                value: Number(dashboardData?.company_overview?.current_month_salaries ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
                subtitle: dashboardData?.attendance?.current_month || '-',
                icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
                circleBg: 'bg-emerald-500/10',
                iconBox: 'bg-emerald-50 text-emerald-600'
              },
              {
                title: t('pending_leave_requests'),
                value: Number(dashboardData?.company_overview?.pending_leave_requests ?? 0).toLocaleString(),
                subtitle: language === 'ar' ? 'بانتظار الاعتماد' : 'Awaiting approval',
                icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
                circleBg: 'bg-amber-500/10',
                iconBox: 'bg-amber-50 text-amber-600'
              },
              {
                title: t('absences_today'),
                value: Number(dashboardData?.company_overview?.absences_today ?? 0).toLocaleString(),
                subtitle: language === 'ar'
                  ? `حضور اليوم: ${dashboardData?.company_overview?.present_today ?? 0}`
                  : `Present today: ${dashboardData?.company_overview?.present_today ?? 0}`,
                icon: 'M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a6 6 0 00-6 6v1h12v-1a6 6 0 00-6-6z M21 12h-6',
                circleBg: 'bg-rose-500/10',
                iconBox: 'bg-rose-50 text-rose-600'
              }
            ].map((stat, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className={`absolute rtl:-left-4 ltr:-right-4 -top-4 w-24 h-24 ${stat.circleBg} rounded-full group-hover:scale-150 transition-transform duration-500`}></div>
                <div className="flex justify-between items-start relative z-10">
                  <div>
                    <p className="text-sm font-medium text-slate-500 mb-1">{stat.title}</p>
                    <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
                    <p className="text-xs text-slate-400 mt-1 font-medium">{stat.subtitle}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl ${stat.iconBox} flex items-center justify-center`}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} /></svg>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Organizational Summary */}
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-slate-100 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4">
                  {language === 'ar' ? 'ملخص الهيكل التنظيمي' : 'Organization Summary'}
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl">
                    <span className="text-sm font-medium text-slate-600">{language === 'ar' ? 'عدد الفروع' : 'Branches'}</span>
                    <span className="text-base font-black text-indigo-600">{dashboardData?.company_overview?.branches_count ?? 0}</span>
                  </div>
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl">
                    <span className="text-sm font-medium text-slate-600">{language === 'ar' ? 'عدد الإدارات والأقسام' : 'Departments'}</span>
                    <span className="text-base font-black text-emerald-600">{dashboardData?.company_overview?.departments_count ?? 0}</span>
                  </div>
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl">
                    <span className="text-sm font-medium text-slate-600">{language === 'ar' ? 'الموظفون على رأس العمل' : 'Active Employees'}</span>
                    <span className="text-base font-black text-blue-600">{dashboardData?.company_overview?.active_employees ?? 0}</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-6">
                <button
                  onClick={() => router.push('/portal/employees')}
                  className="py-2.5 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  {language === 'ar' ? 'سجل الموظفين' : 'Employees'}
                </button>
                <button
                  onClick={() => router.push('/portal/vacation-requests')}
                  className="py-2.5 px-3 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  {language === 'ar' ? 'طلبات الإجازات' : 'Leave Requests'}
                </button>
              </div>
            </div>

            {/* Recent Leave Requests */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6 border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-800">
                  {language === 'ar' ? 'أحدث طلبات الإجازات' : 'Recent Leave Requests'}
                </h3>
                <button
                  onClick={() => router.push('/portal/vacation-requests')}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                >
                  {language === 'ar' ? 'عرض الكل ←' : 'View All →'}
                </button>
              </div>

              {Array.isArray(dashboardData?.company_overview?.recent_leave_requests) &&
              dashboardData.company_overview.recent_leave_requests.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-500 text-xs">
                        <th className="py-2.5 text-start font-bold">{language === 'ar' ? 'الموظف' : 'Employee'}</th>
                        <th className="py-2.5 text-start font-bold">{language === 'ar' ? 'النوع' : 'Type'}</th>
                        <th className="py-2.5 text-start font-bold">{language === 'ar' ? 'الفترة' : 'Period'}</th>
                        <th className="py-2.5 text-center font-bold">{language === 'ar' ? 'الأيام' : 'Days'}</th>
                        <th className="py-2.5 text-center font-bold">{language === 'ar' ? 'الحالة' : 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {dashboardData.company_overview.recent_leave_requests.map((req: RecentLeaveRequest) => (
                        <tr key={req.id} className="hover:bg-slate-50/70">
                          <td className="py-3 font-bold text-slate-800">{req.emp_name}</td>
                          <td className="py-3 text-slate-600">{req.vacation_type}</td>
                          <td className="py-3 text-xs text-slate-500" dir="ltr">{req.start_date} → {req.end_date}</td>
                          <td className="py-3 text-center font-bold text-slate-700">{req.days_count}</td>
                          <td className="py-3 text-center">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              req.status === 'approved' ? 'bg-emerald-50 text-emerald-700' :
                              req.status === 'rejected' ? 'bg-rose-50 text-rose-700' :
                              req.status === 'cancelled' ? 'bg-slate-100 text-slate-600' :
                              'bg-amber-50 text-amber-700'
                            }`}>
                              {req.status === 'approved'
                                ? (language === 'ar' ? 'معتمد' : 'Approved')
                                : req.status === 'rejected'
                                ? (language === 'ar' ? 'مرفوض' : 'Rejected')
                                : req.status === 'cancelled'
                                ? (language === 'ar' ? 'ملغي' : 'Cancelled')
                                : (language === 'ar' ? 'قيد المراجعة' : 'Pending')}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="border-2 border-dashed border-slate-100 rounded-xl h-48 flex flex-col items-center justify-center bg-slate-50/50 text-slate-400 text-sm font-medium">
                  {language === 'ar' ? 'لا توجد طلبات إجازات حديثة' : 'No recent leave requests'}
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Personal Stats Cards Grid (4 Cards) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* 1. Personal Info Card */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center text-center hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3 shadow-inner">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              </div>
              <h3 className="font-bold text-slate-800 text-base mb-1">{language === 'ar' ? 'البيانات الشخصية' : 'Personal Info'}</h3>
              <p className="text-xs text-slate-500 mb-3">{language === 'ar' ? 'كود الموظف:' : 'Emp Code:'} {dashboardData?.employee?.emp_code || adminUser?.employee?.emp_code || '-'}</p>
              <div className="w-full bg-slate-50 rounded-2xl p-3.5 text-xs text-slate-600 space-y-2">
                <div className="flex justify-between"><span>{language === 'ar' ? 'الاسم:' : 'Name:'}</span> <span className="font-bold text-slate-800 truncate max-w-[120px]">{dashboardData?.employee?.emp_name || adminUser?.name}</span></div>
                <div className="flex justify-between"><span>{language === 'ar' ? 'المسمى الوظيفي:' : 'Job:'}</span> <span className="font-medium text-slate-700">{dashboardData?.employee?.job_name || '-'}</span></div>
                <div className="flex justify-between"><span>{language === 'ar' ? 'تاريخ التعيين:' : 'Start Date:'}</span> <span>{dashboardData?.employee?.emp_start_date || '-'}</span></div>
                <div className="flex justify-between border-t border-slate-200/80 pt-1.5 font-bold"><span>{language === 'ar' ? 'الراتب الأساسي:' : 'Basic Salary:'}</span> <span className="text-emerald-600">{Number(dashboardData?.employee?.emp_salary || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
              </div>
            </div>

            {/* 2. Attendance Summary Card */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center text-center hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-3 shadow-inner">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              </div>
              <h3 className="font-bold text-slate-800 text-base mb-1">{language === 'ar' ? 'الحضور للشهر الحالي' : 'Attendance'}</h3>
              <p className="text-xs text-slate-500 mb-3">{language === 'ar' ? 'الشهر المالي:' : 'Month:'} <span className="font-semibold text-slate-700">{dashboardData?.attendance?.current_month || '-'}</span></p>
              <div className="w-full bg-slate-50 rounded-2xl p-3.5 text-xs text-slate-600 space-y-2">
                <div className="flex justify-between"><span>{language === 'ar' ? 'أيام الحضور:' : 'Present Days:'}</span> <span className="font-bold text-emerald-600">{dashboardData?.attendance?.present || 0}</span></div>
                <div className="flex justify-between"><span>{language === 'ar' ? 'أيام الغياب:' : 'Absent Days:'}</span> <span className="font-bold text-rose-500">{dashboardData?.attendance?.absent || 0}</span></div>
                <div className="flex justify-between border-t border-slate-200/80 pt-1.5 font-medium"><span>{language === 'ar' ? 'الفترة:' : 'Period:'}</span> <span className="text-slate-500 text-[11px]">{dashboardData?.attendance?.current_year_month || '-'}</span></div>
              </div>
            </div>

            {/* 3. Leave & Vacations Summary Card */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center text-center hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-3 shadow-inner">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 className="font-bold text-slate-800 text-base mb-1">{language === 'ar' ? 'رصيد الإجازات' : 'Leave Balance'}</h3>
              <p className="text-xs text-slate-500 mb-3">{language === 'ar' ? 'للعام الميلادي الحالي' : 'Current Year'}</p>
              <div className="w-full bg-slate-50 rounded-2xl p-3.5 text-xs text-slate-600 space-y-2">
                <div className="flex justify-between"><span>{language === 'ar' ? 'الرصيد المتاح:' : 'Available:'}</span> <span className="font-black text-emerald-600">{dashboardData?.vacations?.remaining_days ?? 0} {t('days_unit')}</span></div>
                <div className="flex justify-between"><span>{language === 'ar' ? 'المستهلك:' : 'Used:'}</span> <span className="font-bold text-blue-600">{dashboardData?.vacations?.used_days ?? 0} {t('days_unit')}</span></div>
                <div className="flex justify-between border-t border-slate-200/80 pt-1.5 font-medium"><span>{language === 'ar' ? 'قيد المراجعة:' : 'Pending:'}</span> <span className="font-bold text-amber-600">{dashboardData?.vacations?.pending_days ?? 0} {t('days_unit')}</span></div>
              </div>

              <button
                onClick={() => router.push('/portal/my-vacations')}
                className="w-full mt-4 py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm hover:shadow transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                {language === 'ar' ? 'إجازاتي وتقديم طلب' : 'My Leaves & Requests'}
              </button>
            </div>

            {/* 4. Financial Summary Card */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center text-center hover:shadow-md transition-shadow">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mb-3 shadow-inner">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 className="font-bold text-slate-800 text-base mb-1">{language === 'ar' ? 'البيانات المالية' : 'Financials'}</h3>
              <p className="text-xs text-slate-500 mb-3">{language === 'ar' ? 'للشهر المالي الحالي' : 'For Current Month'}</p>
              <div className="w-full bg-slate-50 rounded-2xl p-3.5 text-xs text-slate-600 space-y-2">
                <div className="flex justify-between"><span>{language === 'ar' ? 'إجمالي المستحقات:' : 'Total Entitlements:'}</span> <span className="font-bold text-emerald-600">{Number(dashboardData?.financials?.total_benefits || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
                <div className="flex justify-between"><span>{language === 'ar' ? 'إجمالي المستقطعات:' : 'Total Deductions:'}</span> <span className="font-bold text-rose-500">{Number(dashboardData?.financials?.total_deductions || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
                <div className="flex justify-between border-t border-slate-200/80 pt-1.5 font-bold"><span>{language === 'ar' ? 'صافي الراتب:' : 'Net Salary:'}</span> <span className="text-indigo-600">{Number(dashboardData?.financials?.net_salary ?? ((dashboardData?.financials?.total_benefits || dashboardData?.employee?.emp_salary || 0) - (dashboardData?.financials?.total_deductions || 0))).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
              </div>

              {/* Details Action Button */}
              <button
                onClick={handleViewSalaryDetails}
                className="w-full mt-4 py-2.5 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold text-xs rounded-xl shadow-sm hover:shadow transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                {language === 'ar' ? 'تفاصيل الراتب' : 'Salary Details'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
