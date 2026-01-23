
import React, { useState } from 'react';
import { 
  Users, 
  Filter, 
  Search,
  ArrowRight,
  Activity,
  Monitor,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Zap,
  Smile,
  Frown,
  Meh,
  AlertCircle,
  Cpu
} from 'lucide-react';
import { TicketData, TicketStatus, Category, Priority, Sentiment } from '../types';

interface AgentPortalProps {
  tickets: TicketData[];
  onOpenTicket: (id: string) => void;
}

const AgentPortal: React.FC<AgentPortalProps> = ({ tickets, onOpenTicket }) => {
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const stats = [
    { label: 'JARVIS Queue', value: tickets.length },
    { label: 'Triage Pending', value: tickets.filter(t => t.status === 'Open').length },
    { label: 'Active Sessions', value: tickets.filter(t => t.status === 'In Progress').length },
    { label: 'Resolved', value: tickets.filter(t => t.status === 'Resolved').length },
  ];

  const getStatusBg = (status: TicketStatus) => {
    switch (status) {
      case 'Open': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'In Progress': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'Resolved': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'Closed': return 'bg-slate-50 text-slate-600 border-slate-100';
      default: return 'bg-slate-50 text-slate-500 border-slate-100';
    }
  };

  const getStatusDotColor = (status: TicketStatus) => {
    switch (status) {
      case 'Open': return 'bg-blue-500';
      case 'In Progress': return 'bg-amber-500';
      case 'Resolved': return 'bg-emerald-500';
      case 'Closed': return 'bg-slate-400';
      default: return 'bg-slate-300';
    }
  };

  const getPriorityBadge = (priority: Priority) => {
    switch (priority) {
      case 'Critical': return 'bg-rose-600 text-white';
      case 'High': return 'bg-orange-500 text-white';
      case 'Medium': return 'bg-blue-500 text-white';
      case 'Low': return 'bg-slate-400 text-white';
      default: return 'bg-slate-400 text-white';
    }
  };

  const getSentimentBadge = (sentiment: Sentiment) => {
    switch (sentiment) {
      case 'Angry': return { class: 'bg-rose-50 text-rose-600 border-rose-100', icon: <AlertTriangle size={10}/> };
      case 'Frustrated': return { class: 'bg-orange-50 text-orange-600 border-orange-100', icon: <Frown size={10}/> };
      case 'Urgent': return { class: 'bg-amber-50 text-amber-600 border-amber-100', icon: <Zap size={10}/> };
      case 'Happy': return { class: 'bg-emerald-50 text-emerald-600 border-emerald-100', icon: <Smile size={10}/> };
      case 'Neutral': return { class: 'bg-slate-50 text-slate-600 border-slate-100', icon: <Meh size={10}/> };
      default: return { class: 'bg-slate-50 text-slate-600 border-slate-100', icon: <Meh size={10}/> };
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesStatus = statusFilter === 'All' || ticket.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || ticket.category === categoryFilter;
    const matchesSearch = 
      ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesCategory && matchesSearch;
  });

  return (
    <div className="p-6 md:p-12 animate-in fade-in duration-700 max-w-[1600px] mx-auto bg-slate-50/30">
      
      {/* Visual Hero Section */}
      <section className="mb-20 mt-8">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <div className="flex-1 text-left animate-in slide-in-from-left-8 duration-1000">
            <div className="flex items-center gap-3 mb-6">
              <span className="flex items-center gap-2 text-slate-400 font-bold text-sm">
                <Activity size={18} className="text-[#3B82F6]" /> JARVIS — AI-Powered Support Intelligence System
              </span>
              <span className="px-3 py-1 bg-white border border-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1 shadow-sm">
                <Cpu size={12} className="text-[#3B82F6]" /> AI-POWERED AUGMENTATION
              </span>
            </div>

            <h1 className="text-5xl md:text-7xl font-black text-[#0E1C3B] mb-6 leading-tight tracking-tighter">
              JARVIS <span className="text-[#3B82F6]">Interface.</span>
            </h1>
            <p className="text-lg text-slate-500 max-w-2xl mb-12 font-medium leading-relaxed">
              JARVIS (Just-in-time AI for Resolution, Visibility, and Intelligent Support) is an AI-powered internal support intelligence system designed to augment CloudCRM’s customer support operations.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
              {stats.map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-left">
                  <div className="text-4xl font-black text-[#0E1C3B] mb-1">{stat.value}</div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative shrink-0 animate-in slide-in-from-right-8 duration-1000">
            <div className="w-[350px] h-[350px] md:w-[500px] md:h-[500px] rounded-[3.5rem] bg-[#0E1C3B] shadow-[0_40px_100px_-20px_rgba(14,28,59,0.3)] flex items-center justify-center overflow-hidden border-[16px] border-slate-100 relative">
              <img 
                src="https://img.freepik.com/free-vector/flat-customer-support-illustration_23-2148899114.jpg" 
                alt="JARVIS Support Agent" 
                className="w-full h-full object-contain p-6 scale-110"
              />
              <div className="absolute inset-0 bg-blue-600/10 mix-blend-overlay"></div>
            </div>
            <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-white rounded-3xl rotate-3 flex items-center justify-center text-[#0E1C3B] shadow-2xl border-4 border-slate-50">
              <Cpu size={40} className="text-[#3B82F6]" />
            </div>
          </div>
        </div>
      </section>

      {/* Queue UI */}
      <section className="bg-white border border-slate-200 rounded-[3.5rem] p-10 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
          <h2 className="text-3xl font-black text-[#0E1C3B]">JARVIS Intelligent Queue</h2>
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search JARVIS Registry..." 
              className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white focus:border-[#3B82F6] transition-all font-medium text-sm" 
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {filteredTickets.map((ticket) => {
            const sentiment = getSentimentBadge(ticket.sentiment);
            return (
              <div 
                key={ticket.id}
                onClick={() => onOpenTicket(ticket.id)}
                className="bg-white border border-slate-100 rounded-[2.5rem] p-8 flex flex-col md:flex-row md:items-center justify-between hover:border-[#3B82F6] hover:shadow-2xl hover:shadow-blue-500/5 transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-8">
                  <div className="flex items-center gap-4">
                    {/* Status Dot */}
                    <div className={`w-3 h-3 rounded-full ${getStatusDotColor(ticket.status)} shadow-sm`} title={ticket.status}></div>
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-black text-white text-xl ${getPriorityBadge(ticket.priority)}`}>
                      {ticket.priority.charAt(0)}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${getStatusBg(ticket.status)}`}>
                        {ticket.status}
                      </span>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{ticket.category}</span>
                      
                      {/* Intelligence Badges */}
                      <div className="flex items-center gap-2">
                        <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase border ${sentiment.class}`}>
                          {sentiment.icon} {ticket.sentiment}
                        </span>
                        <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase ${getPriorityBadge(ticket.priority)}`}>
                          {ticket.priority}
                        </span>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-[#0E1C3B] group-hover:text-[#3B82F6]">{ticket.title}</h3>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5"><Users size={12}/> {ticket.customerName}</div>
                      <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5"><Clock size={12}/> {new Date(ticket.createdAt).toLocaleTimeString()}</div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-8 mt-6 md:mt-0">
                  <div className="text-right hidden sm:block">
                    <div className="text-[9px] text-slate-300 font-bold uppercase tracking-widest mb-1">JARVIS RAG Match</div>
                    <div className="flex items-center gap-1.5 justify-end text-emerald-500 font-black text-[10px]">
                      <AlertCircle size={12} /> Semantic Link Verified
                    </div>
                  </div>
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-[#3B82F6] group-hover:text-white transition-all shadow-sm">
                    <ArrowRight size={24} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default AgentPortal;
