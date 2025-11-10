
import React from 'react';
import type { Page, User } from '../types.ts';
import { NAVIGATION_ITEMS, IsuzuLogo, IconGlobe, IconLogout } from '../constants.tsx';
import { useTranslation } from '../contexts/LanguageContext.tsx';

interface SidebarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onLogout: () => void;
  currentUser: User;
}

export const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage, isOpen, setIsOpen, onLogout, currentUser }) => {
  const { language, setLanguage, t } = useTranslation();
  
  const handleNavClick = (page: Page) => {
    setActivePage(page);
    setIsOpen(false); // Close sidebar on nav click in mobile
  };

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'ar' : 'en';
    setLanguage(newLang);
  };
  
  const visibleNavItems = NAVIGATION_ITEMS.filter(item => {
    if (item.roles) {
      return item.roles.includes(currentUser.role);
    }
    return true;
  });

  return (
    <aside className={`w-64 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col transition-transform duration-300 ease-in-out md:translate-x-0 md:relative fixed inset-y-0 left-0 z-40 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="h-16 flex items-center justify-center px-4 border-b border-gray-200 shrink-0">
         <IsuzuLogo />
         <span className="mx-2 text-xl font-semibold text-gray-700">{t('sidebar.expense')}</span>
      </div>
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {visibleNavItems.map((item) => (
          <button
            key={item.name}
            onClick={() => handleNavClick(item.name)}
            className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors duration-150 ${
              activePage === item.name
                ? 'bg-isuzu-blue-700 text-white shadow-sm'
                : 'text-gray-600 hover:bg-isuzu-blue-50 hover:text-isuzu-blue-700'
            }`}
          >
            {item.icon}
            <span className="mx-3">{t(item.tKey)}</span>
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-200">
        <div className="bg-white rounded-md ring-1 ring-gray-200">
             <div className="px-4 py-3 border-b">
                 <p className="text-sm font-semibold text-gray-900">{currentUser.name} <span className="font-normal text-gray-600">({t(`enums.employeeRole.${currentUser.role}`)})</span></p>
             </div>
             <button onClick={toggleLanguage} className="w-full text-left flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                 <IconGlobe className="h-5 w-5 text-gray-500" />
                 <span>{language === 'en' ? t('sidebar.arabic') : t('sidebar.language')}</span>
             </button>
             <button onClick={onLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors">
                 <IconLogout className="h-5 w-5" />
                 <span className="font-medium">{t('sidebar.logout')}</span>
             </button>
         </div>
      </div>
    </aside>
  );
};