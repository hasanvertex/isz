
import React from 'react';
import type { Expense, Category } from '../types.ts';
import { useTranslation } from '../contexts/LanguageContext.tsx';
import { CurrencyIcon, IconClose } from '../constants.tsx';

interface ExpenseDetailModalProps {
  expense: Expense;
  onClose: () => void;
  categories: Category[];
}

const ExpenseDetailsContent: React.FC<{expense: Expense}> = ({ expense }) => {
    const { t } = useTranslation();
    const detailEntries = Object.entries(expense.details);

    if (detailEntries.length === 0) {
        return <p>{t('expenseDetailModal.noDetails')}</p>;
    }
    
    // Helper to convert camelCase to Title Case
    const formatLabel = (key: string) => {
        const result = key.replace(/([A-Z])/g, " $1");
        return result.charAt(0).toUpperCase() + result.slice(1);
    }

    return (
        <>
            {detailEntries.map(([key, value]) => (
                <p key={key}><strong>{formatLabel(key)}:</strong> {value}</p>
            ))}
        </>
    );
}

export const ExpenseDetailModal: React.FC<ExpenseDetailModalProps> = ({ expense, onClose, categories }) => {
  const { t } = useTranslation();
  const categoryName = categories.find(c => c.id === expense.categoryId)?.name || expense.categoryId;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">{t('expenseDetailModal.title')}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <IconClose className="h-6 w-6" />
            </button>
        </div>
        <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Column: Main Info */}
                <div className="space-y-4">
                    <div>
                        <p className="text-sm text-gray-500">{t('expenseDetailModal.amountLabel')}</p>
                        <p className="text-3xl font-bold text-isuzu-blue-700">{expense.amount.toFixed(2)}<CurrencyIcon className="h-6" /></p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">{t('expenseDetailModal.employeeLabel')}</p>
                        <p className="text-lg font-semibold text-gray-800">{expense.employee.name}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">{t('expenseDetailModal.dateLabel')}</p>
                        <p className="text-lg text-gray-800">{expense.date}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">{t('expenseDetailModal.categoryLabel')}</p>
                        <p className="text-lg text-gray-800">{categoryName}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">{t('expenseDetailModal.projectsLabel')}</p>
                        <div className="flex flex-wrap gap-2 mt-1">
                            {expense.projects.map(p => (
                                <span key={p.id} className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">{p.name}</span>
                            ))}
                        </div>
                    </div>
                </div>
                {/* Right Column: Details & Receipt */}
                <div className="space-y-6">
                    <div>
                        <h4 className="font-semibold text-gray-700 border-b pb-2 mb-2">{t('expenseDetailModal.detailsLabel')}</h4>
                        <div className="text-gray-600 space-y-1">
                            <ExpenseDetailsContent expense={expense} />
                        </div>
                    </div>
                    {expense.description && (
                         <div>
                            <h4 className="font-semibold text-gray-700 border-b pb-2 mb-2">{t('expenseDetailModal.notesLabel')}</h4>
                            <p className="text-gray-600 whitespace-pre-wrap">{expense.description}</p>
                        </div>
                    )}
                    {expense.receiptUrl && (
                        <div>
                            <h4 className="font-semibold text-gray-700 border-b pb-2 mb-2">{t('expenseDetailModal.receiptLabel')}</h4>
                            <img src={expense.receiptUrl} alt="Receipt" className="rounded-lg border w-full h-auto object-contain" />
                        </div>
                    )}
                </div>
            </div>
        </div>
        <div className="p-4 bg-gray-50 border-t flex justify-end">
            <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300">{t('common.close')}</button>
        </div>
      </div>
    </div>
  );
};
