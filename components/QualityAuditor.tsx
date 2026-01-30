
import React, { useState, useRef } from 'react';
import { auditMenu } from '../services/gemini';
import { AuditResult } from '../types';

interface QualityAuditorProps {
  onAuditStart?: () => void;
}

const QualityAuditor: React.FC<QualityAuditorProps> = ({ onAuditStart }) => {
  const [urlAr, setUrlAr] = useState('');
  const [urlEn, setUrlEn] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(selectedFile);
      setResults(null);
      setError(null);
    }
  };

  const handleAudit = async () => {
    if (!preview || !file || !urlAr || !urlEn) return;
    setLoading(true);
    setError(null);
    onAuditStart?.();
    try {
      const base64Data = preview.split(',')[1];
      const result = await auditMenu(urlAr, urlEn, base64Data, file.type);
      setResults(result);
    } catch (err) {
      setError("Audit process failed. Link or Asset mismatch.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-slate-900 rounded-[3rem] shadow-2xl border border-slate-800 p-10 space-y-10">
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-white tracking-tight">Cross-Link Auditor</h2>
              <p className="text-slate-500 text-sm font-medium">Validation between Physical Menu and Dual-Links.</p>
            </div>
            
            <div className="space-y-8">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] block">Reference Source</label>
                <div onClick={() => fileInputRef.current?.click()} className={`border-2 border-dashed rounded-[2.5rem] p-8 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[180px] ${preview ? 'border-blue-500/50 bg-blue-500/5' : 'border-slate-800 hover:border-blue-500/50 hover:bg-slate-800/50'}`}>
                  {preview ? (
                    <img src={preview} alt="Menu" className="max-h-36 rounded-2xl shadow-2xl border-2 border-slate-800 group-hover:scale-105 transition-transform" />
                  ) : (
                    <div className="text-center">
                      <div className="bg-slate-800 p-4 rounded-[1.5rem] inline-block mb-4 border border-slate-700">
                        <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      </div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Select Visual Asset</p>
                    </div>
                  )}
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                </div>
              </div>

              <div className="space-y-6">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] block">Production Channels</label>
                <div className="space-y-4">
                  <div className="relative group">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-[9px] font-black text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2 py-1 rounded-lg">AR</div>
                    <input type="text" placeholder="Enter Arabic Production Link" value={urlAr} onChange={(e) => setUrlAr(e.target.value)} className="w-full pl-16 pr-5 py-5 bg-slate-950/50 border border-slate-800 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-semibold transition-all text-white placeholder:text-slate-600" />
                  </div>
                  <div className="relative group">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-[9px] font-black text-indigo-400 bg-indigo-400/10 border border-indigo-400/20 px-2 py-1 rounded-lg">EN</div>
                    <input type="text" placeholder="Enter English Production Link" value={urlEn} onChange={(e) => setUrlEn(e.target.value)} className="w-full pl-16 pr-5 py-5 bg-slate-950/50 border border-slate-800 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm font-semibold transition-all text-white placeholder:text-slate-600" />
                  </div>
                </div>
              </div>
            </div>

            <button onClick={handleAudit} disabled={!urlAr || !urlEn || !preview || loading} className="w-full py-6 bg-white text-black font-black rounded-[2rem] hover:bg-slate-200 disabled:opacity-20 transition-all flex items-center justify-center gap-4 shadow-2xl active:scale-95 uppercase tracking-widest text-sm">
              {loading ? (
                <div className="flex items-center gap-3">
                  <svg className="animate-spin h-6 w-6 text-black" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  <span>Syncing Channels...</span>
                </div>
              ) : <>Initiate Audit</>}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-8">
          {results ? (
            <div className="space-y-8 animate-slideIn">
              <div className="bg-slate-900 rounded-[3rem] shadow-2xl border border-slate-800 overflow-hidden">
                <div className="bg-slate-950 p-10 flex justify-between items-center border-b border-slate-800">
                  <div>
                    <h3 className="text-2xl font-black tracking-tight text-white">Audit Manifest</h3>
                    <p className="text-slate-600 text-[10px] uppercase font-bold tracking-[0.2em] mt-2">Verified {new Date().toLocaleTimeString()}</p>
                  </div>
                  <div className="bg-red-500/5 border border-red-500/20 px-4 py-3 rounded-2xl text-center min-w-[80px]">
                    <div className="text-red-500 text-[10px] font-black tracking-widest">ISSUES</div>
                    <div className="text-2xl font-black text-red-500">{results.discrepancies.length}</div>
                  </div>
                </div>
                <div className="p-10 space-y-10">
                  <div className="p-6 bg-blue-500/5 rounded-3xl border border-blue-500/20 flex gap-5">
                    <p className="text-sm text-blue-100/90 font-medium leading-relaxed italic">{results.summary}</p>
                  </div>
                  
                  {/* Detailed Issues Sections */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-black text-red-500 uppercase tracking-[0.2em]">Discrepancies</h4>
                      <div className="space-y-2">
                        {results.discrepancies.map((item, i) => (
                          <div key={i} className="text-[11px] text-slate-300 bg-slate-950 p-4 rounded-2xl border border-slate-800 leading-relaxed font-medium">
                            {item}
                          </div>
                        ))}
                        {results.discrepancies.length === 0 && <p className="text-[10px] text-slate-600 italic">No discrepancies found.</p>}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">Terminology Issues</h4>
                      <div className="space-y-2">
                        {results.terminologyIssues.map((item, i) => (
                          <div key={i} className="text-[11px] text-slate-300 bg-slate-950 p-4 rounded-2xl border border-slate-800 leading-relaxed font-medium">
                            {item}
                          </div>
                        ))}
                        {results.terminologyIssues.length === 0 && <p className="text-[10px] text-slate-600 italic">No terminology violations.</p>}
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-800">
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Inventory & Sorting Highlights</h4>
                    <div className="flex flex-wrap gap-4">
                      {results.missingOrExtra.map((item, i) => (
                        <span key={i} className="px-3 py-1.5 bg-slate-800 text-slate-400 text-[10px] font-bold rounded-lg border border-slate-700">
                          {item}
                        </span>
                      ))}
                      {results.missingOrExtra.length === 0 && <p className="text-[10px] text-slate-600 italic">Sync complete.</p>}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full bg-slate-900/50 border-2 border-dashed border-slate-800 rounded-[3rem] flex flex-col items-center justify-center p-16 text-center group hover:bg-slate-900/80 transition-all">
              <div className="bg-slate-800 p-10 rounded-[2.5rem] mb-8 shadow-2xl border border-slate-700 group-hover:scale-110 transition-transform">
                <svg className="w-20 h-20 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
              </div>
              <h4 className="text-2xl font-black text-slate-500 uppercase tracking-widest">Awaiting Analysis</h4>
              <p className="text-sm text-slate-600 max-w-sm mt-4 italic">Upload reference asset and links to begin.</p>
            </div>
          )}
        </div>
      </div>
      
      {error && (
        <div className="bg-red-950/40 border border-red-500/30 p-8 rounded-[2.5rem] flex items-center gap-6 text-red-200 shadow-2xl animate-shake">
          <div className="bg-red-500/20 p-3 rounded-2xl text-red-500 border border-red-500/20">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <div>
             <p className="font-black text-xl tracking-tight">Audit Failed</p>
             <p className="text-sm opacity-60 mt-1 font-medium italic">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default QualityAuditor;
