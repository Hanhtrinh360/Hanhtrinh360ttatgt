/*
  CHỌN CÂU HỎI CHO MỘT LƯỢT (luôn 20 câu):
  - Bộ THCS: đủ 20 câu 1–20, thứ tự ngẫu nhiên.
  - Bộ THPT: ngẫu nhiên 20 câu trong câu 21–50, thứ tự ngẫu nhiên.
  - Cả 50 câu: ngẫu nhiên 20 câu trong 50 câu (nhóm hỗn hợp), thứ tự ngẫu nhiên.
  Mỗi lần gọi (mỗi lượt luyện tập, mỗi phòng thi) là một bộ mới.
  Khi lấy ngẫu nhiên, không để các câu gần như trùng ý ra cùng một lượt (CAP_TRUNG_Y).
  Nội dung câu hỏi và chữ của từng phương án giữ nguyên như file của trường.
  Vị trí A/B/C/D được xếp lại lúc hiển thị (chiaDeuDapAn) để đáp án đúng rơi đều vào cả 4 ô:
  - Luyện tập: ngẫu nhiên mỗi lượt.
  - Phòng thi: tính từ mã phòng (cauCuaPhong) nên mọi máy trong phòng thấy cùng một thứ tự.
*/
import { CHU_CAI, cauHoi, timCauHoi, type CauHoi, type ChuCai } from '../data';
import { CAU_HINH } from './tinhDiem';

export type BoDe = 'THCS' | 'THPT' | 'TAT_CA';

/** Tên bộ hiện trên web. Cố ý không ghi số lượng câu hỏi. */
export const BO_DE: Record<BoDe, { ten: string }> = {
  THCS: { ten: 'Bộ THCS' },
  THPT: { ten: 'Bộ THPT' },
  TAT_CA: { ten: 'Ngẫu nhiên' }
};

/** Các cặp câu gần như cùng một ý: không ra chung một lượt. */
export const CAP_TRUNG_Y: [number, number][] = [[30, 49]];

function tronNgauNhien<T>(ds: T[], rand: () => number): T[] {
  const a = [...ds];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function chonCauHoi(bo: BoDe, rand: () => number = Math.random, soCau = CAU_HINH.SO_CAU_MOI_LUOT): number[] {
  if (bo === 'THCS') return tronNgauNhien(cauHoi.filter((c) => c.bo === 'THCS').map((c) => c.so), rand).slice(0, soCau);
  const nguon = cauHoi.filter((c) => (bo === 'THPT' ? c.bo === 'THPT' : true)).map((c) => c.so);
  const chon: number[] = [];
  for (const so of tronNgauNhien(nguon, rand)) {
    if (chon.length >= soCau) break;
    const biTrung = CAP_TRUNG_Y.some(([a, b]) => (so === a && chon.includes(b)) || (so === b && chon.includes(a)));
    if (!biTrung) chon.push(so);
  }
  return chon;
}

/** Câu có phương án chính là nhãn A/B/C/D in trên hình (mũ bảo hiểm): không đổi vị trí được. */
const theoHinh = (c: CauHoi) => CHU_CAI.every((k) => c.phuongAn[k] === k);

/**
 * Xếp lại vị trí phương án để đáp án đúng chia đều cho A, B, C, D trong cả lượt (20 câu → mỗi chữ 5 câu), thứ tự ngẫu nhiên.
 * Chỉ đổi vị trí, không đổi chữ. Trả về bản sao câu hỏi đã xếp; dữ liệu gốc không bị sửa.
 */
export function chiaDeuDapAn(dsCau: number[], rand: () => number = Math.random): CauHoi[] {
  const ds = dsCau.map((so) => timCauHoi(so)!);
  const conLai: Record<ChuCai, number> = { A: 0, B: 0, C: 0, D: 0 };
  tronNgauNhien(CHU_CAI, rand).forEach((k, i) => { conLai[k] = Math.floor(ds.length / 4) + (i < ds.length % 4 ? 1 : 0); });
  ds.filter(theoHinh).forEach((c) => { conLai[c.dapAn]--; });
  const viTri = tronNgauNhien(CHU_CAI.flatMap((k) => Array<ChuCai>(Math.max(0, conLai[k])).fill(k)), rand);
  return ds.map((c) => {
    if (theoHinh(c)) return c;
    const dapAn = viTri.pop() ?? c.dapAn;
    const sai = tronNgauNhien(CHU_CAI.filter((k) => k !== c.dapAn), rand);
    const phuongAn = Object.fromEntries(CHU_CAI.map((k) => [k, c.phuongAn[k === dapAn ? c.dapAn : sai.pop()!]])) as CauHoi['phuongAn'];
    return { ...c, phuongAn, dapAn };
  });
}

/** Bộ sinh số ngẫu nhiên có hạt giống: cùng một chuỗi luôn cho cùng một dãy số. */
function nguonTheoChuoi(chuoi: string): () => number {
  let h = 2166136261;
  for (const c of chuoi) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Câu hỏi của một phòng thi, đã chia đều đáp án A/B/C/D. Mọi máy trong phòng ra cùng kết quả vì tính từ mã phòng. */
export const cauCuaPhong = (ma: string, dsCau: number[]): CauHoi[] => chiaDeuDapAn(dsCau, nguonTheoChuoi(ma));

/** Bộ đề mặc định theo vai trò đã chọn ở màn Thông tin cá nhân. */
export const boDeTheoVaiTro = (vaiTro: 'THCS' | 'THPT' | 'GV'): BoDe => (vaiTro === 'THPT' ? 'THPT' : vaiTro === 'GV' ? 'TAT_CA' : 'THCS');
