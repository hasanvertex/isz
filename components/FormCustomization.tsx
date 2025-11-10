
import React, { useState, useEffect } from 'react';
import type { ExpenseCategoryForm, FormField, Category } from '../types.ts';
import { useTranslation } from '../contexts/LanguageContext.tsx';
import { EditFieldModal } from './EditFieldModal.tsx';
import { CategoryModal } from './CategoryModal.tsx';
import { ConfirmationModal } from './ConfirmationModal.tsx';
import { IconEdit, IconTrash, IconPlus } from '../constants.tsx';

interface FormCustomizationProps {
  formDefinitions: ExpenseCategoryForm[];
  onUpdateFormDefinition: (categoryId: string, fields: FormField[]) => void;
  categories: Category[];
  onAddCategory: (category: Omit<Category, 'id'>) => void;
  onUpdateCategory: (categoryId: string, category: Partial<Omit<Category, 'id'>>) => void;
  onDeleteCategory: (categoryId: string) => Promise<boolean>;
}

export const FormCustomization: React.FC<FormCustomizationProps> = ({ 
    formDefinitions, 
    onUpdateFormDefinition,
    categories,
    onAddCategory,
    onUpdateCategory,
    onDeleteCategory
}) => {
  const { t } = useTranslation();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [fields, setFields] = useState<FormField[]>([]);
  
  const [isFieldModalOpen, setIsFieldModalOpen] = useState(false);
  const [editingField, setEditingField] = useState<FormField | null>(null);
  const [editingFieldIndex, setEditingFieldIndex] = useState<number | null>(null);
  
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  
  const [confirmModal, setConfirmModal] = useState<{isOpen: boolean; type: 'category' | 'field' | null; id: string | number | null; message: string; title: string}>({isOpen: false, type: null, id: null, message: '', title: ''});

  useEffect(() => {
    if (selectedCategoryId) {
      const definition = formDefinitions.find(def => def.categoryId === selectedCategoryId);
      setFields(definition ? JSON.parse(JSON.stringify(definition.fields)) : []);
    } else {
      setFields([]);
    }
  }, [selectedCategoryId, formDefinitions]);
  
  // Select first category by default if one exists
  useEffect(() => {
    if (!selectedCategoryId && categories.length > 0) {
        setSelectedCategoryId(categories[0].id);
    }
    // if selected category is deleted, select another one
    if (selectedCategoryId && !categories.some(c => c.id === selectedCategoryId)){
        setSelectedCategoryId(categories.length > 0 ? categories[0].id : null);
    }
  }, [categories, selectedCategoryId]);


  const handleAddField = () => {
    setEditingField(null);
    setEditingFieldIndex(null);
    setIsFieldModalOpen(true);
  };

  const handleEditField = (field: FormField, index: number) => {
    setEditingField(field);
    setEditingFieldIndex(index);
    setIsFieldModalOpen(true);
  };

  const handleDeleteFieldClick = (index: number) => {
    setConfirmModal({
        isOpen: true,
        type: 'field',
        id: index,
        title: t('formCustomization.deleteFieldTitle'),
        message: t('formCustomization.confirmDeleteField')
    });
  };

  const handleSaveField = (field: FormField) => {
    let updatedFields;
    if (editingFieldIndex !== null) {
      updatedFields = fields.map((f, index) => index === editingFieldIndex ? field : f);
    } else {
      updatedFields = [...fields, field];
    }
    setFields(updatedFields);
  };

  const handleSaveChanges = () => {
    if (selectedCategoryId) {
      onUpdateFormDefinition(selectedCategoryId, fields);
      alert('Changes saved successfully!');
    }
  };

  const handleAddCategory = () => {
    setEditingCategory(null);
    setIsCategoryModalOpen(true);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setIsCategoryModalOpen(true);
  };

  const handleDeleteCategoryClick = (categoryId: string) => {
    setConfirmModal({
        isOpen: true,
        type: 'category',
        id: categoryId,
        title: t('formCustomization.deleteCategoryTitle'),
        message: t('formCustomization.confirmDeleteCategory')
    });
  };

  const handleSaveCategory = (categoryData: Omit<Category, 'id'>) => {
      if (editingCategory) {
          onUpdateCategory(editingCategory.id, categoryData);
      } else {
          onAddCategory(categoryData);
      }
  };
  
  const handleConfirmDelete = async () => {
    if (confirmModal.type === 'category' && typeof confirmModal.id === 'string') {
        await onDeleteCategory(confirmModal.id);
    }
    if (confirmModal.type === 'field' && typeof confirmModal.id === 'number') {
        const updatedFields = fields.filter((_, i) => i !== confirmModal.id);
        setFields(updatedFields);
    }
    setConfirmModal({isOpen: false, type: null, id: null, message: '', title: ''});
  };


  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900">{t('formCustomization.title')}</h1>
      <p className="mt-2 text-gray-600 mb-6">{t('formCustomization.description')}</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Category Management */}
        <div className="lg:col-span-1 bg-white p-4 rounded-lg shadow-md h-fit">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800">{t('formCustomization.manageCategories')}</h2>
                <button onClick={handleAddCategory} className="p-2 text-isuzu-blue-600 hover:bg-isuzu-blue-50 rounded-full">
                    <IconPlus className="w-6 h-6"/>
                </button>
            </div>
            <ul className="space-y-2">
                {categories.map(cat => (
                    <li 
                        key={cat.id} 
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className={`flex items-center justify-between p-3 rounded-md cursor-pointer transition-colors ${selectedCategoryId === cat.id ? 'bg-isuzu-blue-100 ring-2 ring-isuzu-blue-500' : 'hover:bg-gray-100'}`}
                    >
                        <span className={`font-medium ${selectedCategoryId === cat.id ? 'text-isuzu-blue-800' : 'text-gray-700'}`}>{cat.name}</span>
                        <div className="flex items-center space-x-1 rtl:space-x-reverse">
                            <button onClick={(e) => {e.stopPropagation(); handleEditCategory(cat);}} className="p-1.5 text-isuzu-blue-600 hover:text-isuzu-blue-800 rounded-full hover:bg-isuzu-blue-50 transition-colors">
                                <IconEdit className="w-4 h-4" />
                            </button>
                            <button onClick={(e) => {e.stopPropagation(); handleDeleteCategoryClick(cat.id);}} className="p-1.5 text-red-500 hover:text-red-700 rounded-full hover:bg-red-50 transition-colors">
                                <IconTrash className="w-4 h-4" />
                            </button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>

        {/* Right: Field Management */}
        <div className="lg:col-span-2">
            {selectedCategoryId ? (
                <div className="bg-white rounded-lg shadow-md">
                    <div className="p-6">
                        {fields.length > 0 ? (
                        <ul className="space-y-3">
                            {fields.map((field, index) => (
                            <li key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-md border">
                                <div>
                                <p className="font-semibold text-gray-800">{field.label}</p>
                                <p className="text-xs text-gray-500">ID: {field.id} | Type: {t(`enums.formFieldType.${field.type}`)} {field.required && '| Required'}</p>
                                </div>
                                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                                <button onClick={() => handleEditField(field, index)} className="p-1.5 text-isuzu-blue-600 hover:text-isuzu-blue-800 rounded-full hover:bg-isuzu-blue-50 transition-colors">
                                    <IconEdit className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDeleteFieldClick(index)} className="p-1.5 text-red-500 hover:text-red-700 rounded-full hover:bg-red-50 transition-colors">
                                    <IconTrash className="w-4 h-4" />
                                </button>
                                </div>
                            </li>
                            ))}
                        </ul>
                        ) : (
                        <p className="text-center text-gray-500 py-4">{t('formCustomization.noFields')}</p>
                        )}
                    </div>
                    <div className="p-4 bg-gray-50 border-t flex justify-between items-center">
                        <button onClick={handleAddField} className="bg-white text-isuzu-blue-700 font-semibold py-2 px-4 rounded-lg border border-isuzu-blue-700 hover:bg-isuzu-blue-50">
                        {t('formCustomization.addField')}
                        </button>
                        <button onClick={handleSaveChanges} className="bg-isuzu-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-isuzu-blue-800">
                        {t('formCustomization.saveChanges')}
                        </button>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
                    <p>{t('formCustomization.noCategorySelected')}</p>
                </div>
            )}
        </div>

      </div>

      {isFieldModalOpen && (
        <EditFieldModal
          field={editingField}
          onClose={() => setIsFieldModalOpen(false)}
          onSave={handleSaveField}
        />
      )}
      
      {isCategoryModalOpen && (
        <CategoryModal
            category={editingCategory}
            onClose={() => setIsCategoryModalOpen(false)}
            onSave={handleSaveCategory}
        />
      )}
      
      {confirmModal.isOpen && (
        <ConfirmationModal
            isOpen={confirmModal.isOpen}
            onClose={() => setConfirmModal({isOpen: false, type: null, id: null, message: '', title: ''})}
            onConfirm={handleConfirmDelete}
            title={confirmModal.title}
            message={confirmModal.message}
        />
      )}
    </div>
  );
};
