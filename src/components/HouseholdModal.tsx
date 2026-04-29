/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Household, Role } from '../types';
import { X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatVND } from '../utils/format';

interface HouseholdModalProps {
  household?: Household;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Household>) => void;
  role: Role;
}

export default function HouseholdModal({ household, isOpen, onClose, onSave, role }: HouseholdModalProps) {
  const [formData, setFormData] = useState<Partial<Household>>({
    hoTen: '',
    diaChi: '',
    soThua: '',
    toBanDo: '',
    dienTich: 0,
    tienBoiThuong: 0,
    tienHoTro20: 0,
    chiBoSung: 0,
    trangThai: 'chua_nhan',
    ghiChu: '',
  });

  useEffect(() => {
    if (household) {
      setFormData(household);
    } else {
      setFormData({
        hoTen: '',
        diaChi: '',
        soThua: '',
        toBanDo: '',
        dienTich: 0,
        tienBoiThuong: 0,
        tienHoTro20: 0,
        chiBoSung: 0,
        trangThai: 'chua_nhan',
        ghiChu: '',
      });
    }
  }, [household, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const numValue = ['dienTich', 'tienBoiThuong', 'tienHoTro20', 'chiBoSung'].includes(name) 
      ? Number(value) 
      : value;
    
    setFormData(prev => ({ ...prev, [name]: numValue }));
  };

  const calculateTotal = () => {
    const base = (formData.tienBoiThuong || 0) + (formData.tienHoTro20 || 0);
    return role === 'admin' ? base + (formData.chiBoSung || 0) : base;
  };

  const isGuest = role === 'guest';

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="modal-content"
      >
        <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              {household ? 'Chỉnh sửa thông tin hộ dân' : 'Thêm hộ dân mới'}
            </h2>
            <p className="text-xs text-slate-500 font-medium">Bản ghi số: {household?.id || 'Mới'}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="col-span-1 md:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Họ và tên</label>
              <input name="hoTen" value={formData.hoTen} onChange={handleChange} disabled={isGuest} placeholder="Nhập họ và tên hộ dân..." />
            </div>
            <div className="col-span-1 md:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Địa chỉ</label>
              <input name="diaChi" value={formData.diaChi} onChange={handleChange} disabled={isGuest} placeholder="Địa chỉ thường trú..." />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Số thửa</label>
              <input name="soThua" value={formData.soThua} onChange={handleChange} disabled={isGuest} placeholder="Ví dụ: 142" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Tờ bản đồ</label>
              <input name="toBanDo" value={formData.toBanDo} onChange={handleChange} disabled={isGuest} placeholder="Ví dụ: 05" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Diện tích (m²)</label>
              <input type="number" name="dienTich" value={formData.dienTich} onChange={handleChange} disabled={isGuest} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Trạng thái</label>
              <select name="trangThai" value={formData.trangThai} onChange={handleChange} disabled={isGuest}>
                <option value="chua_nhan">Chưa nhận tiền</option>
                <option value="da_nhan">Đã nhận tiền</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-slate-100">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Tiền bồi thường</label>
              <input type="number" name="tienBoiThuong" value={formData.tienBoiThuong} onChange={handleChange} disabled={isGuest} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Tiền hỗ trợ 20%</label>
              <input type="number" name="tienHoTro20" value={formData.tienHoTro20} onChange={handleChange} disabled={isGuest} />
            </div>
            {role === 'admin' && (
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Chi bổ sung thêm</label>
                <input type="number" name="chiBoSung" value={formData.chiBoSung} onChange={handleChange} />
              </div>
            )}
          <div className="bg-slate-50 p-6 rounded-xl flex flex-col justify-center border border-slate-100">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Tổng cộng dự kiến chi trả</label>
            <span className="text-3xl font-bold text-blue-700">{formatVND(calculateTotal())}</span>
          </div>
          </div>

          <div>
             <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Ngày nhận (yyyy-mm-dd)</label>
             <input type="date" name="ngayNhan" value={formData.ngayNhan} onChange={handleChange} disabled={isGuest || formData.trangThai === 'chua_nhan'} />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Ghi chú bổ sung</label>
            <textarea name="ghiChu" value={formData.ghiChu} onChange={handleChange} disabled={isGuest} rows={3} placeholder="Ghi chú về hộ dân hoặc các vướng mắc nếu có..." />
          </div>
        </div>

        <div className="flex justify-end gap-3 p-6 border-t border-gray-100">
          <button onClick={onClose} className="btn btn-secondary">Hủy</button>
          {!isGuest && (
            <button onClick={() => onSave(formData)} className="btn btn-primary">
              <Save className="w-4 h-4" />
              Lưu & Đóng
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
