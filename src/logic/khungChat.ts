/* Trạng thái khung chat trợ lý, dùng chung cho mọi màn: 'dong' = chỉ còn bong bóng, 'nho' = khung nhỏ ở góc, 'lon' = mở rộng thành một màn. */
import { useSyncExternalStore } from 'react';

export type CheDoChat = 'dong' | 'nho' | 'lon';
interface TrangThai { cheDo: CheDoChat; cauCho: string | null }

let tt: TrangThai = { cheDo: 'dong', cauCho: null };
const nghe = new Set<() => void>();
const doi = (moi: Partial<TrangThai>) => { tt = { ...tt, ...moi }; nghe.forEach((f) => f()); };

/** Mở khung chat từ bất kỳ đâu; cau = câu hỏi gửi luôn khi mở (ví dụ từ ô tìm kiếm ở Trang chủ). */
export const moChat = (cheDo: 'nho' | 'lon' = 'nho', cau?: string) => doi({ cheDo, cauCho: cau?.trim() || null });
export const datCheDoChat = (cheDo: CheDoChat) => doi({ cheDo });
export const layCheDoChat = () => tt.cheDo;
/** Lấy câu đang chờ gửi (chỉ lấy được một lần). */
export const layCauCho = () => { const c = tt.cauCho; if (c) doi({ cauCho: null }); return c; };
export const useKhungChat = () => useSyncExternalStore((f) => { nghe.add(f); return () => nghe.delete(f); }, () => tt);
