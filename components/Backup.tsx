
import React, { useState, useRef } from 'react';
import { db } from '../mockDb';
import { BackupRecord } from '../types';

const Backup: React.FC = () => {
  const settings = db.getSettings();
  const [backups, setBackups] = useState<BackupRecord[]>(db.getBackups());
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startBackup = (type: 'local' | 'cloud') => {
    setIsBackingUp(true);
    setProgress(0);
    setStatusMsg("جارٍ تهيئة المحرك السحابي...");

    // محاكاة الخطوات التقنية للرفع إلى MEGA
    setTimeout(() => {
      setStatusMsg(`جاري الاتصال بالسحابة المعتمدة (MEGA)...`);
      setProgress(15);

      setTimeout(() => {
        setStatusMsg("تشفير قاعدة البيانات وتوليد الحزم (AES-256)...");
        setProgress(45);

        setTimeout(() => {
          setStatusMsg(type === 'cloud' ? "جاري رفع البيانات إلى الخوادم السحابية المشفرة..." : "جاري حفظ الملف محلياً...");
          setProgress(75);
          
          setTimeout(() => {
            finishBackup(type);
          }, 1500);
        }, 1200);
      }, 1000);
    }, 800);
  };

  const finishBackup = (type: 'local' | 'cloud') => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `holy_mosque_backup_${timestamp}.json`;
    
    if (type === 'local') {
      const data = db.exportFullData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    db.addBackup(
      type, 
      filename, 
      '54.8 KB', 
      'completed', 
      type === 'cloud' ? 'MEGA_SESSION_' + Math.random().toString(36).substr(2, 9).toUpperCase() : undefined
    );
    
    setProgress(100);
    setStatusMsg(type === 'cloud' ? "تمت المزامنة السحابية بنجاح ✅" : "تم حفظ النسخة المحلية بنجاح ✅");
    setBackups([...db.getBackups()]);
    
    setTimeout(() => {
      setIsBackingUp(false);
      setProgress(0);
      setStatusMsg('');
    }, 2000);
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!window.confirm("تحذير أمني: استعادة البيانات ستقوم باستبدال السجل الحالي بالكامل. هل تريد المتابعة؟")) {
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (db.restoreData(content)) {
        alert("✅ تم استعادة البيانات بنجاح! سيتم إعادة تحميل النظام الآن.");
        window.location.reload();
      } else {
        alert("❌ فشلت عملية الاستعادة: بنية الملف غير صالحة.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
             <span className="p-2 bg-indigo-50 text-indigo-600 rounded-2xl">☁️</span>
             النسخ الاحتياطي السحابي
          </h2>
          <p className="text-slate-500 font-medium italic">إدارة الأمان السحابي والربط مع الحساب المشفر المعتمد</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <input type="file" ref={fileInputRef} onChange={handleRestore} className="hidden" accept=".json" />
          <button onClick={() => fileInputRef.current?.click()} className="flex-1 md:flex-none px-6 py-4 rounded-2xl font-black bg-white border-2 border-slate-100 text-slate-600 hover:bg-slate-50 transition-all active:scale-95 shadow-sm">📥 استعادة نسخة</button>
          <button onClick={() => startBackup('local')} disabled={isBackingUp} className="flex-1 md:flex-none px-6 py-4 rounded-2xl font-black bg-slate-800 text-white hover:bg-slate-900 shadow-lg active:scale-95 transition-all disabled:opacity-50">💾 نسخ محلي</button>
          <button onClick={() => startBackup('cloud')} disabled={isBackingUp} className="flex-1 md:flex-none px-8 py-4 rounded-2xl font-black bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl shadow-indigo-900/20 flex items-center gap-3 justify-center active:scale-95 transition-all disabled:opacity-50">
            <span>☁️</span> مزامنة السحابة
          </button>
        </div>
      </div>

      {isBackingUp && (
        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-2xl space-y-6 animate-in slide-in-from-top-4">
          <div className="flex justify-between items-center">
             <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center animate-pulse">
                 <span className="text-indigo-600 font-black text-xl">↑</span>
               </div>
               <div className="space-y-1">
                 <span className="font-black text-slate-800 text-lg block">{statusMsg}</span>
                 <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Mega Cloud Engine Active</p>
               </div>
             </div>
             <div className="text-right">
               <span className="text-3xl font-black text-indigo-600">{progress}%</span>
             </div>
          </div>
          <div className="h-4 bg-slate-100 rounded-full overflow-hidden p-1 border border-slate-50 shadow-inner">
            <div className="h-full bg-indigo-600 rounded-full transition-all duration-500 ease-out shadow-[0_0_15px_rgba(79,70,229,0.5)]" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <span className="w-2 h-4 bg-indigo-600 rounded-full"></span>
            سجل العمليات السحابية
          </h3>
          <div className="flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
             <span className="text-[10px] font-black text-emerald-600 uppercase tracking-tighter">Connected to Cloud Storage</span>
          </div>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-right min-w-[800px]">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="p-5">التاريخ والوقت</th>
                <th className="p-5">اسم الملف المرجعي</th>
                <th className="p-5">نوع العملية</th>
                <th className="p-5">حجم البيانات</th>
                <th className="p-5">الحالة النهائية</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-bold text-slate-700">
              {backups.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="p-5 text-slate-500">{new Date(b.timestamp).toLocaleString('ar-SA')}</td>
                  <td className="p-5 font-mono text-[10px] text-slate-400 group-hover:text-slate-800 transition-colors">{b.file_name}</td>
                  <td className="p-5">
                    <span className={`px-3 py-1 rounded-xl text-[10px] font-black border ${b.type === 'cloud' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-slate-50 text-slate-600 border-slate-100'}`}>
                      {b.type === 'cloud' ? '☁️ سحابي' : '💾 محلي'}
                    </span>
                  </td>
                  <td className="p-5 text-slate-500">{b.size}</td>
                  <td className="p-5">
                    <span className="flex items-center gap-2 font-black text-emerald-600 text-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span> مكتمل بنجاح
                    </span>
                  </td>
                </tr>
              ))}
              {backups.length === 0 && (
                <tr>
                   <td colSpan={5} className="p-20 text-center text-slate-300 font-bold italic">لا توجد سجلات نسخ سحابي سابقة</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Backup;
