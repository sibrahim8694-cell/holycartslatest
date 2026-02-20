
import React, { useState, useEffect, useRef } from 'react';
import { db } from './mockDb';
import { User, AppSection } from './types';
import Dashboard from './components/Dashboard';
import CartManagement from './components/CartManagement';
import TransferCarts from './components/TransferCarts';
import WarehouseManagement from './components/WarehouseManagement';
import Maintenance from './components/Maintenance';
import Reports from './components/Reports';
import Settings from './components/Settings';
import Backup from './components/Backup';
import Sidebar from './components/Sidebar';
import UserManagement from './components/UserManagement';
import Login from './components/Login';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [appTitle, setAppTitle] = useState(db.getSettings().appName);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const lastBackupCheckRef = useRef<string>("");

  useEffect(() => {
    const savedUser = localStorage.getItem('current_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }

    // محاكاة "الاستعادة التلقائية" من السحابة عند بدء التشغيل
    console.log("☁️ MEGA Sync: Connecting to Secured Cloud Account...");
    const syncOnStart = setTimeout(() => {
       console.log("✅ MEGA Sync: Local environment is up to date with cloud data.");
    }, 2500);

    // نظام المزامنة التلقائية المطور
    const interval = setInterval(() => {
      const settings = db.getSettings();
      if (!settings.autoBackupEnabled) return;

      const now = new Date();
      const currentTimeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      if (currentTimeStr === settings.backupTime && lastBackupCheckRef.current !== currentTimeStr) {
        lastBackupCheckRef.current = currentTimeStr;
        
        console.log("📤 Auto-Backup: Encrypting and uploading to Cloud storage...");
        
        db.addBackup(
          'cloud', 
          `auto_sync_${Date.now()}.json`, 
          '54.8 KB', 
          'completed', 
          'MEGA_SYNC_' + Math.random().toString(36).substr(2, 6).toUpperCase()
        );
      }
    }, 15000); 
    
    return () => {
      clearInterval(interval);
      clearTimeout(syncOnStart);
    };
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('current_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('current_user');
    setActiveTab('dashboard');
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  const sections = db.getSettings().sections;
  const activeSections = sections.filter(s => {
    if (!s.enabled) return false;
    if (currentUser.role === 'admin') return true;
    if (s.adminOnly) return false;
    return currentUser.allowedSections ? currentUser.allowedSections.includes(s.id) : true;
  });

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'carts': return <CartManagement currentUser={currentUser} />;
      case 'transfer': return <TransferCarts currentUser={currentUser} />;
      case 'warehouses': return <WarehouseManagement currentUser={currentUser} />;
      case 'maintenance': return <Maintenance currentUser={currentUser} />;
      case 'reports': return <Reports />;
      case 'backup': return <Backup />;
      case 'users': return <UserManagement />;
      case 'settings': return <Settings onUpdateTitle={setAppTitle} isAdmin={currentUser.role === 'admin'} />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-['Tajawal'] print:bg-white" dir="rtl">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(tab) => { setActiveTab(tab); setIsMobileMenuOpen(false); }} 
        isOpen={isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        appTitle={appTitle}
        user={currentUser}
        onLogout={handleLogout}
        sections={activeSections}
      />

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden print:hidden">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
          <div className="absolute right-0 top-0 bottom-0 w-72 bg-slate-900 shadow-2xl">
             <Sidebar 
                activeTab={activeTab} 
                setActiveTab={(tab) => { setActiveTab(tab); setIsMobileMenuOpen(false); }} 
                isOpen={true}
                toggleSidebar={() => setIsMobileMenuOpen(false)}
                appTitle={appTitle}
                user={currentUser}
                onLogout={handleLogout}
                sections={activeSections}
              />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden print:overflow-visible print:h-auto">
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 shrink-0 z-40 print:hidden shadow-sm">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg lg:hidden">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            </button>
            <h1 className="text-xl font-black text-slate-800 tracking-tight">{appTitle}</h1>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="hidden md:block text-left">
               <p className="text-xs font-black text-slate-800">{currentUser.name}</p>
               <p className="text-[10px] text-slate-400 font-bold uppercase">{currentUser.role === 'admin' ? 'الإدارة العليا' : 'موظف تشغيل'}</p>
             </div>
             <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white text-sm font-black shadow-lg shadow-indigo-900/20 ring-2 ring-indigo-50 ring-offset-2">
               {currentUser.username.substring(0, 2).toUpperCase()}
             </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto custom-scrollbar bg-slate-50/50 print:bg-white print:overflow-visible relative z-10">
          <div className="max-w-[1400px] mx-auto p-4 md:p-8 print:p-0">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
