export type Page = 'Dashboard' | 'Expenses' | 'Payments' | 'Employees' | 'Reporting' | 'PaymentsReceived' | 'Form Customization';

export interface Category {
  id: string;
  name: string;
}

// FIX: Added ExpenseCategory enum to resolve import error in geminiService.ts
export enum ExpenseCategory {
  FUEL = 'Fuel',
  OFFICE_SUPPLIES = 'Office Supplies',
  MEALS = 'Meals',
  TRAVEL = 'Travel',
  OTHER = 'Other',
}

export enum EmployeeRole {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE'
}

export enum PaymentMethod {
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CARD = 'CARD',
  CHEQUE = 'CHEQUE',
}

export enum FormFieldType {
  TEXT = 'TEXT',
  NUMBER = 'NUMBER',
  TEXTAREA = 'TEXTAREA',
}

export interface FormField {
  id: string; 
  label: string;
  type: FormFieldType;
  placeholder?: string;
  required?: boolean;
}

export interface ExpenseCategoryForm {
  categoryId: string;
  fields: FormField[];
}

export interface Employee {
  id: string;
  name: string;
  position: string;
  role: EmployeeRole;
  password?: string;
}

export interface User {
  id: string;
  name: string;
  role: EmployeeRole;
}

export interface Project {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  employee: Employee;
  date: string;
  categoryId: string;
  projects: Project[];
  amount: number;
  details: Record<string, string | number>;
  description?: string;
  receiptUrl?: string;
}

export interface Payment {
  id: string;
  paidTo: Employee;
  amount: number;
  method: PaymentMethod;
  date: string;
  receiverAccount: string;
  txnId?: string;
  senderName?: string;
  description?: string;
}