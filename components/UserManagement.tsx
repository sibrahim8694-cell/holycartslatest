
import React, { useState } from 'react';
import { db } from '../mockDb';
import { User, UserRole, AppSection } from '../types';

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>(db.getUsers());
  const [showAddModal, setShowAddModal] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [delPassword, setDelPassword] = useState('');
  
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('staff');
  const [allowedSections, setAllowedSections] = useState<string[]>(['dashboard', 'carts']);
  const [canEdit, setCanEdit] = useState(false);
  const [canDelete, setCanDelete] = useState(false);

  const allAvailableSections = db.getSettings().sections;

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalAllowedSections = role === 'admin' 
      ? allAvailableSections.map(s => s.id) 
      : allowedSections;
    
    const userData: Omit<User, 'id'> = { 
      name, 
      username, 
      password, 
      role, 
      allowedSections: finalAllowedSections,
      canEdit: role === 'admin' ? true : canEdit,
      canDelete: role === 'admin' ? true : canDelete
    };

    if (editUser) {
      db.updateUser(editUser.id, userData);
      setEditUser(null);
    } else {
      db.addUser(userData);
    }
    
    setUsers([...db.getUsers()]);
    setShowAddModal(false);
    resetForm();
  };

  const resetForm = () => {
    setName('');
    setUsername('');
    setPassword('');
    setRole('staff');
    setAllowedSections(['dashboard', 'carts']);
    setCanEdit(false);
    setCanDelete(false);
  };

  const handleEditClick = (user: User) => {
    setEditUser(user);
    setName(user.name);
    setUsername(user.username);
    setPassword(user.password || '');
    setRole(user.role);
    setAllowedSections(user.allowedSections || []);
    setCanEdit(user.canEdit || false);
    setCanDelete(user.canDelete || false);
    setShowAddModal(true);
  };

  const toggleSection = (sectionId: string) => {
    setAllowedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId) 
        : [...prev, sectionId]
    );
  };

  const confirmDelete = () => {
    const settings = db.getSettings();
    if (settings.deletionPassword && delPassword !== settings.deletionPassword) {
      alert("⚠️ كلمة سر الحذف غير صحيحة!");
      return;
    }
    if (deleteConfirmId !== null) {
      if (users.length <= 1) {
        alert("لا يمكن حذف آخر مستخدم في النظام.");
        setDeleteConfirmId(null);
        return;
      }
      db.deleteUser(deleteConfirmId);
      setUsers([...db.getUsers()]);
      setDeleteConfirmId(null);
      setDelPassword('');
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">إدارة المستخدمين والصلاحيات</h2>
          <p className="text-slate-500 font-medium text-sm">التحكم في وصول الموظفين للأقسام والعمليات</p>
        </div>
        <button 
          onClick={() => { setEditUser(null); resetForm(); setShowAddModal(true); }} 
          className="bg-indigo-600 text-white px-8 py-3.5 rounded-2xl font-black shadow-xl shadow-indigo-900/20 active:scale-95 transition-all flex items-center gap-2"
        >
          <span>👤</span> إضافة مستخدم جديد
        </button>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-right min-w-[900px]">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="p-5 border-b">المستخدم</th>
                <th className="p-5 border-b">الدور</th>
                <th className="p-5 border-b">الأقسام المتاحة</th>
                <th className="p-5 border-b">صلاحيات الإجراء</th>
                <th className="p-5 border-b text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-5">
                    <div className="font-black text-slate-800">{user.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono tracking-tighter">@{user.username}</div>
                  </td>
                  <td className="p-5">
                    <span className={`px-3 py-1 rounded-xl text-[10px] font-black border ${
                      user.role === 'admin' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}>
                      {user.role === 'admin' ? 'مدير نظام' : 'موظف تشغيل'}
                    </span>
                  </td>
                  <td className="p-5">
                    <div className="flex flex-wrap gap-1 max-w-[250px]">
                      {user.role === 'admin' ? (
                        <span className="text-[10px] font-bold text-slate-400">وصول كامل لكافة الأقسام</span>
                      ) : (
                        user.allowedSections?.map(sid => (
                          <span key={sid} className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md text-[9px] font-black">
                            {allAvailableSections.find(s => s.id === sid)?.label}
                          </span>
                        ))
                      )}
                    </div>
                  </td>
                  <td className="p-5">
                    <div className="flex gap-2">
                       <span className={`px-2 py-0.5 rounded-md text-[9px] font-black border ${user.canEdit ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-slate-300 border-slate-100'}`}>
                         {user.canEdit ? 'تعديل: متاح' : 'تعديل: محجوب'}
                       </span>
                       <span className={`px-2 py-0.5 rounded-md text-[9px] font-black border ${user.canDelete ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-slate-50 text-slate-300 border-slate-100'}`}>
                         {user.canDelete ? 'حذف: متاح' : 'حذف: محجوب'}
                       </span>
                    </div>
                  </td>
                  <td className="p-5">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => handleEditClick(user)} className="p-3 text-slate-400 hover:bg-slate-100 rounded-xl transition-all">✏️</button>
                      <button onClick={() => setDeleteConfirmId(user.id)} className="p-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-all font-bold">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl p-8 md:p-10 shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
            <h3 className="text-2xl font-black mb-8 text-slate-800">
              {editUser ? '👤 تعديل بيانات المستخدم' : '👤 إضافة مستخدم جديد'}
            </h3>
            
            <form onSubmit={handleSaveUser} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">الاسم الكامل</label>
                  <input required type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-500 font-bold" placeholder="أدخل اسم الموظف" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">اسم المستخدم</label>
                  <input required type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-500 font-bold font-mono" placeholder="username" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">كلمة المرور</label>
                  <input required={!editUser} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-500 font-bold" placeholder="••••••••" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">نوع الحساب</label>
                  <select value={role} onChange={(e) => setRole(e.target.value as UserRole)} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-500 font-bold">
                    <option value="staff">موظف تشغيل (صلاحيات محدودة)</option>
                    <option value="admin">مدير نظام (صلاحيات كاملة)</option>
                  </select>
                </div>
              </div>

              {role === 'staff' && (
                <div className="space-y-6 bg-slate-50 p-6 rounded-3xl border border-slate-100">
                   <div>
                     <h4 className="font-black text-slate-800 text-sm mb-4">تعيين الأقسام المسموح بها:</h4>
                     <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {allAvailableSections.map(section => (
                          <label key={section.id} className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all cursor-pointer ${allowedSections.includes(section.id) ? 'bg-white border-indigo-500 shadow-sm' : 'bg-transparent border-slate-200'}`}>
                            <input 
                              type="checkbox" 
                              checked={allowedSections.includes(section.id)} 
                              onChange={() => toggleSection(section.id)}
                              className="w-4 h-4 accent-indigo-600"
                            />
                            <span className="text-xs font-bold text-slate-700">{section.label}</span>
                          </label>
                        ))}
                     </div>
                   </div>

                   <div className="pt-4 border-t border-slate-200">
                     <h4 className="font-black text-slate-800 text-sm mb-4">صلاحيات الميدان:</h4>
                     <div className="flex gap-6">
                        <label className="flex items-center gap-3 cursor-pointer">
                           <input type="checkbox" checked={canEdit} onChange={(e) => setCanEdit(e.target.checked)} className="w-4 h-4 accent-emerald-600" />
                           <span className="text-xs font-black text-slate-600">السماح بالتعديل</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                           <input type="checkbox" checked={canDelete} onChange={(e) => setCanDelete(e.target.checked)} className="w-4 h-4 accent-rose-600" />
                           <span className="text-xs font-black text-slate-600">السماح بالحذف</span>
                        </label>
                     </div>
                   </div>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button type="submit" className="flex-1 bg-indigo-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-indigo-900/20 active:scale-95">حفظ البيانات</button>
                <button type="button" onClick={() => setShowAddModal(false)} className="px-8 bg-slate-100 text-slate-500 font-bold rounded-2xl">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirmId !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm p-10 text-center shadow-2xl space-y-6">
            <h3 className="text-xl font-black text-slate-800">تأكيد حذف المستخدم</h3>
            <p className="text-slate-500 text-sm font-medium">أدخل كلمة سر الحذف للمتابعة</p>
            <input 
              type="password" 
              autoFocus
              value={delPassword}
              onChange={(e) => setDelPassword(e.target.value)}
              className="w-full px-5 py-4 bg-rose-50 border-2 border-rose-100 rounded-2xl text-center font-black outline-none focus:border-rose-500"
            />
            <div className="flex gap-4">
              <button onClick={confirmDelete} className="flex-1 bg-rose-600 text-white py-4 rounded-2xl font-black">حذف نهائي</button>
              <button onClick={() => { setDeleteConfirmId(null); setDelPassword(''); }} className="flex-1 bg-slate-100 text-slate-500 font-bold py-4 rounded-2xl">تراجع</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
