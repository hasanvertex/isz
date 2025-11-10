import React, { useState, useEffect } from 'react';
import type { FormField } from '../types.ts';
import { FormFieldType } from '../types.ts';
import { useTranslation } from '../contexts/LanguageContext.tsx';

interface EditFieldModalProps {
  field: FormField | null;
  onClose: () => void;
  onSave: (field: FormField) => void;
}

export const EditFieldModal: React.FC<EditFieldModalProps> = ({ field, onClose, onSave }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<FormField>({
    id: '',
    label: '',
    type: FormFieldType.TEXT,
    placeholder: '',
    required: false,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (field) {
      setFormData(field);
    }
  }, [field]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (name === 'id') {
        // Allow only letters and numbers for ID, convert to camelCase
        const camelCaseValue = value.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s(.)/g, (_, group1) => group1.toUpperCase());
        setFormData(prev => ({ ...prev, [name]: camelCaseValue }));
    } else {
        setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.id || !formData.label) {
      setError('Field ID and Label are required.');
      return;
    }
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">
          {field ? t('formCustomization.editFieldTitle') : t('formCustomization.addFieldTitle')}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="id" className="block text-sm font-medium text-gray-700">{t('formCustomization.fieldId')}</label>
            <input type="text" name="id" id="id" value={formData.id} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500" required disabled={!!field} />
            <p className="text-xs text-gray-500 mt-1">{t('formCustomization.fieldIdHint')}</p>
          </div>
          <div>
            <label htmlFor="label" className="block text-sm font-medium text-gray-700">{t('formCustomization.fieldLabel')}</label>
            <input type="text" name="label" id="label" value={formData.label} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500" required />
             <p className="text-xs text-gray-500 mt-1">{t('formCustomization.fieldLabelHint')}</p>
          </div>
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700">{t('formCustomization.fieldType')}</label>
            <select name="type" id="type" value={formData.type} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500 sm:text-sm rounded-md bg-white">
              {Object.values(FormFieldType).map(type => (
                <option key={type} value={type}>{t(`enums.formFieldType.${type}`)}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="placeholder" className="block text-sm font-medium text-gray-700">{t('formCustomization.placeholder')}</label>
            <input type="text" name="placeholder" id="placeholder" value={formData.placeholder} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500" />
            <p className="text-xs text-gray-500 mt-1">{t('formCustomization.placeholderHint')}</p>
          </div>
          <div className="flex items-center">
            <input type="checkbox" name="required" id="required" checked={formData.required} onChange={handleChange} className="h-4 w-4 text-isuzu-blue-600 border-gray-300 rounded focus:ring-isuzu-blue-500" />
            <label htmlFor="required" className="mx-2 block text-sm text-gray-900">{t('formCustomization.required')}</label>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex justify-end space-x-4 rtl:space-x-reverse pt-4">
            <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300">{t('common.cancel')}</button>
            <button type="submit" className="bg-isuzu-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-isuzu-blue-800">{t('common.save')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};