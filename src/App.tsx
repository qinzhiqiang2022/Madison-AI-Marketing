import React, { useState } from 'react';
import PatientsTab from './components/PatientsTab';
import CampaignTab from './components/CampaignTab';
import AssistantTab from './components/AssistantTab';
import CampaignListTab from './components/CampaignListTab';
import { LayoutDashboard, Megaphone, BotMessageSquare, Activity, List } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'patients' | 'campaigns' | 'assistant' | 'campaign_list'>('patients');

  return (
    <div className="flex h-screen w-screen overflow-hidden text-slate-800 bg-slate-100 font-sans">
      {/* Left Sidebar: Navigation & Segments */}
      <aside className="w-60 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-700 shrink-0 z-20">
        <div className="p-4 border-b border-slate-800 flex items-center gap-2">
          <div className="w-8 h-8 flex items-center justify-center bg-blue-500 rounded text-white shadow-sm">
            <span className="text-white font-bold tracking-tight">M+</span>
          </div>
          <span className="font-bold text-white tracking-tight text-lg">MedPulse AI</span>
        </div>

        <nav className="flex-1 p-3 space-y-1 mt-2">
          <div className="text-[10px] uppercase font-bold text-slate-500 mb-2 px-2">System</div>
          
          <button
            onClick={() => setActiveTab('patients')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded transition-colors text-sm ${activeTab === 'patients' ? 'bg-slate-800 text-white font-medium' : 'hover:bg-slate-800 text-slate-300'}`}
          >
            <LayoutDashboard className={`w-4 h-4 ${activeTab === 'patients' ? 'text-white' : 'text-slate-400'}`} />
            Patient Profiles
          </button>
          
          <button
            onClick={() => setActiveTab('campaigns')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded transition-colors text-sm ${activeTab === 'campaigns' ? 'bg-slate-800 text-white font-medium' : 'hover:bg-slate-800 text-slate-300'}`}
          >
            <Megaphone className={`w-4 h-4 ${activeTab === 'campaigns' ? 'text-blue-400' : 'text-slate-400'}`} />
            Content Engine
          </button>

          <button
            onClick={() => setActiveTab('assistant')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded transition-colors text-sm ${activeTab === 'assistant' ? 'bg-slate-800 text-white font-medium' : 'hover:bg-slate-800 text-slate-300'}`}
          >
            <BotMessageSquare className={`w-4 h-4 ${activeTab === 'assistant' ? 'text-blue-400' : 'text-slate-400'}`} />
            Doc Assistant
          </button>

          <button
            onClick={() => setActiveTab('campaign_list')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded transition-colors text-sm ${activeTab === 'campaign_list' ? 'bg-slate-800 text-white font-medium' : 'hover:bg-slate-800 text-slate-300'}`}
          >
            <List className={`w-4 h-4 ${activeTab === 'campaign_list' ? 'text-blue-400' : 'text-slate-400'}`} />
            Campaign List
          </button>
        </nav>
        
        {/* User profile */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center justify-between text-[10px] mb-3">
             <span className="text-slate-500 uppercase font-bold">System Status</span>
             <span className="text-green-500 flex items-center gap-1 uppercase font-bold"><span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block"></span>Optimal</span>
          </div>
          <div className="flex items-center gap-3 px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 cursor-pointer">
            <img src="https://i.pravatar.cc/150?u=a" alt="User" className="w-8 h-8 rounded shadow-sm" />
            <div className="flex-1 overflow-hidden">
               <p className="text-xs font-bold text-white truncate">Dr. Smith</p>
               <p className="text-[10px] text-slate-400 truncate">Admin / Doctor</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-hidden bg-slate-50 flex flex-col">
        {activeTab === 'patients' && <PatientsTab />}
        {activeTab === 'campaigns' && <CampaignTab />}
        {activeTab === 'assistant' && <AssistantTab />}
        {activeTab === 'campaign_list' && <CampaignListTab />}
      </main>
    </div>
  );
}
