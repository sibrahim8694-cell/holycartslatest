
import React, { useState } from 'react';
import { db } from '../mockDb';
import { Warehouse, User } from '../types';

interface Props {
  currentUser: User;
}

const WarehouseManagement: React.FC<Props> = ({ currentUser }) => {
  const [warehouses, setWarehouses] = useState<Warehouse[]>(db.getWarehouses());
  const [showAddModal, setShowAddModal] = useState(false);
  const [editWh, setEditWh] = useState<Warehouse | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [delPassword, setDelPassword] = useState('');
  
  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState(500);
  const [type, setType] = useState('main');
  const [description, setDescription] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (editWh) {
      db.updateWarehouse(editWh.id, { name, capacity, type, description });
      setEditWh(null);
    } else {
      db.addWarehouse({ name, capacity, type, description });
    }
    setWarehouses([...db.getWarehouses()]);
    setShowAddModal(false);
    resetForm();
  };

  const resetForm = () => {
    setName('');
    setCapacity(500);
    setDescription('');
    setType('main');
  };

  const confirmDelete = () => {
    const settings = db.getSettings();
    if (settings.deletionPassword && delPassword !== settings.deletionPassword) {
      alert("كلمة سر الحذف غير صحيحة!");
      return;
    }
    if (deleteConfirmId !== null) {
      const success = db.deleteWarehouse(deleteConfirmId);
      if (!success) {
        alert('لا يمكن حذف المستودع لأنه يحتوي على عربات.');
      } else {
        setWarehouses([...db.getWarehouses()]);
      }
      setDeleteConfirmId(null);
      setDelPassword('');
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 relative">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">إدارة المستودعات</h2>
        {currentUser.canEdit && (
          <button onClick={() => { setEditWh(null); resetForm(); setShowAddModal(true); }} className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg active:scale-95 transition-all">➕ إضافة مستودع</button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {warehouses.map(wh => (
          <div key={wh.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col h-full group transition-all duration-300 hover:border-emerald-200">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-2xl">🏢</div>
              <div className="flex gap-1">
                {currentUser.canEdit && (
                  <button onClick={() => { setEditWh(wh); setName(wh.name); setCapacity(wh.capacity); setType(wh.type); setDescription(wh.description); setShowAddModal(true); }} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg">✏️</button>
                )}
                {currentUser.canDelete && (
                  <button onClick={() => setDeleteConfirmId(wh.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg font-bold">🗑️</button>
                )}
              </div>
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-2">{wh.name}</h3>
            <div className="space-y-3 mb-4 bg-slate-50 p-3 rounded-2xl flex-1">
              <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-700">
                <span>السعة: {wh.capacity} عربة</span>
              </div>
              <div className="flex items-start gap-2 text-[11px] font-medium text-slate-500 italic">
                <span>{wh.description || 'لم يتم تحديد الموقع'}</span>
              </div>
            </div>
            <div className="mt-auto pt-4 border-t border-slate-100 flex justify-between items-end">
              <div>
                <span className="text-3xl font-black text-slate-800">{wh.current_count}</span>
                <span className="text-xs text-slate-400 font-bold mr-1">عربة موجودة</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-sm p-8 text-center shadow-2xl space-y-4">
            <h3 className="text-xl font-bold text-slate-800">حذف المستودع</h3>
            <p className="text-slate-500 text-sm">أدخل كلمة سر الحذف للتأكيد</p>
            <input 
              type="password" 
              value={delPassword}
              onChange={(e) => setDelPassword(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-center font-bold"
            />
            <div className="flex gap-3">
              <button onClick={confirmDelete} className="flex-1 bg-red-600 text-white py-3 rounded-xl font-bold">تأكيد الحذف</button>
              <button onClick={() => { setDeleteConfirmId(null); setDelPassword(''); }} className="flex-1 bg-slate-100 py-3 rounded-xl">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">🏢 {editWh ? 'تعديل المستودع' : 'إضافة مستودع جديد'}</h3>
            <form onSubmit={handleAdd} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500">اسم المستودع</label>
                <input required type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold" placeholder="مثال: مستودع باب الملك" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-emerald-600">السعة الاستيعابية</label>
                <input required type="number" min="1" value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} className="w-full px-4 py-3 bg-emerald-50/30 border border-emerald-100 rounded-xl font-bold" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500">الوصف</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl h-20 resize-none" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg">حفظ</button>
                <button type="button" onClick={() => setShowAddModal(false)} className="px-6 border border-slate-200 text-slate-500 font-bold py-4 rounded-xl">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WarehouseManagement;
