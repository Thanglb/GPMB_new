/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as XLSX from 'xlsx';
import { Household } from '../types';

export const exportToExcel = (data: any[], fileName: string) => {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Danh sach");
  XLSX.writeFile(wb, `${fileName}.xlsx`);
};

export const parseExcel = (file: File): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet);
        resolve(json);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });
};

// Helper to map excel columns to household fields
export const mapExcelToHousehold = (row: any) => {
  return {
    hoTen: row['Họ và tên'] || row['Ho va ten'] || row['hoTen'] || '',
    diaChi: row['Địa chỉ'] || row['Dia chi'] || '',
    soThua: String(row['Số thửa'] || row['So thua'] || ''),
    toBanDo: String(row['Tờ bản đồ'] || row['To ban do'] || ''),
    dienTich: Number(row['Diện tích'] || row['Dien tich'] || 0),
    tienBoiThuong: Number(row['Bồi thường'] || row['Boi thuong'] || row['tienBoiThuong'] || 0),
    tienHoTro20: Number(row['20%'] || row['Ho tro 20%'] || row['tienHoTro20'] || 0),
    chiBoSung: Number(row['Chi bổ sung thêm'] || row['Chi bo sung'] || row['chiBoSung'] || 0),
    trangThai: 'chua_nhan',
    ghiChu: row['Ghi chú'] || row['Ghi chu'] || '',
  };
};
