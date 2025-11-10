
import React, { useMemo, useState } from 'react';
import type { Payment, User } from '../types.ts';
import { useTranslation } from '../contexts/LanguageContext.tsx';
import { CurrencyIcon, IconDownload } from '../constants.tsx';

interface PaymentsReceivedProps {
  currentUser: User;
  payments: Payment[];
}

const exportToCsv = (payments: Payment[], t: (key: string, options?: any) => string) => {
    const headers = [
        t('paymentsReceived.table.date'),
        t('paymentsReceived.table.method'),
        t('paymentsReceived.table.receiverAccount'),
        t('paymentsReceived.table.txnId'),
        t('paymentsReceived.table.sender'),
        t('paymentsReceived.table.description'),
        t('paymentsReceived.table.amount')
    ].join(',');

    const rows = payments.map(payment => {
        return [
            payment.date,
            t(`enums.paymentMethod.${payment.method}`),
            `"${payment.receiverAccount.replace(/"/g, '""')}"`,
            `"${(payment.txnId || '').replace(/"/g, '""')}"`,
            `"${(payment.senderName || '').replace(/"/g, '""')}"`,
            `"${(payment.description || '').replace(/"/g, '""')}"`,
            payment.amount.toFixed(2)
        ].join(',');
    });

    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `payments_received_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};


export const PaymentsReceived: React.FC<PaymentsReceivedProps> = ({ currentUser, payments }) => {
  const { t, language } = useTranslation();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState('');

  const years = useMemo(() => {
    const paymentYears = new Set(
        payments
            .filter(p => p.paidTo.id === currentUser.id)
            .map(p => new Date(p.date).getFullYear())
    );
    // FIX: Explicitly cast Array.from(Set) to number[] to fix sort comparison error.
    return (Array.from(paymentYears) as number[]).sort((a, b) => b - a);
  }, [payments, currentUser.id]);

  const resetFilters = () => {
    setStartDate('');
    setEndDate('');
    setSelectedMonth('');
    setSelectedYear('');
  };

  const userPayments = useMemo(() => {
    return payments
      .filter(payment => {
        if (payment.paidTo.id !== currentUser.id) return false;
        
        const paymentDate = new Date(payment.date);
        const start = startDate ? new Date(startDate) : null;
        const end = endDate ? new Date(endDate) : null;

        if (start) start.setUTCHours(0, 0, 0, 0);
        if (end) end.setUTCHours(23, 59, 59, 999);
        
        if (start && paymentDate < start) return false;
        if (end && paymentDate > end) return false;

        if (selectedMonth && (paymentDate.getMonth() + 1).toString() !== selectedMonth) return false;
        if (selectedYear && paymentDate.getFullYear().toString() !== selectedYear) return false;
        
        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [payments, currentUser.id, startDate, endDate, selectedMonth, selectedYear]);

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{t('paymentsReceived.title')}</h1>
        <button
          onClick={() => exportToCsv(userPayments, t)}
          disabled={userPayments.length === 0}
          className="bg-isuzu-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-isuzu-blue-800 transition-colors duration-150 flex items-center disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <IconDownload className="h-5 w-5 mx-2" />
          {t('paymentsReceived.exportToCsv')}
        </button>
      </div>

      {/* Filters */}
      <div className="mb-6 p-4 bg-white rounded-lg shadow-md space-y-4 md:space-y-0 md:flex md:items-end md:space-x-4 rtl:space-x-reverse">
        <div>
          <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">{t('reporting.fromDate')}</label>
          <input type="date" id="startDate" value={startDate} onChange={e => setStartDate(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500"/>
        </div>
        <div>
          <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">{t('reporting.toDate')}</label>
          <input type="date" id="endDate" value={endDate} onChange={e => setEndDate(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500"/>
        </div>
        <div className="flex-grow">
            <label htmlFor="monthFilter" className="block text-sm font-medium text-gray-700">{t('reporting.filterByMonth')}</label>
            <select id="monthFilter" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500 sm:text-sm rounded-md bg-white">
                <option value="">{t('reporting.allMonths')}</option>
                {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString(language === 'ar' ? 'ar' : 'en', { month: 'long' })}</option>
                ))}
            </select>
        </div>
        <div className="flex-grow">
            <label htmlFor="yearFilter" className="block text-sm font-medium text-gray-700">{t('reporting.filterByYear')}</label>
            <select id="yearFilter" value={selectedYear} onChange={e => setSelectedYear(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500 sm:text-sm rounded-md bg-white">
                <option value="">{t('reporting.allYears')}</option>
                {years.map(year => <option key={year} value={year}>{year}</option>)}
            </select>
        </div>
        <button onClick={resetFilters} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300 w-full md:w-auto">{t('reporting.reset')}</button>
      </div>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left rtl:text-right text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3">{t('paymentsReceived.table.date')}</th>
                <th scope="col" className="px-6 py-3">{t('paymentsReceived.table.method')}</th>
                <th scope="col" className="px-6 py-3">{t('paymentsReceived.table.receiverAccount')}</th>
                <th scope="col" className="px-6 py-3">{t('paymentsReceived.table.txnId')}</th>
                <th scope="col" className="px-6 py-3">{t('paymentsReceived.table.sender')}</th>
                <th scope="col" className="px-6 py-3">{t('paymentsReceived.table.description')}</th>
                <th scope="col" className="px-6 py-3 text-right rtl:text-left">{t('paymentsReceived.table.amount')}</th>
              </tr>
            </thead>
            <tbody>
              {userPayments.length > 0 ? (
                userPayments.map((payment) => (
                      <tr key={payment.id} className="bg-white border-b hover:bg-gray-50">
                        <td className="px-6 py-4">{payment.date}</td>
                        <td className="px-6 py-4">{t(`enums.paymentMethod.${payment.method}`)}</td>
                        <td className="px-6 py-4">{payment.receiverAccount}</td>
                        <td className="px-6 py-4">{payment.txnId || 'N/A'}</td>
                        <td className="px-6 py-4">{payment.senderName || 'N/A'}</td>
                        <td className="px-6 py-4 text-xs truncate max-w-xs">{payment.description || 'N/A'}</td>
                        <td className="px-6 py-4 text-right rtl:text-left font-medium text-gray-800">{payment.amount.toFixed(2)}<CurrencyIcon /></td>
                      </tr>
                    ))
              ) : (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-500">
                    {t('common.noDataAvailable')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
