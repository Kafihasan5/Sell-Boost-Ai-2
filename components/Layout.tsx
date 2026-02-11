import React from 'react';
import { User, Role } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  onLogout: () => void;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, currentPage, onNavigate }) => {
  const menuItems = [
    { id: 'dashboard', label: 'ড্যাশবোর্ড', icon: '📊' },
    { id: 'ad-pack', label: 'কমপ্লিট অ্যাড প্যাক', icon: '📦' },
    { id: 'caption', label: 'অ্যাড ক্যাপশন', icon: '✍️' },
    { id: 'winning-angle', label: 'উইনিং অ্যাঙ্গেলস', icon: '🎯' },
    { id: 'hook', label: 'হুক জেনারেটর', icon: '🎣' },
    { id: 'offer', label: 'অফার আইডিয়া', icon: '💡' },
    { id: 'price-psychology', label: 'প্রাইসিং স্ট্র্যাটেজি', icon: '💰' },
    { id: 'bundle-planner', label: 'বান্ডেল প্ল্যানার', icon: '🛍️' },
    { id: 'split-test', label: 'A/B টেস্ট আইডিয়া', icon: '⚖️' },
    { id: 'objection-handler', label: 'অবজেকশন হ্যান্ডলার', icon: '🛡️' },
    { id: 'rewriter', label: 'ডেসক্রিপশন রিরাইটার', icon: '📝' },
    { id: 'planner', label: 'কন্টেন্ট প্ল্যানার', icon: '📅' },
    { id: 'bio', label: 'পেইজ বায়ো', icon: '🆔' },
    { id: 'reply', label: 'স্মার্ট রিপ্লাই (DM)', icon: '💬' },
    { id: 'comment', label: 'কমেন্ট রিপ্লাই', icon: '🗨️' },
    { id: 'image', label: 'প্রোডাক্ট ফটো', icon: '📸' },
  ];

  if (user.role === Role.ADMIN) {
    menuItems.push({ id: 'admin', label: 'অ্যাডমিন প্যানেল', icon: '🛡️' });
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex-shrink-0 hidden md:block overflow-y-auto h-screen sticky top-0">
        <div className="p-6 border-b border-slate-100">
          <h1 className="text-2xl font-bold text-blue-600 flex items-center gap-2">
            🚀 SellBoost AI
          </h1>
          <p className="text-xs text-slate-500 mt-1">ই-কমার্স গ্রোথ টুল</p>
        </div>
        
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                currentPage === item.id 
                  ? 'bg-blue-50 text-blue-700' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 mt-auto">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate capitalize">{user.plan} Plan</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors text-left flex items-center gap-2"
          >
            <span>🚪</span> লগআউট
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto flex flex-col h-screen">
        {/* Mobile Header */}
        <header className="bg-white border-b border-slate-200 p-4 md:hidden flex justify-between items-center sticky top-0 z-20">
             <h1 className="text-xl font-bold text-blue-600">SellBoost AI</h1>
             <div className="flex gap-4">
               <select 
                value={currentPage} 
                onChange={(e) => onNavigate(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded text-sm px-2 py-1 max-w-[150px]"
               >
                 {menuItems.map(item => <option key={item.id} value={item.id}>{item.icon} {item.label}</option>)}
               </select>
               <button onClick={onLogout} className="text-sm text-red-500">LogOut</button>
             </div>
        </header>
        <div className="p-4 md:p-8 max-w-5xl mx-auto w-full pb-20">
          {children}
        </div>
      </main>
    </div>
  );
};