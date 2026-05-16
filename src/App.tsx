import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import Login from './components/Login';
import Cashier from './components/Cashier';
import Inventory from './components/Inventory';
import Reports from './components/Reports';
import MenuManagement from './components/MenuManagement';
import { 
  Coffee, 
  LayoutDashboard, 
  Package, 
  FileText, 
  Settings, 
  LogOut,
  Globe,
  Menu as MenuIcon
} from 'lucide-react';

function AppContent() {
  const { isAuthenticated, user, logout } = useAuth();
  const { t, language, setLanguage, isRTL } = useLanguage();
  const [activeTab, setActiveTab] = useState<'cashier' | 'inventory' | 'reports' | 'menu'>('cashier');

  if (!isAuthenticated) {
    return <Login />;
  }

  const isAdmin = user?.role === 'admin';

  return (
    <div className="min-h-screen bg-[#E4E3E0] flex flex-col">
      {/* Navigation Bar */}
      <nav className="h-16 bg-white border-b border-black/5 flex items-center justify-between px-6 shadow-sm z-10">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center">
            <Coffee className="text-white w-6 h-6" />
          </div>
          <h1 className="font-bold text-xl hidden md:block">{t('appName')}</h1>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <button 
            onClick={() => setActiveTab('cashier')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${activeTab === 'cashier' ? 'bg-black text-white' : 'hover:bg-gray-100 text-gray-600'}`}
          >
            <LayoutDashboard size={20} />
            <span className="hidden lg:block font-medium">{t('cashier')}</span>
          </button>

          {isAdmin && (
            <>
              <button 
                onClick={() => setActiveTab('menu')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${activeTab === 'menu' ? 'bg-black text-white' : 'hover:bg-gray-100 text-gray-600'}`}
              >
                <MenuIcon size={20} />
                <span className="hidden lg:block font-medium">{t('menu')}</span>
              </button>
              <button 
                onClick={() => setActiveTab('inventory')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${activeTab === 'inventory' ? 'bg-black text-white' : 'hover:bg-gray-100 text-gray-600'}`}
              >
                <Package size={20} />
                <span className="hidden lg:block font-medium">{t('inventory')}</span>
              </button>
              <button 
                onClick={() => setActiveTab('reports')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${activeTab === 'reports' ? 'bg-black text-white' : 'hover:bg-gray-100 text-gray-600'}`}
              >
                <FileText size={20} />
                <span className="hidden lg:block font-medium">{t('reports')}</span>
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors flex items-center gap-2 text-gray-600"
          >
            <Globe size={20} />
            <span className="text-xs font-bold uppercase">{language === 'en' ? 'AR' : 'EN'}</span>
          </button>
          
          <div className="h-8 w-[1px] bg-black/5 mx-2 hidden md:block" />
          
          <div className="flex items-center gap-3">
            <div className="hidden md:block text-end">
              <p className="text-sm font-bold leading-none">{user?.full_name}</p>
              <p className="text-[10px] text-gray-500 uppercase font-bold mt-1">{t(user?.role || '')}</p>
            </div>
            <button 
              onClick={logout}
              className="p-2 text-gray-400 hover:text-red-500 transition-colors"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden">
        {activeTab === 'cashier' && <Cashier />}
        {activeTab === 'menu' && <MenuManagement />}
        {activeTab === 'inventory' && <Inventory />}
        {activeTab === 'reports' && <Reports />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </AuthProvider>
  );
}
