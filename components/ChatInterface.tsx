
import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, Send, Sparkles, BrainCircuit,
  ShieldCheck, Edit3, Cpu, 
  Zap, CheckCircle, RefreshCw, MessageSquarePlus,
  ThumbsUp, ThumbsDown, XCircle, Network, Wand2, Loader2, Database, Link2, Heart, Lightbulb, Info
} from 'lucide-react';
import { TicketData, Message } from '../types';
import { generateDualSuggestions, analyzeComplexIssue, refineResponse } from '../services/gemini';

interface ChatInterfaceProps {
  ticket: TicketData;
  onBack: () => void;
  portal: 'Customer' | 'Agent';
  onSendMessage: (text: string) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ ticket, onBack, portal, onSendMessage }) => {
  const [inputText, setInputText] = useState('');
  const [aiData, setAiData] = useState<any>(null);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [deepAnalysis, setDeepAnalysis] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (portal === 'Agent') {
      triggerAI();
    }
  }, [ticket.messages.length, ticket.id, portal]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [ticket.messages]);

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
              <div className="flex items-center gap-2 px-4 py-1.5 bg-[#0E1C3B]/5 border border-slate-200 rounded-xl text-[10px] font-black text-[#0E1C3B] uppercase">
                 <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] animate-pulse"></div>
                 Agent Intelligence Active
              </div>
            </div>
          )}
        </header>

        <div ref={scrollRef} className={`flex-1 overflow-y-auto p-6 md:p-10 space-y-10 no-scrollbar ${!isAgent ? 'max-w-4xl mx-auto w-full' : ''}`}>
          {ticket.messages.map((msg, idx) => (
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
          ))}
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
        <aside className="hidden xl:flex w-[500px] flex-col bg-white overflow-y-auto border-l border-slate-100 p-8 space-y-10 no-scrollbar">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-xl flex items-center gap-2 text-[#0E1C3B]">
              <Cpu size={22} className="text-[#3B82F6]" /> JARVIS Intelligence
            </h3>
            {isLoadingAI && <div className="animate-spin h-5 w-5 border-2 border-[#3B82F6] border-t-transparent rounded-full"></div>}
          </div>

          {!aiData ? (
             <div className="space-y-6 animate-pulse">
                <div className="h-24 bg-slate-100 rounded-3xl w-full"></div>
                <div className="h-40 bg-slate-100 rounded-3xl w-full"></div>
             </div>
          ) : (
            <>
              {/* Intent Analysis - Gemini understanding the user for the Agent */}
              <div className="p-6 bg-blue-50 border border-blue-100 rounded-[2.5rem] shadow-sm">
                <h4 className="text-[10px] font-black text-[#3B82F6] uppercase tracking-widest mb-3 flex items-center gap-2">
                  <BrainCircuit size={14} /> Customer Intent Analysis
                </h4>
                <p className="text-xs font-bold text-slate-700 leading-relaxed italic">
                  "{aiData.intentAnalysis || "Analyzing the customer's latest input..."}"
                </p>
              </div>

              <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-3xl">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-600 shadow-sm">
                  <Database size={20} />
                </div>
                <div>
                  <div className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Semantic Lookup</div>
                  <div className="text-[11px] font-bold text-slate-700">JARVIS RAG Sync: Verified</div>
                </div>
              </div>

              <div className="p-1 bg-slate-100 rounded-[2.2rem]">
                <button 
                  onClick={handleDeepThink}
                  disabled={isThinking}
                  className={`w-full py-4 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all ${
                    isThinking 
                    ? 'bg-white text-[#8A42E2] cursor-not-allowed shadow-inner' 
                    : 'bg-[#8A42E2] text-white hover:bg-[#7A32D2] shadow-lg shadow-purple-500/20'
                  }`}
                >
                  {isThinking ? <Loader2 size={16} className="animate-spin" /> : <Network size={16} />}
                  {isThinking ? 'JARVIS Reasoning...' : 'Deep Resolution Report'}
                </button>
              </div>

              {deepAnalysis && (
                <div className="bg-purple-50 p-6 rounded-[2rem] border border-purple-200 animate-in slide-in-from-top-4">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-[10px] font-black text-purple-600 uppercase tracking-widest flex items-center gap-2">
                      <BrainCircuit size={14} /> Intelligence Summary
                    </h4>
                    <button onClick={() => setDeepAnalysis(null)} className="text-slate-400 hover:text-rose-500"><XCircle size={16} /></button>
                  </div>
                  <div className="text-xs text-slate-700 font-medium leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto no-scrollbar">
                    {deepAnalysis}
                  </div>
                </div>
              )}

              <div className="space-y-8">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Edit3 size={14} className="text-[#FF6D34]" /> Augmented Suggestions
                </h4>
                
                {[
                  { text: aiData.variation1, type: 'Technical & Precise', icon: <Zap size={14}/>, color: '#3B82F6', id: 'var1' },
                  { text: aiData.variation2, type: 'Professional & Friendly', icon: <Heart size={14}/>, color: '#FF6D34', id: 'var2' }
                ].map((variation) => (
                  <div key={variation.id} className="group relative bg-white p-6 rounded-[2.5rem] border border-slate-200 hover:border-[#FF6D34] transition-all flex flex-col shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                      <div className="text-[11px] font-black uppercase flex items-center gap-1.5" style={{ color: variation.color }}>
                        {variation.icon}{variation.type}
                      </div>
                      <span className="text-[8px] font-black text-slate-300">JARVIS v3.1</span>
                    </div>
                    <p className="text-sm text-slate-700 mb-6 leading-relaxed font-medium">"{variation.text}"</p>
                    
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleSuggestionClick(variation.text)}
                        className="flex-1 py-3 bg-[#FF6D34] text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#FF5520] transition-all shadow-md flex items-center justify-center gap-2"
                      >
                        <Send size={12} /> Send Directly
                      </button>
                      <button 
                        onClick={() => handleInsertSuggestion(variation.text)}
                        className="py-3 px-4 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white transition-all shadow-sm"
                      >
                        <Edit3 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* RAG Match Section */}
              <div className="pt-10 border-t border-slate-100">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Link2 size={14} className="text-[#3B82F6]" /> KB Documentation Match
                  </h4>
                </div>
                <div className="space-y-3">
                  {aiData.kbArticles?.map((doc: any, i: number) => (
                    <div key={i} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl group cursor-pointer hover:bg-white transition-colors">
                      <div className="text-[10px] font-black text-[#0E1C3B] mb-1 uppercase tracking-tighter group-hover:text-[#3B82F6]">{doc.title}</div>
                      <div className="text-[9px] text-slate-500 leading-normal line-clamp-2">{doc.content}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </aside>
      )}
    </div>
  );
};

export default ChatInterface;
