
import React, { useState } from 'react';
import { db } from '../mockDb';
import { AppSettings, User } from '../types';

interface SettingsProps {
  onUpdateTitle: (title: string) => void;
  isAdmin: boolean;
}

const Settings: React.FC<SettingsProps> = ({ onUpdateTitle, isAdmin }) => {
  const [localSettings, setLocalSettings] = useState<AppSettings>(db.getSettings());
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const handleInputChange = (key: keyof AppSettings, value: any) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveSettings = () => {
    setIsSaving(true);
    try {
      db.updateSettings(localSettings);
      onUpdateTitle(localSettings.appName);
      setMessage({ type: 'success', text: 'تم حفظ الإعدادات بنجاح ✅' });
      setTimeout(() => setMessage(null), 3000);
    } catch (e) {
      setMessage({ type: 'error', text: 'فشل حفظ الإعدادات' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdatePassword = () => {
    const adminUser = db.getUsers().find(u => u.role === 'admin');
    if (!adminUser) return;

    if (adminUser.password !== oldPass) {
      setMessage({ type: 'error', text: 'كلمة المرور القديمة غير صحيحة ❌' });
      return;
    }

    if (newPass.length < 4) {
      setMessage({ type: 'error', text: 'كلمة المرور الجديدة قصيرة جداً' });
      return;
    }

    db.updateUser(adminUser.id, { password: newPass });
    setMessage({ type: 'success', text: 'تم تحديث كلمة المرور بنجاح ✅' });
    setOldPass('');
    setNewPass('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">الإعدادات والأمان</h2>
          <p className="text-slate-500 font-medium">تخصيص النظام وحماية الصلاحيات</p>
        </div>
      </div>

      {message && (
        <div className={`p-5 rounded-2xl font-bold flex items-center gap-3 animate-in slide-in-from-top-2 ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
        }`}>
          <span>{message.type === 'success' ? '✅' : '⚠️'}</span>
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* قسم كلمات المرور */}
        <div className="space-y-6">
          <section className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-3">
              <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl text-xl">🔐</span>
              كلمة مرور النظام
            </h3>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">كلمة المرور الحالية</label>
                <input 
                  type="password" 
                  value={oldPass}
                  onChange={(e) => setOldPass(e.target.value)}
                  placeholder="أدخل الحالية للمتابعة"
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-500 transition-all font-bold" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">كلمة المرور الجديدة</label>
                <input 
                  type="password" 
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="تعيين كلمة جديدة"
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-500 transition-all font-bold" 
                />
              </div>
              <button 
                onClick={handleUpdatePassword}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black hover:bg-slate-800 transition-all active:scale-95"
              >
                تحديث كلمة المرور
              </button>
            </div>
          </section>

          <section className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-3">
              <span className="p-2 bg-rose-50 text-rose-600 rounded-xl text-xl">🗑️</span>
              حماية الحذف
            </h3>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">كلمة سر تأكيد الحذف</label>
              <input 
                type="password" 
                value={localSettings.deletionPassword || ''} 
                onChange={(e) => handleInputChange('deletionPassword', e.target.value)}
                placeholder="كلمة تطلب عند حذف أي عنصر"
                className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-rose-500 transition-all font-bold" 
              />
              <p className="text-[10px] text-slate-400 p-2 italic leading-relaxed">تنبيه: سيطلبها النظام من أي مستخدم (حتى المدير) عند محاولة الحذف.</p>
            </div>
          </section>
        </div>

        {/* قسم بيانات المؤسسة */}
        <div className="space-y-6">
          <section className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-3">
              <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl text-xl">🏢</span>
              هوية النظام
            </h3>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">اسم البرنامج</label>
                <input 
                  type="text" 
                  value={localSettings.appName} 
                  onChange={(e) => handleInputChange('appName', e.target.value)}
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-emerald-500 transition-all font-bold" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">الجهة المشغلة</label>
                <input 
                  type="text" 
                  value={localSettings.companyName} 
                  onChange={(e) => handleInputChange('companyName', e.target.value)}
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-emerald-500 transition-all font-bold" 
                />
              </div>
            </div>
          </section>

          <section className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-3">
              <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl text-xl">☁️</span>
              إعدادات MEGA
            </h3>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">بريد MEGA السحابي</label>
              <input 
                type="email" 
                value={localSettings.megaEmail} 
                onChange={(e) => handleInputChange('megaEmail', e.target.value)}
                className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold" 
              />
            </div>
          </section>
        </div>
      </div>

      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-white/90 backdrop-blur-xl p-4 px-8 rounded-3xl border border-slate-200 shadow-2xl z-50">
        <button 
          onClick={handleSaveSettings}
          disabled={isSaving}
          className="bg-emerald-600 text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-emerald-900/20 active:scale-95 transition-all"
        >
          {isSaving ? 'جاري الحفظ...' : '💾 حفظ كافة التغييرات'}
        </button>
      </div>
    </div>
  );
};

export default Settings;
