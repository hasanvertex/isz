
import React, { useState } from 'react';
import { IsuzuLogo, IconGlobe } from '../constants.tsx';
import { useTranslation } from '../contexts/LanguageContext.tsx';

interface LoginPageProps {
  onLogin: (username: string, password: string) => Promise<boolean>;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const { t, language, setLanguage } = useTranslation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const success = await onLogin(username, password);
    if (!success) {
      setError(t('login.errorMessage'));
    } else {
      setError('');
    }
    setIsLoading(false);
  };
  
  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'ar' : 'en';
    setLanguage(newLang);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4 relative">
        <div className="absolute top-4 right-4 rtl:right-auto rtl:left-4">
            <button
                onClick={toggleLanguage}
                className="flex items-center gap-2 text-gray-600 hover:text-isuzu-blue-700 font-medium py-2 px-3 rounded-lg bg-white border border-gray-200 shadow-sm transition-colors"
            >
                <IconGlobe className="w-5 h-5"/>
                <span>{language === 'en' ? t('sidebar.arabic') : t('sidebar.language')}</span>
            </button>
        </div>

      <div className="max-w-md w-full mx-auto">
        <div className="flex justify-center items-center mb-6">
          <IsuzuLogo />
          <span className="mx-2 text-2xl font-bold text-gray-800">{t('sidebar.expense')}</span>
        </div>
        <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-1">{t('login.title')}</h2>
          <p className="text-center text-gray-500 mb-6">{t('login.subtitle')}</p>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                {t('login.usernameLabel')}
              </label>
              <div className="mt-1">
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password"className="block text-sm font-medium text-gray-700">
                {t('login.passwordLabel')}
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-isuzu-blue-500 focus:border-isuzu-blue-500 sm:text-sm"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border-l-4 rtl:border-l-0 rtl:border-r-4 border-red-400 p-4">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}
            
            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-isuzu-blue-700 hover:bg-isuzu-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-isuzu-blue-500 disabled:bg-isuzu-blue-400 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                ) : (
                    t('login.loginButton')
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};