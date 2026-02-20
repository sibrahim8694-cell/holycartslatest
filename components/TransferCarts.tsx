
import React, { useState, useMemo } from 'react';
import { db } from '../mockDb';
import { Cart, Warehouse, User } from '../types';

interface TransferCartsProps {
  currentUser: User;
}

const TransferCarts: React.FC<TransferCartsProps> = ({ currentUser }) => {
  // استخدام useMemo لضمان عدم إعادة تحميل البيانات بشكل يسبب شاشة بيضاء
  const warehouses = useMemo(() => db.getWarehouses(), []);
  const [carts, setCarts] = useState<Cart[]>(db.getCarts());
  
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [targetWarehouse, setTargetWarehouse] = useState<number>(warehouses[0]?.id || 1);
  const [searchTerm, setSearchTerm] = useState('');
  
  // حقول النقل بالكمية والسريال
  const [quickSerial, setQuickSerial] = useState('');
  const [quickQuantity, setQuickQuantity] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  const filteredCarts = useMemo(() => 
    carts.filter(c => c.serial_number.toLowerCase().includes(searchTerm.toLowerCase())),
    [carts, searchTerm]
  );

  const handleQuickTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSerial) {
      alert("الرجاء إدخال رقم السريال أولاً");
      return;
    }
    
    setIsProcessing(true);
    
    // محاكاة النقل المباشر لضمان استجابة الواجهة
    setTimeout(() => {
      try {
        const movedCount = db.moveBySequence(quickSerial, quickQuantity, targetWarehouse, currentUser.name);
        if (movedCount > 0) {
          // تحديث البيانات محلياً فوراً
          setCarts([...db.getCarts()]);
          setQuickSerial('');
          setQuickQuantity(1);
          alert(`✅ تمت العملية بنجاح: تم نقل ${movedCount} عربة إلى المستودع المختار.`);
        } else {
          alert("❌ لم يتم العثور على عربات تبدأ بهذا الرقم.");
        }
      } catch (err) {
        console.error(err);
        alert("حدث خطأ أثناء النقل");
      } finally {
        setIsProcessing(false);
      }
    }, 500);
  };

  const handleManualBulkTransfer = () => {
    if (selectedIds.length === 0) return;
    setIsProcessing(true);
    setTimeout(() => {
      db.moveCartsBulk(selectedIds, targetWarehouse, currentUser.name);
      setCarts([...db.getCarts()]);
      setSelectedIds([]);
      setIsProcessing(false);
      alert("✅ تم نقل العربات المحددة بنجاح");
    }, 500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
             <span className="text-indigo-600 text-4xl">♿</span> نقل العربات المباشر
          </h2>
          <p className="text-slate-500 font-medium">نقل أسطول العربات بالسريال والكمية فورياً</p>
        </div>
      </div>

      {/* لوحة التحكم السريع - تصميم مطور */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/50">
        <form onSubmit={handleQuickTransfer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
           <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase mr-2 tracking-widest">السريال أو البادئة</label>
              <input 
                type="text" 
                placeholder="مثال: A-100" 
                value={quickSerial}
                onChange={(e) => setQuickSerial(e.target.value)}
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 outline-none focus:border-indigo-500 font-black text-lg transition-all"
              />
           </div>
           <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase mr-2 tracking-widest">الكمية المراد نقلها</label>
              <input 
                type="number" 
                min="1"
                value={quickQuantity}
                onChange={(e) => setQuickQuantity(Number(e.target.value))}
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 outline-none focus:border-indigo-500 font-black text-lg transition-all"
              />
           </div>
           <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase mr-2 tracking-widest">المستودع المستهدف</label>
              <select 
                value={targetWarehouse}
                onChange={(e) => setTargetWarehouse(Number(e.target.value))}
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 py-4 outline-none focus:border-indigo-500 font-bold transition-all"
              >
                {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
           </div>
           <button 
             type="submit"
             disabled={isProcessing}
             className={`w-full bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-lg shadow-lg shadow-indigo-900/20 active:scale-95 transition-all flex items-center justify-center gap-3 ${isProcessing ? 'opacity-50 cursor-wait' : 'hover:bg-indigo-700'}`}
           >
             {isProcessing ? 'جاري النقل...' : 'بدء النقل السريع'}
           </button>
        </form>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
           <div className="flex items-center gap-4 flex-1">
             <span className="text-xl">🔍</span>
             <input 
               type="text" 
               placeholder="ابحث برقم السريال للتحديد اليدوي..." 
               className="w-full bg-transparent border-none focus:ring-0 font-bold text-slate-800"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
           </div>
           {selectedIds.length > 0 && (
             <button 
               onClick={handleManualBulkTransfer}
               className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-black shadow-lg animate-in zoom-in-95 flex items-center gap-2"
             >
               <span>🔄</span> نقل المحدد ({selectedIds.length})
             </button>
           )}
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-right min-w-[600px]">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="p-6 w-16 text-center">
                  <input 
                    type="checkbox" 
                    className="w-5 h-5 accent-indigo-600 rounded"
                    checked={selectedIds.length === filteredCarts.length && filteredCarts.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedIds(filteredCarts.map(c => c.id));
                      else setSelectedIds([]);
                    }}
                  />
                </th>
                <th className="p-6">الرقم التسلسلي</th>
                <th className="p-6">الموقع الحالي</th>
                <th className="p-6">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCarts.map(cart => (
                <tr 
                  key={cart.id} 
                  onClick={() => {
                    const id = cart.id;
                    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
                  }}
                  className={`cursor-pointer transition-colors ${selectedIds.includes(cart.id) ? 'bg-indigo-50/50' : 'hover:bg-slate-50/30'}`}
                >
                  <td className="p-6 text-center">
                    <input 
                      type="checkbox" 
                      className="w-5 h-5 accent-indigo-600 rounded"
                      checked={selectedIds.includes(cart.id)}
                      readOnly
                    />
                  </td>
                  <td className="p-6 font-black text-slate-800">{cart.serial_number}</td>
                  <td className="p-6 text-slate-600 font-bold">
                    {warehouses.find(w => w.id === cart.warehouse_id)?.name || 'غير محدد'}
                  </td>
                  <td className="p-6">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black border ${
                      cart.status === 'sound' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'
                    }`}>
                      {cart.status === 'sound' ? 'سليمة' : 'صيانة'}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredCarts.length === 0 && (
                <tr>
                   <td colSpan={4} className="p-20 text-center text-slate-400 font-bold italic">لا توجد عربات مطابقة للبحث</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TransferCarts;
