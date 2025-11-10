
import React, { useState, useMemo } from 'react';
import type { Expense, User, Employee, ExpenseCategoryForm, Category } from '../types.ts';
import { AddExpenseModal } from './AddExpenseModal.tsx';
import { ConfirmationModal } from './ConfirmationModal.tsx';
import { useTranslation } from '../contexts/LanguageContext.tsx';
import { EmployeeRole } from '../types.ts';
import { CurrencyIcon, IconPlus } from '../constants.tsx';

interface ExpenseManagementProps {
  currentUser: User;
  employees: Employee[];
  expenses: Expense[];
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onDeleteExpense: (expenseId: string) => void;
  formDefinitions: ExpenseCategoryForm[];
  categories: Category[];
}

export const ExpenseManagement: React.FC<ExpenseManagementProps> = ({ currentUser, employees, expenses, onAddExpense, onDeleteExpense, formDefinitions, categories }) => {
  const { t, language } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [confirmModalState, setConfirmModalState] = useState({ isOpen: false, expenseId: '' });

  const years = useMemo(() => {
    const relevantExpenses = currentUser.role === EmployeeRole.EMPLOYEE 
      ? expenses.filter(exp => exp.employee.id === currentUser.id)
      : expenses;
    const expenseYears = new Set(relevantExpenses.map(exp => new Date(exp.date).getFullYear()));
    // FIX: Explicitly cast Array.from(Set) to number[] to fix sort comparison error.
    return (Array.from(expenseYears) as number[]).sort((a, b) => b - a);
  }, [expenses, currentUser]);

  const resetFilters = () => {
    setStartDate('');
    setEndDate('');
    setSelectedMonth('');
    setSelectedYear('');
  };

  const visibleExpenses = useMemo(() => {
    let filtered = [...expenses];
    if (currentUser.role === EmployeeRole.EMPLOYEE) {
      filtered = filtered.filter(expense => expense.employee.id === currentUser.id);
    }

    return filtered.filter(expense => {
      const expenseDate = new Date(expense.date);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start) start.setUTCHours(0, 0, 0, 0);
      if (end) end.setUTCHours(23, 59, 59, 999);
      
      if (start && expenseDate < start) return false;
      if (end && expenseDate > end) return false;
      
      if (selectedMonth && (expenseDate.getMonth() + 1).toString() !== selectedMonth) return false;
      if (selectedYear && expenseDate.getFullYear().toString() !== selectedYear) return false;
      
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, currentUser, startDate, endDate, selectedMonth, selectedYear]);

  const handleDeleteClick = (expenseId: string) => {
    setConfirmModalState({ isOpen: true, expenseId });
  };

  const handleConfirmDelete = () => {
    if (confirmModalState.expenseId) {
        onDeleteExpense(confirmModalState.expenseId);
    }
    setConfirmModalState({ isOpen: false, expenseId: '' });
  };

  const getCategoryName = (categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || categoryId;
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{t('expenseManagement.title')}</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-isuzu-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-isuzu-blue-800 transition-colors duration-150 flex items-center"
        >
          <IconPlus className="h-5 w-5 mx-2" />
          {t('expenseManagement.addExpense')}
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
                <th scope="col" className="px-6 py-3">{t('expenseManagement.table.employee')}</th>
                <th scope="col" className="px-6 py-3">{t('expenseManagement.table.date')}</th>
                <th scope="col" className="px-6 py-3">{t('expenseManagement.table.category')}</th>
                <th scope="col" className="px-6 py-3">{t('expenseManagement.table.project')}</th>
                <th scope="col" className="px-6 py-3 text-right rtl:text-left">{t('expenseManagement.table.amount')}</th>
                {currentUser.role === EmployeeRole.ADMIN && <th scope="col" className="px-6 py-3"><span className="sr-only">{t('common.actions')}</span></th>}
                </tr>
            </thead>
            <tbody>
                {visibleExpenses.map((expense) => (
                <tr key={expense.id} className="bg-white border-b hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{expense.employee.name}</td>
                    <td className="px-6 py-4">{expense.date}</td>
                    <td className="px-6 py-4">{getCategoryName(expense.categoryId)}</td>
                    <td className="px-6 py-4">{expense.projects.map(p => p.name).join(', ')}</td>
                    <td className="px-6 py-4 text-right rtl:text-left font-medium text-gray-800">{expense.amount.toFixed(2)}<CurrencyIcon /></td>
                    {currentUser.role === EmployeeRole.ADMIN && (
                        <td className="px-6 py-4 text-right rtl:text-left">
                            <button onClick={() => handleDeleteClick(expense.id)} className="font-medium text-red-600 hover:underline">{t('common.delete')}</button>
                        </td>
                    )}
                </tr>
                ))}
            </tbody>
            </table>
        </div>
      </div>

      {isModalOpen && <AddExpenseModal onClose={() => setIsModalOpen(false)} onAddExpense={onAddExpense} employees={employees} formDefinitions={formDefinitions} categories={categories} />}
      
      {confirmModalState.isOpen && (
        <ConfirmationModal
            isOpen={confirmModalState.isOpen}
            onClose={() => setConfirmModalState({ isOpen: false, expenseId: '' })}
            onConfirm={handleConfirmDelete}
            title={t('expenseManagement.deleteExpenseTitle')}
            message={t('common.confirmDeleteExpense')}
        />
      )}
    </div>
  );
};
