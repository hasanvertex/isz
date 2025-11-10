
import React, { useState } from 'react';
import type { Employee, Payment } from '../types.ts';
import { PaymentMethod } from '../types.ts';
import { useTranslation } from '../contexts/LanguageContext.tsx';

interface AddPaymentModalProps {
  onClose: () => void;
  onAddPayment: (payment: Omit<Payment, 'id'>) => void;
  employees: Employee[];
}

export const AddPaymentModal: React.FC<AddPaymentModalProps> = ({ onClose, onAddPayment, employees }) => {
  const { t } = useTranslation();
  const [paidToId, setPaidToId] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>(PaymentMethod.BANK_TRANSFER);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [receiverAccount, setReceiverAccount] = useState('');
  const [txnId, setTxnId] = useState('');
  const [senderName, setSenderName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paidToId || !amount || !date || !receiverAccount) {
      setError(t('addPaymentModal.error.fillFields'));
      return;
    }
    const selectedEmployee = employees.find(emp => emp.id === paidToId);
    if (!selectedEmployee) {
        setError(t('addPaymentModal.error.invalidEmployee'));
        return;
    }
    setError('');
    onAddPayment({
      paidTo: selectedEmployee,
      amount: parseFloat(amount),
      method,
      date,
      receiverAccount,
      txnId,
      senderName,
      description,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">{t('addPaymentModal.title')}</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full p-2 border rounded" required/>
                <input type="number" placeholder={t('addPaymentModal.amountLabel')} value={amount} onChange={e => setAmount(e.target.value)} className="w-full p-2 border rounded" required />
                
                <select value={paidToId} onChange={e => setPaidToId(e.target.value)} className="w-full p-2 border rounded bg-white" required>
                    <option value="" disabled>{t('addPaymentModal.paidToLabel')}</option>
                    {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                </select>
                <input type="text" placeholder={t('addPaymentModal.receiverAccountLabel')} value={receiverAccount} onChange={e => setReceiverAccount(e.target.value)} className="w-full p-2 border rounded" required />

                <input type="text" placeholder={t('addPaymentModal.txnIdLabel')} value={txnId} onChange={e => setTxnId(e.target.value)} className="w-full p-2 border rounded" />
                <input type="text" placeholder={t('addPaymentModal.senderNameLabel')} value={senderName} onChange={e => setSenderName(e.target.value)} className="w-full p-2 border rounded" />
                
                <select value={method} onChange={e => setMethod(e.target.value as PaymentMethod)} className="w-full p-2 border rounded bg-white md:col-span-2">
                    {Object.values(PaymentMethod).map(m => <option key={m} value={m}>{t(`enums.paymentMethod.${m}`)}</option>)}
                </select>
                <textarea
                    placeholder={t('addPaymentModal.descriptionLabel')}
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    className="w-full p-2 border rounded md:col-span-2"
                    rows={3}
                ></textarea>
            </div>
            
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

            <div className="flex justify-end space-x-4 rtl:space-x-reverse pt-4">
                <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300">{t('common.cancel')}</button>
                <button type="submit" className="bg-isuzu-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-isuzu-blue-800">{t('addPaymentModal.saveButton')}</button>
            </div>
        </form>
      </div>
    </div>
  );
};