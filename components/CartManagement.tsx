
import React, { useState } from 'react';
import { db } from '../mockDb';
import { Cart, Warehouse, CartStatus, User } from '../types';

interface Props {
  currentUser: User;
}

const CartManagement: React.FC<Props> = ({ currentUser }) => {
  const [carts, setCarts] = useState<Cart[]>(db.getCarts());
  const [warehouses] = useState<Warehouse[]>(db.getWarehouses());
  const [showAddModal, setShowAddModal] = useState(false);
  const [editCart, setEditCart] = useState<Cart | null>(null);
  const [showMoveModal, setShowMoveModal] = useState<Cart | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [delPassword, setDelPassword] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [serial, setSerial] = useState('');
  const [warehouseId, setWarehouseId] = useState(1);
  const [status, setStatus] = useState<CartStatus>('sound');
  const [notes, setNotes] = useState('');
  const [targetWarehouseId, setTargetWarehouseId] = useState(1);

  const handleAddCart = (e: React.FormEvent) => {
    e.preventDefault();
    if (editCart) {
      // عند التعديل، لا يتم إرسال السريال لضمان عدم تغييره في الـ Database
      db.updateCart(editCart.id, { warehouse_id: warehouseId, status, notes });
      setEditCart(null);
    } else {
      db.addCart(serial, warehouseId, status, notes);
    }
    setCarts([...db.getCarts()]);
    setShowAddModal(false);
    resetForm();
  };

  const resetForm = () => {
    setSerial('');
    setNotes('');
    setWarehouseId(1);
    setStatus('sound');
  };

  const handleEdit = (cart: Cart) => {
    setEditCart(cart);
    setSerial(cart.serial_number);
    setWarehouseId(cart.warehouse_id || 1);
    setStatus(cart.status);
    setNotes(cart.notes);
    setShowAddModal(true);
  };

  const confirmDelete = () => {
    const settings = db.getSettings();
    if (settings.deletionPassword && delPassword !== settings.deletionPassword) {
      alert("⚠️ كلمة سر الحذف غير صحيحة!");
      return;
    }
    if (deleteConfirmId !== null) {
      db.deleteCart(deleteConfirmId);
      setCarts([...db.getCarts()]);
      setDeleteConfirmId(null);
      setDelPassword('');
    }
  };

  const handleMoveCart = (e: React.FormEvent) => {
    e.preventDefault();
    if (showMoveModal) {
      db.moveCart(showMoveModal.id, targetWarehouseId, currentUser.name);
      setCarts([...db.getCarts()]);
      setShowMoveModal(null);
    }
  };

  const filteredCarts = carts.filter(c => c.serial_number.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 max-w-full relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">إدارة العربات اليدوية</h2>
           <p className="text-xs font-bold text-slate-400">تحديث أسطول العربات والتحكم في توزيعها الميداني</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          {currentUser.canEdit && (
            <button onClick={() => { setEditCart(null); resetForm(); setShowAddModal(true); }} className="flex-1 sm:flex-none bg-emerald-600 text-white px-8 py-3 rounded-2xl font-black shadow-lg shadow-emerald-900/20 active:scale-95 transition-all">➕ إضافة عربة</button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 px-6 flex items-center gap-3">
          <span className="text-slate-400">🔍</span>
          <input type="text" placeholder="ابحث برقم العربة..." className="bg-transparent border-none focus:ring-0 text-sm text-slate-700 w-full outline-none font-bold" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-right min-w-[600px]">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="p-5">الرقم التسلسلي</th>
                <th className="p-5">الحالة</th>
                <th className="p-5">الموقع</th>
                <th className="p-5 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-bold text-slate-700">
              {filteredCarts.map(cart => (
                <tr key={cart.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="p-5 font-black text-slate-800">{cart.serial_number}</td>
                  <td className="p-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black border ${
                      cart.status === 'sound' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                      'bg-amber-50 text-amber-700 border-amber-100'
                    }`}>
                      {cart.status === 'sound' ? 'سليمة' : 'صيانة'}
                    </span>
                  </td>
                  <td className="p-5 text-slate-600">{warehouses.find(w => w.id === cart.warehouse_id)?.name || 'غير محدد'}</td>
                  <td className="p-5">
                    <div className="flex justify-center gap-2">
                      {currentUser.canEdit && (
                        <>
                          <button onClick={() => setShowMoveModal(cart)} title="نقل الموقع" className="p-3 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">🔄</button>
                          <button onClick={() => handleEdit(cart)} title="تعديل البيانات" className="p-3 text-slate-400 hover:bg-slate-100 rounded-xl transition-all">✏️</button>
                        </>
                      )}
                      {currentUser.canDelete && (
                        <button onClick={() => setDeleteConfirmId(cart.id)} title="حذف العربة" className="p-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-all">🗑️</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-10 shadow-2xl animate-in zoom-in-95 duration-300">
            <h3 className="text-2xl font-black mb-6 text-slate-800">
              {editCart ? '📝 تحرير بيانات العربة' : '🦽 إدراج عربة جديدة'}
            </h3>
            <form onSubmit={handleAddCart} className="space-y-6">
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">الرقم التسلسلي (السريال)</label>
                <input 
                  required 
                  type="text" 
                  value={serial} 
                  onChange={(e) => setSerial(e.target.value)} 
                  readOnly={!!editCart}
                  className={`w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-black transition-all ${editCart ? 'opacity-60 cursor-not-allowed bg-slate-100 border-slate-200' : 'focus:border-emerald-500'}`} 
                />
                {editCart && <p className="text-[10px] text-amber-600 font-bold mt-1 mr-2 tracking-tight">* رقم السريال مغلق لحماية السجلات التاريخية للعربة</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">الموقع الحالي</label>
                  <select value={warehouseId} onChange={(e) => setWarehouseId(Number(e.target.value))} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-emerald-500 transition-all">
                    {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest mr-2">الحالة الفنية</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value as CartStatus)} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-emerald-500 transition-all">
                    <option value="sound">سليمة</option>
                    <option value="needs_maintenance">تحتاج صيانة</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="submit" className="flex-1 bg-emerald-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-emerald-900/20 active:scale-95 transition-all">حفظ التغييرات</button>
                <button type="button" onClick={() => setShowAddModal(false)} className="px-8 bg-slate-100 text-slate-500 font-bold rounded-2xl hover:bg-slate-200 transition-all">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showMoveModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm p-10 shadow-2xl animate-in zoom-in-95 duration-300">
            <h3 className="text-2xl font-black mb-6 flex items-center gap-3">
               <span className="p-2 bg-indigo-50 rounded-xl">🔄</span>
               نقل الموقع
            </h3>
            <form onSubmit={handleMoveCart} className="space-y-6">
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-400 mr-2 uppercase tracking-widest">اختر المستودع المستهدف</label>
                <select value={targetWarehouseId} onChange={(e) => setTargetWarehouseId(Number(e.target.value))} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold outline-none focus:border-indigo-500 transition-all">
                  {warehouses.map(w => (
                    <option key={w.id} value={w.id} disabled={w.id === showMoveModal.warehouse_id}>
                      {w.name} {w.id === showMoveModal.warehouse_id ? '(الموقع الحالي)' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white font-black py-4 rounded-2xl shadow-lg shadow-indigo-900/20 active:scale-95 transition-all">تأكيد النقل الميداني</button>
              <button type="button" onClick={() => setShowMoveModal(null)} className="w-full text-slate-400 font-bold py-2 hover:text-slate-600 transition-colors">تراجع</button>
            </form>
          </div>
        </div>
      )}

      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm p-10 text-center shadow-2xl space-y-4">
            <h3 className="text-xl font-black text-slate-800">حذف نهائي للعربة</h3>
            <p className="text-slate-500 text-sm font-medium">يرجى إدخال كلمة سر الحذف للمتابعة</p>
            <input 
              type="password" 
              placeholder="كلمة السر" 
              value={delPassword}
              onChange={(e) => setDelPassword(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-center font-black outline-none focus:border-rose-500 transition-all"
            />
            <div className="flex gap-4">
              <button onClick={confirmDelete} className="flex-1 bg-rose-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-rose-900/20 active:scale-95 transition-all">حذف نهائي</button>
              <button onClick={() => { setDeleteConfirmId(null); setDelPassword(''); }} className="flex-1 bg-slate-100 text-slate-500 font-bold py-4 rounded-2xl hover:bg-slate-200 transition-all">إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartManagement;
