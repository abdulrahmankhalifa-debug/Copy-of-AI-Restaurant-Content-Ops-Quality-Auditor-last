
import React, { useState, useEffect } from 'react';
import { AppTab, User, MenuItem, ActivityLog, SystemStats } from './types';
import DataProcessor from './components/DataProcessor';
import QualityAuditor from './components/QualityAuditor';
import SystemDashboard from './components/SystemDashboard';
import Auth from './components/Auth';
import AdminChatbot from './components/AdminChatbot';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.Processor);
  const [menuData, setMenuData] = useState<MenuItem[]>([]);
  
  // Persisted state
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [stats, setStats] = useState<SystemStats>({ extractions: 0, audits: 0, usersCount: 0 });

  useEffect(() => {
    // Load persisted session data
    const savedLogs = localStorage.getItem('elmenus_logs');
    const savedStats = localStorage.getItem('elmenus_stats');
    const users = JSON.parse(localStorage.getItem('elmenus_users') || '[]');
    
    if (savedLogs) setLogs(JSON.parse(savedLogs));
    if (savedStats) setStats({ ...JSON.parse(savedStats), usersCount: users.length });
    else setStats(prev => ({ ...prev, usersCount: users.length }));
  }, []);

  // Save stats and logs whenever they change
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('elmenus_logs', JSON.stringify(logs));
      localStorage.setItem('elmenus_stats', JSON.stringify(stats));
    }
  }, [logs, stats, currentUser]);

  const addLog = (action: string, target: string) => {
    const newLog: ActivityLog = {
      id: Math.random().toString(36).substr(2, 9),
      user: currentUser?.name || 'Unknown',
      action,
      target,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50)); // Keep last 50 for a real feel
  };

  const handleExtractionSuccess = (data: MenuItem[]) => {
    setMenuData(data);
    setStats(prev => ({ ...prev, extractions: prev.extractions + 1 }));
    addLog('Bulk Extraction Executed', `${data.length} Items Sync`);
  };

  const handleAuditStart = () => {
    setStats(prev => ({ ...prev, audits: prev.audits + 1 }));
    addLog('Quality Audit Initiated', 'Channel Verification');
  };

  if (!currentUser) {
    return <Auth onLogin={(user) => setCurrentUser(user)} />;
  }

  const isAdmin = currentUser.role === 'admin';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-500/30">
      <header className="bg-slate-900/50 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-900/20">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black tracking-tight text-white uppercase">elmenus Ops</h1>
                {isAdmin && <span className="bg-amber-500/10 text-amber-500 text-[8px] font-black px-1.5 py-0.5 rounded-md border border-amber-500/20 uppercase tracking-widest">Admin</span>}
              </div>
              <p className="text-[10px] text-blue-400 font-black tracking-[0.2em] uppercase">Control Center v2.5</p>
            </div>
          </div>
          
          <div className="flex items-center gap-8">
            <nav className="flex bg-slate-800/50 p-1 rounded-2xl border border-slate-700/50">
              <button onClick={() => setActiveTab(AppTab.Processor)} className={`px-6 py-2.5 text-xs font-black rounded-xl transition-all uppercase tracking-widest ${activeTab === AppTab.Processor ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/40' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'}`}>Processor</button>
              <button onClick={() => setActiveTab(AppTab.Auditor)} className={`px-6 py-2.5 text-xs font-black rounded-xl transition-all uppercase tracking-widest ${activeTab === AppTab.Auditor ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/40' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'}`}>Auditor</button>
              {isAdmin && (
                <button onClick={() => setActiveTab(AppTab.Dashboard)} className={`px-6 py-2.5 text-xs font-black rounded-xl transition-all uppercase tracking-widest flex items-center gap-2 ${activeTab === AppTab.Dashboard ? 'bg-amber-600 text-white shadow-xl shadow-amber-900/40' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'}`}>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                  Dashboard
                </button>
              )}
            </nav>

            <button onClick={() => setCurrentUser(null)} className="group flex items-center gap-2 text-slate-500 hover:text-red-400 transition-all p-2 bg-slate-900/50 border border-slate-800 rounded-xl">
              <span className="text-[9px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Exit</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative pb-24">
        <div className="transition-all duration-500">
          {activeTab === AppTab.Processor && (
            <div className="animate-fadeIn">
              <DataProcessor isAdmin={isAdmin} data={menuData} setData={handleExtractionSuccess} />
            </div>
          )}
          {activeTab === AppTab.Auditor && (
            <div className="animate-fadeIn">
              <QualityAuditor onAuditStart={handleAuditStart} />
            </div>
          )}
          {activeTab === AppTab.Dashboard && isAdmin && (
            <div className="animate-fadeIn">
              <SystemDashboard stats={stats} logs={logs} />
            </div>
          )}
        </div>
      </main>

      {isAdmin && <AdminChatbot currentData={menuData} onApplyChanges={(d) => { setMenuData(d); addLog('AI Command Applied', 'Bulk Menu Update'); }} />}
      
      <footer className="mt-auto py-8 border-t border-slate-900 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 text-center text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
          &copy; {new Date().getFullYear()} elmenus Content Engine • Internal System Access Only
        </div>
      </footer>
    </div>
  );
};

export default App;
