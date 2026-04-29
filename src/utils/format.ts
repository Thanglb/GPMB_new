/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const formatVND = (amount: number) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};

export const formatNumber = (num: number) => {
  return new Intl.NumberFormat('vi-VN').format(num);
};

export const formatDate = (dateValue: string | number | undefined) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  return date.toLocaleDateString('vi-VN');
};
