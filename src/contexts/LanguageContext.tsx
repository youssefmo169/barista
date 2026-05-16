import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ar';

interface Translation {
  [key: string]: {
    en: string;
    ar: string;
  };
}

const translations: Translation = {
  appName: { en: 'BaristaPro POS', ar: 'باريستا برو POS' },
  login: { en: 'Login', ar: 'تسجيل الدخول' },
  username: { en: 'Username', ar: 'اسم المستخدم' },
  password: { en: 'Password', ar: 'كلمة المرور' },
  cashier: { en: 'Cashier', ar: 'الكاشير' },
  admin: { en: 'Admin', ar: 'المسؤول' },
  menu: { en: 'Menu', ar: 'القائمة' },
  inventory: { en: 'Inventory', ar: 'المخزون' },
  reports: { en: 'Reports', ar: 'التقارير' },
  settings: { en: 'Settings', ar: 'الإعدادات' },
  logout: { en: 'Logout', ar: 'تسجيل الخروج' },
  hotDrinks: { en: 'Hot Drinks', ar: 'مشروبات ساخنة' },
  coldDrinks: { en: 'Cold Drinks', ar: 'مشروبات باردة' },
  desserts: { en: 'Desserts', ar: 'حلويات' },
  snacks: { en: 'Snacks', ar: 'سناكس' },
  total: { en: 'Total', ar: 'المجموع' },
  discount: { en: 'Discount', ar: 'خصم' },
  pay: { en: 'Pay', ar: 'دفع' },
  cash: { en: 'Cash', ar: 'كاش' },
  card: { en: 'Card', ar: 'بطاقة' },
  wallet: { en: 'Wallet', ar: 'محفظة' },
  items: { en: 'Items', ar: 'الأصناف' },
  quantity: { en: 'Qty', ar: 'الكمية' },
  price: { en: 'Price', ar: 'السعر' },
  receipt: { en: 'Receipt', ar: 'وصل' },
  dailyReport: { en: 'Daily Report', ar: 'تقرير يومي' },
  monthlyReport: { en: 'Monthly Report', ar: 'تقرير شهري' },
  lowStock: { en: 'Low Stock', ar: 'مخزون منخفض' },
  addStock: { en: 'Add Stock', ar: 'إضافة مخزون' },
  ingredients: { en: 'Ingredients', ar: 'المكونات' },
  products: { en: 'Products', ar: 'المنتجات' },
  costPrice: { en: 'Cost Price', ar: 'سعر التكلفة' },
  sellingPrice: { en: 'Selling Price', ar: 'سعر البيع' },
  save: { en: 'Save', ar: 'حفظ' },
  cancel: { en: 'Cancel', ar: 'إلغاء' },
  delete: { en: 'Delete', ar: 'حذف' },
  edit: { en: 'Edit', ar: 'تعديل' },
  search: { en: 'Search', ar: 'بحث' },
  bestSellers: { en: 'Best Sellers', ar: 'الأكثر مبيعاً' },
  netProfit: { en: 'Net Profit', ar: 'صافي الربح' },
  expenses: { en: 'Expenses', ar: 'المصاريف' },
  sales: { en: 'Sales', ar: 'المبيعات' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('pos_lang');
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('pos_lang', language);
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const t = (key: string) => {
    return translations[key]?.[language] || key;
  };

  const isRTL = language === 'ar';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}
