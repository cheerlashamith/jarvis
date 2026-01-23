
import React from 'react';
import { LayoutDashboard, Users, ArrowLeftRight, Cpu } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  portal: 'Customer' | 'Agent';
  onSwitchPortal: () => void;
  onOpenHelp: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, portal, onSwitchPortal }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Top Banner with JARVIS Identity */}
      <div className="bg-[#0E1C3B] text-white px-6 py-2 flex flex-col sm:flex-row justify-between items-center text-xs gap-3">
        <div className="flex gap-6 items-center">
          <div className="flex items-center gap-1.5 opacity-80">
            <Users size={14} className="text-[#3B82F6]" />
            <span>Authenticated:</span>
            <b className="text-[#FF6D34]">{portal === 'Customer' ? 'shamith.j@cloudcrm.io' : 'bhargav.m@cloudcrm.io'}</b>
          </div>
          <div className="hidden md:flex items-center gap-1.5 opacity-80 border-l border-white/20 pl-6">
            <Cpu size={14} className="text-[#3B82F6]" />
            <span>System:</span>
            <b className="uppercase tracking-widest">JARVIS Intelligence Active</b>
          </div>
        </div>
        
        <button 
          onClick={onSwitchPortal}
          className="flex items-center gap-2 bg-[#FF6D34] hover:bg-[#FF5520] text-white px-4 py-1.5 rounded-full font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-orange-500/20"
        >
          <ArrowLeftRight size={14} />
          {portal === 'Customer' ? 'Switch to Agent View' : 'Back to Customer View'}
        </button>
      </div>

      <nav className="px-6 py-4 flex justify-between items-center border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3 group cursor-pointer" onClick={() => window.location.reload()}>
          <div className="w-10 h-10 bg-[#0E1C3B] rounded-xl flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
            <Cpu className="text-[#3B82F6]" size={22} />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tighter text-[#0E1C3B] leading-none">
              JARVIS
            </span>
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Support Intelligence</span>
          </div>
        </div>
        
        <div className="flex gap-6 items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-[#3B82F6] font-bold border border-slate-200">
              {portal === 'Customer' ? 'SJ' : 'BM'}
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 bg-slate-50/50">
        {children}
      </main>
    </div>
  );
};

export default Layout;
