import React, { useState, useEffect } from 'react';
import { Filter, Users, Tag, Check, X, RefreshCw } from 'lucide-react';

export default function PatientsTab() {
  const [patients, setPatients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchPatients = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('https://czxgwxphztwtubsgofyj.supabase.co/rest/v1/patients?select=*', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eGd3eHBoenR3dHVic2dvZnlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjMwODcsImV4cCI6MjA5MjQzOTA4N30.fy00FJ7HGhx-0K1IF2cZHRKNJXuFAmOBkP8pHjobD2Y',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6eGd3eHBoenR3dHVic2dvZnlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjMwODcsImV4cCI6MjA5MjQzOTA4N30.fy00FJ7HGhx-0K1IF2cZHRKNJXuFAmOBkP8pHjobD2Y'
        }
      });

      if (!res.ok) {
        throw new Error('Failed to fetch patients');
      }

      const data = await res.json();
      setPatients(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);
  
  const filteredPatients = patients.filter(p => {
    const name = (p.name || p.Name || '').toLowerCase();
    const pTagsRaw = p.tags || p.patient_tags || p.Tags || '';
    const pTags = Array.isArray(pTagsRaw) ? pTagsRaw : (typeof pTagsRaw === 'string' ? pTagsRaw.split(/[;,]/) : []);
    const search = searchTerm.toLowerCase();
    
    return name.includes(search) || pTags.some((t: string) => t.toLowerCase().includes(search));
  });

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10">
        <div>
          <h1 className="text-lg font-bold text-slate-800">Patient Profiles</h1>
          <p className="text-xs text-slate-400">Manage patient data, behavior, and segmentation tags.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Filter by name or segment..." 
              className="w-64 pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Filter className="absolute left-2.5 top-2 text-slate-400 w-3 h-3" />
          </div>
          <button 
            onClick={fetchPatients}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-500 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-auto p-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg text-sm mb-6">
            <span className="font-bold">Error:</span> {error}
          </div>
        )}

        {isLoading && patients.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <RefreshCw className="w-8 h-8 animate-spin mb-4" />
            <p className="text-sm font-medium">Loading patients...</p>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-300">
            <Users className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-sm font-medium">No patients found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {filteredPatients.map((patient, idx) => {
              const pTagsRaw = patient.tags || patient.patient_tags || patient.Tags || '';
              const pTags = Array.isArray(pTagsRaw) ? pTagsRaw : (typeof pTagsRaw === 'string' ? pTagsRaw.split(/[;,]/) : []);
              const id = patient.id || idx + 1;
              const name = patient.name || patient.Name || 'Unknown';
              const age = patient.age || patient.Age || 'N/A';
              const phone = patient.phone || patient.Phone || 'N/A';
              const dept = Array.isArray(patient.departmentInterest) ? patient.departmentInterest : (typeof patient.departmentInterest === 'string' ? [patient.departmentInterest] : []);

              return (
                <div key={id} className="bg-white p-4 rounded border border-slate-200 shadow-sm hover:border-slate-300 transition-colors flex flex-col relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500"></div>
                  
                  <div className="flex justify-between items-start mb-3">
                     <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest leading-none">ID: {id}</span>
                     <span className="text-[10px] text-slate-400 leading-none">{patient.last_interaction_date || patient.lastInteractionDate || 'No record'}</span>
                  </div>

                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-sm border border-slate-200">
                      {name[0]}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        {name}
                        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          {age}y
                        </span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">{phone}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2 mb-4 text-[11px] text-slate-600 flex-1 border-t border-slate-100 pt-3">
                    <div className="flex justify-between items-center">
                      <span className="flex items-center gap-1 font-medium"><Users className="w-3 h-3 text-slate-400"/> Dept</span>
                      <span className="font-bold text-slate-800">{dept.join(', ') || 'General'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-slate-500">Has Consulted</span>
                      {(patient.has_consulted || patient.hasConsulted) ? <Check className="w-3 h-3 text-green-500"/> : <X className="w-3 h-3 text-red-500"/>}
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-slate-500">Has Visited Clinic</span>
                      {(patient.has_visited || patient.hasVisited) ? <Check className="w-3 h-3 text-green-500"/> : <X className="w-3 h-3 text-red-500"/>}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 mt-auto">
                    <h4 className="text-[10px] uppercase text-slate-400 font-bold mb-2 flex items-center gap-1">
                      <Tag className="w-3 h-3" /> Tags
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {pTags.map((tag: string) => (
                        <span key={tag} className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 text-[10px] font-medium whitespace-nowrap">
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

