
import React, { useState } from 'react';
import { db } from '../mockDb';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    setTimeout(() => {
      const users = db.getUsers();
      const user = users.find(u => 
        u.username.trim().toLowerCase() === username.trim().toLowerCase() && 
        u.password === password
      );
      
      if (user) {
        onLogin(user);
      } else {
        setError('خطأ في اسم المستخدم أو كلمة المرور. يرجى مراجعة الإدارة.');
        setIsLoading(false);
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-500">
        <div className="bg-emerald-600 p-10 text-center text-white relative">
          <div className="text-6xl mb-4 drop-shadow-md">🕋</div>
          <h1 className="text-2xl font-black">دخول النظام</h1>
          <p className="text-emerald-100/70 text-sm mt-2 font-medium">نظام إدارة العربات - الحرم المكي</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-10 space-y-6">
          {error && (
            <div className="bg-rose-50 text-rose-600 p-4 rounded-2xl text-xs font-bold border border-rose-100 flex items-center gap-2 animate-bounce">
              <span>⚠️</span> {error}
            </div>
          )}
          
          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mr-1">اسم المستخدم</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">👤</span>
              <input 
                type="text" 
                required
                disabled={isLoading}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-emerald-500 focus:bg-white transition-all font-bold"
                placeholder="Username"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mr-1">كلمة المرور</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">🔑</span>
              <input 
                type="password" 
                required
                disabled={isLoading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-emerald-500 focus:bg-white transition-all font-bold"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className={`w-full font-black py-5 rounded-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 ${
              isLoading ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-900/20'
            }`}
          >
            {isLoading ? 'جاري التحقق...' : 'دخول النظام الآمن'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
