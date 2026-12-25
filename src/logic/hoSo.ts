/*
  HỒ SƠ NGƯỜI DÙNG – chỉ lưu trên trình duyệt của máy đang dùng (localStorage).
  Không gửi đi đâu, trừ tên hiển thị khi vào phòng thi.
*/
import { useSyncExternalStore } from 'react';

export type VaiTro = 'THCS' | 'THPT' | 'GV';

export interface HoSo {
  vaiTro: VaiTro;
  hoTen: string;
  truong: string;
  lop: string;
  phuongTien: string | null;
}

const KHOA = 'atgt-ho-so';
const nghe = new Set<() => void>();

function docLuuTru(khoa: string): string | null {
  try { return localStorage.getItem(khoa); } catch { return null; }
}
function ghiLuuTru(khoa: string, giaTri: string | null) {
  try { if (giaTri === null) localStorage.removeItem(khoa); else localStorage.setItem(khoa, giaTri); } catch { /* trình duyệt chặn lưu trữ */ }
}

let boNho: HoSo | null = (() => { const s = docLuuTru(KHOA); try { return s ? (JSON.parse(s) as HoSo) : null; } catch { return null; } })();

export function layHoSo(): HoSo | null { return boNho; }
export function luuHoSo(h: HoSo | null) {
  boNho = h;
  ghiLuuTru(KHOA, h ? JSON.stringify(h) : null);
  nghe.forEach((f) => f());
}
export function useHoSo(): HoSo | null {
  return useSyncExternalStore((f) => { nghe.add(f); return () => nghe.delete(f); }, layHoSo, layHoSo);
}

export const TEN_VAI_TRO: Record<VaiTro, string> = { THCS: 'HS THCS', THPT: 'HS THPT', GV: 'Giáo viên' };

/** Lưu tạm kết quả lượt tự học gần nhất để màn Kết quả đọc lại. */
export function luuTam<T>(khoa: string, giaTri: T) { ghiLuuTru('atgt-' + khoa, JSON.stringify(giaTri)); }
export function docTam<T>(khoa: string): T | null { const s = docLuuTru('atgt-' + khoa); try { return s ? (JSON.parse(s) as T) : null; } catch { return null; } }
