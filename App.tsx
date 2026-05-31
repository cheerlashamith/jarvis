
import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import CustomerPortal from './components/CustomerPortal';
import AgentPortal from './components/AgentPortal';
import ChatInterface from './components/ChatInterface';
import { TicketData, AppState, Category, Priority, TicketStatus } from './types';
import { analyzeTicketLive, generalAssistantChatStream } from './services/gemini';
import { storage } from './services/storage';
import { 
  Sparkles, 
  Loader2, 
  Send, 
  Minimize2, 
  Cpu, 
  CreditCard, 
  Lock, 
  Bug, 
  HelpCircle, 
  FileText,
  AlertCircle,
  ArrowDownCircle,
  ArrowRightCircle,
  ArrowUpCircle
} from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = storage.getTickets();
    const filteredSaved = saved.filter(t => t.id !== 'T-5012' && t.title !== 'MongoDB Connection Error 403');
    
    const parseTickets = (rawTickets: any[]): TicketData[] => {
      return rawTickets.map(t => ({
        ...t,
        createdAt: new Date(t.createdAt),
        updatedAt: new Date(t.updatedAt || t.createdAt),
        messages: (t.messages || []).map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }))
      }));
    };

    return {
      tickets: filteredSaved.length > 0 ? parseTickets(filteredSaved) : [
        {
          id: 'T-8820',
          customerId: 'C-001',
          customerName: 'Shamith',
          title: 'Accidental Subscription Upgrade - Refund Needed',
          description: 'I accidentally upgraded to the Enterprise annual plan instead of monthly. It happened 3 days ago. I haven\'t used any of the Enterprise features yet. Can I get a full refund as per your 14-day policy?',
          status: 'Open',
          sentiment: 'Frustrated',
          priority: 'High',
          category: 'Billing',
          summary: 'User accidentally upgraded plan 3 days ago and requests a full refund based on the 14-day policy.',
          messages: [
            { id: 'm1', sender: 'User', text: 'I accidentally upgraded to the Enterprise annual plan instead of monthly. It happened 3 days ago. I haven\'t used any of the Enterprise features yet. Can I get a full refund as per your 14-day policy?', timestamp: new Date(Date.now() - 7200000) }
          ],
          createdAt: new Date(Date.now() - 7200000),
          updatedAt: new Date(Date.now() - 7200000)
        }
      ],
      currentPortal: 'Customer',
      selectedTicketId: null
    };
  });

  const [view, setView] = useState<'Dashboard' | 'NewTicket' | 'Chat'>('Dashboard');
  const [isProcessing, setIsProcessing] = useState(false);
  const [ticketSubject, setTicketSubject] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('Billing');
  const [selectedPriority, setSelectedPriority] = useState<Priority>('Medium');
  const [descriptionText, setDescriptionText] = useState('');

  // Cross-tab synchronization
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'cloudcrm_tickets_v1') {
        const updatedRaw = storage.getTickets();
        setState(prev => ({
          ...prev,
          tickets: updatedRaw.map(t => ({
            ...t,
            createdAt: new Date(t.createdAt),
            updatedAt: new Date(t.updatedAt || t.createdAt),
            messages: (t.messages || []).map((m: any) => ({
              ...m,
              timestamp: new Date(m.timestamp)
            }))
          }))
        }));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Sync to local storage on every state change
  useEffect(() => {
    storage.saveTicketBatch(state.tickets);
  }, [state.tickets]);

  // JARVIS Chatbot State (Agent Side Only)
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [chatbotMessages, setChatbotMessages] = useState<{role: string, text: string}[]>([]);
  const [chatbotInput, setChatbotInput] = useState('');
  const [isChatbotTyping, setIsChatbotTyping] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatbotMessages, isChatbotTyping]);

  const handleChatbotSend = async () => {
    if (!chatbotInput.trim() || isChatbotTyping) return;
    
    const userText = chatbotInput;
    const userMsg = { role: 'user', text: userText };
    
    setChatbotMessages(prev => [...prev, userMsg]);
    setChatbotInput('');
    setIsChatbotTyping(true);

    // Add placeholder for AI response
    setChatbotMessages(prev => [...prev, { role: 'model', text: '...' }]);

    try {
      await generalAssistantChatStream(chatbotMessages, userText, (streamedText) => {
         setChatbotMessages(prev => {
            const newHistory = [...prev];
            // Update the last message (the placeholder) with current stream content
            newHistory[newHistory.length - 1] = { role: 'model', text: streamedText };
            return newHistory;
         });
      });
    } catch (e) {
      setChatbotMessages(prev => {
         const newHistory = [...prev];
         newHistory[newHistory.length - 1] = { role: 'model', text: 'JARVIS: Offline triage active.' };
         return newHistory;
      });
    } finally {
      setIsChatbotTyping(false);
    }
  };

  const switchPortal = () => {
    setState(prev => ({
      ...prev,
      currentPortal: prev.currentPortal === 'Customer' ? 'Agent' : 'Customer',
      selectedTicketId: null
    }));
    setView('Dashboard');
    setIsChatbotOpen(false); // Close chatbot on switch
  };

  const createTicket = async () => {
    if (!ticketSubject || !descriptionText) return;
    
    setIsProcessing(true);
    try {
      const triage = await analyzeTicketLive(descriptionText);
      const now = new Date();
      
      const newTicket: TicketData = {
        id: `T-${Math.floor(Math.random() * 9000) + 1000}`,
        customerId: 'C-001',
        customerName: 'Shamith',
        title: ticketSubject,
        description: descriptionText,
        status: 'Open',
        ...triage,
        priority: selectedPriority || triage.priority,
        category: selectedCategory || triage.category,
        messages: [{ id: `m-${Date.now()}`, sender: 'User', text: descriptionText, timestamp: now }],
        createdAt: now,
        updatedAt: now
      };

      setState(prev => ({
        ...prev,
        tickets: [newTicket, ...prev.tickets],
        selectedTicketId: newTicket.id
      }));
      
      // Clear form
      setTicketSubject('');
      setDescriptionText('');
      setView('Chat');
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const sendMessage = (ticketId: string, text: string, sender: 'User' | 'Agent' | 'System') => {
    const now = new Date();
    setState(prev => {
      const updatedTickets = prev.tickets.map(t => {
        if (t.id === ticketId) {
          return {
            ...t,
            updatedAt: now,
            messages: [...t.messages, { id: `msg-${Date.now()}-${Math.random()}`, sender, text, timestamp: now }]
          };
        }
        return t;
      });
      return { ...prev, tickets: updatedTickets };
    });
  };

  const updateTicketStatus = (ticketId: string, status: TicketStatus) => {
    const now = new Date();
    setState(prev => {
      const updatedTickets = prev.tickets.map(t => {
        if (t.id === ticketId) {
          const systemMsg = {
            id: `msg-system-${Date.now()}-${Math.random()}`,
            sender: 'System' as const,
            text: `Ticket status changed to ${status}`,
            timestamp: now
          };
          return {
            ...t,
            status,
            updatedAt: now,
            messages: [...t.messages, systemMsg]
          };
        }
        return t;
      });
      return { ...prev, tickets: updatedTickets };
    });
  };

  const handleOpenTicket = (id: string) => {
    setState(prev => ({ ...prev, selectedTicketId: id }));
    setView('Chat');
  };

  const selectedTicket = state.tickets.find(t => t.id === state.selectedTicketId) || null;

  if (isProcessing) {
    return (
      <div className="fixed inset-0 bg-[#0E1C3B] z-[999] flex flex-col items-center justify-center text-white p-6 text-center">
        <Cpu className="animate-pulse mb-6 text-[#3B82F6]" size={64} />
        <h2 className="text-3xl font-black mb-4 flex items-center gap-3 tracking-tighter text-[#FF6D34]">
          <Sparkles className="text-[#FF6D34]" /> JARVIS TRIAGE ACTIVE
        </h2>
        <p className="text-slate-400 font-bold max-w-2xl leading-relaxed text-sm">JARVIS is analyzing the request intent and routing to the optimal CloudCRM support channel.</p>
      </div>
    );
  }

  return (
    <Layout portal={state.currentPortal} onSwitchPortal={switchPortal} onOpenHelp={() => {}}>
      
      {/* JARVIS Chatbot - Agent Side Only */}
      {state.currentPortal === 'Agent' && (
        <div className="fixed bottom-8 right-8 z-[200]">
          {!isChatbotOpen ? (
            <button onClick={() => setIsChatbotOpen(true)} className="w-16 h-16 bg-[#0E1C3B] text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all group border-4 border-white">
              <Cpu size={30} className="group-hover:rotate-12 transition-transform text-[#3B82F6]" />
            </button>
          ) : (
            <div className="w-96 bg-white rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden border border-slate-200 animate-in slide-in-from-bottom-8 duration-500">
              <header className="bg-[#0E1C3B] p-6 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#3B82F6]/20 rounded-xl flex items-center justify-center border border-white/10"><Cpu size={20} className="text-[#3B82F6]" /></div>
                  <div>
                    <h4 className="font-black text-sm tracking-tight">JARVIS AI</h4>
                    <p className="text-[8px] font-black uppercase text-[#3B82F6] tracking-widest">Internal Intelligence</p>
                  </div>
                </div>
                <button onClick={() => setIsChatbotOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors"><Minimize2 size={18} /></button>
              </header>
              <div ref={chatScrollRef} className="h-96 overflow-y-auto p-6 space-y-4 bg-slate-50">
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl text-[10px] text-[#3B82F6] font-medium italic">
                  Internal Consult: Query platform logic or KB searches.
                </div>
                {chatbotMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm font-medium ${msg.role === 'user' ? 'bg-[#3B82F6] text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'}`}>{msg.text}</div>
                  </div>
                ))}
                {isChatbotTyping && chatbotMessages.length > 0 && chatbotMessages[chatbotMessages.length-1].role === 'user' && (
                  <div className="p-4 bg-white border border-slate-100 rounded-2xl w-20 text-center animate-pulse text-[9px] font-black uppercase tracking-widest">Thinking...</div>
                )}
              </div>
              <div className="p-4 bg-white border-t border-slate-100">
                <div className="relative">
                  <input 
                    value={chatbotInput} 
                    onChange={(e) => setChatbotInput(e.target.value)} 
                    onKeyDown={(e) => e.key === 'Enter' && handleChatbotSend()} 
                    placeholder="Consult JARVIS..." 
                    disabled={isChatbotTyping}
                    className="w-full pl-5 pr-14 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white transition-all text-sm font-medium disabled:opacity-50" 
                  />
                  <button 
                    onClick={handleChatbotSend} 
                    disabled={isChatbotTyping || !chatbotInput.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#0E1C3B] text-white rounded-xl flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isChatbotTyping ? <Loader2 size={18} className="animate-spin text-[#3B82F6]" /> : <Send size={18} className="text-[#3B82F6]" />}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {state.currentPortal === 'Customer' ? (
        <>
          {view === 'Dashboard' && <CustomerPortal tickets={state.tickets.filter(t => t.customerName === 'Shamith')} onNewTicket={() => setView('NewTicket')} onOpenTicket={handleOpenTicket} />}
          {view === 'NewTicket' && (
            <div className="max-w-5xl mx-auto py-12 px-6 animate-in fade-in zoom-in-95 duration-500">
              <div className="bg-white border border-slate-200 p-8 md:p-12 rounded-[3.5rem] shadow-2xl">
                <div className="mb-10 text-center md:text-left">
                  <h1 className="text-4xl font-black text-[#0E1C3B] mb-3 tracking-tighter">Create New Ticket</h1>
                  <p className="text-slate-500 font-medium">Describe your issue for the CloudCRM support team</p>
                </div>

                <div className="space-y-10">
                  {/* Subject */}
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-4 px-2">Subject *</label>
                    <input 
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-8 py-5 outline-none focus:bg-white focus:border-[#FF6D34] transition-all font-bold text-lg text-slate-900 shadow-sm" 
                      placeholder="Brief summary of your issue" 
                    />
                  </div>

                  {/* Categories */}
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-4 px-2">Category *</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[
                        { id: 'Billing', label: 'Billing', icon: <CreditCard />, desc: 'Payment, subscription, refunds' },
                        { id: 'Account', label: 'Account Access', icon: <Lock />, desc: 'Login issues, password reset' },
                        { id: 'Bug', label: 'Bug Report', icon: <Bug />, desc: 'Something not working correctly' },
                        { id: 'Feature', label: 'Feature Question', icon: <HelpCircle />, desc: 'How to use a feature' },
                        { id: 'Other', label: 'Other', icon: <FileText />, desc: 'General inquiries' },
                      ].map((cat) => (
                        <div 
                          key={cat.id} 
                          onClick={() => setSelectedCategory(cat.id as Category)} 
                          className={`p-5 rounded-3xl border-2 transition-all cursor-pointer flex gap-4 items-start ${
                            selectedCategory === cat.id 
                            ? 'border-[#FF6D34] bg-orange-50/50 text-[#FF6D34]' 
                            : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200'
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            selectedCategory === cat.id ? 'bg-[#FF6D34] text-white' : 'bg-white text-slate-300'
                          }`}>
                            {cat.icon}
                          </div>
                          <div>
                            <div className="font-black text-sm mb-0.5">{cat.label}</div>
                            <div className="text-[10px] leading-tight opacity-70 font-medium">{cat.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Priority */}
                  <div>
                    <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-4 px-2">Priority</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        { id: 'Low', label: 'Low', icon: <ArrowDownCircle />, desc: 'General question' },
                        { id: 'Medium', label: 'Medium', icon: <ArrowRightCircle />, desc: 'Need help soon' },
                        { id: 'High', label: 'High', icon: <ArrowUpCircle />, desc: 'Urgent issue' },
                      ].map((prio) => (
                        <div 
                          key={prio.id} 
                          onClick={() => setSelectedPriority(prio.id as Priority)} 
                          className={`p-5 rounded-3xl border-2 transition-all cursor-pointer flex gap-4 items-center ${
                            selectedPriority === prio.id 
                            ? 'border-[#FF6D34] bg-orange-50/50 text-[#FF6D34]' 
                            : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            selectedPriority === prio.id ? 'bg-[#FF6D34] text-white' : 'bg-white text-slate-300'
                          }`}>
                            {prio.icon}
                          </div>
                          <div>
                            <div className="font-black text-sm">{prio.label}</div>
                            <div className="text-[10px] opacity-70 font-medium">{prio.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Description */}
                  <div className="relative">
                    <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-4 px-2">Description *</label>
                    <textarea 
                      rows={6} 
                      value={descriptionText}
                      onChange={(e) => setDescriptionText(e.target.value.slice(0, 1000))}
                      className="w-full bg-slate-50 border border-slate-100 rounded-3xl px-8 py-6 outline-none focus:bg-white focus:border-[#FF6D34] transition-all text-slate-900 font-medium shadow-sm" 
                      placeholder="Please describe your issue in detail..." 
                    />
                    <div className="absolute bottom-4 right-6 text-[10px] font-black text-slate-300 uppercase tracking-widest">
                      {descriptionText.length}/1000 characters
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button 
                    onClick={createTicket} 
                    className="w-full bg-[#FF6D34] text-white py-6 rounded-[2rem] font-black text-xl shadow-xl shadow-orange-500/30 transition-all hover:-translate-y-1 hover:bg-[#FF5520] flex items-center justify-center gap-3"
                  >
                    Submit Ticket
                  </button>
                </div>
              </div>
            </div>
          )}
          {view === 'Chat' && selectedTicket && <ChatInterface ticket={selectedTicket} onBack={() => setView('Dashboard')} portal="Customer" onSendMessage={(text) => sendMessage(selectedTicket.id, text, 'User')} />}
        </>
      ) : (
        <>
          {view === 'Dashboard' && <AgentPortal tickets={state.tickets} onOpenTicket={handleOpenTicket} />}
          {view === 'Chat' && selectedTicket && <ChatInterface ticket={selectedTicket} onBack={() => setView('Dashboard')} portal="Agent" onSendMessage={(text) => sendMessage(selectedTicket.id, text, 'Agent')} onUpdateStatus={(status) => updateTicketStatus(selectedTicket.id, status)} />}
        </>
      )}
    </Layout>
  );
};

export default App;
