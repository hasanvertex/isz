
import React, { useState, useEffect } from 'react';
import type { Employee, Project, Expense, Category, FormField, ExpenseCategoryForm } from '../types.ts';
import { FormFieldType } from '../types.ts';
import { useTranslation } from '../contexts/LanguageContext.tsx';
import { IconPlus } from '../constants.tsx';

interface AddExpenseModalProps {
  onClose: () => void;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  employees: Employee[];
  formDefinitions: ExpenseCategoryForm[];
  categories: Category[];
}

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({ onClose, onAddExpense, employees, formDefinitions, categories }) => {
  const { t } = useTranslation();
  const [employeeId, setEmployeeId] = useState(employees[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [categoryId, setCategoryId] = useState<string>(categories[0]?.id || '');
  const [selectedProjects, setSelectedProjects] = useState<Project[]>([]);
  const [projectInput, setProjectInput] = useState('');
  const [amount, setAmount] = useState('');
  const [details, setDetails] = useState<Record<string, string | number>>({});
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const [currentFields, setCurrentFields] = useState<FormField[]>([]);

  useEffect(() => {
    const definition = formDefinitions.find(def => def.categoryId === categoryId);
    setCurrentFields(definition ? definition.fields : []);
    setDetails({}); // Reset details when category changes
  }, [categoryId, formDefinitions]);

  const handleDetailChange = (fieldId: string, value: string | number) => {
    setDetails(prev => ({ ...prev, [fieldId]: value }));
  };

  const handleAddProject = () => {
    const trimmedInput = projectInput.trim();
    if (trimmedInput && !selectedProjects.some(p => p.name.toLowerCase() === trimmedInput.toLowerCase())) {
      setSelectedProjects(prev => [...prev, { id: `proj_${Date.now()}_${trimmedInput}`, name: trimmedInput }]);
      setProjectInput('');
    }
  };

  const handleDeleteProject = (projectId: string) => {
    setSelectedProjects(prev => prev.filter(p => p.id !== projectId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!employeeId || !date || !categoryId || selectedProjects.length === 0 || !amount) {
        setError(t('addExpenseModal.error.fillFields'));
        return;
    }

    for (const field of currentFields) {
        if (field.required && (details[field.id] === undefined || details[field.id] === '')) {
            setError(t('addExpenseModal.error.customFieldRequired', { fieldName: field.label }));
            return;
        }
    }
    
    const selectedCategory = categories.find(c => c.id === categoryId);
    if (selectedCategory?.name.toLowerCase() === 'other' && !description.trim()) {
        setError(t('addExpenseModal.error.descriptionRequired'));
        return;
    }

    const selectedEmployee = employees.find(emp => emp.id === employeeId);
    if (!selectedEmployee) return;

    onAddExpense({
        employee: selectedEmployee,
        date,
        categoryId: categoryId,
        projects: selectedProjects,
        amount: parseFloat(amount),
        details: details,
        description: description,
    });
    onClose();
  };
  
  const renderDynamicFields = () => {
    if (currentFields.length === 0) {
      return null;
    }
    const categoryName = categories.find(c => c.id === categoryId)?.name || '';
    return (
      <div className="space-y-2 p-4 border rounded-md bg-gray-50">
        <h3 className="text-lg font-semibold text-gray-700">{t('addExpenseModal.detailsTitle', { category: categoryName })}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentFields.map(field => {
                const value = details[field.id] || '';
                const commonProps = {
                    key: field.id,
                    id: field.id,
                    placeholder: field.placeholder || field.label,
                    value: value as any,
                    className: "w-full p-2 border rounded",
                    required: field.required,
                };

                switch (field.type) {
                    case FormFieldType.NUMBER:
                        return <input {...commonProps} type="number" onChange={e => handleDetailChange(field.id, e.target.value === '' ? '' : parseFloat(e.target.value))} />;
                    case FormFieldType.TEXTAREA:
                        return <textarea {...commonProps} onChange={e => handleDetailChange(field.id, e.target.value)} rows={3} className="md:col-span-2 w-full p-2 border rounded" />;
                    case FormFieldType.TEXT:
                    default:
                        return <input {...commonProps} type="text" onChange={e => handleDetailChange(field.id, e.target.value)} />;
                }
            })}
        </div>
      </div>
    );
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">{t('addExpenseModal.title')}</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <select value={employeeId} onChange={e => setEmployeeId(e.target.value)} className="w-full p-2 border rounded bg-white">
                    {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                </select>
                <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full p-2 border rounded"/>
                <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="w-full p-2 border rounded bg-white">
                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
                <input type="number" placeholder={t('addExpenseModal.amountPlaceholder')} value={amount} onChange={e => setAmount(e.target.value)} className="w-full p-2 border rounded" required />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('addExpenseModal.projectsLabel')}</label>
              <div className="flex items-center gap-2">
                  <input 
                      type="text" 
                      placeholder={t('addExpenseModal.projectPlaceholder')} 
                      value={projectInput}
                      onChange={e => setProjectInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddProject();}}}
                      className="w-full p-2 border rounded" 
                  />
                  <button 
                      type="button" 
                      onClick={handleAddProject} 
                      className="bg-isuzu-blue-600 text-white p-2 rounded-lg flex-shrink-0 hover:bg-isuzu-blue-700 disabled:bg-gray-400"
                      aria-label={t('addExpenseModal.addProject')}
                      disabled={!projectInput.trim()}
                  >
                      <IconPlus className="h-5 w-5" />
                  </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2 min-h-[2.5rem]">
                  {selectedProjects.map(proj => (
                      <div key={proj.id} className="bg-isuzu-blue-100 text-isuzu-blue-800 text-sm font-medium px-3 py-1 rounded-full flex items-center gap-2 animate-scale-in">
                          <span>{proj.name}</span>
                          <button type="button" onClick={() => handleDeleteProject(proj.id)} className="text-isuzu-blue-500 hover:text-isuzu-blue-800 font-bold" aria-label={t('addExpenseModal.removeProject', { projectName: proj.name })}>
                              &times;
                          </button>
                      </div>
                  ))}
              </div>
            </div>

             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('addExpenseModal.detailsNotesLabel')}
                </label>
                <textarea
                    placeholder={t('addExpenseModal.notesPlaceholder')}
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    className="w-full p-2 border rounded"
                    rows={3}
                ></textarea>
            </div>

            {renderDynamicFields()}
            
            {error && <p className="text-red-500 text-sm">{error}</p>}

            <div className="flex justify-end space-x-4 rtl:space-x-reverse pt-4">
                <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300">{t('common.cancel')}</button>
                <button type="submit" className="bg-isuzu-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-isuzu-blue-800">{t('addExpenseModal.saveButton')}</button>
            </div>
        </form>
      </div>
    </div>
  );
};
