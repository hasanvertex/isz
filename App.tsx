
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar.tsx';
import { Dashboard } from './components/Dashboard.tsx';
import { ExpenseManagement } from './components/ExpenseManagement.tsx';
import { EmployeeManagement } from './components/EmployeeManagement.tsx';
import { PaymentManagement } from './components/PaymentManagement.tsx';
import { Reporting } from './components/Reporting.tsx';
import { PaymentsReceived } from './components/PaymentsReceived.tsx';
import { FormCustomization } from './components/FormCustomization.tsx';
import { Page, User, Employee, EmployeeRole, Expense, Payment, ExpenseCategoryForm, FormField, Category } from './types.ts';
import { LanguageProvider } from './contexts/LanguageContext.tsx';
import { IconMenu, IsuzuLogo, MOCK_EMPLOYEES } from './constants.tsx';
import { LoginPage } from './components/LoginPage.tsx';
import { api } from './services/apiService.ts';

interface AppContentProps {
  onLogout: () => void;
  currentUser: User;
  employees: Employee[];
  onAddEmployee: (employee: Omit<Employee, 'id'>) => Promise<Employee>;
  onDeleteEmployee: (employeeId: string) => void;
  expenses: Expense[];
  onAddExpense: (expense: Omit<Expense, 'id'>) => Promise<Expense>;
  onDeleteExpense: (expenseId: string) => void;
  payments: Payment[];
  onAddPayment: (payment: Omit<Payment, 'id'>) => Promise<Payment>;
  formDefinitions: ExpenseCategoryForm[];
  onUpdateFormDefinition: (categoryId: string, fields: FormField[]) => Promise<void>;
  categories: Category[];
  onAddCategory: (category: Omit<Category, 'id'>) => Promise<Category>;
  onUpdateCategory: (categoryId: string, category: Partial<Omit<Category, 'id'>>) => Promise<void>;
  onDeleteCategory: (categoryId: string) => Promise<boolean>;
}

const AppContent: React.FC<AppContentProps> = (props) => {
  const [activePage, setActivePage] = useState<Page>('Dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const renderContent = () => {
    switch (activePage) {
      case 'Dashboard':
        return <Dashboard currentUser={props.currentUser} employees={props.employees} payments={props.payments} expenses={props.expenses} onDeleteExpense={props.onDeleteExpense} categories={props.categories}/>;
      case 'Expenses':
        return <ExpenseManagement currentUser={props.currentUser} employees={props.employees} expenses={props.expenses} onAddExpense={props.onAddExpense} onDeleteExpense={props.onDeleteExpense} formDefinitions={props.formDefinitions} categories={props.categories}/>;
      case 'Employees':
         if (props.currentUser.role === EmployeeRole.ADMIN) {
            return <EmployeeManagement employees={props.employees} onAddEmployee={props.onAddEmployee} onDeleteEmployee={props.onDeleteEmployee} />;
         }
         return null;
      case 'Payments':
        if (props.currentUser.role === EmployeeRole.ADMIN) {
            return <PaymentManagement employees={props.employees} payments={props.payments} onAddPayment={props.onAddPayment} />;
        }
        return null;
      case 'PaymentsReceived':
        if (props.currentUser.role === EmployeeRole.EMPLOYEE) {
            return <PaymentsReceived currentUser={props.currentUser} payments={props.payments} />;
        }
        return null;
      case 'Reporting':
        return <Reporting currentUser={props.currentUser} employees={props.employees} expenses={props.expenses} categories={props.categories}/>;
      case 'Form Customization':
        if (props.currentUser.role === EmployeeRole.ADMIN) {
            return <FormCustomization 
                        formDefinitions={props.formDefinitions} 
                        onUpdateFormDefinition={props.onUpdateFormDefinition}
                        categories={props.categories}
                        onAddCategory={props.onAddCategory}
                        onUpdateCategory={props.onUpdateCategory}
                        onDeleteCategory={props.onDeleteCategory}
                    />;
        }
        return null;
      default:
        return <Dashboard currentUser={props.currentUser} employees={props.employees} payments={props.payments} expenses={props.expenses} onDeleteExpense={props.onDeleteExpense} categories={props.categories}/>;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans overflow-hidden">
      {isSidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setIsSidebarOpen(false)}></div>}

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        onLogout={props.onLogout}
        currentUser={props.currentUser}
      />

      <div className="flex-1 flex flex-col">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:hidden shrink-0">
          <button onClick={() => setIsSidebarOpen(true)} className="text-gray-600">
            <IconMenu className="w-6 h-6" />
          </button>
          <div className="flex items-center">
            <IsuzuLogo />
          </div>
          <div className="w-6"></div> {/* Spacer */}
        </header>

        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};


const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const userJson = sessionStorage.getItem('currentUser');
      return userJson ? JSON.parse(userJson) : null;
    } catch {
      return null;
    }
  });

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [formDefinitions, setFormDefinitions] = useState<ExpenseCategoryForm[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Effect to persist user to session storage
  useEffect(() => {
    if (currentUser) {
      sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    } else {
      sessionStorage.removeItem('currentUser');
    }
  }, [currentUser]);

  // Effect for setting up real-time data listeners when a user is logged in
  useEffect(() => {
    if (!currentUser) {
      // Clear data when user logs out
      setEmployees([]);
      setExpenses([]);
      setPayments([]);
      setFormDefinitions([]);
      setCategories([]);
      return;
    }

    // Setup real-time listeners.
    // Public collections that everyone needs.
    const unsubs = [
      api.onCollectionUpdate<ExpenseCategoryForm>('formDefinitions', setFormDefinitions, 'categoryId'),
      api.onCollectionUpdate<Category>('categories', setCategories, 'name'),
    ];

    // Role-based data fetching to respect security rules.
    if (currentUser.role === EmployeeRole.ADMIN) {
        // Admins get all data.
        unsubs.push(api.onCollectionUpdate<Employee>('employees', setEmployees, 'name'));
        unsubs.push(api.onCollectionUpdate<Expense>('expenses', setExpenses, 'date'));
        unsubs.push(api.onCollectionUpdate<Payment>('payments', setPayments, 'date'));
    } else { // Employees get only their own data.
        setEmployees([]); // Clear employee list to prevent access to other user data.
        unsubs.push(api.onUserCollectionUpdate<Expense>('expenses', currentUser.id, setExpenses));
        unsubs.push(api.onUserCollectionUpdate<Payment>('payments', currentUser.id, setPayments));
    }

    // Cleanup listeners on component unmount or when user logs out
    return () => {
      unsubs.forEach(unsub => unsub());
    };
  }, [currentUser]);

  const handleLogin = async (user: string, pass: string): Promise<boolean> => {
    try {
        let userProfile = await api.login(user, pass);

        if (userProfile) {
            // This is for subsequent admin logins to ensure data is seeded
            if (userProfile.role === EmployeeRole.ADMIN) {
                await api.seedInitialData();
            }
            setCurrentUser(userProfile);
            return true;
        } else {
            // If login failed, check if it's the default admin's first login attempt.
            const defaultAdmin = MOCK_EMPLOYEES.find(e => e.role === EmployeeRole.ADMIN);
            if (defaultAdmin && user === defaultAdmin.name && pass === defaultAdmin.password) {
                console.log("Initial admin login failed. Attempting to seed database...");
                // This will create the initial users if the collection is empty.
                await api.seedInitialData();
                // Retry login after seeding.
                userProfile = await api.login(user, pass);

                if (userProfile) {
                    setCurrentUser(userProfile);
                    return true;
                }
            }
        }
        
        // If we reach here, login has failed.
        return false;
    } catch(error) {
        console.error("Login failed:", error);
        return false;
    }
  };

  const handleLogout = () => {
    api.logout();
    setCurrentUser(null);
  };
  
  const handleDeleteCategory = async (categoryId: string): Promise<boolean> => {
     try {
        await api.deleteCategory(categoryId);
        return true;
     } catch(error: any) {
        alert(error.message);
        return false;
     }
  };

  return (
    <LanguageProvider>
      {currentUser ? (
        <AppContent 
            onLogout={handleLogout} 
            currentUser={currentUser} 
            employees={employees} 
            onAddEmployee={api.addEmployee}
            onDeleteEmployee={api.deleteEmployee}
            expenses={expenses}
            onAddExpense={api.addExpense}
            onDeleteExpense={api.deleteExpense}
            payments={payments}
            onAddPayment={api.addPayment}
            formDefinitions={formDefinitions}
            onUpdateFormDefinition={api.updateFormDefinition}
            categories={categories}
            onAddCategory={api.addCategory}
            onUpdateCategory={api.updateCategory}
            onDeleteCategory={handleDeleteCategory}
        />
      ) : (
        <LoginPage onLogin={handleLogin} />
      )}
    </LanguageProvider>
  );
};

export default App;
