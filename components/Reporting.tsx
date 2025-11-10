
import React, { useState, useMemo } from 'react';
import type { Expense, User, Employee, Category } from '../types.ts';
import { useTranslation } from '../contexts/LanguageContext.tsx';
import { EmployeeRole } from '../types.ts';
import { CurrencyIcon, IconDownload } from '../constants.tsx';

interface ChartData {
  [key: string]: number;
}

const SimpleBarChart: React.FC<{ title: string; data: ChartData; colorClass: string }> = ({ title, data, colorClass }) => {
  const { t } = useTranslation();
  // FIX: Explicitly cast the result of Object.entries to [string, number][] to correct TypeScript's type inference.
  // This resolves cascading errors where numeric values were being treated as 'unknown'.
  const sortedData = (Object.entries(data) as [string, number][]).sort((a, b) => b[1] - a[1]);
  const maxValue = sortedData.length > 0 ? sortedData[0][1] : 0;

  if (sortedData.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
        <p className="text-gray-500">{t('reporting.noDataForFilter')}</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      <div className="space-y-4">
        {sortedData.map(([label, value]) => (
          <div key={label} className="grid grid-cols-3 items-center gap-2">
            <span className="text-sm text-gray-600 truncate col-span-1">{label}</span>
            <div className="col-span-2 bg-gray-200 rounded-full h-5">
              <div
                className={`${colorClass} h-5 rounded-full flex items-center justify-end px-2 text-xs text-white font-medium`}
                style={{ width: maxValue > 0 ? `${(value / maxValue) * 100}%` : '0%' }}
              >
                <span>{value.toFixed(2)}</span>
                <CurrencyIcon className="h-3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface ReportingProps {
  currentUser: User;
  employees: Employee[];
  expenses: Expense[];
  categories: Category[];
}

export const Reporting: React.FC<ReportingProps> = ({ currentUser, employees, expenses, categories }) => {
  const { t } = useTranslation();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');

  const filteredExpenses = useMemo(() => {
    let initialExpenses = expenses;
    if (currentUser.role === EmployeeRole.EMPLOYEE) {
        initialExpenses = expenses.filter(expense => expense.employee.id === currentUser.id);
    }

    return initialExpenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      
      // Timezone adjustment for correct date comparison
      if (start) start.setUTCHours(0, 0, 0, 0);
      if (end) end.setUTCHours(23, 59, 59, 999);


      if (start && expenseDate < start) return false;
      if (end && expenseDate > end) return false;
      if (currentUser.role === EmployeeRole.ADMIN && selectedEmployeeId && expense.employee.id !== selectedEmployeeId) return false;

      return true;
    });
  }, [startDate, endDate, selectedEmployeeId, currentUser, expenses]);
  
  const resetFilters = () => {
    setStartDate('');
    setEndDate('');
    setSelectedEmployeeId('');
  }

  const { employeeTotals, categoryTotals, projectTotals, totalAmount, totalTransactions } = useMemo(() => {
    const employeeTotals: ChartData = {};
    const categoryTotals: ChartData = {};
    const projectTotals: ChartData = {};
    let totalAmount = 0;

    for (const expense of filteredExpenses) {
      // Employee
      employeeTotals[expense.employee.name] = (employeeTotals[expense.employee.name] || 0) + expense.amount;
      // Category
      const categoryName = categories.find(c => c.id === expense.categoryId)?.name || expense.categoryId;
      categoryTotals[categoryName] = (categoryTotals[categoryName] || 0) + expense.amount;
      // Project
      expense.projects.forEach(project => {
        projectTotals[project.name] = (projectTotals[project.name] || 0) + expense.amount;
      });
      // Grand Total
      totalAmount += expense.amount;
    }

    return { 
        employeeTotals, 
        categoryTotals, 
        projectTotals, 
        totalAmount, 
        totalTransactions: filteredExpenses.length 
    };
  }, [filteredExpenses, categories]);

  const exportToCsv = () => {
    const headers = ['ID', 'Employee', 'Date', 'Category', 'Projects', 'Amount', 'Description'];
    const rows = filteredExpenses.map(exp => {
        const description = (exp.description || 'N/A').replace(/"/g, '""');
        const projects = exp.projects.map(p => p.name).join('; ');
        const categoryName = categories.find(c => c.id === exp.categoryId)?.name || exp.categoryId;
        return [
            exp.id,
            `"${exp.employee.name}"`,
            exp.date,
            categoryName,
            `"${projects}"`,
            exp.amount.toFixed(2),
            `"${description}"`
        ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `isuzu_expenses_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };


  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{t('reporting.title')}</h1>
        <button
          onClick={exportToCsv}
          disabled={filteredExpenses.length === 0}
          className="bg-isuzu-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-isuzu-blue-800 transition-colors duration-150 flex items-center disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
           <IconDownload className="h-5 w-5 mx-2" />
          {t('reporting.exportToCsv')}
        </button>
      </div>

      {/* Filters */}
      <div className="mb-8 p-4 bg-white rounded-lg shadow-md space-y-4 md:space-y-0 md:flex md:items-end md:space-x-4 rtl:space-x-reverse">
        <div>
          <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">{t('reporting.fromDate')}</label>
          <input type="date" id="startDate" value={startDate} onChange={e => setStartDate(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500"/>
        </div>
        <div>
          <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">{t('reporting.toDate')}</label>
          <input type="date" id="endDate" value={endDate} onChange={e => setEndDate(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500"/>
        </div>
        {currentUser.role === EmployeeRole.ADMIN && (
            <div className="flex-grow">
            <label htmlFor="employee" className="block text-sm font-medium text-gray-700">{t('reporting.employee')}</label>
            <select id="employee" value={selectedEmployeeId} onChange={e => setSelectedEmployeeId(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500 sm:text-sm rounded-md bg-white">
                <option value="">{t('common.allEmployees')}</option>
                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
            </select>
            </div>
        )}
        <button onClick={resetFilters} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300 w-full md:w-auto">{t('reporting.reset')}</button>
      </div>
      
      {/* Summary Cards */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-700">{t('reporting.totalExpenses')}</h3>
            <p className="text-3xl font-bold text-isuzu-blue-700 mt-2">{totalAmount.toFixed(2)}<CurrencyIcon className="h-6" /></p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-700">{t('reporting.totalTransactions')}</h3>
            <p className="text-3xl font-bold text-green-500 mt-2">{totalTransactions}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="space-y-8">
        {currentUser.role === EmployeeRole.ADMIN && <SimpleBarChart title={t('reporting.charts.byEmployee')} data={employeeTotals} colorClass="bg-isuzu-blue-600" />}
        <SimpleBarChart title={t('reporting.charts.byCategory')} data={categoryTotals} colorClass="bg-purple-600" />
        <SimpleBarChart title={t('reporting.charts.byProject')} data={projectTotals} colorClass="bg-teal-600" />
      </div>

    </div>
  );
};
