
import React, { useState, useEffect } from 'react';
import { SystemStats, ActivityLog, User } from '../types';

interface SystemDashboardProps {
  stats: SystemStats;
  logs: ActivityLog[];
}

const SystemDashboard: React.FC<SystemDashboardProps> = ({ stats, logs }) => {
  const [registeredUsers, setRegisteredUsers] = useState<User[]>([]);

  useEffect(() => {
    const users = JSON.parse(localStorage.getItem('elmenus_users') || '[]');
    setRegisteredUsers(users);
  }, []);

  const metricCards = [
    { label: 'Extraction Tasks', value: stats.extractions, trend: 'Active Now', color: 'text-blue-500', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
    { label: 'Audit Tasks', value: stats.audits, trend: 'Automated', color: 'text-indigo-500', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
    { label: 'Registered Staff', value: registeredUsers.length, trend: 'Permanent', color: 'text-emerald-500', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197' },
    { label: 'System Status', value: 'Stable', trend: 'V2.6', color: 'text-amber-500', icon: 'M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z' },
  ];

  return (
    <div className="space-y-10 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900/30 p-8 rounded-[3rem] border border-slate-800">
        <div>
          <h2 className="text-4xl font-black text-white tracking-tight">System Oversight</h2>
          <p className="text-slate-500 text-sm mt-2 font-medium">Monitoring live Content Ops for the elmenus network.</p>
        </div>
        <div className="flex items-center gap-4 bg-black/40 px-6 py-4 rounded-3xl border border-slate-800 shadow-inner">
          <div className="flex flex-col items-end">
             <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500">Network Status</p>
             <p className="text-white font-bold text-xs">ONLINE & SECURE</p>
          </div>
          <span className="flex h-4 w-4 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricCards.map((card, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] shadow-xl hover:border-blue-500/30 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 blur-[60px] group-hover:bg-blue-600/15 transition-colors"></div>
            <div className="flex justify-between items-start mb-6">
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-hover:text-slate-400 relative z-10">{card.label}</p>
               <svg className={`w-5 h-5 ${card.color}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={card.icon} /></svg>
            </div>
            <div className="flex items-end justify-between relative z-10">
              <h3 className={`text-4xl font-black tracking-tighter ${card.color}`}>{card.value}</h3>
              <span className="text-[9px] font-black text-slate-500 bg-black/40 px-3 py-1.5 rounded-xl border border-slate-800 uppercase tracking-widest">{card.trend}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-slate-900 rounded-[3rem] border border-slate-800 overflow-hidden shadow-2xl flex flex-col">
          <div className="p-10 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black text-white">Registered Personnel</h3>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-1">Authorized Access Log</p>
            </div>
            <span className="bg-blue-600/10 text-blue-500 text-[10px] font-black px-4 py-2 rounded-xl border border-blue-500/20">{registeredUsers.length} MEMBERS</span>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-slate-950/30 text-slate-500 uppercase font-black tracking-widest border-b border-slate-800">
                <tr>
                  <th className="px-10 py-6">Operator</th>
                  <th className="px-10 py-6">Security Clearance</th>
                  <th className="px-10 py-6">Last Session</th>
                  <th className="px-10 py-6">Network status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {registeredUsers.length === 0 ? (
                   <tr><td colSpan={4} className="px-10 py-20 text-center text-slate-600 font-bold uppercase tracking-widest italic">No operators identified in registry.</td></tr>
                ) : registeredUsers.map((user, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400 font-black border border-slate-700 group-hover:bg-blue-600 transition-colors group-hover:text-white">
                          {user.name?.[0] || 'U'}
                        </div>
                        <div>
                          <p className="text-white font-bold text-sm">{user.name || 'Unknown Op'}</p>
                          <p className="text-[10px] text-slate-500 lowercase font-medium">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <span className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest ${user.role === 'admin' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]' : 'bg-blue-500/10 text-blue-500 border border-blue-500/20'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-10 py-6 text-slate-400 font-medium italic">{user.lastActive || 'N/A'}</td>
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-2.5">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-slate-900 rounded-[3rem] border border-slate-800 p-10 shadow-2xl flex flex-col h-full">
          <div className="flex items-center justify-between mb-10">
            <div>
               <h3 className="text-xl font-black text-white">Live Audit Log</h3>
               <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">Real-time Feed</p>
            </div>
            <div className="bg-blue-600/10 p-3 rounded-2xl border border-blue-600/20"><svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
          </div>
          <div className="space-y-8 flex-1 max-h-[500px] overflow-y-auto pr-4 scrollbar-hide">
            {logs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-20 opacity-20">
                 <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                 <p className="text-sm font-black uppercase tracking-widest">No Activity Records</p>
              </div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="flex gap-5 group relative">
                  <div className="flex flex-col items-center">
                     <div className="w-2.5 h-2.5 rounded-full bg-blue-600 border-4 border-slate-950 z-10 group-hover:scale-125 transition-transform"></div>
                     <div className="w-px h-full bg-slate-800 group-last:bg-transparent mt-1"></div>
                  </div>
                  <div className="pb-8">
                    <div className="flex items-center gap-3 mb-2">
                       <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{log.time}</span>
                       <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
                       <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">{log.user}</span>
                    </div>
                    <p className="text-[13px] text-white font-semibold leading-tight mb-2">{log.action}</p>
                    <div className="bg-black/30 px-3 py-1.5 rounded-lg border border-slate-800/50 inline-block">
                       <p className="text-[10px] text-slate-600 font-bold uppercase tracking-tight">Target: {log.target}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          <button className="w-full mt-10 py-5 bg-white text-black font-black text-[11px] uppercase tracking-[0.3em] rounded-3xl shadow-2xl hover:bg-slate-200 transition-all active:scale-95 group">
             Generate Final Report
             <svg className="w-4 h-4 inline-block ml-3 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SystemDashboard;
