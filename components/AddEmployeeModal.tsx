
import React, { useState } from 'react';
import type { Employee } from '../types.ts';
import { EmployeeRole } from '../types.ts';
import { useTranslation } from '../contexts/LanguageContext.tsx';

interface AddEmployeeModalProps {
  onClose: () => void;
  onAddEmployee: (employee: Omit<Employee, 'id'>) => Promise<unknown>;
}

export const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({ onClose, onAddEmployee }) => {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [role, setRole] = useState<EmployeeRole>(EmployeeRole.EMPLOYEE);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name || !position || !password) {
        setError(t('addEmployeeModal.error.fillFields'));
        return;
    }
    
    try {
        await onAddEmployee({ name, position, role, password });
        onClose();
    } catch(err: any) {
        setError(err.message || "An unexpected error occurred while adding the employee.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">{t('addEmployeeModal.title')}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">{t('addEmployeeModal.fullNameLabel')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">{t('addEmployeeModal.positionLabel')}</label>
            <input
              type="text"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500"
              required
            />
          </div>
           <div>
            <label className="block text-sm font-medium text-gray-700">{t('addEmployeeModal.passwordLabel')}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">{t('addEmployeeModal.roleLabel')}</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as EmployeeRole)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500 sm:text-sm rounded-md bg-white"
            >
              <option value={EmployeeRole.EMPLOYEE}>{t('enums.employeeRole.EMPLOYEE')}</option>
              <option value={EmployeeRole.ADMIN}>{t('enums.employeeRole.ADMIN')}</option>
            </select>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex justify-end space-x-4 rtl:space-x-reverse pt-4">
            <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300">
              {t('common.cancel')}
            </button>
            <button type="submit" className="bg-isuzu-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-isuzu-blue-800">
              {t('addEmployeeModal.saveButton')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
