import React, { useState } from 'react';
import { mockPatients } from '../data/mock';
import { Bot, Send, User, ChevronRight, RefreshCw, FileText } from 'lucide-react';
import { Patient } from '../types';

export default function AssistantTab() {
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [inputMessage, setInputMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'assistant', text: string}[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async () => {
    if (!inputMessage.trim() || !selectedPatient) return;
    
    const userMsg = inputMessage;
    setChatHistory(prev => [...prev, {role: 'user', text: userMsg}]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const prompt = `
        You are an expert AI assistant for a clinic doctor/customer service representative.
        The current patient context is:
        Name: ${selectedPatient.name}
        Age: ${selectedPatient.age}
        Tags: ${selectedPatient.tags.join(', ')}
        Recent Interaction: ${selectedPatient.lastInteractionDate}
        
        The user (doctor/CS) is asking for help: "${userMsg}"
        
        Respond directly with helpful advice, a suggested reply to the patient, or an explanation of medical results in simple terms suitable for this specific patient profile. Emphasize empathy and professionalism.
      `;

      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: prompt,
      });
      
      setChatHistory(prev => [...prev, {role: 'assistant', text: response.text || ''}]);
    } catch (e) {
      console.error(e);
      setChatHistory(prev => [...prev, {role: 'assistant', text: "Error connecting to AI assistant."}]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden text-slate-800">
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10">
        <div>
          <h1 className="text-lg font-bold text-slate-800">Copilot Assistant</h1>
          <p className="text-xs text-slate-400">Context-aware AI partner for clinical follow-ups and patient relations.</p>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar: Patient Selection */}
        <div className="w-[320px] border-r border-slate-200 bg-slate-50 flex flex-col h-full shrink-0">
          <div className="p-3 border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
            <input 
              type="text" 
              placeholder="Filter patient context..." 
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-blue-400 transition-colors" 
            />
          </div>
          <div className="flex-1 overflow-y-auto p-0">
            {mockPatients.map(patient => (
              <button
                key={patient.id}
                onClick={() => setSelectedPatient(patient)}
                className={`w-full text-left p-4 border-b border-slate-200 transition-colors relative block ${selectedPatient?.id === patient.id ? 'bg-blue-50/50' : 'hover:bg-white bg-slate-50'}`}
              >
                {selectedPatient?.id === patient.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600"></div>}
                
                <div className="flex justify-between items-start mb-1.5">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${selectedPatient?.id === patient.id ? 'text-blue-600' : 'text-slate-500'}`}>ID: {patient.id}</span>
                  <span className="text-[10px] text-slate-400">{patient.lastInteractionDate}</span>
                </div>
                
                <div className="font-bold text-sm text-slate-800 flex items-center gap-2 mb-2">
                  {patient.name}
                  <span className="text-[10px] bg-slate-200 px-1 py-0.5 rounded text-slate-600 font-bold">{patient.age}y</span>
                </div>
                
                <div className="flex flex-wrap gap-1">
                   {patient.tags.slice(0,3).map(t => (
                     <span key={t} className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[9px] font-bold">{t}</span>
                   ))}
                   {patient.tags.length > 3 && <span className="text-[9px] text-slate-400 font-bold px-1 py-0.5 bg-slate-100 rounded">+{patient.tags.length - 3}</span>}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col bg-white">
          {selectedPatient ? (
            <>
              {/* Header */}
              <div className="p-4 border-b border-slate-200 bg-white flex items-center gap-3 shrink-0">
                <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center text-blue-700">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-800 leading-none">Diagnostic & Draft Copilot</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase mt-1 tracking-wide">Context: {selectedPatient.name}</p>
                </div>
              </div>

              {/* Chat History */}
              <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50">
                {chatHistory.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-3">
                    <FileText className="w-10 h-10 text-slate-300" />
                    <div>
                      <p className="text-sm font-bold text-slate-600">Active Context: {selectedPatient.name}</p>
                      <p className="text-xs mt-1 max-w-sm">Ask me to draft a reply, analyze symptoms, or suggest next actions aligned with this profile.</p>
                    </div>
                  </div>
                )}
                
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] p-3 rounded text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white font-medium shadow-sm' : 'bg-white border border-slate-200 text-slate-700 shadow-sm'}`}>
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 text-slate-800 shadow-sm rounded p-3 flex gap-1.5 items-center">
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></span>
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                    </div>
                  </div>
                )}
              </div>

              {/* Input Box */}
              <div className="p-4 bg-white border-t border-slate-200 shrink-0">
                <div className="relative flex items-center">
                  <textarea
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Enter prompt..."
                    className="w-full bg-slate-50 border border-slate-300 rounded p-3 pr-12 text-sm focus:outline-none focus:border-blue-500 resize-none"
                    rows={2}
                  />
                  <button
                    onClick={handleSend}
                    disabled={!inputMessage.trim() || isTyping}
                    className="absolute right-3 bottom-3 p-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors shadow-sm"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-slate-50">
              <User className="w-12 h-12 text-slate-300 mb-3" />
              <p className="text-sm font-bold text-slate-500">Select Document Context</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
