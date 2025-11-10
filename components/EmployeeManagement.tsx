

import React, { useState } from 'react';
import type { Employee } from '../types.ts';
import { AddEmployeeModal } from './AddEmployeeModal.tsx';
import { useTranslation } from '../contexts/LanguageContext.tsx';
import { EmployeeRole } from '../types.ts';
import { ConfirmationModal } from './ConfirmationModal.tsx';
import { IconPlus } from '../constants.tsx';

interface EmployeeManagementProps {
    employees: Employee[];
    onAddEmployee: (employee: Omit<Employee, 'id'>) => Promise<unknown>;
    onDeleteEmployee: (id: string) => void;
}

export const EmployeeManagement: React.FC<EmployeeManagementProps> = ({ employees, onAddEmployee, onDeleteEmployee }) => {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmModalState, setConfirmModalState] = useState({ isOpen: false, employeeId: '', employeeName: '' });

  const handleDeleteClick = (employee: Employee) => {
    setConfirmModalState({ isOpen: true, employeeId: employee.id, employeeName: employee.name });
  };

  const handleConfirmDelete = () => {
    if (confirmModalState.employeeId) {
        onDeleteEmployee(confirmModalState.employeeId);
    }
    setConfirmModalState({ isOpen: false, employeeId: '', employeeName: '' });
  };


  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{t('employeeManagement.title')}</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-isuzu-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-isuzu-blue-800 transition-colors duration-150 flex items-center"
        >
          <IconPlus className="h-5 w-5 mx-2" />
          {t('employeeManagement.addEmployee')}
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left rtl:text-right text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                <tr>
                <th scope="col" className="px-6 py-3">{t('employeeManagement.table.name')}</th>
                <th scope="col" className="px-6 py-3">{t('employeeManagement.table.position')}</th>
                <th scope="col" className="px-6 py-3">{t('employeeManagement.table.role')}</th>
                <th scope="col" className="px-6 py-3"><span className="sr-only">{t('common.actions')}</span></th>
                </tr>
            </thead>
            <tbody>
                {employees.length > 0 ? employees.map((employee) => (
                <tr key={employee.id} className="bg-white border-b hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{employee.name}</td>
                    <td className="px-6 py-4">{employee.position}</td>
                    <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${employee.role === EmployeeRole.ADMIN ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                        {t(`enums.employeeRole.${employee.role}`)}
                    </span>
                    </td>
                    <td className="px-6 py-4 text-right rtl:text-left">
                    <button onClick={() => handleDeleteClick(employee)} className="font-medium text-red-600 hover:underline">{t('common.delete')}</button>
                    </td>
                </tr>
                )) : (
                    <tr>
                        <td colSpan={4} className="text-center py-10 text-gray-500">
                           {t('employeeManagement.noEmployees')}
                        </td>
                    </tr>
                )}
            </tbody>
            </table>
        </div>
      </div>
      {isModalOpen && <AddEmployeeModal onClose={() => setIsModalOpen(false)} onAddEmployee={onAddEmployee} />}

      {confirmModalState.isOpen && (
          <ConfirmationModal
              isOpen={confirmModalState.isOpen}
              onClose={() => setConfirmModalState({ isOpen: false, employeeId: '', employeeName: '' })}
              onConfirm={handleConfirmDelete}
              title={t('employeeManagement.deleteEmployeeTitle')}
              message={t('employeeManagement.confirmDeleteEmployee', { name: confirmModalState.employeeName })}
          />
      )}
    </div>
  );
};
