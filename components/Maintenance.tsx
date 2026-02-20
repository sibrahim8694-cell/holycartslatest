
import React, { useState } from 'react';
import { db } from '../mockDb';
import { MaintenanceRecord, Cart, User } from '../types';

interface Props {
  currentUser: User;
}

const Maintenance: React.FC<Props> = ({ currentUser }) => {
  const [records, setRecords] = useState<MaintenanceRecord[]>(db.getMaintenance());
  const [carts] = useState<Cart[]>(db.getCarts());
  const [showAddModal, setShowAddModal] = useState(false);
  const [editRecord, setEditRecord] = useState<MaintenanceRecord | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [completeConfirmRecord, setCompleteConfirmRecord] = useState<MaintenanceRecord | null>(null);
  const [delPassword, setDelPassword] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [cartId, setCartId] = useState<number>(0);
  const [type, setType] = useState('صيانة دورية');
  const [desc, setDesc] = useState('');
  const [cost, setCost] = useState(0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (editRecord) {
      db.updateMaintenance(editRecord.id, { type, description: desc, cost });
    } else if (cartId) {
      db.addMaintenance(cartId, type, desc, cost);
    }
    setRecords([...db.getMaintenance()]);
    setShowAddModal(false);
    resetForm();
  };

  const resetForm = () => {
    setCartId(0);
    setType('صيانة دورية');
    setDesc('');
    setCost(0);
    setEditRecord(null);
  };

  const handleEditClick = (record: MaintenanceRecord) => {
    setEditRecord(record);
    setCartId(record.cart_id);
    setType(record.type);
    setDesc(record.description);
    setCost(record.cost);
    setShowAddModal(true);
  };

  const confirmDelete = () => {
    const settings = db.getSettings();
    if (settings.deletionPassword && delPassword !== settings.deletionPassword) {
      alert("⚠️ كلمة سر الحذف غير صحيحة!");
      return;
    }
    if (deleteConfirmId !== null) {
      db.deleteMaintenance(deleteConfirmId);
      setRecords([...db.getMaintenance()]);
      setDeleteConfirmId(null);
      setDelPassword('');
    }
  };

  const handleCompleteMaintenance = () => {
    if (completeConfirmRecord) {
      db.completeMaintenance(completeConfirmRecord.id);
      setRecords([...db.getMaintenance()]);
      const serial = completeConfirmRecord.serial_number;
      setCompleteConfirmRecord(null);
      
      // إشعار نجاح احترافي
      const toast = document.createElement('div');
      toast.className = 'fixed top-10 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black shadow-2xl z-[1000] animate-in slide-in-from-top-4 flex items-center gap-3';
      toast.innerHTML = `<span>✅</span> تم إتمام صيانة العربة (${serial}) بنجاح وإعادتها للخدمة`;
      document.body.appendChild(toast);
      setTimeout(() => {
        toast.classList.add('animate-out', 'fade-out', 'slide-out-to-top-4');
        setTimeout(() => toast.remove(), 500);
      }, 3000);
    }
  };

  const filteredRecords = records.filter(r => 
    r.serial_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">إدارة الصيانة والورشة</h2>
          <p className="text-slate-500 font-medium italic">متابعة العربات تحت الإصلاح وتحديث حالتها التشغيلية</p>
        </div>
        {currentUser.canEdit && (
          <button onClick={() => { resetForm(); setShowAddModal(true); }} className="w-full sm:w-auto bg-amber-500 text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-amber-900/20 active:scale-95 transition-all">🔧 إدراج للصيانة</button>
        )}
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex items-center gap-4">
          <span className="text-slate-400">🔍</span>
          <input 
            type="text" 
            placeholder="البحث برقم العربة..." 
            className="bg-transparent border-none focus:ring-0 text-sm font-bold w-full outline-none placeholder:text-slate-300" 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
          />
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-right min-w-[700px]">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="p-5">التاريخ</th>
                <th className="p-5">رقم العربة</th>
                <th className="p-5">نوع العملية</th>
                <th className="p-5">التكلفة</th>
                <th className="p-5">الحالة التنفيذية</th>
                <th className="p-5 text-center">العمليات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-bold text-slate-700">
              {filteredRecords.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="p-5 text-slate-500">{new Date(r.entry_date).toLocaleDateString('ar-SA')}</td>
                  <td className="p-5 font-black text-slate-800 group-hover:text-indigo-600 transition-colors">{r.serial_number}</td>
                  <td className="p-5">{r.type}</td>
                  <td className="p-5 text-emerald-600 font-black">{r.cost} ر.س</td>
                  <td className="p-5">
                    <span className={`px-3 py-1 rounded-xl text-[10px] font-black border ${
                      r.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                    }`}>
                      {r.status === 'completed' ? 'تم الإصلاح ✅' : 'قيد الصيانة 🛠️'}
                    </span>
                  </td>
                  <td className="p-5">
                    <div className="flex justify-center gap-2">
                      {currentUser.canEdit && r.status !== 'completed' && (
                        <>
                          <button 
                            onClick={() => setCompleteConfirmRecord(r)}
                            className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-[10px] font-black shadow-lg shadow-emerald-900/10 hover:bg-emerald-700 transition-all active:scale-95 flex items-center gap-2"
                          >
                            <span>✅</span> إتمام العملية
                          </button>
                          <button 
                            onClick={() => handleEditClick(r)}
                            className="p-3 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-xl transition-all flex items-center gap-2 px-4"
                            title="تعديل البيانات"
                          >
                            <span>✏️</span> تعديل
                          </button>
                        </>
                      )}
                      {currentUser.canDelete && (
                        <button onClick={() => setDeleteConfirmId(r.id)} className="p-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-all font-bold" title="حذف السجل">🗑️</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-20 text-center text-slate-300 font-bold italic">لا توجد سجلات صيانة حالية</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* نافذة إضافة/تعديل */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-10 shadow-2xl animate-in zoom-in-95 duration-300">
            <h3 className="text-2xl font-black mb-6 text-slate-800 flex items-center gap-3">
              <span className="p-2 bg-amber-50 rounded-xl">🛠️</span>
              {editRecord ? 'تعديل سجل صيانة' : 'إدراج صيانة'}
            </h3>
            <form onSubmit={handleAdd} className="space-y-6">
              {!editRecord && (
                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">اختيار العربة</label>
                  <select required value={cartId} onChange={(e) => setCartId(Number(e.target.value))} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-amber-500 transition-all">
                    <option value={0}>--- اختر العربة ---</option>
                    {carts.filter(c => c.status !== 'needs_maintenance').map(c => <option key={c.id} value={c.id}>{c.serial_number}</option>)}
                  </select>
                </div>
              )}
              {editRecord && (
                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">رقم العربة</label>
                  <input type="text" readOnly value={editRecord.serial_number} className="w-full px-5 py-4 bg-slate-100 border-2 border-slate-200 rounded-2xl font-black opacity-70 cursor-not-allowed" />
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">نوع الإصلاح</label>
                <select value={type} onChange={(e) => setType(e.target.value)} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-amber-500 transition-all">
                  <option>صيانة دورية</option>
                  <option>إصلاح هيكل</option>
                  <option>تغيير كفرات</option>
                  <option>أعمال تنجيد</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">التكلفة (ر.س)</label>
                <input type="number" required value={cost} onChange={(e) => setCost(Number(e.target.value))} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-black outline-none focus:border-amber-500 transition-all" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">وصف العطل</label>
                <textarea value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-amber-500 transition-all h-24 resize-none" placeholder="أدخل تفاصيل العطل..." />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="submit" className="flex-1 bg-amber-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-amber-900/20 active:scale-95 transition-all">
                  {editRecord ? 'حفظ التعديلات' : 'تأكيد الإدراج'}
                </button>
                <button type="button" onClick={() => setShowAddModal(false)} className="px-8 bg-slate-100 text-slate-500 font-bold rounded-2xl hover:bg-slate-200 transition-all">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* نافذة تأكيد الإتمام الاحترافية */}
      {completeConfirmRecord && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm p-10 text-center shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">✅</div>
            <h3 className="text-xl font-black text-slate-800 mb-2">تأكيد جاهزية العربة</h3>
            <p className="text-slate-500 text-sm font-medium mb-8 leading-relaxed">
              هل أنت متأكد من اكتمال صيانة العربة رقم <span className="text-slate-800 font-black">({completeConfirmRecord.serial_number})</span>؟ 
              سيتم إعادتها فوراً إلى قائمة العربات السليمة المتاحة للخدمة.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={handleCompleteMaintenance} 
                className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-emerald-900/20 active:scale-95 transition-all"
              >
                تأكيد الإتمام والتشغيل
              </button>
              <button 
                onClick={() => setCompleteConfirmRecord(null)} 
                className="w-full bg-slate-100 text-slate-500 font-bold py-4 rounded-2xl hover:bg-slate-200 transition-all"
              >
                تراجع
              </button>
            </div>
          </div>
        </div>
      )}

      {/* نافذة حذف */}
      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm p-10 text-center shadow-2xl space-y-4">
            <h3 className="text-xl font-black text-slate-800">حذف سجل الصيانة</h3>
            <p className="text-slate-500 text-sm font-medium">أدخل كلمة سر الحذف للتأكيد النهائي</p>
            <input 
              type="password" 
              value={delPassword}
              onChange={(e) => setDelPassword(e.target.value)}
              className="w-full px-5 py-4 bg-rose-50 border-2 border-rose-100 rounded-2xl text-center font-black outline-none focus:border-rose-500"
            />
            <div className="flex gap-4">
              <button onClick={confirmDelete} className="flex-1 bg-rose-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-rose-900/20 active:scale-95">تأكيد الحذف</button>
              <button onClick={() => { setDeleteConfirmId(null); setDelPassword(''); }} className="flex-1 bg-slate-100 text-slate-500 font-bold py-4 rounded-2xl">تراجع</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Maintenance;
