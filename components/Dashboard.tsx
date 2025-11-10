
import React, { useState, useMemo } from 'react';
import type { Expense, Payment, User, Employee, Category } from '../types.ts';
import { ExpenseDetailModal } from './ExpenseDetailModal.tsx';
import { ConfirmationModal } from './ConfirmationModal.tsx';
import { CurrencyIcon, getCategoryVisuals, IconTrash } from '../constants.tsx';
import { EmployeeRole } from '../types.ts';
import { useTranslation } from '../contexts/LanguageContext.tsx';

interface DashboardProps {
    currentUser: User;
    employees: Employee[];
    payments: Payment[];
    expenses: Expense[];
    onDeleteExpense: (expenseId: string) => void;
    categories: Category[];
}

export const Dashboard: React.FC<DashboardProps> = ({ currentUser, employees, payments, expenses, onDeleteExpense, categories }) => {
    const { t } = useTranslation();
    const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
    const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
    const [confirmModalState, setConfirmModalState] = useState({ isOpen: false, expenseId: '' });


    const { filteredExpenses, filteredPayments } = useMemo(() => {
        let currentExpenses = [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        let currentPayments = [...payments].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        if (currentUser.role === EmployeeRole.EMPLOYEE) {
            currentExpenses = currentExpenses.filter(expense => expense.employee.id === currentUser.id);
            currentPayments = currentPayments.filter(payment => payment.paidTo.id === currentUser.id);
        } else { // Admin view
            if (selectedEmployeeId) {
                currentExpenses = currentExpenses.filter(expense => expense.employee.id === selectedEmployeeId);
                currentPayments = currentPayments.filter(payment => payment.paidTo.id === selectedEmployeeId);
            }
        }
        return { filteredExpenses: currentExpenses, filteredPayments: currentPayments };

    }, [selectedEmployeeId, currentUser, expenses, payments]);
    
    const totalExpenses = useMemo(() => {
        return filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    }, [filteredExpenses]);
    
    const totalPayments = useMemo(() => {
        return filteredPayments.reduce((sum, payment) => sum + payment.amount, 0);
    }, [filteredPayments]);

    const handleDeleteClick = (e: React.MouseEvent, expenseId: string) => {
        e.stopPropagation(); // Prevent modal from opening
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
        <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
            <h1 className="text-3xl font-bold text-gray-900">{t('dashboard.title')}</h1>
            <p className="mt-2 text-gray-600">{t('dashboard.welcome')}</p>

            {/* Filters & Summary */}
            <div className="my-6 p-4 bg-white rounded-lg shadow-md">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                    {currentUser.role === EmployeeRole.ADMIN && (
                        <div className="flex-grow">
                            <label htmlFor="employeeFilter" className="block text-sm font-medium text-gray-700">{t('dashboard.filterByEmployee')}</label>
                            <select 
                                id="employeeFilter" 
                                value={selectedEmployeeId} 
                                onChange={e => setSelectedEmployeeId(e.target.value)}
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500 sm:text-sm rounded-md bg-white"
                            >
                                <option value="">{t('common.allEmployees')}</option>
                                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                            </select>
                        </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-grow w-full md:w-auto">
                        <div className="bg-gray-50 p-4 rounded-lg border text-center">
                            <h3 className="text-lg font-semibold text-gray-700">{t('dashboard.totalFilteredExpenses')}</h3>
                            <p className="text-3xl font-bold text-isuzu-blue-700 mt-2">{totalExpenses.toFixed(2)}<CurrencyIcon className="h-6" /></p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg border text-center">
                            <h3 className="text-lg font-semibold text-gray-700">{t('dashboard.totalReceivedPayments')}</h3>
                            <p className="text-3xl font-bold text-green-600 mt-2">{totalPayments.toFixed(2)}<CurrencyIcon className="h-6" /></p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Expenses */}
            <div className="mt-8">
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">{t('dashboard.recentExpenses')}</h2>
                {filteredExpenses.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredExpenses.map(expense => {
                            const { icon, color } = getCategoryVisuals(expense.categoryId);
                            return (
                                <div 
                                    key={expense.id} 
                                    onClick={() => setSelectedExpense(expense)}
                                    className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative group"
                                >
                                    {currentUser.role === EmployeeRole.ADMIN && (
                                        <button 
                                            onClick={(e) => handleDeleteClick(e, expense.id)}
                                            className="absolute top-2 right-2 rtl:right-auto rtl:left-2 z-10 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-opacity"
                                            aria-label={t('common.delete')}
                                        >
                                            <IconTrash className="w-4 h-4" />
                                        </button>
                                    )}
                                    <div className={`h-24 flex items-center justify-center ${color}`}>
                                        {icon}
                                    </div>
                                    <div className="p-4">
                                        <p className="text-sm text-gray-500">{getCategoryName(expense.categoryId)}</p>
                                        <p className="text-2xl font-bold text-gray-800 my-1">
                                            {expense.amount.toFixed(2)}<CurrencyIcon className="h-5" />
                                        </p>
                                        <div className="mt-3 border-t pt-3 text-sm">
                                            <p className="font-medium text-gray-700">{expense.employee.name}</p>
                                            <p className="text-gray-500">{expense.date}</p>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="text-center py-10 bg-white rounded-lg shadow-md">
                        <p className="text-gray-500">{t('dashboard.noExpensesFound')}</p>
                    </div>
                )}
            </div>

            {/* Recent Payments */}
            <div className="mt-12">
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">{t('dashboard.recentPayments')}</h2>
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left rtl:text-right text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3">{t('dashboard.table.paidTo')}</th>
                                    <th scope="col" className="px-6 py-3">{t('dashboard.table.date')}</th>
                                    <th scope="col" className="px-6 py-3">{t('dashboard.table.method')}</th>
                                    <th scope="col" className="px-6 py-3 text-right rtl:text-left">{t('dashboard.table.amount')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPayments.length > 0 ? (
                                    filteredPayments.map((payment) => (
                                        <tr key={payment.id} className="bg-white border-b hover:bg-gray-50">
                                            <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{payment.paidTo.name}</td>
                                            <td className="px-6 py-4">{payment.date}</td>
                                            <td className="px-6 py-4">{t(`enums.paymentMethod.${payment.method}`)}</td>
                                            <td className="px-6 py-4 text-right rtl:text-left font-medium text-gray-800">{payment.amount.toFixed(2)}<CurrencyIcon /></td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={4} className="text-center py-10 text-gray-500">
                                            {t('dashboard.noPaymentsFound')}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {selectedExpense && <ExpenseDetailModal expense={selectedExpense} onClose={() => setSelectedExpense(null)} categories={categories}/>}
            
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
