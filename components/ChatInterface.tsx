
import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, Send, Sparkles, BrainCircuit,
  ShieldCheck, Edit3, Cpu, 
  Zap, CheckCircle, RefreshCw, MessageSquarePlus,
  ThumbsUp, ThumbsDown, XCircle, Network, Wand2, Loader2, Database, Link2, Heart, Lightbulb, Info, MessageCircle, Copy, ChevronDown
} from 'lucide-react';
import { TicketData, Message, TicketStatus } from '../types';
import { generateDualSuggestions, analyzeComplexIssue, refineResponse, ticketCopilotStream } from '../services/gemini';

interface ChatInterfaceProps {
  ticket: TicketData;
  onBack: () => void;
  portal: 'Customer' | 'Agent';
  onSendMessage: (text: string) => void;
  onUpdateStatus?: (status: TicketStatus) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ ticket, onBack, portal, onSendMessage, onUpdateStatus }) => {
  const [inputText, setInputText] = useState('');
  const [aiData, setAiData] = useState<any>(null);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [deepAnalysis, setDeepAnalysis] = useState<string | null>(null);
  
  // Copilot Chat State
  const [copilotMessages, setCopilotMessages] = useState<{role: string, text: string}[]>([]);
  const [copilotInput, setCopilotInput] = useState('');
  const [isCopilotTyping, setIsCopilotTyping] = useState(false);
  
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsStatusDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const copilotScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (portal === 'Agent') {
      triggerAI();
      // Reset Copilot on ticket change
      setCopilotMessages([{ role: 'model', text: `I've analyzed Ticket #${ticket.id}. How can I assist you with ${ticket.customerName}?` }]);
    }
  }, [ticket.id, portal]);

  useEffect(() => {
    // Re-trigger suggestions if new messages arrive
    if (portal === 'Agent' && ticket.messages.length > 0) {
       // Optional: Could auto-refresh suggestions here, but keeping it manual/initial for stability
    }
  }, [ticket.messages.length]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [ticket.messages]);

  useEffect(() => {
    if (copilotScrollRef.current) copilotScrollRef.current.scrollTop = copilotScrollRef.current.scrollHeight;
  }, [copilotMessages, isCopilotTyping]);

  const triggerAI = async () => {
    if (portal !== 'Agent') return;
    setIsLoadingAI(true);
    try {
      const data = await generateDualSuggestions(ticket);
      setAiData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingAI(false);
    }
  };

  const handleDeepThink = async () => {
    setIsThinking(true);
    setDeepAnalysis(null);
    try {
      const result = await analyzeComplexIssue(ticket);
      setDeepAnalysis(result);
    } catch (e) {
      console.error(e);
      setDeepAnalysis("JARVIS analysis failed. Please retry.");
    } finally {
      setIsThinking(false);
    }
  };

  const handleRefine = async () => {
    if (!inputText.trim()) return;
    setIsRefining(true);
    try {
      const refined = await refineResponse(inputText);
      setInputText(refined);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRefining(false);
    }
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText('');
  };

  const handleSuggestionClick = (text: string) => {
    onSendMessage(text);
    setInputText('');
  };

  const handleInsertSuggestion = (text: string) => {
    setInputText(text);
  };

  const handleCopilotSend = async () => {
    if (!copilotInput.trim() || isCopilotTyping) return;
    
    const userText = copilotInput;
    const userMsg = { role: 'user', text: userText };
    
    setCopilotMessages(prev => [...prev, userMsg]);
    setCopilotInput('');
    setIsCopilotTyping(true);
    setCopilotMessages(prev => [...prev, { role: 'model', text: '...' }]); // Placeholder

    try {
      await ticketCopilotStream(ticket, copilotMessages, userText, (streamedText) => {
        setCopilotMessages(prev => {
          const newHistory = [...prev];
          newHistory[newHistory.length - 1] = { role: 'model', text: streamedText };
          return newHistory;
        });
      });
    } catch (e) {
      setCopilotMessages(prev => {
          const newHistory = [...prev];
          newHistory[newHistory.length - 1] = { role: 'model', text: "Connection error." };
          return newHistory;
      });
    } finally {
      setIsCopilotTyping(false);
    }
  };

  const isAgent = portal === 'Agent';

  return (
    <div className="flex h-[calc(100vh-120px)] overflow-hidden animate-in fade-in duration-500 bg-white">
      
      {/* Messaging Area */}
      <div className={`flex-1 flex flex-col bg-slate-50/50 ${isAgent ? 'xl:border-r border-slate-200' : ''}`}>
        <header className="px-8 py-5 border-b border-slate-200 bg-white flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-5">
            <button onClick={onBack} className="p-3 bg-slate-100 hover:bg-[#FF6D34] hover:text-white rounded-2xl text-slate-600 transition-all">
              <ArrowLeft size={18} />
            </button>
            <div>
              <h2 className="font-black text-lg text-[#0E1C3B]">{ticket.title}</h2>
              <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <ShieldCheck size={10} className="text-emerald-500" /> {isAgent ? 'Secure Agent Channel' : 'Secure Customer Channel'}
              </div>
            </div>
          </div>
          {isAgent && (
            <div className="flex items-center gap-4">
              {/* Dynamic Status Dropdown Menu */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  id="agent-status-dropdown-btn"
                  onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                  className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#FF6D34]/20 ${getStatusBg(ticket.status)}`}
                >
                  <span className={`w-2 h-2 rounded-full ${getStatusDotColor(ticket.status)}`} />
                  <span>{ticket.status}</span>
                  <ChevronDown size={12} className={`transition-transform duration-200 ${isStatusDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isStatusDropdownOpen && (
                  <div id="agent-status-dropdown-menu" className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-2 border-b border-slate-50 bg-slate-50/50">
                      <span className="text-[8px] font-black uppercase tracking-widest text-[#0E1C3B]/50">Update Status</span>
                    </div>
                    <div className="p-1 space-y-0.5">
                      {(['Open', 'In Progress', 'Resolved', 'Closed'] as TicketStatus[]).map((statusOption) => (
                        <button
                          key={statusOption}
                          type="button"
                          id={`status-option-${statusOption.replace(/\s+/g, '-').toLowerCase()}`}
                          onClick={() => {
                            if (ticket.status !== statusOption) {
                              onUpdateStatus?.(statusOption);
                            }
                            setIsStatusDropdownOpen(false);
                          }}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all text-left ${
                            ticket.status === statusOption
                              ? 'bg-slate-50 text-[#0E1C3B]'
                              : 'hover:bg-slate-50 text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${getStatusDotColor(statusOption)}`} />
                          <span>{statusOption}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 px-4 py-1.5 bg-[#0E1C3B]/5 border border-slate-200 rounded-xl text-[10px] font-black text-[#0E1C3B] uppercase">
                 <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] animate-pulse"></div>
                 Agent Intelligence Active
              </div>
            </div>
          )}
        </header>

        <div ref={scrollRef} className={`flex-1 overflow-y-auto p-6 md:p-10 space-y-10 no-scrollbar ${!isAgent ? 'max-w-4xl mx-auto w-full' : ''}`}>
          {ticket.messages.map((msg, idx) => {
            if (msg.sender === 'System') {
              return (
                <div key={idx} className="flex justify-center transition-all animate-in fade-in duration-300">
                  <div className="px-5 py-2 bg-slate-50 border border-slate-200/50 text-slate-500 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-2 shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                    {msg.text}
                  </div>
                </div>
              );
            }

            return (
              <div key={idx} className={`flex ${msg.sender === (portal === 'Customer' ? 'User' : 'Agent') ? 'justify-end' : 'justify-start'}`}>
                <div className="flex flex-col gap-1.5 max-w-[85%] md:max-w-[75%]">
                  <div className={`flex items-center gap-2 text-[9px] font-black uppercase tracking-widest ${
                    msg.sender === (portal === 'Customer' ? 'User' : 'Agent') ? 'justify-end text-slate-400' : 'text-[#3B82F6]'
                  }`}>
                    {msg.sender === 'User' ? 'Customer' : 'Support Specialist'}
                    <span>• {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className={`px-6 py-4 rounded-[2rem] shadow-sm text-sm font-medium ${
                    msg.sender === (portal === 'Customer' ? 'User' : 'Agent') 
                      ? 'bg-[#0E1C3B] text-white rounded-tr-none' 
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-8 bg-white border-t border-slate-200">
          <div className={`${isAgent ? 'max-w-4xl' : 'max-w-4xl'} mx-auto flex flex-col gap-4`}>
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <textarea 
                  rows={2}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                  placeholder={portal === 'Agent' ? "Draft response to customer..." : "Reply to support..."}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-8 pr-16 py-4 outline-none focus:bg-white focus:border-[#FF6D34] transition-all font-medium resize-none shadow-inner"
                />
                {isAgent && (
                  <button 
                    onClick={handleRefine}
                    disabled={isRefining || !inputText.trim()}
                    title="JARVIS Refine (Professional & Friendly)"
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-[#FF6D34] hover:bg-orange-50 rounded-xl transition-all disabled:opacity-30"
                  >
                    {isRefining ? <Loader2 size={20} className="animate-spin" /> : <Wand2 size={20} />}
                  </button>
                )}
              </div>
              <button onClick={handleSend} className="w-16 h-16 bg-[#FF6D34] text-white rounded-2xl flex items-center justify-center hover:bg-[#FF5520] shadow-xl shadow-orange-500/20 transition-all hover:scale-105 active:scale-95 shrink-0">
                <Send size={24} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Intelligence Control Tower - Only for Agents */}
      {isAgent && (
        <aside className="hidden xl:flex w-[450px] flex-col bg-white border-l border-slate-200 h-full shadow-2xl z-10">
          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar bg-slate-50/50">
            
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg flex items-center gap-2 text-[#0E1C3B]">
                <Cpu size={20} className="text-[#3B82F6]" /> JARVIS Co-Pilot
              </h3>
              {isLoadingAI && <div className="animate-spin h-4 w-4 border-2 border-[#3B82F6] border-t-transparent rounded-full"></div>}
            </div>

            {!aiData ? (
               <div className="space-y-4 animate-pulse">
                  <div className="h-20 bg-slate-200 rounded-2xl w-full"></div>
                  <div className="h-32 bg-slate-200 rounded-2xl w-full"></div>
               </div>
            ) : (
              <>
                {/* Intent Analysis */}
                <div className="p-5 bg-blue-50/50 border border-blue-100 rounded-[2rem] shadow-sm">
                  <h4 className="text-[9px] font-black text-[#3B82F6] uppercase tracking-widest mb-2 flex items-center gap-2">
                    <BrainCircuit size={12} /> Customer Intent
                  </h4>
                  <p className="text-xs font-bold text-slate-700 leading-relaxed italic">
                    "{aiData.intentAnalysis || "Analyzing..."}"
                  </p>
                </div>

                {/* Suggestions */}
                <div className="space-y-4">
                  <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                    <Edit3 size={12} className="text-[#FF6D34]" /> Smart Drafts
                  </h4>
                  {[
                    { text: aiData.variation1, type: 'Technical', icon: <Zap size={12}/>, color: '#3B82F6', id: 'var1' },
                    { text: aiData.variation2, type: 'Friendly', icon: <Heart size={12}/>, color: '#FF6D34', id: 'var2' }
                  ].map((variation) => (
                    <div key={variation.id} className="group relative bg-white p-5 rounded-[2rem] border border-slate-200 hover:border-[#FF6D34] transition-all shadow-sm">
                      <div className="flex justify-between items-center mb-2">
                        <div className="text-[10px] font-black uppercase flex items-center gap-1.5" style={{ color: variation.color }}>
                          {variation.icon}{variation.type}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-600 mb-4 leading-relaxed font-medium line-clamp-4 hover:line-clamp-none transition-all">"{variation.text}"</p>
                      
                      <div className="flex gap-2">
                         <button 
                          onClick={() => handleInsertSuggestion(variation.text)}
                          className="flex-1 py-2 bg-slate-50 hover:bg-[#FF6D34] hover:text-white text-slate-500 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                        >
                          Use Draft
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* KB Match */}
                <div className="pt-4 border-t border-slate-200">
                  <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-3">
                    <Link2 size={12} className="text-[#3B82F6]" /> KB Hits
                  </h4>
                  <div className="space-y-2">
                    {aiData.kbArticles?.slice(0, 2).map((doc: any, i: number) => (
                      <div key={i} className="px-4 py-3 bg-white border border-slate-100 rounded-xl">
                        <div className="text-[9px] font-black text-[#0E1C3B] mb-0.5 truncate">{doc.title}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
            
            {/* Pad bottom to avoid chat overlap if content is long */}
            <div className="h-48"></div>
          </div>

          {/* Interactive Copilot Chat - Fixed Bottom */}
          <div className="h-[300px] bg-white border-t border-slate-200 flex flex-col shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] z-20">
             <div className="px-5 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <span className="text-[10px] font-black text-[#FF6D34] uppercase tracking-widest flex items-center gap-2">
                   <MessageCircle size={12} /> Interactive Copilot
                </span>
                <span className="text-[8px] font-bold text-slate-400">Context: Active</span>
             </div>
             
             {/* Chat History */}
             <div ref={copilotScrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/30">
                {copilotMessages.map((msg, i) => (
                   <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[90%] p-3 rounded-2xl text-[11px] font-medium leading-relaxed ${
                         msg.role === 'user' 
                         ? 'bg-[#3B82F6] text-white rounded-tr-none' 
                         : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm'
                      }`}>
                         {msg.text}
                         {msg.role === 'model' && (
                            <div className="mt-2 flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                               <button 
                                 onClick={() => handleInsertSuggestion(msg.text)} 
                                 className="text-[9px] font-bold uppercase text-[#FF6D34] hover:underline flex items-center gap-1"
                               >
                                  <Copy size={10} /> Insert
                               </button>
                            </div>
                         )}
                      </div>
                   </div>
                ))}
                {isCopilotTyping && copilotMessages[copilotMessages.length-1]?.role === 'user' && (
                   <div className="flex justify-start">
                      <div className="bg-white border border-slate-200 px-3 py-2 rounded-2xl rounded-tl-none text-[9px] font-bold text-slate-400 animate-pulse">
                         Thinking...
                      </div>
                   </div>
                )}
             </div>

             {/* Input Area */}
             <div className="p-3 bg-white">
                <div className="relative">
                   <input 
                      value={copilotInput}
                      onChange={(e) => setCopilotInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleCopilotSend()}
                      disabled={isCopilotTyping}
                      placeholder="Ask JARVIS about this ticket..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-10 py-3 text-xs font-medium outline-none focus:border-[#FF6D34] focus:bg-white transition-all"
                   />
                   <button 
                      onClick={handleCopilotSend}
                      disabled={!copilotInput.trim() || isCopilotTyping}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-[#0E1C3B] text-white rounded-lg hover:bg-[#3B82F6] disabled:opacity-50 transition-colors"
                   >
                      {isCopilotTyping ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
                   </button>
                </div>
             </div>
          </div>
        </aside>
      )}
    </div>
  );
};

export default ChatInterface;
