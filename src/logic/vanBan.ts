/*
  TÌM TRONG VĂN BẢN LUẬT – nguyên văn các luật, nghị định trong content/van-ban/*.json, tách theo Điều, khoản, điểm.
  Thêm văn bản: đặt file cùng cấu trúc vào content/van-ban/ (không cần sửa code). File chỉ tải khi người dùng mở trợ lý AI.
*/
import { chuanHoa, chuanHoaCoDau } from './traCuu';

interface Khoan { so: string; mo: string; diem?: [string, string, number?][]; tru?: number }
export interface VanBan { ten: string; soHieu: string; loai: string; ghiChu?: string; dieu: { so: number | string; ten: string; khoan: Khoan[] }[] }

/** Một đơn vị tìm kiếm: một điểm, hoặc một khoản không chia điểm. */
interface DonVi { vb: VanBan; dieu: number | string; tenDieu: string; khoan: string; mo: string; diem?: string; chu: string; tru?: number; tuoc?: string; tan: Map<string, number>; dai: number }
export interface DoanLuat { id: string; tieuDe: string; noiDung: string; diem: number }

const TU_DUNG = new Set('la gi the nao khi em toi minh co khong duoc bi va cua cho nhu thi o mot nhung cac de phai nen neu ai hay hoi ban voi ve den tu lam sao bao nhieu can nguoi oi nhe vay ra roi dang se da con hon rat nay hom quy dinh theo tai trong ma hoac do cung nhieu may xin biet'.split(' '));

/** Cách nói thường ngày → chữ dùng trong luật. */
const DOI_CHU: [RegExp, string][] = [
  [/vượt đèn( đỏ| vàng)?|đèn đỏ|vuot den|den do/i, 'không chấp hành hiệu lệnh của đèn tín hiệu giao thông'],
  [/xe máy|xe may|xe số|xe tay ga/i, 'xe mô tô xe gắn máy'], [/xe hơi|oto|xe con|xế hộp/i, 'xe ô tô'], [/50\s?cc|xe 50|dưới 50 phân khối/i, 'xe gắn máy độ tuổi'],
  [/bằng lái|bang lai|gplx|bằng a1|bằng b1/i, 'giấy phép lái xe'], [/(không|chưa) có (bằng|giấy phép|gplx)|khong co bang/i, 'vi phạm quy định về điều kiện của người điều khiển xe cơ giới: không có giấy phép lái xe, xe mô tô có dung tích xi-lanh dưới 125 cm3'], [/(bao nhiêu|mấy|12) điểm/i, 'điểm của giấy phép lái xe bao gồm 12 điểm'], [/trời mưa|đường trơn|troi mua/i, 'giảm tốc độ điều kiện trời mưa mặt đường trơn trượt'], [/bị nạn|gặp tai nạn|thấy tai nạn/i, 'cứu giúp người bị nạn vụ tai nạn giao thông có mặt tại nơi xảy ra'], [/cà vẹt|ca vet|giấy tờ xe|đăng ký xe/i, 'chứng nhận đăng ký xe'],
  [/rượu|bia|say xỉn|nhậu|ruou|nồng độ cồn|nong do con/i, 'trong máu hoặc hơi thở có nồng độ cồn'], [/ma túy|ma tuy|cần sa|chất cấm/i, 'trong cơ thể có chất ma túy'],
  [/bốc đầu|boc dau/i, 'điều khiển xe chạy bằng một bánh'], [/đua xe|dua xe/i, 'đua xe trái phép'], [/lạng lách|lang lach|đánh võng/i, 'lạng lách đánh võng'],
  [/kẹp (ba|3)|chở (ba|3|bốn|4)|đi (ba|3) người/i, 'chở theo từ 03 người trở lên trên xe chở theo 02 người'], [/kẹp (đôi|hai)/i, 'chở theo 02 người'],
  [/mũ bảo hiểm|đội mũ|nón bảo hiểm|đội nón|mu bao hiem/i, 'không đội mũ bảo hiểm cho người đi mô tô xe máy'],
  [/csgt|công an giao thông/i, 'cảnh sát giao thông'], [/đăng kiểm|dang kiem/i, 'kiểm định an toàn kỹ thuật và bảo vệ môi trường'],
  [/bảo hiểm xe|bao hiem xe/i, 'bảo hiểm bắt buộc trách nhiệm dân sự của chủ xe cơ giới'], [/điện thoại|dien thoai|nghe máy|nhắn tin|tai nghe/i, 'dùng tay cầm và sử dụng điện thoại thiết bị âm thanh'],
  [/vỉa hè|via he/i, 'vỉa hè hè phố'], [/xi nhan|xi-nhan|signal/i, 'tín hiệu báo hướng rẽ chuyển hướng'], [/phóng nhanh|chạy nhanh|quá tốc|qua toc/i, 'chạy quá tốc độ quy định'],
  [/đưa đón (học sinh|trẻ)|xe (buýt )?(trường học|học sinh)|xe (buýt )?của trường/i, 'xe ô tô kinh doanh vận tải chở trẻ em mầm non học sinh'], [/màu (sơn|gì|nào)|sơn màu/i, 'màu sơn của xe ô tô phải được sơn màu bên ngoài thân xe'],
  [/(học|dạy) (những |cái )?gì/i, 'nội dung giáo dục kiến thức pháp luật về trật tự an toàn giao thông đường bộ đối với học sinh bao gồm'], [/mở quán|lấn (chiếm|đường)|hàng quán|dựng lều/i, 'dựng rạp lều quán công trình trái phép trong phạm vi đất dành cho kết cấu hạ tầng đường bộ'],
  [/thuê xe|xe tự lái|thue xe/i, 'kinh doanh dịch vụ cho thuê phương tiện để tự lái hợp đồng cho thuê phương tiện'],
  [/cứu thương|cứu hỏa|xe ưu tiên/i, 'xe ưu tiên nhường đường'], [/thắt dây|dây an toàn|that day/i, 'không thắt dây đai an toàn'], [/trẻ em|em bé|con nhỏ|ghế trẻ/i, 'chở trẻ em dưới 10 tuổi và chiều cao dưới 1,35 mét trên xe ô tô thiết bị an toàn phù hợp cho trẻ em'], [/xe ghép|xe tiện chuyến|chở khách (thu tiền|lấy tiền|chui)|xe dù/i, 'xe ô tô không kinh doanh vận tải hành khách nhưng chở người có thu tiền'],
  [/bỏ chạy|bỏ trốn/i, 'gây tai nạn không dừng ngay phương tiện không giữ nguyên hiện trường'], [/giam xe|giữ xe|tịch thu/i, 'tạm giữ phương tiện tịch thu'],
  [/chưa đủ tuổi|bao nhiêu tuổi|mấy tuổi|đủ tuổi|độ tuổi|bao nhieu tuoi|may tuoi/i, 'độ tuổi của người lái xe đủ tuổi trở lên được'], [/nẹt pô|net po|rú ga/i, 'sử dụng còi rú ga nẹt pô'],
  [/biển số|bien so/i, 'biển số xe'], [/đi bộ|di bo/i, 'người đi bộ'], [/sang đường|qua đường/i, 'người đi bộ qua đường']
];

const PHAN = /[^\s]+/g;
/** Dưới điểm này coi như câu hỏi không liên quan tới luật giao thông (đo bằng bộ câu thử trong logic.test.ts). */
export const NGUONG_LUAT = 15;
/** Đếm từ: dạng bỏ dấu, dạng có dấu và cặp hai từ liền nhau (cặp giúp phân biệt nghĩa). */
function dem(chu: string, vao: Map<string, number>, he: number) {
  const dau = chuanHoaCoDau(chu).replace(/\.(?=\s|$)/g, ' ').match(PHAN) ?? [];
  let truoc = '';
  for (const d of dau) {
    const t = chuanHoa(d).replace(/^0+(?=\d)/, ''); if (!t) continue;
    if (truoc) { const c = truoc + '_' + t; vao.set(c, (vao.get(c) ?? 0) + he); }
    if (!TU_DUNG.has(t)) { vao.set(t, (vao.get(t) ?? 0) + he); if (d !== t) vao.set('~' + d, (vao.get('~' + d) ?? 0) + he); }
    truoc = t;
  }
}

/** Hành vi nào bị tước giấy phép lái xe: đọc từ các khoản "Thực hiện hành vi quy định tại … bị tước quyền sử dụng giấy phép lái xe từ X tháng đến Y tháng". */
function tuocBang(ks: Khoan[]) {
  const kq = new Map<string, string>();
  for (const k of ks) for (const t of [k.mo, ...(k.diem ?? []).map((x) => x[1])]) {
    const m = t.match(/quy định tại (.+?) Điều này.*tước quyền sử dụng giấy phép lái xe từ (\d+) tháng đến (\d+) tháng/);
    if (!m) continue;
    for (const x of m[1].matchAll(/((?:điểm [a-zđ](?:, | và )?)*)\s*khoản (\d+[a-z]?)/g)) {
      const cac = [...x[1].matchAll(/điểm ([a-zđ])/g)].map((y) => y[1]);
      for (const c of cac.length ? cac : ['']) kq.set(x[2] + c, `từ ${m[2]} đến ${m[3]} tháng`);
    }
  }
  return kq;
}

export interface ChiMucLuat { dv: DonVi[]; tanSo: Map<string, number>; tb: number }
export function lapChiMuc(ds: VanBan[]): ChiMucLuat {
  const dv: DonVi[] = [];
  const them = (d: Omit<DonVi, 'tan' | 'dai'>) => {
    const tan = new Map<string, number>();
    dem(d.chu, tan, 1); if (d.diem) dem(d.mo, tan, 0.35); dem(d.tenDieu, tan, 0.5);
    dv.push({ ...d, tan, dai: chuanHoa(d.chu).split(' ').length + 8 });
  };
  for (const vb of ds) for (const d of vb.dieu) {
    const tuoc = tuocBang(d.khoan);
    for (const k of d.khoan) {
      const chung = { vb, dieu: d.so, tenDieu: d.ten, khoan: k.so, mo: k.mo };
      if (k.diem?.length) for (const [c, chu, tru] of k.diem) them({ ...chung, diem: c, chu, tru, tuoc: tuoc.get(k.so + c) ?? tuoc.get(k.so) });
      else them({ ...chung, chu: k.mo, tru: k.tru, tuoc: tuoc.get(k.so) });
    }
  }
  const tanSo = new Map<string, number>();
  for (const d of dv) for (const t of d.tan.keys()) tanSo.set(t, (tanSo.get(t) ?? 0) + 1);
  return { dv, tanSo, tb: dv.reduce((a, d) => a + d.dai, 0) / Math.max(1, dv.length) };
}

const cat = (s: string, n: number) => (s.length > n ? s.slice(0, s.lastIndexOf(' ', n)) + '…' : s);

/** Tìm các khoản luật gần nhất với câu hỏi (BM25). Các điểm cùng một khoản được gộp lại. */
export function timLuat(cm: ChiMucLuat, cau: string, soDoan = 4): DoanLuat[] {
  const hoi = new Map<string, number>(); dem(cau, hoi, 1);
  // Chữ có dấu không xuất hiện trong luật ("cười") thì không ghép cặp theo dạng bỏ dấu ("cuối đi"), tránh khớp nhầm.
  const la = (cap: string) => cap.split('_').some((t) => [...hoi.keys()].some((k) => k[0] === '~' && chuanHoa(k.slice(1)) === t && !cm.tanSo.has(k)));
  for (const t of [...hoi.keys()]) if (t.includes('_') && la(t)) hoi.delete(t);
  const them = new Map<string, number>();
  for (const [m, chu] of DOI_CHU) if (m.test(cau)) dem(chu, them, 0.7);
  for (const [t, s] of them) hoi.set(t, Math.max(hoi.get(t) ?? 0, s));
  // Hỏi thẳng "Điều 7 nghị định 168", "khoản 2 điều 10 luật 36"
  const c = chuanHoa(cau), dieu = c.match(/\bdieu (\d{1,3}[a-z]?)\b/)?.[1], khoan = c.match(/\bkhoan (\d{1,2}[a-z]?)\b/)?.[1];
  const hoiPhat = /\b(phat|tru diem|tru may diem|tuoc|muc phat)\b/.test(c), hoiVb = (v: VanBan) => new RegExp(`\\b${v.soHieu.split('/')[0]}\\b`).test(c);
  // Loại xe trong câu hỏi: ưu tiên Điều nói về loại xe đó.
  const xe = /\bxe dap\b/.test(c) ? /xe dap/ : /\b(xe may|mo to|gan may|xe so|xe ga)\b/.test(c) ? /mo to/ : /\b(o to|oto|xe hoi)\b/.test(c) ? /o to/ : /\bdi bo\b/.test(c) ? /di bo/ : null;
  const N = cm.dv.length;
  const cham = cm.dv.map((d) => {
    let s = 0;
    for (const [t, he] of hoi) {
      const f = d.tan.get(t); if (!f) continue;
      const idf = Math.log(1 + (N - cm.tanSo.get(t)! + 0.5) / (cm.tanSo.get(t)! + 0.5));
      s += he * (t.includes('_') ? 1.3 : t[0] === '~' ? 0.6 : 0.7) * idf * (f * 2.2) / (f + 1.2 * (0.35 + 0.65 * d.dai / cm.tb));
    }
    if (s) {
      if (hoiPhat) s *= d.vb.loai === 'Nghị định' && /^(Phạt|Tịch thu)/.test(d.mo) ? 1.35 : 0.8;
      if (xe) { const ten = chuanHoa(d.tenDieu); s *= xe.test(ten) ? 1.12 : /(xe dap|mo to|o to|di bo|may chuyen dung)/.test(ten) ? 0.7 : 1; }
    }
    if (dieu && String(d.dieu) === dieu && (!khoan || d.khoan === khoan)) s += cm.dv.some((x) => hoiVb(x.vb)) ? (hoiVb(d.vb) ? 60 : 0) : 25;
    return { d, s };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);

  const nhom = new Map<string, { d: DonVi[]; s: number }>();
  for (const { d, s } of cham.slice(0, 40)) {
    const id = `${d.vb.soHieu}-${d.dieu}-${d.khoan}`, g = nhom.get(id);
    if (!g) { if (nhom.size < soDoan) nhom.set(id, { d: [d], s }); } else if (s >= g.s * 0.55 && g.d.length < 4) g.d.push(d);
  }
  return [...nhom].map(([id, g]) => {
    const a = g.d[0], ten = `${a.vb.loai} ${a.vb.soHieu}, Điều ${a.dieu}${a.khoan ? `, khoản ${a.khoan}` : ''}`;
    const tru = (d: DonVi) => (d.tru ? ` [Bị trừ ${d.tru} điểm giấy phép lái xe]` : '') + (d.tuoc ? ` [Bị tước quyền sử dụng giấy phép lái xe ${d.tuoc}]` : '');
    const noiDung = a.diem
      ? `${cat(a.mo, 400)}\n${g.d.sort((x, y) => x.diem!.localeCompare(y.diem!, 'vi')).map((d) => `${d.diem}) ${cat(d.chu, 500)}${tru(d)}`).join('\n')}`
      : cat(a.chu, 1100) + tru(a);
    return { id, tieuDe: `${ten} (${cat(a.tenDieu, 160)})`, noiDung, diem: g.s };
  });
}

let cho: Promise<ChiMucLuat> | null = null;
/** Tải văn bản luật một lần, dùng lại cho các câu sau. */
export const taiLuat = (): Promise<ChiMucLuat> => (cho ??= Promise.all(Object.values(import.meta.glob<{ default: VanBan }>('../../content/van-ban/*.json')).map((f) => f().then((m) => m.default)))
  .then(lapChiMuc).catch((e) => { cho = null; throw e; }));
