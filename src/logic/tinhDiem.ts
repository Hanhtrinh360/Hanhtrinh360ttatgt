/*
  TÍNH ĐIỂM – mỗi câu tối đa 100 điểm.
  Thi trong phòng: đúng = 70 điểm + tối đa 30 điểm tốc độ. Sai hoặc hết giờ = 0. Không trừ điểm.
  Tự học: đúng = 100 điểm, không tính tốc độ.
  Đổi tỷ lệ: sửa CAU_HINH bên dưới.
*/
export const CAU_HINH = {
  DIEM_DUNG: 70,
  DIEM_TOC_DO: 30,
  DIEM_TU_HOC: 100,
  GIAY_MOI_CAU: 20,
  GIAY_HIEN_DAP_AN: 3,
  SO_CAU_MOI_LUOT: 20
};

export type CheDo = 'thi' | 'tuhoc';

export const XEP_LOAI = [
  { tu: 18, ten: 'Người tham gia giao thông gương mẫu' },
  { tu: 14, ten: 'Vững kiến thức' },
  { tu: 10, ten: 'Cần ôn thêm' },
  { tu: 0, ten: 'Hãy xem lại cẩm nang' }
];

export interface CauTraLoi {
  soCau: number;
  chon: string | null; // null = hết giờ
  dung: boolean;
  giayDaDung: number;
  giayCuaCau: number;
}

export function diemMotCau(dung: boolean, giayDaDung: number, giayCuaCau: number, cheDo: CheDo = 'thi'): number {
  if (!dung) return 0;
  if (cheDo === 'tuhoc') return CAU_HINH.DIEM_TU_HOC;
  if (giayDaDung >= giayCuaCau) return 0;
  const conLai = Math.max(0, giayCuaCau - Math.max(0, giayDaDung));
  return Math.round(CAU_HINH.DIEM_DUNG + CAU_HINH.DIEM_TOC_DO * (conLai / giayCuaCau));
}

export function chuoiDungHienTai(ds: CauTraLoi[]): number {
  let n = 0;
  for (let i = ds.length - 1; i >= 0 && ds[i].dung; i--) n++;
  return n;
}

export function xepLoaiTheoSoCau(soCauDung: number, soCau: number): string {
  const quyDoi20 = soCau ? (soCauDung / soCau) * 20 : 0;
  return (XEP_LOAI.find((x) => quyDoi20 >= x.tu) ?? XEP_LOAI[XEP_LOAI.length - 1]).ten;
}

export interface TongKet {
  tongDiem: number;
  diemToiDa: number;
  soCauDung: number;
  soCau: number;
  diemThang10: number;
  xepLoai: string;
  chuoiDaiNhat: number;
  tongThoiGian: number;
  cauSai: CauTraLoi[];
}

export function tongKet(ds: CauTraLoi[], cheDo: CheDo = 'thi', soCau = ds.length): TongKet {
  let tongDiem = 0, soCauDung = 0, tongThoiGian = 0, chuoiDaiNhat = 0, chuoi = 0;
  const cauSai: CauTraLoi[] = [];
  for (const c of ds) {
    tongDiem += diemMotCau(c.dung, c.giayDaDung, c.giayCuaCau, cheDo);
    tongThoiGian += Math.min(c.giayDaDung, c.giayCuaCau);
    if (c.dung) { soCauDung++; chuoi++; chuoiDaiNhat = Math.max(chuoiDaiNhat, chuoi); }
    else { chuoi = 0; cauSai.push(c); }
  }
  return {
    tongDiem,
    diemToiDa: soCau * 100,
    soCauDung,
    soCau,
    diemThang10: soCau ? Math.round((soCauDung / soCau) * 100) / 10 : 0,
    xepLoai: xepLoaiTheoSoCau(soCauDung, soCau),
    chuoiDaiNhat,
    tongThoiGian: Math.round(tongThoiGian * 10) / 10,
    cauSai
  };
}

export interface NguoiChoiXepHang { tongDiem: number; tongThoiGian: number }
/** Điểm cao trước; bằng điểm thì ai có tổng thời gian ngắn hơn đứng trên. */
export function xepHang<T extends NguoiChoiXepHang>(ds: T[]): (T & { hang: number })[] {
  return [...ds]
    .sort((a, b) => b.tongDiem - a.tongDiem || a.tongThoiGian - b.tongThoiGian)
    .map((p, i) => ({ ...p, hang: i + 1 }));
}

export const dinhDangDiem = (n: number) => n.toLocaleString('vi-VN');
export const dinhDangThang10 = (n: number) => n.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
