/*
  TRA CỨU CẨM NANG – chạy hoàn toàn trên máy người dùng. Tìm tài liệu cho trợ lý AI (troLyAI.ts),
  và tự trả lời khi chưa bật AI hoặc AI lỗi, hết lượt.
  Tìm trong: bộ câu hỏi (kèm lời giải), cẩm nang biển báo,
  cẩm nang tra cứu hành vi (mức phạt theo Nghị định 168/2024/NĐ-CP).
  Mọi câu trả lời đều trích nguyên văn từ tài liệu. Không tìm thấy thì nói rõ là không có.
*/
import { bienBao, cauHoi, cauHoiMeta, hanhVi, chuTimHanhVi, nhanMucPhat, tenDoiTuong, tenNhomHanhVi } from '../data';

export interface TaiLieu {
  id: string;
  tieuDe: string;
  traLoi: string;
  duongDan?: string;
  chuTimKiem: string; // chuỗi đã chuẩn hóa để so khớp
  trongSo: number;
  boTu?: BoTu;
  tuKhoa?: string;      // tính như từ trong tiêu đề
  phuongTien?: string;  // xe-may | o-to | xe-dap | di-bo … (chỉ hành vi)
}

export interface KetQuaTraCuu { chinh: TaiLieu | null; lienQuan: TaiLieu[] }

/** Bỏ dấu, chữ thường, đ → d. */
export function chuanHoa(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9.\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Giữ dấu tiếng Việt, chữ thường, bỏ ký tự đặc biệt. */
export function chuanHoaCoDau(s: string): string {
  return s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}.\s]/gu, ' ').replace(/\s+/g, ' ').trim();
}

const TU_BO_QUA = new Set(('la gi the nao khi em toi minh co khong duoc bi va cua cho nhu thi o mot nhung cac de phai nen neu ai hay hoi ban voi ve di den tu lam sao bao nhieu nhieu can nguoi minh oi a a nhe vay ra roi dang se da con hon rat tham gia giao thong nay hom luat quy dinh duong bo').split(' '));

/** Từ dừng khi người dùng gõ có dấu (để "chở", "đỏ" không bị bỏ như "cho", "do"). */
const TU_BO_QUA_CO_DAU = new Set(('là gì thế nào khi em tôi mình có không được bị và của cho như thì ở một những các để phải nên nếu ai hay hỏi bạn với về đi đến từ làm sao bao nhiêu nhiều cần người ơi à nhé vậy ra rồi đang sẽ đã còn hơn rất tham gia giao thông này hôm luật quy định đường bộ').split(' '));

/** Một từ của câu hỏi: dạng bỏ dấu và dạng có dấu. coDau = người dùng có gõ dấu. */
export interface Tu { tron: string; dau: string; coDau: boolean }

export function tachTuDayDu(s: string): Tu[] {
  return chuanHoaCoDau(s).split(' ').map((dau) => ({ dau, tron: chuanHoa(dau) }))
    .filter((t) => t.tron && (t.tron.length > 1 || /^\d+$/.test(t.tron)))
    .map((t) => ({ ...t, coDau: t.dau !== t.tron }))
    .filter((t) => !(t.coDau ? TU_BO_QUA_CO_DAU.has(t.dau) : TU_BO_QUA.has(t.tron)));
}

export function tachTu(s: string): string[] {
  return tachTuDayDu(s).map((t) => t.tron);
}

/** Bộ từ của một đoạn văn để so khớp: cả dạng bỏ dấu và có dấu. */
export interface BoTu { tron: Set<string>; dau: Set<string>; chuoiTron: string; chuoiDau: string }
export function taoBoTu(text: string): BoTu {
  const chuoiDau = chuanHoaCoDau(text), chuoiTron = chuanHoa(text);
  return { tron: new Set(chuoiTron.split(' ')), dau: new Set(chuoiDau.split(' ')), chuoiTron, chuoiDau };
}
/** Từ người dùng gõ có dấu thì so có dấu, gõ không dấu thì so không dấu. */
export const coTu = (b: BoTu, t: Tu) => (t.coDau ? b.dau.has(t.dau) : b.tron.has(t.tron));
export const coCum = (b: BoTu, a: Tu, c: Tu) => (a.coDau && c.coDau ? b.chuoiDau.includes(`${a.dau} ${c.dau}`) : b.chuoiTron.includes(`${a.tron} ${c.tron}`));

/** Một số cách nói thường gặp → từ có trong tài liệu. */
const DONG_NGHIA: Record<string, string[]> = {
  mu: ['mu', 'bao', 'hiem'], non: ['mu'], dien: ['dien', 'thoai'], phone: ['dien', 'thoai'], mua: ['mua', 'tron'],
  tron: ['tron', 'mua'], tai: ['tai', 'nan', 'va', 'cham'], nan: ['nan', 'thuong'], cuu: ['cuu', '115'],
  dua: ['dua', 'boc', 'dau', 'lang', 'lach'], sang: ['sang', 'duong'], tuoi: ['tuoi', 'gan', 'may'], ruou: ['ruou', 'bia'], bia: ['ruou', 'bia'],
  vang: ['vang', 'den'], do: ['do', 'den'], xe: [], tau: ['duong', 'sat'], sat: ['duong', 'sat']
};

function xayDung(): TaiLieu[] {
  const ds: TaiLieu[] = [];
  for (const c of cauHoi) {
    const dung = c.phuongAn[c.dapAn];
    const coChu = !/^[ABCD]$/.test(dung);
    ds.push({
      id: 'cau-' + c.so,
      tieuDe: c.cauHoi,
      traLoi: (coChu ? `${dung}.\n\n` : `Đáp án ${c.dapAn}.\n\n`) + c.giaiThich + (c.hinh ? '\n\n' + cauHoiMeta.hinhMuBaoHiemChuThich : ''),
      chuTimKiem: (`${c.cauHoi} ${coChu ? dung : ''} ${c.giaiThich}`),
      trongSo: 1
    });
  }
  for (const b of bienBao) {
    ds.push({
      id: 'bb-' + b.ma,
      tieuDe: `${b.ma} · ${b.ten}`,
      traLoi: `${b.yNghia}.\n\nNhận biết: ${b.nhanBiet}.\nLưu ý: ${b.luuY}.`,
      duongDan: `/cam-nang/bien-bao/${encodeURIComponent(b.ma)}`,
      chuTimKiem: (`biển báo ${b.ma} ${b.ma.replace('.', ' ')} ${b.ten} ${b.ten} ${b.yNghia} ${b.nhanBiet}`),
      trongSo: 1.1
    });
  }
  for (const h of hanhVi) {
    const ai = tenNhomHanhVi(h.nhom) ?? tenDoiTuong(h.doiTuong);
    ds.push({
      id: 'hv-' + h.id,
      tieuDe: `${h.ten} (${ai})`,
      traLoi: `Mức phạt: ${nhanMucPhat(h).replace(' đ', ' đồng')}${h.truDiem ? `, trừ ${h.truDiem} điểm giấy phép lái xe` : ''}.${h.boSung ? `\n${h.boSung}.` : ''}\n\nHành vi: ${h.noiDung}\n\nLuật quy định: ${h.quyDinh}`,
      duongDan: `/cam-nang/hanh-vi/${h.id}`,
      chuTimKiem: chuTimHanhVi(h),
      tuKhoa: h.tuKhoa,
      phuongTien: h.nhom ?? h.doiTuong,
      trongSo: 0.9
    });
  }
  return ds;
}

let chiMuc: TaiLieu[] | null = null;
const layChiMuc = () => (chiMuc ??= xayDung().map((d) => ({ ...d, boTu: taoBoTu(d.chuTimKiem), chuTimKiem: chuanHoa(d.chuTimKiem) })));

/** Chấm điểm mọi mục theo câu hỏi, cao trước. */
function chamDiem(cauHoiNguoiDung: string) {
  const tu = tachTuDayDu(cauHoiNguoiDung);
  const moRong = new Set<string>();
  tu.forEach((t) => (DONG_NGHIA[t.tron] ?? []).forEach((x) => moRong.add(x)));
  tu.forEach((t) => moRong.delete(t.tron));
  const maBien = chuanHoa(cauHoiNguoiDung).match(/\b([pwris]|dp)\.?\s?(\d{3}[a-z]?)\b/);
  const cum = chuanHoa(cauHoiNguoiDung);
  // Hỏi về mức phạt thì ưu tiên cẩm nang tra cứu hành vi.
  const hoiPhat = /\bphat\b/.test(cum);
  // Câu hỏi nhắc tới loại phương tiện nào thì ưu tiên hành vi của phương tiện đó.
  const ptHoi = /\bxe dap\b/.test(cum) ? 'xe-dap' : /\b(xe may|mo to|gan may|xe so|xe ga)\b/.test(cum) ? 'xe-may'
    : /\b(o to|oto|xe hoi)\b/.test(cum) ? 'o-to' : /\bdi bo\b/.test(cum) ? 'di-bo' : null;

  const diem = (tu.length ? layChiMuc() : []).map((d) => {
    const b = d.boTu!;
    const tieuDe = taoBoTu(d.tieuDe + ' ' + (d.tuKhoa ?? ''));
    let s = 0;
    for (const t of tu) if (coTu(tieuDe, t)) s += 1;
    for (const t of tu) if (coTu(b, t)) s += 2;
    for (const x of moRong) if (b.tron.has(x)) s += 1;
    // cụm hai từ liền nhau trùng khớp được cộng thêm
    for (let i = 0; i < tu.length - 1; i++) if (coCum(b, tu[i], tu[i + 1])) s += 2;
    if (maBien && d.id === 'bb-' + `${maBien[1]}.${maBien[2]}`.toUpperCase().replace('DP.', 'DP.')) s += 20;
    if (cum.length > 12 && d.chuTimKiem.includes(cum)) s += 6;
    // câu hỏi chứa nguyên tên mục (vd. "đường dành cho người đi bộ") thì mục đó đứng trước
    const ten = chuanHoa(d.tieuDe.split(' · ').pop() ?? '');
    // (tên ngắn như "đường trơn" chỉ tính khi người hỏi đang hỏi về biển báo)
    if (ten.length > 6 && cum.includes(ten) && (ten.split(' ').length >= 3 || (d.id.startsWith('bb-') && /\bbien\b/.test(cum)))) s += 8;
    const khop = tu.filter((t) => coTu(b, t) || coTu(tieuDe, t)).length;
    const he = d.trongSo * (hoiPhat && d.id.startsWith('hv-') ? 1.6 : 1) * (ptHoi && d.phuongTien ? (d.phuongTien === ptHoi ? 1 : 0.65) : 1);
    return { d, s: s * he, khop };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);

  return { diem, tu, maBien };
}

/** Các mục gần nhất với câu hỏi, dùng làm tài liệu cho trợ lý AI (không cần khớp chắc như traCuu). */
export const timTaiLieu = (cau: string, so: number): TaiLieu[] => { const { diem } = chamDiem(cau); return diem.filter((x) => x.s >= Math.max(3, diem[0].s * 0.4)).slice(0, so).map((x) => x.d); };

export function traCuu(cauHoiNguoiDung: string): KetQuaTraCuu {
  const { diem, tu, maBien } = chamDiem(cauHoiNguoiDung);
  if (!tu.length) return { chinh: null, lienQuan: [] };
  const nguong = Math.max(4, tu.length * 1.5);
  const duKhop = diem.length > 0 && (diem[0].khop / tu.length >= 0.5 || Boolean(maBien));
  if (!diem.length || diem[0].s < nguong || !duKhop) return { chinh: null, lienQuan: diem.slice(0, 2).filter((x) => x.s >= 3).map((x) => x.d) };
  return { chinh: diem[0].d, lienQuan: diem.slice(1, 4).filter((x) => x.s >= nguong * 0.6).map((x) => x.d) };
}

export const GOI_Y = [
  'Trời mưa đường trơn nên làm gì?',
  'Bao nhiêu tuổi được đi xe gắn máy?',
  'Thấy người bị nạn phải làm gì?',
  'Vượt đèn đỏ bằng xe máy bị phạt bao nhiêu?'
];
