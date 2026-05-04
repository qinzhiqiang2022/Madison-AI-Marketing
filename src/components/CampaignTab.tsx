import React, { useState, useEffect } from 'react';
import { Send, Sparkles, Smartphone, Mail, Video, MessageCircle, RefreshCw, Paperclip, X, Copy, Check, ChevronRight, ChevronDown, CheckSquare, Square } from 'lucide-react';
import { CampaignContent } from '../types';

export default function CampaignTab() {
  const [masterDraft, setMasterDraft] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [patients, setPatients] = useState<any[]>([]);
  const [treeSegments, setTreeSegments] = useState<Record<string, string[]>>({});
  const [expandedSegmentNodes, setExpandedSegmentNodes] = useState<string[]>([]);
  const [selectedSegments, setSelectedSegments] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<CampaignContent>({});
  const [uploadedFiles, setUploadedFiles] = useState<{name: string, type: string, data: string, isText: boolean}[]>([]);
  const [contentCategories, setContentCategories] = useState<string[]>([]);
  const [treeCategories, setTreeCategories] = useState<Record<string, string[]>>({});
  const [expandedNodes, setExpandedNodes] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [savedLog, setSavedLog] = useState<string>('');
  const [copiedCard, setCopiedCard] = useState<string | null>(null);
  const [rawApiData, setRawApiData] = useState<string>('');

  const handleActionCopy = async (id: string, text: string | undefined) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCard(id);
      setTimeout(() => setCopiedCard(null), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  useEffect(() => {
    async function fetchPatients() {
      try {
        const res = await fetch('https://czxgwxphztwtubsgofyj.supabase.co/rest/v1/patients?select=*', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eGd3eHBoenR3dHVic2dvZnlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjMwODcsImV4cCI6MjA5MjQzOTA4N30.fy00FJ7HGhx-0K1IF2cZHRKNJXuFAmOBkP8pHjobD2Y',
            'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eGd3eHBoenR3dHVic2dvZnlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjMwODcsImV4cCI6MjA5MjQzOTA4N30.fy00FJ7HGhx-0K1IF2cZHRKNJXuFAmOBkP8pHjobD2Y'
          }
        });
        if (res.ok) {
          const data = await res.json();
          setPatients(data);
        }
      } catch (err) {
        console.error('Failed to fetch patients', err);
      }
    }
    fetchPatients();
  }, []);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch('https://czxgwxphztwtubsgofyj.supabase.co/rest/v1/tags?select=*', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eGd3eHBoenR3dHVic2dvZnlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjMwODcsImV4cCI6MjA5MjQzOTA4N30.fy00FJ7HGhx-0K1IF2cZHRKNJXuFAmOBkP8pHjobD2Y',
            'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eGd3eHBoenR3dHVic2dvZnlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjMwODcsImV4cCI6MjA5MjQzOTA4N30.fy00FJ7HGhx-0K1IF2cZHRKNJXuFAmOBkP8pHjobD2Y`
          }
        });
        
        let data: any;
        try {
          data = await res.json();
        } catch(e) {
          data = await res.text();
        }

        if (res.ok) {
          setRawApiData(JSON.stringify(data, null, 2));
          if (Array.isArray(data)) {
            const treeCat: Record<string, string[]> = {};
            const treeSeg: Record<string, string[]> = {};
            data
              .forEach((tag: any) => {
                 const dim = tag.Dimension || tag.dimension || 'Other';
                 const cat = typeof tag === 'string' ? tag : (tag.category || tag.Category || tag.name || tag.Name || tag.tagName || tag.Tag || tag.tag);
                 if (cat) {
                   if (tag.Pillar === 'Content' || tag.pillar === 'Content') {
                     if (!treeCat[dim]) treeCat[dim] = [];
                     if (!treeCat[dim].includes(cat)) treeCat[dim].push(cat);
                   } else if (tag.Pillar === 'Audience' || tag.pillar === 'Audience') {
                     if (!treeSeg[dim]) treeSeg[dim] = [];
                     if (!treeSeg[dim].includes(cat)) treeSeg[dim].push(cat);
                   }
                 }
              });
            setTreeCategories(treeCat);
            setExpandedNodes(Object.keys(treeCat));
            setContentCategories(Object.values(treeCat).flat());
            
            setTreeSegments(treeSeg);
            setExpandedSegmentNodes(Object.keys(treeSeg));
          } else if (data && typeof data === 'object') {
            setContentCategories(Object.values(data).flat() as string[]);
          }
        } else {
            setRawApiData(`HTTP ${res.status} ${res.statusText}\n\n${typeof data === 'string' ? data : JSON.stringify(data, null, 2)}`);
            setContentCategories(['Educational', 'Promotional', 'Newsletter', 'Event', 'Reminder']);
        }
      } catch (err: any) {
        setRawApiData(`Network Error: ${err.message}`);
        setContentCategories(['Educational', 'Promotional', 'Newsletter', 'Event', 'Reminder']);
      }
    }
    fetchCategories();
  }, []);

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev => 
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  const toggleDimension = (dimension: string, categories: string[]) => {
    const allSelected = categories.every(cat => selectedCategories.includes(cat));
    if (allSelected) {
      setSelectedCategories(prev => prev.filter(cat => !categories.includes(cat)));
    } else {
      setSelectedCategories(prev => {
        const next = new Set(prev);
        categories.forEach(cat => next.add(cat));
        return Array.from(next);
      });
    }
  };

  const toggleExpand = (dimension: string) => {
    setExpandedNodes(prev => 
      prev.includes(dimension) ? prev.filter(d => d !== dimension) : [...prev, dimension]
    );
  };

  const toggleSegment = (segment: string) => {
    setSelectedSegments(prev => 
      prev.includes(segment) ? prev.filter(c => c !== segment) : [...prev, segment]
    );
  };

  const toggleSegmentDimension = (dimension: string, categories: string[]) => {
    const allSelected = categories.every(cat => selectedSegments.includes(cat));
    if (allSelected) {
      setSelectedSegments(prev => prev.filter(cat => !categories.includes(cat)));
    } else {
      setSelectedSegments(prev => {
        const next = new Set(prev);
        categories.forEach(cat => next.add(cat));
        return Array.from(next);
      });
    }
  };

  const toggleSegmentExpand = (dimension: string) => {
    setExpandedSegmentNodes(prev => 
      prev.includes(dimension) ? prev.filter(d => d !== dimension) : [...prev, dimension]
    );
  };

  
  // Aggregate all unique tags from patients
  const allTags: string[] = Array.from(new Set(patients.flatMap(p => {
    const pTagsRaw = p.tags || p.patient_tags || p.Tags || '';
    const tags = Array.isArray(pTagsRaw) ? pTagsRaw : (typeof pTagsRaw === 'string' ? pTagsRaw.split(/[;,]/) : []);
    return tags.map((t: string) => t.trim());
  })));

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const isText = file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.md') || file.name.endsWith('.csv');
        
        const reader = new FileReader();
        reader.onload = (event) => {
           if (event.target?.result && typeof event.target.result === 'string') {
               let data = event.target.result;
               if (!isText) {
                   const base64Index = data.indexOf('base64,') + 7;
                   data = data.substring(base64Index);
               }
               setUploadedFiles(prev => [...prev, { name: file.name, type: file.type || 'application/octet-stream', data, isText }]);
           }
        };

        if (isText) {
            reader.readAsText(file);
        } else {
            reader.readAsDataURL(file);
        }
    }
    e.target.value = '';
  }

  const removeFile = (index: number) => {
     setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  }

  const handleSave = async () => {
    if (selectedSegments.length === 0) {
      alert('Please select at least one patient segment before saving.');
      return;
    }

    const payload = {
      patient_tags: selectedSegments.join(', '),
      content_tags: selectedCategories.join(', '),
      prompt_draft: masterDraft,
      content_sms: generatedContent.sms || null,
      content_official: generatedContent.wechatArticle || null,
      content_social: generatedContent.socialMedia || null,
      content_video: generatedContent.videoScript || null,
      created_at: new Date().toISOString()
    };

    try {
      const res = await fetch('https://czxgwxphztwtubsgofyj.supabase.co/rest/v1/content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eGd3eHBoenR3dHVic2dvZnlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjMwODcsImV4cCI6MjA5MjQzOTA4N30.fy00FJ7HGhx-0K1IF2cZHRKNJXuFAmOBkP8pHjobD2Y',
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eGd3eHBoenR3dHVic2dvZnlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjMwODcsImV4cCI6MjA5MjQzOTA4N30.fy00FJ7HGhx-0K1IF2cZHRKNJXuFAmOBkP8pHjobD2Y`,
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        let log = `[SAVED TO DATABASE]\nPatient Segment: ${selectedSegments.join(', ')}\nContent Category: ${selectedCategories.join(', ')}`;
        if (generatedContent && Object.keys(generatedContent).length > 0) {
          log += '\n\nAI Generated Drafts:\n';
          Object.entries(generatedContent).forEach(([key, value]) => {
            log += `\n[${key.toUpperCase()}]\n${value}\n`;
          });
        }
        setSavedLog(log);
        alert('Campaign content successfully saved to database!');
      } else {
        const errorData = await res.text();
        console.error('Database save failed:', errorData);
        alert(`Failed to save to database: ${res.statusText}`);
      }
    } catch (err: any) {
      console.error('Save error:', err);
      alert(`Error saving to database: ${err.message}`);
    }
  };

  const handleGenerate = async () => {
    if (!masterDraft || selectedSegments.length === 0) return;
    setIsGenerating(true);
    
    try {
      const prompt = `
        You are an expert medical copywriter and marketing specialist. 
        I have a master draft of a message, and I want to send it to a specific patient segment.
        
        Master Draft: "${masterDraft}"
        Target Audience Segment: "${selectedSegments.join(', ')}"
        ${selectedCategories.length > 0 ? `Content Themes/Categories: "${selectedCategories.join(', ')}"\n        Ensure the focus and narrative align with these themes.` : ''}
        
        Please rewrite this content into 4 different formats tailored to this specific audience segment. 
        Adapt the tone, length, and style appropriately for each channel. DO NOT include markdown formatting wrappers like \`\`\`json. Return ONLY valid JSON.
        
        {
          "sms": "A short, concise, action-oriented SMS text message (max 60 words).",
          "wechatArticle": "A longer, informative, educational WeChat Official Account article body (warm, professional, empathetic).",
          "socialMedia": "A short, engaging social media post (like WeChat Moments/朋友圈) with emojis.",
          "videoScript": "A short 15-30 second video script for a doctor to record (e.g., for TikTok/Douyin)."
        }
      `;

      const requestContents: any[] = [
        prompt,
        ...uploadedFiles.map(f => {
            if (f.isText) {
                return `\n\n--- Attached Text File Content: ${f.name} ---\n${f.data}\n`;
            } else {
                return {
                    inlineData: {
                        data: f.data,
                        mimeType: f.type
                    }
                };
            }
        })
      ];

      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: requestContents,
        config: {
          responseMimeType: "application/json",
        }
      });
      
      const parsed = JSON.parse(response.text || '{}');
      setGeneratedContent(parsed);
    } catch (e) {
      console.error(e);
      alert('Error generating content. Check console.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden text-slate-800">
      {/* Header */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10">
        <div>
          <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            Content Engine
          </h1>
          <p className="text-xs text-slate-400">Generate multi-channel content tailored to patient segments.</p>
        </div>
        <div className="flex items-center gap-4">
           {selectedSegments.length > 0 && (
             <div className="text-right">
                <div className="text-[10px] uppercase font-bold text-slate-400">Target Segment Overview</div>
                <div className="text-xs font-bold text-blue-600 mt-0.5">
                  {selectedSegments.length > 0 ? patients.filter(p => {
                    const pTagsRaw = p.tags || p.patient_tags || p.Tags || '';
                    const pTags = Array.isArray(pTagsRaw) ? pTagsRaw : (typeof pTagsRaw === 'string' ? pTagsRaw.split(/[;,]/) : []);
                    const normalizedPTags = pTags.map((t: string) => t.trim().toLowerCase());
                    return selectedSegments.some(s => normalizedPTags.includes(s.toLowerCase()));
                  }).length : 0} Patients Selected
                </div>
             </div>
           )}
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Column: Input Panel */}
        <div className="w-[380px] border-r border-slate-200 bg-slate-50 flex flex-col flex-shrink-0 relative h-full">
          <div className="p-5 overflow-y-auto space-y-6 flex-1">
            {Object.keys(treeSegments).length > 0 ? (
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wide">1. Select Patient Segment</label>
                <div className="bg-white border border-slate-200 rounded p-2 overflow-y-auto max-h-[300px]">
                  {Object.entries(treeSegments).map(([dimension, categories]: [string, string[]]) => {
                    const isExpanded = expandedSegmentNodes.includes(dimension);
                    const allSelected = categories.length > 0 && categories.every((cat: string) => selectedSegments.includes(cat));
                    const someSelected = categories.some((cat: string) => selectedSegments.includes(cat));
                    return (
                      <div key={dimension} className="mb-1">
                        <div className="flex items-center gap-1.5 py-1 hover:bg-slate-50 rounded px-1 cursor-pointer group">
                          <button onClick={() => toggleSegmentExpand(dimension)} className="p-0.5 text-slate-400 hover:text-slate-600">
                            {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                          </button>
                          <button onClick={() => toggleSegmentDimension(dimension, categories)} className="text-slate-500 hover:text-blue-600 flex items-center">
                            {allSelected ? <CheckSquare className="w-3.5 h-3.5 text-blue-600" /> : 
                             someSelected ? <div className="w-3.5 h-3.5 rounded border border-blue-600 flex items-center justify-center bg-blue-100"><div className="w-2 h-0.5 bg-blue-600 rounded-sm"></div></div> :
                             <Square className="w-3.5 h-3.5 text-slate-300" />}
                          </button>
                          <span className="text-[11px] font-bold text-slate-700 flex-1 select-none" onClick={() => toggleSegmentExpand(dimension)}>{dimension}</span>
                        </div>
                        {isExpanded && (
                          <div className="ml-6 space-y-1 mt-1 border-l-2 border-slate-100 pl-2">
                            {categories.map((cat: string) => {
                              const isCatSelected = selectedSegments.includes(cat);
                              return (
                                <div key={cat} className="flex items-center gap-2 py-0.5 hover:bg-slate-50 rounded px-1 cursor-pointer group" onClick={() => toggleSegment(cat)}>
                                  <button className="text-slate-500 flex items-center">
                                    {isCatSelected ? <CheckSquare className="w-3 h-3 text-blue-600" /> : <Square className="w-3 h-3 text-slate-300" />}
                                  </button>
                                  <span className={`text-[10px] select-none ${isCatSelected ? 'text-blue-700 font-bold' : 'text-slate-600 group-hover:text-slate-800'}`}>{cat}</span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wide">1. Select Patient Segment</label>
                <div className="flex flex-wrap gap-1.5">
                  {allTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => toggleSegment(tag)}
                      className={`px-2 py-1 rounded text-[10px] font-bold border transition-colors ${selectedSegments.includes(tag) ? 'bg-blue-100 text-blue-700 border-blue-300' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {Object.keys(treeCategories).length > 0 && (
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wide">2. Select Content Category</label>
                <div className="bg-white border border-slate-200 rounded p-2 overflow-y-auto max-h-[300px]">
                  {Object.entries(treeCategories).map(([dimension, categories]: [string, string[]]) => {
                    const isExpanded = expandedNodes.includes(dimension);
                    const allSelected = categories.length > 0 && categories.every((cat: string) => selectedCategories.includes(cat));
                    const someSelected = categories.some((cat: string) => selectedCategories.includes(cat));
                    return (
                      <div key={dimension} className="mb-1">
                        <div className="flex items-center gap-1.5 py-1 hover:bg-slate-50 rounded px-1 cursor-pointer group">
                          <button onClick={() => toggleExpand(dimension)} className="p-0.5 text-slate-400 hover:text-slate-600">
                            {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                          </button>
                          <button onClick={() => toggleDimension(dimension, categories)} className="text-slate-500 hover:text-purple-600 flex items-center">
                            {allSelected ? <CheckSquare className="w-3.5 h-3.5 text-purple-600" /> : 
                             someSelected ? <div className="w-3.5 h-3.5 rounded border border-purple-600 flex items-center justify-center bg-purple-100"><div className="w-2 h-0.5 bg-purple-600 rounded-sm"></div></div> :
                             <Square className="w-3.5 h-3.5 text-slate-300" />}
                          </button>
                          <span className="text-[11px] font-bold text-slate-700 flex-1 select-none" onClick={() => toggleExpand(dimension)}>{dimension}</span>
                        </div>
                        {isExpanded && (
                          <div className="ml-6 space-y-1 mt-1 border-l-2 border-slate-100 pl-2">
                            {categories.map((cat: string) => {
                              const isCatSelected = selectedCategories.includes(cat);
                              return (
                                <div key={cat} className="flex items-center gap-2 py-0.5 hover:bg-slate-50 rounded px-1 cursor-pointer group" onClick={() => toggleCategory(cat)}>
                                  <button className="text-slate-500 flex items-center">
                                    {isCatSelected ? <CheckSquare className="w-3 h-3 text-purple-600" /> : <Square className="w-3 h-3 text-slate-300" />}
                                  </button>
                                  <span className={`text-[10px] select-none ${isCatSelected ? 'text-purple-700 font-bold' : 'text-slate-600 group-hover:text-slate-800'}`}>{cat}</span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-2">
               <label className="block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wide">Raw API Data</label>
               <textarea 
                 readOnly 
                 value={rawApiData} 
                 placeholder="API response will appear here..."
                 className="w-full h-[150px] border border-slate-200 rounded p-2 text-[10px] font-mono text-slate-600 bg-slate-50 resize-none"
               />
            </div>

            <div className="flex-1 flex flex-col">
              <label className="block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wide">3. Master Draft & Assets</label>
              <textarea
                value={masterDraft}
                onChange={(e) => setMasterDraft(e.target.value)}
                placeholder="Write your core message here..."
                className="w-full min-h-[160px] border border-slate-200 rounded p-3 text-xs focus:outline-none focus:border-blue-400 bg-white text-slate-700 shadow-sm resize-none leading-relaxed mb-3"
              />
              
              <div className="relative mb-3">
                 <input type="file" multiple onChange={handleFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" title="Upload files" />
                 <div className="border border-dashed border-slate-300 rounded p-4 text-center bg-white hover:bg-slate-50 transition-colors">
                    <Paperclip className="w-4 h-4 mx-auto text-slate-400 mb-2" />
                    <span className="text-[10px] uppercase font-bold text-slate-500">Upload Files, Images, or Documents</span>
                 </div>
              </div>

              {uploadedFiles.length > 0 && (
                  <div className="flex flex-col gap-2 overflow-y-auto mb-2 max-h-[120px]">
                     {uploadedFiles.map((f, i) => (
                        <div key={i} className="flex justify-between items-center bg-white border border-slate-200 p-2 rounded shadow-sm text-xs text-slate-600">
                           <span className="truncate max-w-[200px]" title={f.name}>{f.name}</span>
                           <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeFile(i); }} className="text-slate-400 hover:text-red-500"><X className="w-3.5 h-3.5"/></button>
                        </div>
                     ))}
                  </div>
              )}
            </div>
          </div>

          <div className="p-4 border-t border-slate-200 bg-white">
            <div className="mb-4 space-y-2">
              <button
                onClick={handleSave}
                className="w-full py-2 rounded text-sm font-bold flex items-center justify-center gap-2 transition-all bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
              >
                Save Selected Segment, Categories & AI Drafts
              </button>
              <textarea
                value={savedLog}
                readOnly
                placeholder="Saved segment, categories, and AI drafts will appear here..."
                className="w-full h-32 border border-slate-200 rounded p-2 text-xs focus:outline-none bg-slate-50 text-slate-700 resize-y font-mono"
              />
            </div>
            <button
              onClick={handleGenerate}
              disabled={!masterDraft || selectedSegments.length === 0 || isGenerating}
              className={`w-full py-2.5 rounded text-sm font-bold flex items-center justify-center gap-2 transition-all ${(!masterDraft || selectedSegments.length === 0 || isGenerating) ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed' : 'bg-blue-600 text-white shadow-lg shadow-blue-200 hover:bg-blue-700'}`}
            >
              {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {isGenerating ? 'Generating Drafts...' : 'Generate AI Drafts'}
            </button>
          </div>
        </div>

        {/* Right Column: Previews */}
        <div className="flex-1 p-6 bg-white overflow-y-auto h-full">
          <div className="max-w-4xl mx-auto space-y-6">
            {!generatedContent.sms && !isGenerating && (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 mt-32">
                <Sparkles className="w-12 h-12 mb-4 text-slate-300" />
                <p className="text-sm font-medium">Select a segment, write a draft, and generate tailored content.</p>
              </div>
            )}

            {generatedContent.sms && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* SMS Card */}
                <div className="bg-slate-50 rounded border border-slate-200 overflow-hidden flex flex-col">
                  <div className="bg-blue-50 border-b border-blue-100 px-3 py-2 flex items-center gap-2 text-[11px] font-bold text-blue-800 uppercase tracking-wide">
                    <MessageCircle className="w-3.5 h-3.5" /> SMS / Text
                  </div>
                  <div className="p-4 flex-1 bg-white">
                    <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">{generatedContent.sms}</p>
                  </div>
                  <div className="p-2 border-t border-slate-200 flex justify-end bg-slate-50">
                    <button 
                      onClick={() => handleActionCopy('sms', generatedContent.sms)}
                      className="text-[10px] bg-white border border-slate-300 px-2 py-1 rounded hover:bg-slate-100 font-bold text-slate-600 flex items-center gap-1 tracking-wide uppercase transition-colors"
                    >
                      {copiedCard === 'sms' ? (
                        <><Check className="w-3 h-3 text-green-500" /> Copied</>
                      ) : (
                        <><Copy className="w-3 h-3" /> Copy to Clipboard</>
                      )}
                    </button>
                  </div>
                </div>

                {/* WeChat Article */}
                <div className="bg-slate-50 rounded border border-slate-200 overflow-hidden flex flex-col">
                   <div className="bg-green-50 border-b border-green-100 px-3 py-2 flex items-center gap-2 text-[11px] font-bold text-green-800 uppercase tracking-wide">
                    <Mail className="w-3.5 h-3.5" /> Official Account
                  </div>
                  <div className="p-4 flex-1 bg-white max-h-64 overflow-y-auto">
                    <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">{generatedContent.wechatArticle}</p>
                  </div>
                  <div className="p-2 border-t border-slate-200 flex justify-end bg-slate-50">
                    <button 
                      onClick={() => handleActionCopy('wechatArticle', generatedContent.wechatArticle)}
                      className="text-[10px] bg-white border border-slate-300 px-2 py-1 rounded hover:bg-slate-100 font-bold text-slate-600 flex items-center gap-1 tracking-wide uppercase transition-colors"
                    >
                      {copiedCard === 'wechatArticle' ? (
                        <><Check className="w-3 h-3 text-green-500" /> Copied</>
                      ) : (
                        <><Copy className="w-3 h-3" /> Copy to Clipboard</>
                      )}
                    </button>
                  </div>
                </div>

                {/* Social Media */}
                <div className="bg-slate-50 rounded border border-slate-200 overflow-hidden flex flex-col">
                   <div className="bg-pink-50 border-b border-pink-100 px-3 py-2 flex items-center gap-2 text-[11px] font-bold text-pink-800 uppercase tracking-wide">
                    <Smartphone className="w-3.5 h-3.5" /> Social / Moments
                  </div>
                  <div className="p-4 flex-1 bg-white">
                    <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">{generatedContent.socialMedia}</p>
                  </div>
                  <div className="p-2 border-t border-slate-200 flex justify-end bg-slate-50">
                    <button 
                      onClick={() => handleActionCopy('socialMedia', generatedContent.socialMedia)}
                      className="text-[10px] bg-white border border-slate-300 px-2 py-1 rounded hover:bg-slate-100 font-bold text-slate-600 flex items-center gap-1 tracking-wide uppercase transition-colors"
                    >
                      {copiedCard === 'socialMedia' ? (
                        <><Check className="w-3 h-3 text-green-500" /> Copied</>
                      ) : (
                        <><Copy className="w-3 h-3" /> Copy to Clipboard</>
                      )}
                    </button>
                  </div>
                </div>

                {/* Video Script */}
                <div className="bg-slate-50 rounded border border-slate-200 overflow-hidden flex flex-col">
                   <div className="bg-purple-50 border-b border-purple-100 px-3 py-2 flex items-center gap-2 text-[11px] font-bold text-purple-800 uppercase tracking-wide">
                    <Video className="w-3.5 h-3.5" /> Video Script
                  </div>
                  <div className="p-4 flex-1 bg-white max-h-64 overflow-y-auto">
                    <p className="text-xs text-slate-700 whitespace-pre-wrap italic leading-relaxed">{generatedContent.videoScript}</p>
                  </div>
                  <div className="p-2 border-t border-slate-200 flex justify-end bg-slate-50">
                    <button 
                      onClick={() => handleActionCopy('videoScript', generatedContent.videoScript)}
                      className="text-[10px] bg-white border border-slate-300 px-2 py-1 rounded hover:bg-slate-100 font-bold text-slate-600 flex items-center gap-1 tracking-wide uppercase transition-colors"
                    >
                      {copiedCard === 'videoScript' ? (
                        <><Check className="w-3 h-3 text-green-500" /> Copied</>
                      ) : (
                        <><Copy className="w-3 h-3" /> Copy to Clipboard</>
                      )}
                    </button>
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
