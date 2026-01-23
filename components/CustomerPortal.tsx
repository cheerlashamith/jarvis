
import React from 'react';
import { Plus, MessageSquare, Clock, Search, ArrowRight, Sparkles, TrendingUp, HelpCircle, Monitor, ShieldCheck, Lock, Cpu } from 'lucide-react';
import { TicketData } from '../types';

interface CustomerPortalProps {
  tickets: TicketData[];
  onNewTicket: () => void;
  onOpenTicket: (id: string) => void;
}

const CustomerPortal: React.FC<CustomerPortalProps> = ({ tickets, onNewTicket, onOpenTicket }) => {
  const stats = [
    { label: 'Total Tickets', value: tickets.length },
    { label: 'Open', value: tickets.filter(t => t.status === 'Open').length },
    { label: 'In Progress', value: tickets.filter(t => t.status === 'In Progress').length },
    { label: 'Resolved', value: tickets.filter(t => t.status === 'Resolved').length },
  ];

  return (
    <div className="p-6 md:p-12 max-w-7xl mx-auto animate-in fade-in duration-700">
      {/* Visual Hero Section - Secure Encrypted Customer Environment with JARVIS branding */}
      <section className="mb-20 pt-10">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          {/* Left Side: Professional Illustration with Security Lock/Shield in Circle */}
          <div className="relative shrink-0 animate-in slide-in-from-left-8 duration-1000">
            <div className="w-[300px] h-[300px] md:w-[450px] md:h-[450px] rounded-full bg-white shadow-[0_20px_60px_-15px_rgba(14,28,59,0.1)] flex items-center justify-center overflow-hidden border-8 border-white">
              <img 
                src="https://img.freepik.com/free-vector/security-analyst-with-shield-lock-concept-illustration_114360-497.jpg" 
                alt="CloudCRM JARVIS Secure Portal" 
                className="w-full h-full object-contain p-10 scale-125"
              />
            </div>
            {/* Floating Accents */}
            <div className="absolute -top-4 -right-4 w-12 h-12 bg-[#0E1C3B] rounded-2xl rotate-12 flex items-center justify-center text-[#3B82F6] shadow-lg">
              <Cpu size={24} />
            </div>
            <div className="absolute bottom-10 -left-4 w-10 h-10 bg-emerald-500 rounded-xl -rotate-12 flex items-center justify-center text-white shadow-lg">
              <Lock size={18} />
            </div>
          </div>

          {/* Right Side: Content */}
          <div className="flex-1 text-left">
            <div className="flex items-center gap-3 mb-6">
              <span className="flex items-center gap-2 text-slate-400 font-bold text-sm">
                <ShieldCheck size={18} className="text-[#3B82F6]" /> JARVIS-Protected Core
              </span>
              <span className="px-3 py-1 bg-white border border-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1 shadow-sm">
                <Sparkles size={12} className="text-[#FF6D34]" /> AI POWERED
              </span>
            </div>

            <h1 className="text-5xl md:text-7xl font-black text-[#0E1C3B] mb-6 leading-tight tracking-tighter">
              Welcome to <span className="text-[#3B82F6]">JARVIS.</span>
            </h1>
            <p className="text-lg text-slate-500 max-w-2xl mb-12 font-medium leading-relaxed">
              JARVIS (Just-in-time AI for Resolution, Visibility, and Intelligent Support) is an AI-powered internal support intelligence system designed to augment CloudCRM’s customer support operations.
            </p>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              {stats.map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-[2rem] shadow-[0_10px_30px_-10px_rgba(14,28,59,0.05)] border border-slate-50 text-center group hover:-translate-y-1 transition-transform">
                  <div className="text-4xl font-black text-[#0E1C3B] mb-1">{stat.value}</div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</div>
                </div>
              ))}
            </div>

            <button 
              onClick={onNewTicket}
              className="px-10 py-5 bg-[#FF6D34] text-white rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-[#FF5520] transition-all hover:scale-105 shadow-2xl shadow-orange-500/30"
            >
              <Plus size={24} className="text-white" /> Raise JARVIS Case
            </button>
          </div>
        </div>
      </section>

      {/* History Grid */}
      <section className="bg-white/40 p-10 rounded-[3rem] border border-white">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-black text-[#0E1C3B] mb-2">Service Registry</h2>
            <p className="text-slate-500 font-bold flex items-center gap-2">
              <TrendingUp size={16} className="text-emerald-500" /> JARVIS Semantic Sync Active
            </p>
          </div>
          <div className="relative group max-w-xs w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" placeholder="Lookup secure case ID..." className="w-full pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#3B82F6] transition-all font-medium text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tickets.map((ticket, i) => (
            <div 
              key={ticket.id} 
              onClick={() => onOpenTicket(ticket.id)}
              className="group bg-white border border-slate-200 p-8 rounded-[2.5rem] hover:border-[#3B82F6] transition-all cursor-pointer shadow-sm hover:shadow-2xl hover:shadow-blue-500/10 relative overflow-hidden animate-in fade-in"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="flex justify-between items-start mb-6">
                <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                  ticket.status === 'Open' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-500'
                }`}>
                  {ticket.status}
                </div>
                <div className="text-[10px] font-bold text-slate-300">#{ticket.id}</div>
              </div>
              
              <h3 className="text-xl font-black text-[#0E1C3B] mb-4 group-hover:text-[#3B82F6] transition-colors line-clamp-2">
                {ticket.title}
              </h3>
              
              <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase">
                  <Clock size={14} /> {new Date(ticket.createdAt).toLocaleDateString()}
                </div>
                <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-[#3B82F6] group-hover:text-white transition-all">
                  <ArrowRight size={18} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CustomerPortal;
