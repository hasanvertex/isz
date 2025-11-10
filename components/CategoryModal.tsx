import React, { useState, useEffect } from 'react';
import type { Category } from '../types.ts';
import { useTranslation } from '../contexts/LanguageContext.tsx';

interface CategoryModalProps {
  category: Category | null;
  onClose: () => void;
  onSave: (category: Omit<Category, 'id'>) => void;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({ category, onClose, onSave }) => {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (category) {
      setName(category.name);
    }
  }, [category]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }
    onSave({ name });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">
          {category ? t('formCustomization.editCategory') : t('formCustomization.addCategory')}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">{t('formCustomization.categoryName')}</label>
            <input 
              type="text" 
              name="name" 
              id="name" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500" 
              required 
            />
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