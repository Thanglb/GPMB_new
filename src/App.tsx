/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { User, Household } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import HouseholdModal from './components/HouseholdModal';
import { useHouseholds } from './hooks/useHouseholds';
import { householdService } from './services/householdService';
import { formatVND, formatDate, formatNumber } from './utils/format';
import { exportToExcel, parseExcel, mapExcelToHousehold } from './utils/excel';
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Upload, 
  Edit2, 
  Trash2, 
  CheckCircle, 
  LogOut, 
  LayoutDashboard, 
  Users, 
  FileText, 
  ArrowRight,
  Loader2,
  CloudCheck,
  CloudOff,
  AlertCircle
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import Fuse from 'fuse.js';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Tab = 'overview' | 'update' | 'received' | 'not_received' | 'reports';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const { households, loading } = useHouseholds();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedHousehold, setSelectedHousehold] = useState<Household | undefined>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'error'>('synced');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const updateFileInputRef = useRef<HTMLInputElement>(null);

  // Authentication persistence
  useEffect(() => {
    const savedUser = localStorage.getItem('gpmb_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem('gpmb_user', JSON.stringify(u));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('gpmb_user');
  };

  // Filtered data
  const filteredHouseholds = useMemo(() => {
    let list = [...households];
    
    if (activeTab === 'received') {
      list = list.filter(h => h.trangThai === 'da_nhan');
    } else if (activeTab === 'not_received' || activeTab === 'update') {
      list = list.filter(h => h.trangThai === 'chua_nhan');
    }

    if (searchTerm) {
      const fuse = new Fuse(list, {
        keys: ['hoTen', 'diaChi', 'soThua', 'toBanDo'],
        threshold: 0.3
      });
      return fuse.search(searchTerm).map(r => r.item);
    }
    
    return list.sort((a, b) => b.updatedAt - a.updatedAt);
  }, [households, activeTab, searchTerm]);

  const handleSave = async (data: Partial<Household>) => {
    setSyncStatus('syncing');
    try {
      if (selectedHousehold?.id) {
        await householdService.updateHousehold(selectedHousehold.id, data);
      } else {
        await householdService.addHousehold(data as any);
      }
      setSyncStatus('synced');
      setIsModalOpen(false);
    } catch (error) {
      setSyncStatus('error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa hộ dân này?')) return;
    setSyncStatus('syncing');
    try {
      await householdService.deleteHousehold(id);
      setSyncStatus('synced');
    } catch (error) {
      setSyncStatus('error');
    }
  };

  const handleMarkAsReceived = async (h: Household) => {
    setSyncStatus('syncing');
    try {
      await householdService.updateHousehold(h.id, { 
        trangThai: 'da_nhan',
        ngayNhan: new Date().toISOString().split('T')[0]
      });
      setSyncStatus('synced');
    } catch (error) {
      setSyncStatus('error');
    }
  };

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>, mode: 'new' | 'update') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSyncStatus('syncing');
    try {
      const data = await parseExcel(file);
      const mapped = data.map(mapExcelToHousehold).filter(h => h.hoTen);
      
      let successCount = 0;
      let errorCount = 0;
      let existingCount = 0;

      for (const item of mapped) {
        // Check for duplicates in 'new' mode or matches in 'update' mode
        const existing = households.find(h => 
          h.hoTen.toLowerCase().trim() === item.hoTen.toLowerCase().trim() ||
          (h.soThua === item.soThua && h.toBanDo === item.toBanDo)
        );

        if (mode === 'new') {
          if (existing) {
            existingCount++;
            continue;
          }
          await householdService.addHousehold(item as any);
          successCount++;
        } else {
          // Update mode (Tab Cập nhật)
          if (existing) {
            if (existing.trangThai === 'da_nhan') {
              existingCount++;
              continue;
            }
            await householdService.updateHousehold(existing.id, { 
              trangThai: 'da_nhan',
              ngayNhan: new Date().toISOString().split('T')[0]
            });
            successCount++;
          } else {
            errorCount++;
          }
        }
      }

      alert(`Hoàn thành! \n- Thành công: ${successCount}\n- Bỏ qua (đã có/đã nhận): ${existingCount}\n- Không tìm thấy (đối với cập nhật): ${errorCount}`);
      setSyncStatus('synced');
    } catch (error) {
      console.error(error);
      setSyncStatus('error');
      alert('Lỗi đọc file Excel. Vui lòng kiểm tra định dạng.');
    }
    e.target.value = '';
  };

  if (!user) return <Login onLogin={handleLogin} />;

  const isGuest = user.role === 'guest';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center text-white font-bold shadow-sm">
              GP
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 leading-none">Quản lý GPMB Pro</h1>
              <p className="text-xs text-slate-400 mt-1 font-medium hidden sm:block tracking-tight">Hệ thống Điều hành Giải phóng Mặt bằng v2.1</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-bold uppercase tracking-wider border border-emerald-100">
               <span className={cn("w-2 h-2 rounded-full", syncStatus === 'synced' ? "bg-emerald-500" : "bg-blue-500 animate-pulse")}></span>
               {syncStatus === 'synced' ? "Cloud Synced" : "Syncing..."}
            </div>
            
            <div className="h-8 w-px bg-slate-200 hidden md:block"></div>
            
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-800 leading-none uppercase">{user.username}</p>
                <p className="text-[10px] text-slate-400 font-medium">{user.role === 'admin' ? 'Quản trị viên' : 'Khách'}</p>
              </div>
              <button onClick={handleLogout} className="w-8 h-8 bg-slate-100 font-bold text-slate-500 hover:bg-rose-50 hover:text-rose-600 rounded-full flex items-center justify-center transition-all">
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 sticky top-[64px] z-30 shadow-sm overflow-x-auto no-scrollbar">
        <div className="max-w-7xl mx-auto px-6 flex gap-8 whitespace-nowrap">
          <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} label="Tổng quan" />
          <TabButton active={activeTab === 'update'} onClick={() => setActiveTab('update')} label="Cập nhật nhận tiền" />
          <TabButton active={activeTab === 'received'} onClick={() => setActiveTab('received')} label={`Đã nhận (${households.filter(h => h.trangThai === 'da_nhan').length})`} />
          <TabButton active={activeTab === 'not_received'} onClick={() => setActiveTab('not_received')} label={`Chưa nhận (${households.filter(h => h.trangThai === 'chua_nhan').length})`} />
          <TabButton active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} label="Báo cáo" />
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            <p className="text-gray-500 font-medium">Đang tải dữ liệu...</p>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && <Dashboard households={households} role={user.role} />}

            {['update', 'received', 'not_received'].includes(activeTab) && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                  <div className="relative flex-1 w-full max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input 
                      type="text" 
                      placeholder="Tìm kiếm theo tên, địa chỉ, số thửa..." 
                      className="pl-10 w-full"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    {activeTab === 'not_received' && !isGuest && (
                      <button 
                        onClick={() => { setSelectedHousehold(undefined); setIsModalOpen(true); }}
                        className="btn btn-primary flex-1 sm:flex-none"
                      >
                        <Plus size={18} />
                        Thêm hộ
                      </button>
                    )}
                    {activeTab === 'not_received' && !isGuest && (
                      <>
                        <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx, .xls" onChange={(e) => handleExcelUpload(e, 'new')} />
                        <button onClick={() => fileInputRef.current?.click()} className="btn btn-secondary flex-1 sm:flex-none">
                          <Upload size={18} />
                          Nhập Excel
                        </button>
                      </>
                    )}
                    {activeTab === 'update' && !isGuest && (
                       <>
                        <input type="file" ref={updateFileInputRef} className="hidden" accept=".xlsx, .xls" onChange={(e) => handleExcelUpload(e, 'update')} />
                        <button onClick={() => updateFileInputRef.current?.click()} className="btn btn-secondary flex-1 sm:flex-none">
                          <CheckCircle size={18} />
                          Cập nhật từ Excel
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th className="w-10">#</th>
                          <th>Họ và tên</th>
                          <th>Địa chỉ</th>
                          <th className="text-right">DT (m²)</th>
                          <th className="text-right">Bồi thường</th>
                          <th className="text-right">20%</th>
                          {user.role === 'admin' && <th className="text-right">Chi bổ sung</th>}
                          <th className="text-right">Tổng cộng</th>
                          <th className="text-center">{activeTab === 'update' || activeTab === 'not_received' ? 'Đánh dấu' : 'Ngày nhận'}</th>
                          <th className="text-center">Sửa</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredHouseholds.length > 0 ? filteredHouseholds.map((h, idx) => {
                          const totalBase = h.tienBoiThuong + h.tienHoTro20;
                          const totalDisplay = user.role === 'admin' ? totalBase + h.chiBoSung : totalBase;
                          
                          return (
                            <tr key={h.id}>
                              <td className="text-slate-400 font-mono text-center">{idx + 1}</td>
                              <td>
                                <div className="font-bold text-slate-900">{h.hoTen}</div>
                                <div className="text-[10px] text-slate-400">Thửa {h.soThua} • BĐ {h.toBanDo}</div>
                              </td>
                              <td className="text-slate-600">{h.diaChi}</td>
                              <td className="text-right font-mono">{formatNumber(h.dienTich)}</td>
                              <td className="text-right font-mono">{formatNumber(h.tienBoiThuong)}</td>
                              <td className="text-right font-mono">{formatNumber(h.tienHoTro20)}</td>
                              {user.role === 'admin' && (
                                <td className="text-right font-mono text-blue-600">
                                  {h.chiBoSung > 0 ? formatNumber(h.chiBoSung) : '—'}
                                </td>
                              )}
                              <td className="text-right font-bold text-slate-900">
                                {formatNumber(totalDisplay)}
                              </td>
                              <td className="text-center">
                                {activeTab === 'received' ? (
                                  <span className="text-slate-500 text-xs">{formatDate(h.ngayNhan)}</span>
                                ) : (
                                  <button 
                                    onClick={() => handleMarkAsReceived(h)} 
                                    className="btn bg-emerald-50 text-emerald-600 hover:bg-emerald-100 py-1 px-2 text-xs mx-auto"
                                    disabled={isGuest}
                                  >
                                    <CheckCircle size={14} />
                                    Đã nhận
                                  </button>
                                )}
                              </td>
                              <td className="text-center">
                                <button 
                                  onClick={() => { setSelectedHousehold(h); setIsModalOpen(true); }}
                                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors mx-auto"
                                >
                                  <Edit2 size={16} />
                                </button>
                              </td>
                            </tr>
                          );
                        }) : (
                          <tr>
                            <td colSpan={user.role === 'admin' ? 10 : 9} className="py-12 text-center text-gray-400 italic">
                              Không tìm thấy hộ dân nào trong danh sách này.
                            </td>
                          </tr>
                        )}
                      </tbody>
                      {filteredHouseholds.length > 0 && (
                        <tfoot className="bg-slate-50 border-t-2 border-slate-200">
                          <tr className="font-bold text-slate-900">
                            <td colSpan={3} className="py-4 px-4">Tổng cộng ({filteredHouseholds.length} hộ)</td>
                            <td className="text-right font-mono">
                              {formatNumber(filteredHouseholds.reduce((s, h) => s + h.dienTich, 0))}
                            </td>
                            <td className="text-right font-mono">
                              {formatNumber(filteredHouseholds.reduce((s, h) => s + h.tienBoiThuong, 0))}
                            </td>
                            <td className="text-right font-mono">
                              {formatNumber(filteredHouseholds.reduce((s, h) => s + h.tienHoTro20, 0))}
                            </td>
                            {user.role === 'admin' && (
                              <td className="text-right font-mono text-blue-600">
                                {formatNumber(filteredHouseholds.reduce((s, h) => s + h.chiBoSung, 0))}
                              </td>
                            )}
                            <td className="text-right font-mono text-lg">
                              {formatNumber(filteredHouseholds.reduce((s, h) => {
                                const base = h.tienBoiThuong + h.tienHoTro20;
                                return s + (user.role === 'admin' ? base + h.chiBoSung : base);
                              }, 0))}
                            </td>
                            <td colSpan={2}></td>
                          </tr>
                        </tfoot>
                      )}
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reports' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ReportCard 
                  title="Danh sách Đã nhận" 
                  desc="Xuất danh sách các hộ đã hoàn thành nhận tiền bồi thường."
                  onExport={() => exportToExcel(households.filter(h => h.trangThai === 'da_nhan'), 'GPMB_DaNhan')}
                />
                 <ReportCard 
                  title="Danh sách Chưa nhận" 
                  desc="Xuất danh sách các hộ cần tiếp tục vận động chi trả."
                  onExport={() => exportToExcel(households.filter(h => h.trangThai === 'chua_nhan'), 'GPMB_ChuaNhan')}
                />
                 <ReportCard 
                  title="Báo cáo Tổng hợp" 
                  desc="Tổng hợp số liệu diện tích và chi phí theo tiến độ dự án."
                  onExport={() => exportToExcel(households, 'GPMB_TongHop')}
                />
              </div>
            )}
          </>
        )}
      </main>

      {/* Modal */}
      <HouseholdModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        household={selectedHousehold}
        onSave={handleSave}
        role={user.role}
      />

      {/* Footer Status */}
      <footer className="bg-white border-t border-gray-200 py-4 px-4 text-center sm:hidden">
         <div className="flex items-center justify-center gap-2">
            {syncStatus === 'synced' ? <CloudCheck className="text-emerald-500" size={16}/> : <CloudOff className="text-rose-500" size={16}/>}
            <span className="text-xs font-medium text-gray-500 uppercase tracking-widest">GPMB Cloud Sync Active</span>
         </div>
      </footer>
    </div>
  );
}

function TabButton({ active, onClick, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "py-4 text-sm transition-all whitespace-nowrap font-medium border-b-2 -mb-[1px]",
        active 
          ? "border-blue-600 text-blue-600 font-bold" 
          : "border-transparent text-slate-500 hover:text-slate-700"
      )}
    >
      {label}
    </button>
  );
}

function ReportCard({ title, desc, onExport }: any) {
  return (
    <div className="dashboard-card p-6 flex flex-col justify-between">
      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
        <p className="text-sm text-slate-500 mb-6">{desc}</p>
      </div>
      <button onClick={onExport} className="btn btn-secondary w-full justify-center">
        <Download size={18} />
        Tải xuống Excel
      </button>
    </div>
  );
}
