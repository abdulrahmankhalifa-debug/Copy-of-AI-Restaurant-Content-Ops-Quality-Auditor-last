
import React, { useState, useRef } from 'react';
import { processMenuImage } from '../services/gemini';
import { MenuItem } from '../types';

interface DataProcessorProps {
  isAdmin?: boolean;
  data: MenuItem[];
  setData: (data: MenuItem[]) => void;
}

interface FileObject {
  file: File;
  preview: string;
}

const DataProcessor: React.FC<DataProcessorProps> = ({ isAdmin = false, data, setData }) => {
  const [files, setFiles] = useState<FileObject[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 0) {
      setError(null);
      
      const filePromises = selectedFiles.map(file => {
        return new Promise<FileObject>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve({
              file,
              preview: reader.result as string
            });
          };
          reader.readAsDataURL(file);
        });
      });

      Promise.all(filePromises).then(newFiles => {
        setFiles(prev => [...prev, ...newFiles]);
      });
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    if (files.length === 1) setData([]);
  };

  const handleProcess = async () => {
    if (files.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const payload = files.map(f => ({
        base64: f.preview.split(',')[1],
        mimeType: f.file.type
      }));
      
      const result = await processMenuImage(payload);
      setData(result);
    } catch (err) {
      setError("Extraction failed. Please check file clarity and formats.");
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    if (data.length === 0) return;
    const headers = ["category name", "item name en*", "item name ar*", "item description ar", "item description en", "size name en*", "size Price*"];
    const csvContent = [
      headers.join(","),
      ...data.map(item => [
        `"${item["category name"]}"`,
        `"${item["item name en*"]}"`,
        `"${item["item name ar*"]}"`,
        `"${item["item description ar"]}"`,
        `"${item["item description en"]}"`,
        `"${item["size name en*"] || "Regular"}"`,
        `"${item["size Price*"]}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `elmenus_export_${Date.now()}.csv`;
    link.click();
  };

  const updateItem = (index: number, field: keyof MenuItem, value: string) => {
    if (!isAdmin) return;
    const newData = [...data];
    newData[index] = { ...newData[index], [field]: value };
    setData(newData);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-800 overflow-hidden">
        <div className="p-8 md:p-12">
          <div className="flex flex-col lg:flex-row gap-12">
            <div className="flex-1 space-y-8">
              <div>
                <h2 className="text-3xl font-black text-white tracking-tight">Bulk Extraction & Cleaning</h2>
                <p className="text-slate-400 text-sm mt-2 font-medium">Supports multiple Images, PDFs, and Excel (.xlsx) files.</p>
              </div>
              
              <div 
                className={`group border-2 border-dashed rounded-[2.5rem] p-8 transition-all flex flex-col items-center justify-center min-h-[350px] ${
                  files.length > 0 ? 'border-blue-500/30 bg-blue-500/5' : 'border-slate-800 hover:border-blue-500/50 hover:bg-slate-800/50'
                }`}
              >
                {files.length > 0 ? (
                  <div className="w-full space-y-6">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {files.map((f, i) => (
                        <div key={i} className="relative group/item aspect-square bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
                          {f.file.type.includes('image') ? (
                            <img src={f.preview} alt="preview" className="w-full h-full object-cover opacity-80 group-hover/item:opacity-100 transition-opacity" />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                              <svg className="w-8 h-8 text-blue-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                              <p className="text-[8px] font-black uppercase text-slate-500 truncate w-full">{f.file.name}</p>
                            </div>
                          )}
                          <button 
                            onClick={() => removeFile(i)}
                            className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-opacity shadow-lg"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                        </div>
                      ))}
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="aspect-square rounded-2xl border-2 border-dashed border-slate-800 flex flex-col items-center justify-center hover:border-blue-500/50 hover:bg-blue-500/5 transition-all"
                      >
                        <svg className="w-6 h-6 text-slate-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                        <span className="text-[8px] font-black uppercase text-slate-600">Add More</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center cursor-pointer py-10" onClick={() => fileInputRef.current?.click()}>
                    <div className="bg-blue-600/10 p-6 rounded-[2rem] mb-6 group-hover:scale-110 transition-transform border border-blue-600/20 inline-block">
                      <svg className="w-12 h-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0l-4 4m4-4v12" /></svg>
                    </div>
                    <p className="text-white font-bold text-xl">Upload Menu Assets</p>
                    <p className="text-slate-500 text-sm mt-1">Images, PDFs, or Excel Sheets</p>
                  </div>
                )}
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,.pdf,.xlsx,.xls" multiple />
              </div>
              
              <button
                disabled={files.length === 0 || loading}
                onClick={handleProcess}
                className="w-full py-6 bg-blue-600 text-white font-black text-lg rounded-3xl hover:bg-blue-500 disabled:opacity-30 transition-all shadow-xl shadow-blue-900/30 flex items-center justify-center gap-4 active:scale-[0.97]"
              >
                {loading ? (
                  <div className="flex items-center gap-3">
                    <svg className="animate-spin h-6 w-6 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    <span className="tracking-widest uppercase text-sm">Processing Bulk Data...</span>
                  </div>
                ) : (
                  <>EXTRACT & CLEAN {files.length > 0 ? `${files.length} FILES` : 'ASSETS'}</>
                )}
              </button>
            </div>

            <div className="lg:w-96 space-y-6">
              <div className="bg-slate-950/50 rounded-[2.5rem] p-8 text-white shadow-inner border border-slate-800 relative overflow-hidden">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500 mb-8 border-b border-slate-800 pb-4">
                   Operational Logic
                </h3>
                <div className="space-y-6">
                  <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 group hover:border-blue-500/30 transition-all">
                    <p className="text-[10px] text-slate-500 font-bold uppercase mb-2">Supported Extensions</p>
                    <div className="flex flex-wrap gap-2">
                      {['JPG', 'PNG', 'PDF', 'XLSX'].map(ext => (
                        <span key={ext} className="text-[9px] font-black px-2 py-1 bg-slate-800 text-slate-400 rounded-md border border-slate-700">{ext}</span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800">
                    <p className="text-[10px] text-slate-500 font-bold uppercase mb-2">Authority Level</p>
                    <p className="text-xs text-blue-100 font-medium leading-relaxed italic">{isAdmin ? 'FULL ADMIN ACCESS: Inline editing enabled.' : 'Editor mode: Viewing only.'}</p>
                  </div>

                  <div className="p-4 bg-emerald-900/10 rounded-2xl border border-emerald-500/20">
                     <p className="text-[10px] text-emerald-500 font-black uppercase mb-1">Terminology Sync</p>
                     <p className="text-[10px] text-emerald-400 font-bold italic">Falafel Sync (Active)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {data.length > 0 && (
        <div className="bg-slate-900 rounded-[3rem] shadow-2xl border border-slate-800 overflow-hidden animate-slideUp">
          <div className="px-10 py-8 border-b border-slate-800 flex flex-col md:flex-row items-center justify-between bg-slate-800/20 gap-4">
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight">Sync Table</h2>
              <p className="text-[10px] text-slate-500 font-black uppercase mt-1 tracking-widest">{data.length} Validated Entries</p>
            </div>
            <button
              onClick={downloadCSV}
              className="px-8 py-4 bg-white text-black text-xs font-black rounded-2xl hover:bg-slate-200 transition-all flex items-center gap-3 shadow-xl uppercase tracking-widest active:scale-95"
            >
              Export Validated CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] text-left">
              <thead className="bg-slate-950 text-[10px] uppercase font-black tracking-widest text-slate-500 border-b border-slate-800">
                <tr>
                  <th className="px-8 py-6">Category</th>
                  <th className="px-8 py-6">Item (EN)</th>
                  <th className="px-8 py-6">Item (AR)</th>
                  <th className="px-8 py-6">Description (AR)</th>
                  <th className="px-8 py-6">Size</th>
                  <th className="px-8 py-6 text-right">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {data.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800 transition-colors group">
                    <td className="px-8 py-5">
                      {isAdmin ? (
                        <input 
                          value={item["category name"]}
                          onChange={(e) => updateItem(idx, "category name", e.target.value)}
                          className="bg-transparent border-none outline-none text-blue-400 font-black focus:ring-1 focus:ring-blue-500/50 rounded p-1 w-full"
                        />
                      ) : (
                        <span className="font-black text-slate-300">{item["category name"]}</span>
                      )}
                    </td>
                    <td className="px-8 py-5">
                       {isAdmin ? (
                        <input 
                          value={item["item name en*"]}
                          onChange={(e) => updateItem(idx, "item name en*", e.target.value)}
                          className="bg-transparent border-none outline-none text-white font-bold focus:ring-1 focus:ring-blue-500/50 rounded p-1 w-full"
                        />
                      ) : (
                        <span className="font-bold text-white">{item["item name en*"]}</span>
                      )}
                    </td>
                    <td className="px-8 py-5 text-right">
                       {isAdmin ? (
                        <input 
                          value={item["item name ar*"]}
                          onChange={(e) => updateItem(idx, "item name ar*", e.target.value)}
                          className="bg-transparent border-none outline-none text-white font-bold text-right focus:ring-1 focus:ring-blue-500/50 rounded p-1 w-full"
                        />
                      ) : (
                        <span className="font-bold text-white text-sm">{item["item name ar*"]}</span>
                      )}
                    </td>
                    <td className="px-8 py-5 text-right">
                       {isAdmin ? (
                        <input 
                          value={item["item description ar"]}
                          onChange={(e) => updateItem(idx, "item description ar", e.target.value)}
                          className="bg-transparent border-none outline-none text-slate-400 text-right focus:ring-1 focus:ring-blue-500/50 rounded p-1 w-full"
                        />
                      ) : (
                        <span className="text-slate-400 max-w-xs truncate text-[12px]">{item["item description ar"]}</span>
                      )}
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-lg font-black uppercase text-[9px] border ${item["size name en*"] === 'Regular' ? 'bg-slate-950 text-slate-500 border-slate-800' : 'bg-blue-900/40 text-blue-300 border-blue-500/30'}`}>
                        {item["size name en*"] || "Regular"}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right font-black text-emerald-400 text-sm">
                       {isAdmin ? (
                        <input 
                          value={item["size Price*"]}
                          onChange={(e) => updateItem(idx, "size Price*", e.target.value)}
                          className="bg-transparent border-none outline-none text-emerald-400 font-black text-right focus:ring-1 focus:ring-blue-500/50 rounded p-1 w-16"
                        />
                      ) : (
                        <span>{item["size Price*"]}</span>
                      )}
                      <span className="ml-1 text-[10px]">EGP</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-950/40 border border-red-500/30 p-8 rounded-[2.5rem] flex items-center gap-6 text-red-200 shadow-2xl animate-shake">
          <div className="bg-red-500/20 p-3 rounded-2xl text-red-500 border border-red-500/20">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <div>
             <p className="font-black text-xl tracking-tight">Sync Failure</p>
             <p className="text-sm opacity-60 mt-1 font-medium italic">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataProcessor;
