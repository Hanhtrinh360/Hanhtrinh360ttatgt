/*
  KIỂU DỮ LIỆU PHÒNG THI (dùng chung cho chế độ thử và Firebase).

  Luồng một phòng thi:
    cho (phòng chờ) → cauHoi (đang hỏi câu index, 20 giây) → dapAn (hiện đáp án 3 giây) → cauHoi tiếp … → ketThuc
  Máy giáo viên (chủ phòng) điều khiển chuyển bước; máy học sinh chỉ đọc trạng thái và gửi câu trả lời.
*/
import type { BoDe } from '../chonCauHoi';

/** cho → cauHoi ⇄ dapAn → ketThuc; 'dong' = chủ phòng đóng phòng khi chưa bắt đầu. */
export type BuocPhong = 'cho' | 'cauHoi' | 'dapAn' | 'ketThuc' | 'dong';

export interface Phong {
  ma: string;            // mã 6 số
  ten: string;           // tên phòng do giáo viên đặt
  chuPhong: string;      // id của máy giáo viên
  tenChuPhong: string;
  boDe: BoDe;
  dsCau: number[];       // 20 số câu theo thứ tự hỏi
  buoc: BuocPhong;
  index: number;         // câu đang hỏi (0–19)
  batDauLuc: number;     // mốc thời gian (ms) bắt đầu bước hiện tại
  taoLuc: number;
}

export interface TraLoiPhong { chon: string | null; giay: number; dung: boolean; diem: number }

export interface NguoiChoi {
  id: string;
  ten: string;
  vaoLuc: number;
  tongDiem: number;
  soCauDung: number;
  tongThoiGian: number;
  traLoi: Record<string, TraLoiPhong>; // khóa = index câu
}

export interface DichVuPhong {
  cheDo: 'thu' | 'firebase';
  /** id ổn định của máy/người dùng hiện tại */
  layId(): Promise<string>;
  taoPhong(input: { ten: string; tenChuPhong: string; boDe: BoDe; dsCau: number[] }): Promise<string>;
  vaoPhong(ma: string, ten: string): Promise<{ ok: true } | { ok: false; loi: string }>;
  theoDoiPhong(ma: string, cb: (p: Phong | null) => void): () => void;
  theoDoiNguoiChoi(ma: string, cb: (ds: NguoiChoi[]) => void): () => void;
  capNhatPhong(ma: string, thayDoi: Partial<Pick<Phong, 'buoc' | 'index' | 'batDauLuc'>>): Promise<void>;
  guiTraLoi(ma: string, index: number, tl: TraLoiPhong): Promise<void>;
  /** Người chơi rời phòng: khi phòng còn đang chờ thì xóa tên khỏi danh sách; đã bắt đầu thì giữ điểm. */
  roiPhong(ma: string): Promise<void>;
  /** Đồng hồ dùng chung (Firebase: giờ máy chủ; chế độ thử: giờ máy) */
  bayGio(): number;
}

export function taoMaPhong(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}
export const hienMaPhong = (ma: string) => ma.replace(/^(\d{3})(\d{3})$/, '$1 $2');
