
import React from 'react';
import { db } from '../mockDb';

const Reports: React.FC = () => {
  const carts = db.getCarts();
  const maintenance = db.getMaintenance();
  const warehouses = db.getWarehouses();
  const settings = db.getSettings();
  
  const stats = [
    { label: 'إجمالي العربات', value: carts.length, icon: '🦽' },
    { label: 'سليمة (في الخدمة)', value: carts.filter(c => c.status === 'sound').length, icon: '✅' },
    { label: 'عمليات صيانة مكتملة', value: maintenance.filter(m => m.status === 'completed').length, icon: '🔧' },
    { label: 'إجمالي التكاليف', value: maintenance.reduce((acc, curr) => acc + (curr.status === 'completed' ? curr.cost : 0), 0) + ' ر.س', icon: '💰' }
  ];

  // وظيفة الطباعة المباشرة لضمان الاستجابة
  const triggerPrint = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    window.print();
  };

  const handleExportExcel = () => {
    try {
      if (carts.length === 0) {
        alert("لا توجد بيانات لتصديرها حالياً.");
        return;
      }
      const headers = ['الرقم التسلسلي', 'الحالة الفنية', 'المستودع / الموقع', 'تاريخ آخر تحديث', 'ملاحظات'];
      const rows = carts.map(c => [
        c.serial_number,
        c.status === 'sound' ? 'سليمة' : c.status === 'needs_maintenance' ? 'تحتاج صيانة' : 'تالفة',
        warehouses.find(w => w.id === c.warehouse_id)?.name || 'غير محدد',
        new Date(c.last_updated).toLocaleString('ar-SA').replace(',', ''),
        (c.notes || '-').replace(',', ' ')
      ]);

      let csvContent = "\uFEFF"; 
      csvContent += "تقرير حالة العربات - " + settings.companyName + "\n";
      csvContent += headers.join(",") + "\n";
      rows.forEach(row => { csvContent += row.join(",") + "\n"; });

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `تقرير_العربات_${new Date().toLocaleDateString('ar-SA')}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      alert("حدث خطأ أثناء تصدير ملف الإكسل.");
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 max-w-full relative overflow-visible">
      
      {/* شريط الأزرار العلوي - تم استبدال onClick باستدعاء مباشر */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print-exclude relative z-[100]">
        <div className="w-full">
          <h2 className="text-xl md:text-2xl font-black text-slate-800">التقارير والإحصائيات</h2>
          <p className="text-xs md:text-sm text-slate-500 font-bold opacity-70">إصدار التقارير الرسمية وحفظها كملفات PDF</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full sm:w-auto shrink-0">
          {/* زر تصدير PDF */}
          <button 
            type="button"
            onClick={triggerPrint}
            className="clickable-print-btn flex-1 sm:flex-none bg-rose-600 text-white px-6 py-4 rounded-2xl text-sm font-black hover:bg-rose-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-rose-900/20 active:scale-95"
          >
            <span className="text-lg">📕</span> تصدير PDF
          </button>

          {/* زر طباعة التقرير */}
          <button 
            type="button"
            onClick={triggerPrint}
            className="clickable-print-btn flex-1 sm:flex-none bg-indigo-600 text-white px-6 py-4 rounded-2xl text-sm font-black hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-indigo-900/20 active:scale-95"
          >
            <span className="text-lg">🖨️</span> طباعة / معاينة
          </button>

          <button 
            type="button"
            onClick={handleExportExcel}
            className="clickable-print-btn flex-1 sm:flex-none bg-emerald-600 text-white px-6 py-4 rounded-2xl text-sm font-black hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-emerald-900/20 active:scale-95"
          >
            <span className="text-lg">📊</span> Excel
          </button>
        </div>
      </div>

      {/* منطقة التقرير - مصممة كأنه ورقة A4 */}
      <div id="printable-report" className="bg-white p-8 md:p-12 rounded-[2.5rem] border border-slate-200 shadow-xl print:shadow-none print:border-none print:p-0 print:m-0">
        
        {/* ترويسة التقرير الرسمية */}
        <div className="border-b-4 border-emerald-700 pb-8 mb-10 flex flex-col md:flex-row justify-between items-center gap-6">
           <div className="text-right flex-1 space-y-1">
             <h1 className="font-black text-2xl text-slate-900 tracking-tighter">{settings.companyName}</h1>
             <p className="text-sm font-bold text-emerald-700">الإدارة العامة للخدمات والنقل</p>
             <p className="text-[11px] text-slate-500 font-medium">قسم المتابعة الميدانية للعربات اليدوية</p>
           </div>
           <div className="flex flex-col items-center flex-1">
              <div className="text-7xl mb-2 drop-shadow-sm">🕋</div>
              <p className="text-xl font-black text-slate-800">تقرير الموقف التشغيلي</p>
           </div>
           <div className="text-left flex-1 space-y-1 font-bold">
              <p className="text-sm text-slate-800">التاريخ: {new Date().toLocaleDateString('ar-SA')}</p>
              <p className="text-sm text-slate-800">الحالة: معتمد رسمياً</p>
              <p className="text-[11px] text-slate-400">الرقم المرجعي: REP-{Date.now().toString().slice(-6)}</p>
           </div>
        </div>

        {/* ملخص الإحصائيات في التقرير */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {stats.map((s, i) => (
            <div key={i} className="bg-slate-50 p-4 rounded-3xl border border-slate-100 flex flex-col items-center justify-center text-center print:bg-white print:border-slate-200">
              <span className="text-2xl mb-2 print:hidden">{s.icon}</span>
              <p className="text-[10px] font-black text-slate-400 uppercase mb-1">{s.label}</p>
              <p className="text-xl font-black text-slate-900">{s.value}</p>
            </div>
          ))}
        </div>

        {/* تفاصيل المستودعات */}
        <div className="mb-10">
          <h3 className="text-lg font-black text-slate-800 mb-5 flex items-center gap-2">
            <span className="w-2 h-6 bg-indigo-600 rounded-full"></span>
            كفاءة المستودعات الحالية
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {warehouses.map(w => (
              <div key={w.id} className="p-5 border-2 border-slate-50 rounded-3xl print:border-slate-100 bg-white">
                <div className="flex justify-between items-end mb-2">
                  <span className="font-black text-slate-800 text-sm">{w.name}</span>
                  <span className="text-xs font-black text-indigo-600">{w.current_count} / {w.capacity}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500" style={{ width: `${Math.min((w.current_count/w.capacity)*100, 100)}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* جدول البيانات التفصيلي */}
        <div className="space-y-4">
          <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <span className="w-2 h-6 bg-rose-600 rounded-full"></span>
            قائمة العربات النشطة
          </h3>
          <div className="rounded-2xl border-2 border-slate-50 overflow-hidden print:border-slate-200">
            <table className="w-full text-right border-collapse">
              <thead className="bg-slate-900 text-white text-[11px] font-black uppercase print:bg-slate-100 print:text-slate-900">
                <tr>
                  <th className="p-4">الرقم التسلسلي</th>
                  <th className="p-4">الحالة</th>
                  <th className="p-4">الموقع الحالي</th>
                  <th className="p-4">آخر إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-[12px] font-bold">
                {carts.slice(0, 15).map((c) => (
                  <tr key={c.id}>
                    <td className="p-4 text-slate-900">{c.serial_number}</td>
                    <td className="p-4">
                      {c.status === 'sound' ? 'سليمة' : c.status === 'damaged' ? 'تالفة' : 'صيانة'}
                    </td>
                    <td className="p-4 text-slate-600">{warehouses.find(w => w.id === c.warehouse_id)?.name}</td>
                    <td className="p-4 text-slate-400">{new Date(c.last_updated).toLocaleDateString('ar-SA')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* تذييل الاعتماد الرسمي للطباعة */}
        <div className="hidden print:grid grid-cols-2 gap-24 mt-20 px-10">
           <div className="text-center border-t-2 border-slate-900 pt-5">
              <p className="font-black text-slate-900 text-lg mb-1">توقيع مدير العمليات</p>
              <p className="text-xs text-slate-400 italic">يُعتمد بعد التوقيع والختم</p>
           </div>
           <div className="text-center border-t-2 border-slate-900 pt-5">
              <p className="font-black text-slate-900 text-lg mb-1">الختم الرسمي</p>
           </div>
        </div>

        {/* ملاحظة تذييل الصفحة */}
        <div className="mt-12 text-center border-t border-slate-100 pt-6 print:mt-10">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            تم استخراج هذا التقرير آلياً بواسطة نظام إدارة العربات - {new Date().getFullYear()} م
          </p>
        </div>
      </div>
    </div>
  );
};

export default Reports;
