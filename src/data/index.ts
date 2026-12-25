/*
  Lớp dữ liệu: đọc nội dung từ thư mục content/ (file JSON).
  Sửa câu hỏi, cẩm nang, biển báo: chỉ sửa file JSON, không cần sửa code.
*/
import cauHoiJson from '../../content/cau-hoi.json';
import bienBaoJson from '../../content/bien-bao.json';
import lienKetJson from '../../content/lien-ket-cam-nang.json';
import trangWebJson from '../../content/trang-web.json';
import hanhViJson from '../../content/hanh-vi.json';

export type ChuCai = 'A' | 'B' | 'C' | 'D';
export const CHU_CAI: ChuCai[] = ['A', 'B', 'C', 'D'];

export interface CauHoi {
  so: number;
  cauHoi: string;
  phuongAn: Record<ChuCai, string>;
  dapAn: ChuCai;
  giaiThich: string;
  nhomTuoi: string;
  bo: 'THCS' | 'THPT';
  hinh: string | null;
}

export interface HinhBien {
  kieu: 'cam' | 'nguoc-chieu' | 'cam-dung-do' | 'het-cam' | 'het' | 'nguy-hiem' | 'tam-giac-nguoc' | 'hieu-lenh' | 'het-hieu-lenh' | 'dung-lai' | 'chi-dan' | 'uu-tien' | 'bien-phu';
  kyHieu?: string;
  gachCheo?: boolean;
  so?: string;
  chu?: string;
  x?: boolean;
}

export interface BienBao {
  ma: string;
  nhom: 'P' | 'W' | 'R' | 'I' | 'S';
  ten: string;
  nhanBiet: string;
  yNghia: string;
  luuY: string;
  hinh: HinhBien;
}

export interface NhomBien { ma: BienBao['nhom']; ten: string; hinhDang: string; yNghia: string; canLam: string }

export const cauHoi = cauHoiJson.cauHoi as CauHoi[];
export const cauHoiMeta = cauHoiJson.meta;
export const bienBao = bienBaoJson.bienBao as BienBao[];
export const bienBaoMeta = bienBaoJson.meta as typeof bienBaoJson.meta & { nhom: NhomBien[] };
export const trangWeb = trangWebJson;

/* ── Cẩm nang tra cứu hành vi (content/hanh-vi.json) ── */
export type DoiTuongHanhVi = 'xe-may' | 'o-to' | 'khac';
export interface HanhVi {
  id: string;
  doiTuong: DoiTuongHanhVi;
  nhom?: string;            // nhóm con (xe đạp, người đi bộ, chủ xe…)
  chuDe: string;
  ten: string;              // tên ngắn để hiện trong danh sách
  noiDung: string;          // mô tả hành vi theo Nghị định
  phat?: { tu: number; den: number }; // mức phạt tiền (đồng)
  hinhThuc?: string;        // khi không phạt tiền: "Phạt cảnh cáo", "Tịch thu phương tiện"
  boSung?: string;          // hình thức phạt bổ sung, ghi chú mức phạt tổ chức
  truDiem?: number;         // số điểm giấy phép lái xe bị trừ
  canCu: string;            // "Điều 7, khoản 7, điểm c"
  quyDinh: string;          // quy định của luật mà hành vi vi phạm
  quyDinhCanCu: string;
  phoBien?: boolean;        // hiện ở "Hành vi được tra cứu nhiều"
  tuKhoa?: string;          // cách nói thường gặp, giúp tìm kiếm
}
export const hanhVi = hanhViJson.hanhVi as HanhVi[];
export const hanhViMeta = hanhViJson.meta;
export const timHanhVi = (id: string) => hanhVi.find((h) => h.id === id);
export const tenChuDe = (ma: string) => hanhViMeta.chuDe.find((c) => c.ma === ma)?.ten ?? ma;
export const tenNhomHanhVi = (ma?: string) => hanhViMeta.nhom.find((n) => n.ma === ma)?.ten;
export const tenDoiTuong = (ma: DoiTuongHanhVi) => hanhViMeta.doiTuong.find((d) => d.ma === ma)?.ten ?? ma;

/** Chữ dùng để tìm kiếm một hành vi. chinh: tên, từ khóa riêng, mô tả. phu: quy định, chủ đề, loại phương tiện. */
export function chuTimHanhViTach(h: HanhVi): { chinh: string; phu: string } {
  const cd = hanhViMeta.chuDe.find((c) => c.ma === h.chuDe);
  const dt = hanhViMeta.doiTuong.find((d) => d.ma === h.doiTuong) as { tuKhoa?: string } | undefined;
  const nh = hanhViMeta.nhom.find((n) => n.ma === h.nhom) as { ten: string; tuKhoa?: string } | undefined;
  return {
    chinh: [h.ten, h.tuKhoa, h.noiDung].filter(Boolean).join(' '),
    phu: [h.quyDinh, cd?.ten, cd?.tuKhoa, dt?.tuKhoa, nh?.ten, nh?.tuKhoa, 'phạt mức phạt xử phạt vi phạm'].filter(Boolean).join(' ')
  };
}
export const chuTimHanhVi = (h: HanhVi) => { const c = chuTimHanhViTach(h); return `${h.ten} ${c.chinh} ${c.phu}`; };

/** 4000000 → "4.000.000" */
export const dinhDangTien = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
/** Mức phạt hiển thị trên nhãn đỏ. */
export const nhanMucPhat = (h: HanhVi) => h.phat ? `${dinhDangTien(h.phat.tu)} – ${dinhDangTien(h.phat.den)} đ` : (h.hinhThuc ?? '');
/** Căn cứ đầy đủ, ví dụ "Điều 7, khoản 7, điểm c Nghị định 168/2024/NĐ-CP". */
export const canCuDayDu = (h: HanhVi) => `${h.canCu} Nghị định 168/2024/NĐ-CP`;

export const timCauHoi = (so: number) => cauHoi.find((c) => c.so === so);
export const timBienBao = (ma: string) => bienBao.find((b) => b.ma.toLowerCase() === ma.toLowerCase());
export const tenNhomBien = (ma: BienBao['nhom']) => bienBaoMeta.nhom.find((n) => n.ma === ma)?.ten ?? ma;

/** Đường dẫn tới file trong public/ (chạy được cả khi web đặt trong thư mục con). */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export type LienKetCamNang =
  | { loai: 'bien-bao'; ma: string; ten: string; duongDan: string }
  | { loai: 'hanh-vi'; id: string; ten: string; duongDan: string };

/** Mục cẩm nang liên quan tới một câu hỏi (cho nút "Xem trong cẩm nang"). Không có thì trả null. */
export function lienKetCamNang(soCau: number): LienKetCamNang | null {
  const ma = (lienKetJson.bienBao as Record<string, string>)[String(soCau)];
  const b = ma ? timBienBao(ma) : undefined;
  if (b) return { loai: 'bien-bao', ma: b.ma, ten: b.ten, duongDan: `/cam-nang/bien-bao/${encodeURIComponent(b.ma)}` };
  const id = (lienKetJson.hanhVi as Record<string, string>)[String(soCau)];
  const h = id ? hanhVi.find((x) => x.id === id) : undefined;
  if (h) return { loai: 'hanh-vi', id: h.id, ten: h.ten, duongDan: `/cam-nang/hanh-vi/${h.id}` };
  return null;
}
