
import React from 'react';
import type { Page, ExpenseCategoryForm, Category, Employee } from './types.ts';
import { EmployeeRole as ER, FormFieldType, EmployeeRole } from './types.ts';


// FIX: Replaced JSX.Element with React.ReactElement to fix "Cannot find namespace 'JSX'" error.
export const NAVIGATION_ITEMS: { name: Page; icon: React.ReactElement, tKey: string, roles?: ER[] }[] = [
  {
    name: 'Dashboard',
    icon: <IconLayoutDashboard className="h-5 w-5" />,
    tKey: 'sidebar.dashboard',
  },
  {
    name: 'Expenses',
    icon: <IconReceipt className="h-5 w-5" />,
    tKey: 'sidebar.expenses',
  },
   {
    name: 'PaymentsReceived',
    icon: <IconCash className="h-5 w-5" />,
    tKey: 'sidebar.paymentsReceived',
    roles: [ER.EMPLOYEE],
  },
  {
    name: 'Payments',
    icon: <IconPayments className="h-5 w-5" />,
    tKey: 'sidebar.payments',
    roles: [ER.ADMIN],
  },
  {
    name: 'Employees',
    icon: <IconUsers className="h-5 w-5" />,
    tKey: 'sidebar.employees',
    roles: [ER.ADMIN],
  },
  {
    name: 'Reporting',
    icon: <IconChartBar className="h-5 w-5" />,
    tKey: 'sidebar.reporting',
  },
  {
    name: 'Form Customization',
    icon: <IconSettings className="h-5 w-5" />,
    tKey: 'sidebar.formCustomization',
    roles: [ER.ADMIN],
  },
];

export const MOCK_CATEGORIES: Category[] = [
    { id: 'fuel', name: 'Fuel' },
    { id: 'office_supplies', name: 'Office Supplies' },
    { id: 'meals', name: 'Meals' },
    { id: 'travel', name: 'Travel' },
    { id: 'other', name: 'Other' },
];

export const MOCK_FORM_DEFINITIONS: ExpenseCategoryForm[] = [
  {
    categoryId: 'fuel',
    fields: [
      { id: 'vehicleNumber', label: 'Vehicle Number', type: FormFieldType.TEXT, placeholder: 'e.g., DH-12345', required: true },
      { id: 'stationName', label: 'Fuel Station Name', type: FormFieldType.TEXT, placeholder: 'e.g., Padma Fuel Station', required: true },
      { id: 'odometerReading', label: 'Odometer Reading', type: FormFieldType.NUMBER, placeholder: 'e.g., 45210', required: true },
    ]
  },
  {
    categoryId: 'office_supplies',
    fields: [
      { id: 'itemName', label: 'Item Name(s)', type: FormFieldType.TEXT, placeholder: 'e.g., Printer Paper & Ink', required: true },
      { id: 'quantity', label: 'Quantity', type: FormFieldType.NUMBER, placeholder: 'e.g., 5', required: true },
      { id: 'vendorName', label: 'Vendor Name', type: FormFieldType.TEXT, placeholder: 'e.g., Office Depot', required: true },
    ]
  },
  {
    categoryId: 'meals',
    fields: [
      { id: 'mealType', label: 'Meal Type', type: FormFieldType.TEXT, placeholder: 'e.g., Lunch, Dinner', required: true },
      { id: 'attendees', label: 'Number of People', type: FormFieldType.NUMBER, placeholder: 'e.g., 3', required: true },
      { id: 'purpose', label: 'Purpose of Meal', type: FormFieldType.TEXT, placeholder: 'e.g., Client Meeting', required: true },
    ]
  },
  { categoryId: 'travel', fields: [] },
  { categoryId: 'other', fields: [] },
];

export const MOCK_EMPLOYEES: Employee[] = [
    {
        id: 'admin01',
        name: 'admin',
        position: 'System Administrator',
        role: EmployeeRole.ADMIN,
        password: 'admin',
    },
    {
        id: 'employee01',
        name: 'employee',
        position: 'Field Staff',
        role: EmployeeRole.EMPLOYEE,
        password: 'password123',
    }
];

// Visual mapping for categories
export const getCategoryVisuals = (categoryId: string) => {
    const iconProps = { className: "h-8 w-8 text-white" };
    switch (categoryId) {
        case 'fuel':
            return { icon: <IconFuel {...iconProps} />, color: 'bg-orange-500' };
        case 'meals':
            return { icon: <IconMeals {...iconProps} />, color: 'bg-purple-500' };
        case 'office_supplies':
            return { icon: <IconOfficeSupplies {...iconProps} />, color: 'bg-blue-500' };
        case 'travel':
            return { icon: <IconTravel {...iconProps} />, color: 'bg-green-500' };
        default:
            return { icon: <IconOther {...iconProps} />, color: 'bg-gray-500' };
    }
};


// SVG Icons
export function IconLayoutDashboard(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <rect width="7" height="9" x="3" y="3" rx="1"/>
        <rect width="7" height="5" x="14" y="3" rx="1"/>
        <rect width="7" height="9" x="14" y="12" rx="1"/>
        <rect width="7" height="5" x="3" y="16" rx="1"/>
    </svg>
  );
}
export function IconReceipt(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M16 16H8"/>
    </svg>
  );
}
export function IconCreditCard(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
  );
}

export function IconPayments(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <circle cx="12" cy="12" r="10" />
        <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4h-6"/>
        <path d="M12 18V6"/>
    </svg>
  );
}

export function IconUsers(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  );
}
export function IconChartBar(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M3 3v18h18"/><path d="M7 12v5"/><path d="M12 7v10"/><path d="M17 4v13"/>
    </svg>
  );
}

export function IsuzuLogo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20" className="h-8 w-auto">
        <text x="50" y="15" fontFamily="Arial, sans-serif" fontSize="18" fontWeight="bold" fill="#D9000D" textAnchor="middle">ISUZU</text>
    </svg>
  )
}


export function IconFuel(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <line x1="3" x2="15" y1="22" y2="22"/>
        <line x1="4" x2="14" y1="9" y2="9"/>
        <path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/>
        <path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"/>
    </svg>
  );
}

export function IconMeals(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3z"/>
    </svg>
  );
}

export function IconOfficeSupplies(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>
    </svg>
  );
}

export function IconTravel(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>
    </svg>
  );
}

export function IconOther(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <circle cx="12" cy="12" r="1"/>
        <circle cx="19" cy="12" r="1"/>
        <circle cx="5" cy="12" r="1"/>
    </svg>
  );
}

export function IconGlobe(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>
    </svg>
  );
}

export function IconLogout(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>
    </svg>
  );
}

export function IconMenu(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <line x1="4" x2="20" y1="12" y2="12"/>
        <line x1="4" x2="20" y1="6" y2="6"/>
        <line x1="4" x2="20" y1="18" y2="18"/>
    </svg>
  );
}

export function IconCash(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <rect width="20" height="12" x="2" y="6" rx="2"/>
        <circle cx="12" cy="12" r="2"/>
        <path d="M6 12h.01M18 12h.01"/>
    </svg>
  );
}

export function CurrencyIcon(props: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      {...props}
      className="font-normal text-gray-500 text-[0.8em] ml-1"
      style={{ verticalAlign: '0.05em' }}
    >
      SAR
    </span>
  );
}

export function IconSettings(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1 0-2l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
        <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

export function IconEdit(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
    </svg>
  );
}

export function IconTrash(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M3 6h18"/>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>
        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
    </svg>
  );
}

export function IconPlus(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M5 12h14"/>
        <path d="M12 5v14"/>
    </svg>
  );
}

export function IconDownload(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" x2="12" y1="15" y2="3"/>
        </svg>
    );
}

export function IconClose(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M18 6 6 18"/>
            <path d="m6 6 12 12"/>
        </svg>
    );
}

export function IconAlertTriangle(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
            <path d="M12 9v4"/>
            <path d="M12 17h.01"/>
        </svg>
    );
}