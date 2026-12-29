/*
  TRỢ LÝ AI – gửi câu hỏi tới máy chủ (worker/tro-ly-ai.js) và nhận câu trả lời từng chữ.
  Bật bằng cách điền địa chỉ máy chủ vào content/tro-ly-ai.json. Để trống hoặc máy chủ lỗi, hết lượt: dùng tra cứu trong cẩm nang.
*/
import cauHinh from '../../content/tro-ly-ai.json';
import { timTaiLieu } from './traCuu';
import { NGUONG_LUAT, taiLuat, timLuat } from './vanBan';

export const chuanDiaChi = (d: string) => { const c = d.trim().replace(/\/+$/, ''); return !c ? '' : /^https?:\/\//.test(c) ? c : `https://${c}`; };
const DIA_CHI = chuanDiaChi((import.meta.env.VITE_DIA_CHI_AI as string | undefined) || cauHinh.diaChi);
export const coAI = Boolean(DIA_CHI);

export interface TinNhan { ai: boolean; chu: string }

/** Ẩn email và số điện thoại trước khi gửi đi. */
export const anThongTin = (s: string) => s
  .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[đã ẩn]')
  .replace(/(^|[^\d.])((?:\+84|0)(?:[\s.-]?\d){8,10})(?!\d)/g, '$1[đã ẩn]');

/** Một mục tài liệu gửi kèm cho AI: khoản luật nguyên văn hoặc mục cẩm nang. */
export interface TaiLieuAI { tieuDe: string; noiDung: string }

const LOAI_XE = /xe\s+(máy|mô tô|gắn máy|đạp|hơi|số|ga)|mô tô|ô\s?tô|đi bộ/gi;
/** Câu hỏi nối tiếp ("còn ô tô thì sao?") được tìm cùng câu trước, lấy loại xe theo câu mới. */
export const ghepCau = (cau: string, truoc?: string) => (truoc ? `${cau} ${cau.match(LOAI_XE) ? truoc.replace(LOAI_XE, ' ') : truoc}` : cau);
const laCauNoi = (c: string) => /^(còn|thế|vậy|nếu|thì|con|the|vay)(\s|$)|thì sao|vậy sao|thế nào nữa/i.test(c.trim())
  || (c.trim().split(/\s+/).length <= 5 && /phạt|điểm|bao nhiêu|mấy|vì sao|tại sao|khi nào|xe|ô tô|phat|diem|bao nhieu/i.test(c));

/**
  Chọn tài liệu cho câu hỏi: tối đa 4 khoản luật và 2 mục cẩm nang (hành vi, biển báo). Rỗng = ngoài phạm vi, không hỏi AI.
  Không gửi bộ câu hỏi của trường.
*/
export async function chonTaiLieu(cau: string, cauTruoc?: string): Promise<TaiLieuAI[]> {
  const cm = await taiLuat();
  let luat = timLuat(cm, cau), hoi = cau;
  if (cauTruoc && (laCauNoi(cau) || !luat.length || luat[0].diem < NGUONG_LUAT)) {
    const ghep = ghepCau(cau, cauTruoc), l2 = timLuat(cm, ghep);
    // câu mới phải tự có chút liên quan, hoặc là câu nói tiếp; "Messi đá cho đội nào" sau câu về luật vẫn là ngoài phạm vi
    if (laCauNoi(cau) && l2.length && l2[0].diem >= NGUONG_LUAT) { luat = l2; hoi = ghep; }
  }
  const camNang = timTaiLieu(hoi, 6).filter((t) => !t.id.startsWith('cau-')).slice(0, 2);
  const coMaBien = /\b(biển|bien)\b/i.test(cau) && camNang.some((t) => t.id.startsWith('bb-'));
  if (!coMaBien && (!luat.length || luat[0].diem < NGUONG_LUAT)) return [];
  const ghim = HOI_BANG.test(cau) && HOI_CAN.test(cau) ? [GIAY_PHEP] : [];
  return [
    ...ghim,
    ...camNang.slice(0, 2 - ghim.length).map((t) => ({ tieuDe: `Cẩm nang${t.id.startsWith('bb-') ? '' : ', hành vi VI PHẠM bị phạt'}: ${t.tieuDe}`, noiDung: t.traLoi.slice(0, 700) })),
    ...luat.filter((l) => l.diem >= luat[0].diem * 0.45).map((l) => ({ tieuDe: l.tieuDe, noiDung: l.noiDung }))
  ];
}

/*
  Câu hỏi "có cần bằng lái không": luôn gửi kèm phần tóm tắt này. Nếu chỉ có mục phạt "không có giấy phép lái xe",
  AI dễ hiểu ngược thành "không cần giấy phép". Tóm tắt từ Luật 36/2024/QH15: Điều 34, 56, 57, 59.
*/
const HOI_BANG = /bằng lái|bằng a1|giấy phép lái xe|gplx|bang lai|giay phep|(cần|phải có|có) bằng( |$|\?)/i;
const HOI_CAN = /cần|phải|hạng|loại nào|được không|có được|điện|50|gắn máy|can |hang|dien/i;
const GIAY_PHEP: TaiLieuAI = {
  tieuDe: 'Luật 36/2024/QH15, Điều 34, 56, 57, 59 (Loại xe nào phải có giấy phép lái xe)',
  noiDung: `Xe gắn máy (tốc độ thiết kế không quá 50 km/h, động cơ xăng không quá 50 cm3 hoặc động cơ điện không quá 4 kW, theo điểm g khoản 1 Điều 34): KHÔNG thuộc các hạng giấy phép lái xe tại Điều 57. Người lái phải đủ 16 tuổi (Điều 59), hiểu biết quy tắc giao thông và có kỹ năng điều khiển (khoản 4 Điều 56).
Xe mô tô hai bánh vượt mức trên, có dung tích đến 125 cm3 hoặc công suất động cơ điện đến 11 kW: PHẢI có giấy phép lái xe hạng A1, đủ 18 tuổi (điểm a khoản 1 Điều 57, Điều 59).
Xe mô tô hai bánh trên 125 cm3 hoặc công suất động cơ điện trên 11 kW: PHẢI có giấy phép lái xe hạng A, đủ 18 tuổi (điểm b khoản 1 Điều 57, Điều 59).
Xe máy điện áp dụng đúng như trên: tốc độ thiết kế trên 50 km/h hoặc công suất trên 4 kW thì là xe mô tô và PHẢI có giấy phép lái xe.`
};

export const NGOAI_PHAM_VI = 'Xin lỗi, câu này nằm ngoài phạm vi của mình nên mình không trả lời được. Mình chuyên về luật giao thông đường bộ, bạn hỏi mình câu khác nhé.';
const MA_NGOAI = 'NGOAI_PHAM_VI';
/** Lời chào, cảm ơn và trường hợp khẩn cấp: trả lời sẵn, không cần hỏi AI. */
export function loiChao(cau: string): string | null {
  const c = cau.trim().toLowerCase().replace(/[!.?,~]+/g, '').trim();
  if (/muốn chết|tự tử|tự sát|không muốn sống|muon chet|tu tu\b/.test(c)) return 'Mình rất tiếc khi bạn đang phải trải qua điều này, và mình mong bạn được an toàn. Bạn hãy nói ngay với một người bạn tin tưởng ở gần. Nếu đang nguy hiểm, gọi 115. Nếu bạn dưới 18 tuổi, gọi 111 (Tổng đài quốc gia bảo vệ trẻ em), miễn phí và trực cả ngày đêm.';
  if (/(đang|vừa|mới) (bị|gặp|gây) (tai nạn|đâm|va chạm)|cứu (tôi|mình|em|với)\b/.test(c)) return 'Trước hết hãy giữ an toàn: ra khỏi chỗ có xe chạy, nhờ người ở gần giúp. Có người bị thương thì gọi 115 (cấp cứu). Gọi 113 để báo công an, 114 nếu có cháy hoặc người mắc kẹt. Đừng rời hiện trường trừ khi cần đi cấp cứu. Khi đã an toàn, bạn hỏi mình tiếp về quy định nhé.';
  if (/^(xin )?(chào|chao|hello|hi|hey|alo)( (bạn|ban|em|anh|chị|ad|trợ lý|mọi người|nhé))*$/.test(c)) return 'Chào bạn! Bạn muốn hỏi điều gì về luật giao thông đường bộ?';
  if (/^(ok |oke |dạ |vâng )?(cảm ơn|cám ơn|cam on|thanks|thank you)( .{0,20})?$/.test(c)) return 'Không có gì. Chúc bạn đi đường an toàn!';
  if (/^(bạn|mày|em) là ai$|^(bạn|em) (làm|giúp) được gì$/.test(c)) return 'Mình là trợ lý AI của Hành trình 360°. Mình giải đáp thắc mắc về luật giao thông đường bộ: mức phạt, trừ điểm, giấy phép lái xe, quy tắc đi đường.';
  return null;
}

const so = (s: string) => Number(s.replace(/[.\s]/g, ''));
/** Số tiền (đồng), số điểm trừ và số Điều luật có trong đoạn văn. */
export function conSoPhat(s: string): Set<string> {
  const kq = new Set<string>();
  for (const m of s.matchAll(/\d{1,3}(?:[.\s]\d{3})+/g)) if (so(m[0]) >= 10000) kq.add('d' + so(m[0]));
  for (const m of s.matchAll(/(\d+(?:[.,]\d+)?)(?:\s*(?:-|–|đến|tới)\s*(\d+(?:[.,]\d+)?))?\s*(triệu|nghìn|ngàn)/gi))
    for (const x of [m[1], m[2]]) if (x) kq.add('d' + Math.round(Number(x.replace(',', '.')) * (/triệu/i.test(m[3]) ? 1e6 : 1e3)));
  for (const m of s.matchAll(/trừ\s+(\d+)\s+điểm/gi)) kq.add('t' + Number(m[1]));
  for (const m of s.matchAll(/giấy phép lái xe (\d+) điểm/gi)) kq.add('t' + Number(m[1]));
  for (const m of s.matchAll(/(?:^|[^\p{L}])điều\s+(\d{1,3})(?!\d)/giu)) kq.add('đ' + Number(m[1]));
  return kq;
}
/** Mọi mức phạt, điểm trừ, số Điều trong câu trả lời đều phải có trong tài liệu. AI bịa số thì không dùng câu trả lời đó. */
export function dungConSo(traLoi: string, taiLieu: string): boolean {
  const co = conSoPhat(taiLieu);
  return [...conSoPhat(traLoi)].every((x) => co.has(x));
}

/*
  Bỏ những câu lộ cách AI làm việc: "dựa trên tài liệu bạn cung cấp", "theo thông tin được gửi", "[1]", "(Cẩm nang: …)".
  Người hỏi không gửi tài liệu nào, nên các câu này gây khó hiểu.
*/
const NGUON = '(?:tài liệu|thông tin|văn bản|dữ liệu|nội dung|đoạn trích|phần trích|trích dẫn|quy định)';
const AI_DUA = '(?:(?:mà\\s+)?(?:bạn|em|anh|chị|người dùng|người hỏi)\\s+(?:đã\\s+|vừa\\s+)?(?:cung cấp|đưa|gửi|chia sẻ|nêu)|(?:đã\\s+)?được\\s+(?:cung cấp|gửi)|mình\\s+(?:nhận được|được cung cấp)|(?:đính\\s+)?kèm\\s+theo(?:\\s+câu hỏi)?)';
const DUOI = '(?:\\s+(?:cho mình|cho tôi|lên|kèm|kèm theo|ra|vào|ở trên|bên trên|trên đây|trên|này))*';
const LUONG = '(?:(?:các|những|phần|một số|mục)\\s+)*';
const GIUA = '(?:\\s+(?:trong|của|về|luật|pháp luật|giao thông|đường bộ|tài liệu|văn bản|liên quan|tham khảo|có))*?';
const DAU = '(?<dau>^|[^\\p{L}])';
const BO_NGUON = [
  new RegExp(`${DAU}(?:dựa\\s+(?:vào|trên|theo)|theo(?:\\s+như)?|căn cứ(?:\\s+(?:vào|theo))?|trong|từ|như)\\s+${LUONG}${NGUON}${GIUA}\\s+${AI_DUA}${DUOI}(?:\\s+thì)?\\s*[,:]?\\s*`, 'giu'),
  new RegExp(`${DAU}(?:dựa\\s+(?:vào|trên|theo)|theo|căn cứ(?:\\s+(?:vào|theo))?)\\s+${LUONG}tài liệu(?:\\s+(?:tham khảo|hiện có|liên quan|trên|này|ở trên))*\\s*[,:]\\s*`, 'giu')
];
const NGUON_LA_CHU_NGU = new RegExp(`${DAU}(?:trong\\s+)?${LUONG}(?:${NGUON}${GIUA}\\s+${AI_DUA}${DUOI}|tài liệu\\s+(?:tham khảo|hiện có|trên|này))(?!\\p{L})`, 'giu');
export function boNhacNguon(s: string): string {
  s = s.replace(/\s*\((?:theo\s+)?(?:mục\s+)?(?:cẩm nang|tài liệu|nguồn)[^()]*(?:\([^()]*\)[^()]*)*\)/giu, '')
    .replace(/;\s*(?:theo\s+)?cẩm nang[^();]*(?:\([^()]*\))?(?=\s*\))/giu, '')
    .replace(/\s*\[\d+\](?:\s*,?\s*\[\d+\])*/g, '');
  for (const m of BO_NGUON) s = s.replace(m, '$<dau>\u0001');
  s = s.replace(NGUON_LA_CHU_NGU, '$<dau>\u0002quy định hiện hành')
    .replace(/\u0002quy định hiện hành\s+(?:không|chưa)\s+(?:nêu|đề cập|có|ghi|nói|quy định|cung cấp)(?:\s+(?:rõ|cụ thể|đến|tới|về|thông tin))*/gu, '\u0002mình chưa có thông tin về');
  // Viết hoa lại khi phần bị bỏ nằm ở đầu câu.
  return s.replace(/([.!?\n•]\s*)?[\u0001\u0002]+(\p{L}?)/gu, (_, d: string | undefined, c: string, vt: number) => (d ?? '') + (d || !vt ? c.toUpperCase() : c))
    .replace(/[ \t]{2,}/g, ' ').replace(/[ \t]+([,.;:)])/g, '$1').replace(/\(\s*\)/g, '');
}
/** Đang viết dở thì chưa hiện mệnh đề cuối nếu nó có thể là câu nhắc nguồn, để chữ không hiện ra rồi biến mất. */
export const giuLai = (s: string) => s.replace(/(^|[\s(])(?:dựa|theo|căn|trong|từ|như|các|những|phần|tài|thông|văn|cẩm|\[)(?![.\n])[^.,;:\n]{0,90}$/iu, '$1').trimEnd();

/** Bỏ ký hiệu Markdown và lời chào lặp lại ở đầu mỗi câu trả lời. */
export const gonChu = (s: string) => boNhacNguon(s.replace(/\*\*|__|`/g, '').replace(/^#+\s*/gm, '').replace(/^\s*[*-]\s+/gm, '• ').replace(/\n{3,}/g, '\n\n').trimStart()
  .replace(/^(?:Xin )?chào (?:bạn|em|anh|chị)[,.!:]\s*(\p{L}?)/iu, (_, c: string) => c.toUpperCase()));

/** Hỏi AI. onChu nhận toàn bộ phần đã viết. Ném lỗi khi không trả lời được (nơi gọi sẽ chuyển sang tra cứu cẩm nang). */
export async function hoiAI(cau: string, lichSu: TinNhan[], taiLieu: TaiLieuAI[], onChu: (s: string) => void, huy: AbortSignal): Promise<string> {
  const dung = new AbortController();
  const ngat = () => dung.abort();
  huy.addEventListener('abort', ngat);
  let hen = setTimeout(ngat, 25000);
  try {
    const kq = await fetch(DIA_CHI, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: dung.signal,
      body: JSON.stringify({
        cau: anThongTin(cau),
        lichSu: lichSu.slice(-6).map((t) => ({ ai: t.ai, chu: anThongTin(t.chu).slice(0, 600) })),
        taiLieu
      })
    });
    if (!kq.ok || !kq.body) throw new Error('may-chu-' + kq.status);
    const doc = kq.body.getReader(), giai = new TextDecoder();
    let chu = '';
    for (;;) {
      const { done, value } = await doc.read();
      if (done) break;
      clearTimeout(hen); hen = setTimeout(ngat, 15000);
      chu += giai.decode(value, { stream: true });
      if (!MA_NGOAI.startsWith(chu.trim().slice(0, MA_NGOAI.length))) onChu(gonChu(giuLai(chu)));
    }
    chu = gonChu(chu).trim();
    if (!chu) throw new Error('trong');
    if (chu.includes(MA_NGOAI) || chu.includes('NGOAIPHAMVI')) return NGOAI_PHAM_VI;
    return chu;
  } finally { clearTimeout(hen); huy.removeEventListener('abort', ngat); }
}
