
import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { User } from '../types';

interface AuthProps {
  onLogin: (user: User) => void;
}

const ADMIN_EMAIL = 'abdohussein1712@gmail.com';
const ADMIN_PASSWORD = 'Abdo1712'; 
const STAFF_ACCESS_KEY = 'elmenus2026'; 

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isOn, setIsOn] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const cordRef = useRef<any>(null);
  const clickSound = useRef(new Audio('https://assets.mixkit.io/active_storage/sfx/2571/2571-preview.mp3'));

  useEffect(() => {
    document.body.setAttribute('data-on', String(isOn));
    document.documentElement.style.setProperty('--on', isOn ? '1' : '0');
  }, [isOn]);

  const toggleLamp = () => {
    setIsOn(!isOn);
    clickSound.current.currentTime = 0;
    clickSound.current.play().catch(() => {});
    if (cordRef.current) {
      gsap.to(cordRef.current, { y: 25, duration: 0.1, yoyo: true, repeat: 1 });
    }
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();
    const isLoggingAsAdmin = cleanEmail === ADMIN_EMAIL.toLowerCase();
    
    // Auth Logic
    if (isLoggingAsAdmin) {
      if (cleanPassword !== ADMIN_PASSWORD) {
        setError('Invalid Admin Password. Please verify your credentials.');
        return;
      }
    } else {
      if (cleanPassword !== STAFF_ACCESS_KEY) {
        setError('Invalid Access Key. Use the authorized staff code.');
        return;
      }
    }

    const role = isLoggingAsAdmin ? 'admin' : 'editor';
    const userData: User = { 
      email: cleanEmail, 
      role, 
      name: name.trim() || (cleanEmail.split('@')[0]),
      lastActive: new Date().toLocaleTimeString('en-US') 
    };

    // Persistence
    const users = JSON.parse(localStorage.getItem('elmenus_users') || '[]');
    const existingUser = users.find((u: any) => u.email.toLowerCase() === cleanEmail);
    
    if (isSignUp) {
      if (existingUser) {
        setError('Account already exists. Please log in.');
        return;
      }
      users.push(userData);
      localStorage.setItem('elmenus_users', JSON.stringify(users));
    } else {
      if (!existingUser && !isLoggingAsAdmin) {
        setError('Account not found. Please register first.');
        return;
      }
    }

    onLogin(userData);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0a0c10]">
      {/* Interaction Cord */}
      <div ref={cordRef} onClick={toggleLamp} className="lamp-container group">
        <div className="lamp-cord group-hover:bg-blue-400 transition-colors shadow-[0_0_20px_rgba(59,130,246,0.5)]"></div>
      </div>

      <div className="spotlight"></div>
      <div className="auth-glow"></div>

      <div className={`relative z-20 w-full max-w-md p-6 transition-all duration-1000 ease-out ${isOn ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-10 scale-95 pointer-events-none'}`}>
        <div className="bg-slate-900/80 backdrop-blur-3xl border border-slate-800 rounded-[3rem] p-10 shadow-[0_0_100px_rgba(0,0,0,0.8)] relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50"></div>
          
          <div className="text-center mb-10">
            <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-blue-900/40 transform group-hover:rotate-6 transition-transform">
               <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-4.514A9.01 9.01 0 0012 2c4.97 0 9 4.03 9 9s-4.03 9-9 9a8.959 8.959 0 01-4.5-1.213" /></svg>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight uppercase mb-2">
              {isSignUp ? 'Staff Registration' : 'Operations Portal'}
            </h2>
            <p className="text-slate-500 text-[9px] font-black tracking-[0.3em] uppercase">Security Level: Authorized Only</p>
          </div>

          <form onSubmit={handleAuth} className="space-y-6">
            {isSignUp && (
              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-black/50 border border-slate-800 rounded-2xl px-5 py-4 text-sm text-white focus:ring-1 focus:ring-blue-600 outline-none border-transparent transition-all" placeholder="Enter Full Name" />
              </div>
            )}
            <div className="space-y-2">
              <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Operational Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-black/50 border border-slate-800 rounded-2xl px-5 py-4 text-sm text-white focus:ring-1 focus:ring-blue-600 outline-none border-transparent transition-all" placeholder="example@elmenus.com" />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Password / Access Key</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-black/50 border border-slate-800 rounded-2xl px-5 py-4 text-sm text-white focus:ring-1 focus:ring-blue-600 outline-none border-transparent transition-all" placeholder="••••••••" />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl animate-shake">
                <p className="text-[11px] text-red-500 font-bold text-center">{error}</p>
              </div>
            )}

            <button type="submit" className="w-full py-5 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl shadow-xl shadow-blue-900/30 transition-all active:scale-[0.98] uppercase tracking-widest text-xs">
              {isSignUp ? 'Create Account' : 'Authenticate'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button onClick={() => { setIsSignUp(!isSignUp); setError(''); }} className="text-[10px] font-black text-slate-500 hover:text-blue-400 uppercase tracking-widest transition-colors">
              {isSignUp ? 'Existing user? Log in here' : 'New employee? Request access'}
            </button>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-800 text-center">
            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest leading-relaxed">
              Internal Content Operations Protocol<br/>
              Platform Version 2.6.0 "Live"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
