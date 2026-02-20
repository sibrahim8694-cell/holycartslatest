
import React from 'react';
import { User, AppSection } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  toggleSidebar: () => void;
  appTitle: string;
  user: User | null;
  onLogout: () => void;
  sections: AppSection[];
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, toggleSidebar, appTitle, user, onLogout, sections }) => {
  return (
    <aside className={`
      bg-slate-900 text-white transition-all duration-300 flex flex-col shrink-0
      ${isOpen ? 'w-64' : 'w-0 lg:w-20'} overflow-hidden h-full z-20 print:hidden
    `}>
      <div className="p-6 h-16 flex items-center gap-3 border-b border-slate-800 shrink-0">
        <span className="text-2xl shrink-0">🕋</span>
        {isOpen && <span className="font-black text-lg whitespace-nowrap truncate tracking-tight">إدارة العربات</span>}
      </div>

      <nav className="flex-1 p-3 space-y-1.5 mt-4 overflow-y-auto custom-scrollbar">
        {sections.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`
              w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all
              ${activeTab === item.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
            `}
          >
            <span className="text-xl shrink-0">{item.id === 'carts' ? '🦽' : item.icon}</span>
            {isOpen && <span className="font-black whitespace-nowrap text-sm">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 mb-2">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-4 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
        >
          <span className="text-xl shrink-0">🚪</span>
          {isOpen && <span className="font-black whitespace-nowrap text-sm">تسجيل الخروج</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
