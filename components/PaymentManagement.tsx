
import React, { useState } from 'react';
import type { Payment, Employee } from '../types.ts';
import { AddPaymentModal } from './AddPaymentModal.tsx';
import { useTranslation } from '../contexts/LanguageContext.tsx';
import { CurrencyIcon, IconPlus } from '../constants.tsx';

interface PaymentManagementProps {
  employees: Employee[];
  payments: Payment[];
  onAddPayment: (payment: Omit<Payment, 'id'>) => void;
}

export const PaymentManagement: React.FC<PaymentManagementProps> = ({ employees, payments, onAddPayment }) => {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{t('paymentManagement.title')}</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-isuzu-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-isuzu-blue-800 transition-colors duration-150 flex items-center"
        >
          <IconPlus className="h-5 w-5 mx-2" />
          {t('paymentManagement.addPayment')}
        </button>
      </div>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left rtl:text-right text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3">{t('paymentManagement.table.paymentDate')}</th>
                <th scope="col" className="px-6 py-3">{t('paymentManagement.table.paidTo')}</th>
                <th scope="col" className="px-6 py-3">{t('paymentManagement.table.receiverAccount')}</th>
                <th scope="col" className="px-6 py-3">{t('paymentManagement.table.txnId')}</th>
                <th scope="col" className="px-6 py-3">{t('paymentManagement.table.sender')}</th>
                <th scope="col" className="px-6 py-3">{t('paymentManagement.table.method')}</th>
                <th scope="col" className="px-6 py-3 text-right rtl:text-left">{t('paymentManagement.table.amount')}</th>
                <th scope="col" className="px-6 py-3">{t('paymentManagement.table.description')}</th>
              </tr>
            </thead>
            <tbody>
              {payments.length > 0 ? (
                payments.map((payment) => (
                  <tr key={payment.id} className="bg-white border-b hover:bg-gray-50">
                    <td className="px-6 py-4">{payment.date}</td>
                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{payment.paidTo.name}</td>
                    <td className="px-6 py-4">{payment.receiverAccount}</td>
                    <td className="px-6 py-4">{payment.txnId || 'N/A'}</td>
                    <td className="px-6 py-4">{payment.senderName || 'N/A'}</td>
                    <td className="px-6 py-4">{t(`enums.paymentMethod.${payment.method}`)}</td>
                    <td className="px-6 py-4 text-right rtl:text-left font-medium text-gray-800">{payment.amount.toFixed(2)}<CurrencyIcon /></td>
                    <td className="px-6 py-4 text-xs text-gray-600 truncate max-w-xs">{payment.description || 'N/A'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-gray-500">
                    {t('common.noDataAvailable')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && <AddPaymentModal onClose={() => setIsModalOpen(false)} onAddPayment={onAddPayment} employees={employees} />}
    </div>
  );
};
