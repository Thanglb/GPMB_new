/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type HouseholdStatus = 'chua_nhan' | 'da_nhan';

export interface Household {
  id: string;
  hoTen: string;
  diaChi: string;
  soThua: string;
  toBanDo: string;
  dienTich: number;
  tienBoiThuong: number;
  tienHoTro20: number;
  chiBoSung: number;
  trangThai: HouseholdStatus;
  ngayNhan?: string; // yyyy-mm-dd
  ghiChu: string;
  createdAt: number;
  updatedAt: number;
}

export type Role = 'admin' | 'guest';

export interface User {
  username: string;
  role: Role;
}
