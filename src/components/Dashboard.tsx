/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Household, Role } from '../types';
import { formatVND, formatNumber } from '../utils/format';
import { Users, CheckCircle2, XCircle, Map, Coins, PlusCircle, PieChart as PieChartIcon } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

interface DashboardProps {
  households: Household[];
  role: Role;
}

export default function Dashboard({ households, role }: DashboardProps) {
  const total = households.length;
  const received = households.filter(h => h.trangThai === 'da_nhan');
  const notReceived = households.filter(h => h.trangThai === 'chua_nhan');

  const totalArea = households.reduce((sum, h) => sum + h.dienTich, 0);
  const receivedArea = received.reduce((sum, h) => sum + h.dienTich, 0);
  const notReceivedArea = notReceived.reduce((sum, h) => sum + h.dienTich, 0);

  const totalBoiThuong = households.reduce((sum, h) => sum + h.tienBoiThuong, 0);
  const totalHoTro20 = households.reduce((sum, h) => sum + h.tienHoTro20, 0);
  const totalChiBoSung = households.reduce((sum, h) => sum + h.chiBoSung, 0);

  const receivedBoiThuong = received.reduce((sum, h) => sum + h.tienBoiThuong, 0);
  const receivedHoTro20 = received.reduce((sum, h) => sum + h.tienHoTro20, 0);
  const receivedChiBoSung = received.reduce((sum, h) => sum + h.chiBoSung, 0);

  // Totals based on role
  const getDisplayTotal = (items: Household[]) => {
    return items.reduce((sum, h) => {
      let val = h.tienBoiThuong + h.tienHoTro20;
      if (role === 'admin') val += h.chiBoSung;
      return sum + val;
    }, 0);
  };

  const grandTotal = getDisplayTotal(households);
  const paidTotal = getDisplayTotal(received);

  const pieData = [
    { name: 'Đã nhận', value: received.length, color: '#10B981' },
    { name: 'Chưa nhận', value: notReceived.length, color: '#EF4444' }
  ];

  const barData = [
    { name: 'Số hộ', da_nhan: received.length, chua_nhan: notReceived.length },
    { name: 'Diện tích (m²)', da_nhan: Math.round(receivedArea), chua_nhan: Math.round(notReceivedArea) },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stats Cards */}
        <StatCard 
          title="Tổng số hộ" 
          value={total} 
          icon={<Users className="w-5 h-5 text-blue-600" />} 
          bgColor="bg-blue-50"
          delta="+0 mới"
        />
        <StatCard 
          title="Hộ đã nhận" 
          value={received.length} 
          subtitle={`${received.length} / ${total}`}
          progress={(received.length / (total || 1)) * 100}
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />} 
          bgColor="bg-emerald-50"
        />
         <StatCard 
          title="Tổng tiền đã chi" 
          value={formatVND(paidTotal)} 
          subtitle="VND"
          icon={<Coins className="w-5 h-5 text-indigo-600" />} 
          bgColor="bg-indigo-50"
        />
        <StatCard 
          title="Diện tích chưa bàn giao" 
          value={formatNumber(notReceivedArea)} 
          subtitle={`${Math.round((notReceivedArea / (totalArea || 1)) * 100)}% còn lại`}
          icon={<Map className="w-5 h-5 text-orange-600" />} 
          bgColor="bg-orange-50"
          borderVariant="border-l-4 border-l-orange-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts */}
        <div className="lg:col-span-2 dashboard-card p-6">
          <h3 className="text-sm font-bold mb-6 flex justify-between items-center text-slate-700 uppercase tracking-tight">
            <span className="flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-slate-400" />
              Tiến độ chi tiết theo hạng mục
            </span>
          </h3>
          <div className="space-y-8">
             <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-slate-600">Số hộ dân</span>
                  <span className="font-mono text-slate-500">{received.length} / {total}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${(received.length / (total || 1)) * 100}%` }}></div>
                </div>
             </div>

             <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-slate-600">Diện tích (m²)</span>
                  <span className="font-mono text-slate-500">{formatNumber(receivedArea)} / {formatNumber(totalArea)}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill bg-blue-500" style={{ width: `${(receivedArea / (totalArea || 1)) * 100}%` }}></div>
                </div>
             </div>

             <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-slate-600">Kinh phí chi trả</span>
                  <span className="font-mono text-slate-500">{formatVND(paidTotal)} / {formatVND(grandTotal)}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill bg-indigo-500" style={{ width: `${(paidTotal / (grandTotal || 1)) * 100}%` }}></div>
                </div>
             </div>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-8 pt-8 border-t border-slate-100">
            <div className="text-center">
              <p className="text-[10px] text-slate-500 uppercase font-bold mb-1 tracking-wider">Tiền bồi thường</p>
              <p className="text-lg font-bold text-slate-900">{formatVND(totalBoiThuong)}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-slate-500 uppercase font-bold mb-1 tracking-wider">Hỗ trợ 20%</p>
              <p className="text-lg font-bold text-slate-900">{formatVND(totalHoTro20)}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-slate-500 uppercase font-bold mb-1 tracking-wider">Chi bổ sung (Admin)</p>
              <p className="text-lg font-bold text-blue-600">{formatVND(totalChiBoSung)}</p>
            </div>
          </div>
        </div>

        <div className="dashboard-card overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wider">Mới nhận tiền</h3>
            <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">Live</span>
          </div>
          <div className="flex-1">
            <table className="w-full text-xs text-slate-600">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-4 py-3 font-semibold uppercase text-left">Hộ dân</th>
                  <th className="px-4 py-3 font-semibold uppercase text-right">Số tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {received.slice(0, 6).map(h => (
                  <tr key={h.id} className="hover:bg-blue-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-800">{h.hoTen}</div>
                      <div className="text-[10px] text-slate-400">Thửa {h.soThua} • BĐ {h.toBanDo}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-900">
                      {formatVND(h.tienBoiThuong + h.tienHoTro20 + (role === 'admin' ? h.chiBoSung : 0))}
                    </td>
                  </tr>
                ))}
                {received.length === 0 && (
                  <tr>
                    <td colSpan={2} className="px-4 py-8 text-center text-slate-400 italic">Chưa có dữ liệu chi trả.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="p-3 border-t border-slate-100 text-center">
             <span className="text-[10px] text-slate-400 italic">Cập nhật thời gian thực từ Cloud</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, delta, icon, bgColor, progress, borderVariant }: any) {
  return (
    <div className={`dashboard-card p-4 flex flex-col justify-between h-32 ${borderVariant}`}>
      <div className="flex justify-between items-start">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{title}</span>
        <div className={`p-1.5 rounded-lg ${bgColor}`}>
          {icon}
        </div>
      </div>
      
      <div className="mt-auto">
        <div className="flex items-end justify-between">
          <span className="text-2xl font-bold text-slate-900">{value}</span>
          {delta && <span className="text-[10px] text-blue-600 font-bold">{delta}</span>}
          {subtitle && !delta && <span className="text-[10px] text-slate-400 font-medium">{subtitle}</span>}
        </div>
        {progress !== undefined && (
          <div className="mt-2 progress-bar h-1.5">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
        )}
      </div>
    </div>
  );
}

function CostItem({ label, value, bold, highlight, color }: any) {
  return (
    <div className={`flex justify-between items-center ${bold ? 'font-bold text-lg py-2' : 'text-sm'} ${color}`}>
      <span className={highlight ? 'text-blue-600 font-semibold' : 'text-gray-500'}>{label}</span>
      <span className={highlight ? 'text-blue-600 font-semibold' : 'text-gray-900'}>{formatVND(value)}</span>
    </div>
  );
}
