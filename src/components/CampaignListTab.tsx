import React, { useState, useEffect } from 'react';
import { List, Search, Calendar, Tag, ChevronRight, MessageSquare, Smartphone, Share2, Video, RefreshCw, Eye, Users, Code, Terminal, ChevronDown, Save, CheckCircle2 } from 'lucide-react';

interface CampaignRecord {
  id: number;
  patient_tags: string | null;
  content_tags: string | null;
  prompt_draft: string | null;
  content_sms: string | null;
  content_official: string | null;
  content_social: string | null;
  content_video: string | null;
  created_at: string;
}

export default function CampaignListTab() {
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignRecord | null>(null);
  const [editedContent, setEditedContent] = useState<{
    content_sms: string;
    content_official: string;
    content_social: string;
    content_video: string;
    prompt_draft: string;
  }>({
    content_sms: '',
    content_official: '',
    content_social: '',
    content_video: '',
    prompt_draft: ''
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [targetPatients, setTargetPatients] = useState<any[]>([]);
  const [isFetchingPatients, setIsFetchingPatients] = useState(false);
  const [debugInfo, setDebugInfo] = useState<{
    url: string;
    method: string;
    headers: any;
    response: any;
    showDebug: boolean;
  }>({
    url: '',
    method: '',
    headers: {},
    response: null,
    showDebug: false
  });

  const fetchCampaigns = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('https://czxgwxphztwtubsgofyj.supabase.co/rest/v1/content?select=*&order=created_at.desc', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eGd3eHBoenR3dHVic2dvZnlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjMwODcsImV4cCI6MjA5MjQzOTA4N30.fy00FJ7HGhx-0K1IF2cZHRKNJXuFAmOBkP8pHjobD2Y',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eGd3eHBoenR3dHVic2dvZnlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjMwODcsImV4cCI6MjA5MjQzOTA4N30.fy00FJ7HGhx-0K1IF2cZHRKNJXuFAmOBkP8pHjobD2Y'
        }
      });

      if (!res.ok) {
        throw new Error('Failed to fetch campaigns');
      }

      const data = await res.json();
      setCampaigns(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTargetPatients = async (camp: CampaignRecord) => {
    if (!camp.patient_tags) return;
    setIsFetchingPatients(true);
    try {
      const campaignTags = camp.patient_tags.split(',').map(t => t.trim()).filter(Boolean);
      
      // Construct a server-side filter using 'or' and 'ilike' for each tag
      // Use '*' instead of '%' as it is the standard PostgREST wildcard for ilike
      const filterConditions = campaignTags.map(t => `tags.ilike.*${t}*`).join(',');
      const url = `https://czxgwxphztwtubsgofyj.supabase.co/rest/v1/patients?select=*&or=(${encodeURIComponent(filterConditions)})`;

      const headers = {
        'Content-Type': 'application/json',
        'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eGd3eHBoenR3dHVic2dvZnlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjMwODcsImV4cCI6MjA5MjQzOTA4N30.fy00FJ7HGhx-0K1IF2cZHRKNJXuFAmOBkP8pHjobD2Y',
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eGd3eHBoenR3dHVic2dvZnlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjMwODcsImV4cCI6MjA5MjQzOTA4N30.fy00FJ7HGhx-0K1IF2cZHRKNJXuFAmOBkP8pHjobD2Y'
      };

      // Set debug info immediately
      setDebugInfo(prev => ({
        ...prev,
        url,
        method: 'GET',
        headers,
        response: null
      }));

      const res = await fetch(url, {
        method: 'GET',
        headers: headers
      });

      const fetchedPatients = await res.json();
      
      setDebugInfo(prev => ({
        ...prev,
        response: fetchedPatients
      }));

      if (res.ok) {
        const campaignTagsLower = campaignTags.map(t => t.toLowerCase());
        
        const matched = fetchedPatients.filter((p: any) => {
          // Detect tags field (support multiple common names and types)
          const pTagsRaw = p.tags || p.patient_tags || p.Tags || '';
          
          // Improved splitting: handle both comma and semicolon
          const pTags = Array.isArray(pTagsRaw) 
            ? pTagsRaw 
            : (typeof pTagsRaw === 'string' ? pTagsRaw.split(/[;,]/) : []);
            
          const normalizedPTags = pTags.map((t: string) => t.trim().toLowerCase()).filter(Boolean);
          
          // Check for intersection
          return campaignTagsLower.some(ct => normalizedPTags.includes(ct));
        });
        
        setTargetPatients(matched);
      }
    } catch (err) {
      console.error('Failed to fetch target patients', err);
    } finally {
      setIsFetchingPatients(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  useEffect(() => {
    if (selectedCampaign) {
      setEditedContent({
        content_sms: selectedCampaign.content_sms || '',
        content_official: selectedCampaign.content_official || '',
        content_social: selectedCampaign.content_social || '',
        content_video: selectedCampaign.content_video || '',
        prompt_draft: selectedCampaign.prompt_draft || ''
      });
      setUpdateStatus('idle');
      fetchTargetPatients(selectedCampaign);
    } else {
      setTargetPatients([]);
    }
  }, [selectedCampaign]);

  const handleUpdateCampaign = async () => {
    if (!selectedCampaign) return;
    
    setIsUpdating(true);
    setUpdateStatus('idle');
    try {
      const res = await fetch(`https://czxgwxphztwtubsgofyj.supabase.co/rest/v1/content?id=eq.${selectedCampaign.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eGd3eHBoenR3dHVic2dvZnlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjMwODcsImV4cCI6MjA5MjQzOTA4N30.fy00FJ7HGhx-0K1IF2cZHRKNJXuFAmOBkP8pHjobD2Y',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eGd3eHBoenR3dHVic2dvZnlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjMwODcsImV4cCI6MjA5MjQzOTA4N30.fy00FJ7HGhx-0K1IF2cZHRKNJXuFAmOBkP8pHjobD2Y',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(editedContent)
      });

      if (!res.ok) throw new Error('Failed to update campaign');
      
      setUpdateStatus('success');
      // Update local state
      setCampaigns(prev => prev.map(c => c.id === selectedCampaign.id ? { ...c, ...editedContent } : c));
      setSelectedCampaign(prev => prev ? { ...prev, ...editedContent } : null);
      
      setTimeout(() => setUpdateStatus('idle'), 3000);
    } catch (err) {
      console.error(err);
      setUpdateStatus('error');
    } finally {
      setIsUpdating(false);
    }
  };

  const filteredCampaigns = campaigns.filter(c => 
    (c.patient_tags?.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (c.content_tags?.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (c.prompt_draft?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (selectedCampaign) {
    return (
      <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
             <button 
               onClick={() => setSelectedCampaign(null)}
               className="p-1.5 hover:bg-slate-100 rounded text-slate-500 transition-colors"
             >
               <ChevronRight className="w-5 h-5 rotate-180" />
             </button>
             <div className="flex items-center gap-3">
                <div>
                  <h1 className="text-sm font-bold text-slate-800">Campaign Detail</h1>
                  <p className="text-[10px] text-slate-400">Viewing generated content from {formatDate(selectedCampaign.created_at)}</p>
                </div>
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
              <label className="text-[10px] items-center gap-1.5 font-bold text-slate-400 uppercase tracking-wider mb-2 flex">
                <Tag className="w-3 h-3" />
                Target Patient Segments
              </label>
              <div className="flex flex-wrap gap-2 mt-1">
                {selectedCampaign.patient_tags?.split(',').map(tag => (
                  <span key={tag} className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold rounded border border-blue-100">
                    {tag.trim()}
                  </span>
                ))}
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
              <label className="text-[10px] items-center gap-1.5 font-bold text-slate-400 uppercase tracking-wider mb-2 flex">
                <Tag className="w-3 h-3 text-purple-400" />
                Content Categories
              </label>
              <div className="flex flex-wrap gap-2 mt-1">
                {selectedCampaign.content_tags?.split(',').map(tag => (
                  <span key={tag} className="px-2 py-0.5 bg-purple-50 text-purple-700 text-[10px] font-bold rounded border border-purple-100">
                    {tag.trim()}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm transition-all focus-within:border-blue-300 focus-within:ring-1 focus-within:ring-blue-100">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 block">Prompt Master Draft</label>
            <textarea 
              value={editedContent.prompt_draft}
              onChange={(e) => setEditedContent(prev => ({ ...prev, prompt_draft: e.target.value }))}
              className="w-full p-3 bg-slate-50 rounded border border-slate-100 text-xs text-slate-700 font-mono whitespace-pre-wrap leading-relaxed min-h-[120px] focus:outline-none focus:bg-white resize-none"
            />
          </div>

          <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
            <button 
              onClick={() => setDebugInfo(prev => ({ ...prev, showDebug: !prev.showDebug }))}
              className="w-full px-5 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors border-b border-slate-100"
            >
              <div className="flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">REST API Debug Info</span>
              </div>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${debugInfo.showDebug ? 'rotate-180' : ''}`} />
            </button>
            
            {debugInfo.showDebug && (
              <div className="p-5 bg-slate-900 space-y-4 font-mono">
                <div>
                  <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block flex items-center gap-1.5">
                    <Code className="w-3 h-3" />
                    Request URL (GET)
                  </label>
                  <div className="p-2 bg-slate-800 rounded border border-slate-700 text-[10px] text-blue-300 break-all">
                    {debugInfo.url || 'Not initialized'}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block">Request Headers</label>
                    <pre className="p-2 bg-slate-800 rounded border border-slate-700 text-[9px] text-slate-400 overflow-x-auto">
                      {JSON.stringify(debugInfo.headers, null, 2)}
                    </pre>
                  </div>

                  <div>
                    <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block">Raw Response JSON</label>
                    <pre className="p-2 bg-slate-800 rounded border border-slate-700 text-[9px] text-green-400 overflow-x-auto max-h-[300px] overflow-y-auto custom-scrollbar">
                      {debugInfo.response ? JSON.stringify(debugInfo.response, null, 2) : 'No response data'}
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm transition-all focus-within:border-blue-300 focus-within:ring-1 focus-within:ring-blue-100">
                 <div className="flex items-center gap-2 mb-3">
                   <Smartphone className="w-4 h-4 text-blue-500" />
                   <span className="text-[11px] font-bold text-slate-800">SMS / Message</span>
                 </div>
                 <textarea 
                   value={editedContent.content_sms}
                   onChange={(e) => setEditedContent(prev => ({ ...prev, content_sms: e.target.value }))}
                   placeholder="Enter SMS content..."
                   className="w-full text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded min-h-[100px] focus:outline-none focus:bg-white resize-none"
                 />
              </div>
              <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm transition-all focus-within:border-green-300 focus-within:ring-1 focus-within:ring-green-100">
                 <div className="flex items-center gap-2 mb-3">
                   <Share2 className="w-4 h-4 text-green-500" />
                   <span className="text-[11px] font-bold text-slate-800">Social Media Post</span>
                 </div>
                 <textarea 
                   value={editedContent.content_social}
                   onChange={(e) => setEditedContent(prev => ({ ...prev, content_social: e.target.value }))}
                   placeholder="Enter social post content..."
                   className="w-full text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded min-h-[100px] focus:outline-none focus:bg-white resize-none"
                 />
              </div>
            </div>
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm transition-all focus-within:border-purple-300 focus-within:ring-1 focus-within:ring-purple-100">
                 <div className="flex items-center gap-2 mb-3">
                   <MessageSquare className="w-4 h-4 text-purple-500" />
                   <span className="text-[11px] font-bold text-slate-800">Official Article (WeChat)</span>
                 </div>
                 <textarea 
                   value={editedContent.content_official}
                   onChange={(e) => setEditedContent(prev => ({ ...prev, content_official: e.target.value }))}
                   placeholder="Enter official article content..."
                   className="w-full text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded min-h-[100px] focus:outline-none focus:bg-white resize-none"
                 />
              </div>
              <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm transition-all focus-within:border-red-300 focus-within:ring-1 focus-within:ring-red-100">
                 <div className="flex items-center gap-2 mb-3">
                   <Video className="w-4 h-4 text-red-500" />
                   <span className="text-[11px] font-bold text-slate-800">Video Script</span>
                 </div>
                 <textarea 
                   value={editedContent.content_video}
                   onChange={(e) => setEditedContent(prev => ({ ...prev, content_video: e.target.value }))}
                   placeholder="Enter video script..."
                   className="w-full text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded min-h-[100px] focus:outline-none focus:bg-white resize-none"
                 />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button 
              onClick={handleUpdateCampaign}
              disabled={isUpdating}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg transition-all font-bold text-sm shadow-sm ${
                updateStatus === 'success' 
                ? 'bg-green-100 text-green-700 border border-green-200' 
                : updateStatus === 'error'
                ? 'bg-red-100 text-red-700 border border-red-200'
                : 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50'
              }`}
            >
              {isUpdating ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : updateStatus === 'success' ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {updateStatus === 'success' ? 'Changes Saved Successfully' : updateStatus === 'error' ? 'Update Failed' : 'Save Content Changes'}
            </button>
          </div>

          <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                Target Patients ({targetPatients.length})
              </label>
              <div className="flex items-center gap-2">
                <button 
                  disabled={isFetchingPatients}
                  onClick={() => selectedCampaign && fetchTargetPatients(selectedCampaign)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-blue-500 transition-colors disabled:opacity-50"
                  title="Refresh patient list"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isFetchingPatients ? 'animate-spin text-blue-500' : ''}`} />
                </button>
              </div>
            </div>
            {targetPatients.length > 0 ? (
              <div className="border border-slate-100 rounded overflow-hidden">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="px-3 py-2 font-bold text-slate-500">Name</th>
                      <th className="px-3 py-2 font-bold text-slate-500">Phone</th>
                      <th className="px-3 py-2 font-bold text-slate-500">Segments</th>
                      <th className="px-3 py-2 font-bold text-slate-500 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {targetPatients.map((p, idx) => {
                      const pTags = Array.isArray(p.tags) ? p.tags : (typeof p.tags === 'string' ? p.tags.split(',') : []);
                      return (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="px-3 py-2 font-medium text-slate-800">{p.name || p.Name}</td>
                          <td className="px-3 py-2 text-slate-500">{p.phone || p.Phone || 'N/A'}</td>
                          <td className="px-3 py-2">
                             <div className="flex flex-wrap gap-1">
                               {pTags.map((tag: string) => (
                                 <span key={tag} className="px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded-[3px] text-[9px] font-medium border border-blue-100">
                                   {tag.trim()}
                                 </span>
                               ))}
                             </div>
                          </td>
                          <td className="px-3 py-2 text-right">
                            {(p.phone || p.Phone) && selectedCampaign?.content_social && (
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const phone = (p.phone || p.Phone).replace(/\D/g, '');
                                  const text = selectedCampaign.content_social;
                                  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text || '')}`, '_blank');
                                }}
                                className="flex items-center gap-1 px-2 py-1 bg-green-500 hover:bg-green-600 text-white text-[9px] font-bold rounded transition-colors"
                              >
                                <MessageSquare className="w-2.5 h-2.5" />
                                Send WhatsApp
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-6 bg-slate-50 rounded border border-dashed border-slate-200">
                <p className="text-xs text-slate-400 italic">
                  {isFetchingPatients ? 'Finding matching patients...' : 'No patients found for this segment.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
      <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <List className="w-5 h-5 text-blue-500" />
            Campaign List
          </h1>
          <p className="text-[10px] text-slate-400">View and manage history of generated campaign content.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              placeholder="Search campaigns..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 w-64"
            />
          </div>
          <button 
            onClick={fetchCampaigns}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-500 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg text-sm mb-6 flex items-center gap-3">
            <span className="font-bold">Error:</span> {error}
          </div>
        )}

        {isLoading && campaigns.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <RefreshCw className="w-8 h-8 animate-spin mb-4" />
            <p className="text-sm font-medium">Loading campaigns...</p>
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-300">
            <List className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-sm font-medium">No campaigns found</p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Campaign Draft</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Audience Segment</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Content Tags</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Channels</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCampaigns.map(campaign => (
                  <tr 
                    key={campaign.id}
                    onClick={() => setSelectedCampaign(campaign)}
                    className="hover:bg-blue-50/50 transition-colors cursor-pointer group"
                  >
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {formatDate(campaign.created_at)}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-xs font-bold text-slate-800 truncate max-w-[200px] xl:max-w-[300px]">
                        {campaign.prompt_draft || 'Untitled Campaign'}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1">
                        {campaign.patient_tags?.split(',').slice(0, 2).map(tag => (
                          <span key={tag} className="px-1.5 py-0.5 bg-blue-50 text-blue-600 text-[9px] font-bold rounded">
                            {tag.trim()}
                          </span>
                        ))}
                        {(campaign.patient_tags?.split(',').length || 0) > 2 && (
                          <span className="text-[9px] text-slate-400 font-medium">+{(campaign.patient_tags?.split(',').length || 0) - 2}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1">
                        {campaign.content_tags?.split(',').slice(0, 2).map(tag => (
                          <span key={tag} className="px-1.5 py-0.5 bg-purple-50 text-purple-600 text-[9px] font-bold rounded">
                            {tag.trim()}
                          </span>
                        ))}
                        {(campaign.content_tags?.split(',').length || 0) > 2 && (
                          <span className="text-[9px] text-slate-400 font-medium">+{(campaign.content_tags?.split(',').length || 0) - 2}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-2">
                        {campaign.content_sms && <Smartphone className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-400" title="SMS" />}
                        {campaign.content_official && <MessageSquare className="w-3.5 h-3.5 text-slate-300 group-hover:text-purple-400" title="WeChat" />}
                        {campaign.content_social && <Share2 className="w-3.5 h-3.5 text-slate-300 group-hover:text-green-400" title="Social" />}
                        {campaign.content_video && <Video className="w-3.5 h-3.5 text-slate-300 group-hover:text-red-400" title="Video" />}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <button className="p-1 rounded bg-slate-50 text-slate-400 group-hover:text-blue-600 group-hover:bg-blue-100 transition-colors">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
