
import React from 'react';
import { db } from '../mockDb';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Dashboard: React.FC = () => {
  const carts = db.getCarts();
  const warehouses = db.getWarehouses();
  
  const stats = {
    total: carts.length,
    sound: carts.filter(c => c.status === 'sound').length,
    needsMaint: carts.filter(c => c.status === 'needs_maintenance').length,
    damaged: carts.filter(c => c.status === 'damaged').length,
  };

  const chartData = warehouses.map(w => ({
    name: w.name.length > 8 ? w.name.substring(0, 7) + '..' : w.name,
    count: w.current_count,
    capacity: w.capacity
  }));

  const statusData = [
    { name: 'سليمة', value: stats.sound, color: '#10b981' },
    { name: 'صيانة', value: stats.needsMaint, color: '#f59e0b' },
    { name: 'تالفة', value: stats.damaged, color: '#ef4444' }
  ].filter(d => d.value > 0);

  const StatCard = ({ title, value, color, icon }: any) => (
    <div className="bg-white p-4 md:p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-emerald-200 transition-all duration-300">
      <div className="min-w-0 flex-1">
        <p className="text-[10px] md:text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1 truncate">{title}</p>
        <p className={`text-xl md:text-3xl font-black ${color}`}>{value}</p>
      </div>
      <div className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center text-xl md:text-2xl bg-slate-50 group-hover:scale-110 transition-transform shrink-0`}>
        {icon}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 print:hidden">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        <StatCard title="إجمالي العربات" value={stats.total} color="text-slate-800" icon="🦽" />
        <StatCard title="عربات سليمة" value={stats.sound} color="text-emerald-600" icon="✅" />
        <StatCard title="تحتاج صيانة" value={stats.needsMaint} color="text-amber-500" icon="🔧" />
        <StatCard title="عربات تالفة" value={stats.damaged} color="text-red-500" icon="⚠️" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 bg-white p-5 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-sm md:text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <span className="p-2 bg-slate-100 rounded-lg">🏢</span> توزيع العربات بالمستودعات
          </h3>
          <div className="h-[200px] md:h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94a3b8' }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }} 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" name="العدد الحالي" fill="#4f46e5" radius={[6, 6, 0, 0]} barSize={35} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-sm md:text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <span className="p-2 bg-slate-100 rounded-lg">📊</span> حالة الأسطول
          </h3>
          <div className="h-[200px] md:h-[300px] flex items-center justify-center relative">
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-slate-400 text-xs italic">لا توجد بيانات</div>
            )}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl md:text-3xl font-black text-slate-800">{stats.total}</span>
              <span className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest">عربة</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 md:p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm md:text-base">آخر حركات النقل</h3>
          <button className="text-emerald-600 font-bold text-[10px] md:text-xs hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition-all">عرض السجل</button>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-right min-w-[500px]">
            <thead className="bg-slate-50/50 text-slate-400 text-[9px] md:text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="p-4">رقم العربة</th>
                <th className="p-4">من الموقع</th>
                <th className="p-4">إلى الموقع</th>
                <th className="p-4">التاريخ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-[11px] md:text-sm">
              {db.getMovements().slice(-5).reverse().map((m, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4 font-bold text-emerald-700">{m.serial_number}</td>
                  <td className="p-4 text-slate-400 truncate max-w-[100px]">{m.from_warehouse || 'بداية التشغيل'}</td>
                  <td className="p-4 text-slate-800 font-medium truncate max-w-[100px]">{m.to_warehouse}</td>
                  <td className="p-4 text-slate-500 text-[10px] md:text-xs">{new Date(m.timestamp).toLocaleDateString('ar-SA')}</td>
                </tr>
              ))}
              {db.getMovements().length === 0 && (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-slate-300 italic text-xs">لا توجد حركات مسجلة</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
