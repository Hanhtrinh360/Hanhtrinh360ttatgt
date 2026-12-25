/*
  HÌNH BIỂN BÁO MINH HỌA (vẽ bằng SVG, không cần file ảnh).
  Lưu ý: đây là hình đơn giản hóa để học sinh nhận ra nhóm biển và ý chính,
  CHƯA phải hình chuẩn của QCVN 41:2024/BGTVT. Khi có bộ hình chuẩn, thay bằng file ảnh
  (thêm trường "anh" trong content/bien-bao.json) – xem docs/NOI-DUNG.md.

  Cách đọc: "kieu" là khung biển (tròn cấm, tam giác nguy hiểm, tròn xanh hiệu lệnh,
  vuông xanh chỉ dẫn, chữ nhật trắng biển phụ…), "kyHieu" là hình vẽ bên trong.
*/
import { useId } from 'react';
import type { HinhBien } from '../../data';

const DO = '#D7261E', VANG = '#F5C400', XANH = '#1F5BD8', DEN = '#1A1F2B', XAM = '#8A8F99', TRANG = '#fff';
const FONT = 'Inter, Arial, sans-serif';

/** Chữ tự thu nhỏ cho vừa bề ngang; chuỗi dài được ngắt thành hai dòng. */
function Chu({ chu = '', mau, y, rong, coToiDa }: { chu?: string; mau: string; y: number; rong: number; coToiDa: number }) {
  const dong = chu.length > 14 && chu.includes(' ') ? tachHaiDong(chu) : [chu];
  const dai = Math.max(...dong.map((d) => d.length), 1);
  const co = Math.min(coToiDa, rong / (0.62 * dai));
  const y0 = y - ((dong.length - 1) * co * 1.15) / 2;
  return (
    <text textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize={co} fill={mau}>
      {dong.map((d, i) => <tspan key={i} x="50" y={y0 + i * co * 1.15}>{d}</tspan>)}
    </text>
  );
}
function tachHaiDong(s: string) {
  const giua = s.length / 2;
  let cat = s.indexOf(' ');
  for (let i = 0; i < s.length; i++) if (s[i] === ' ' && Math.abs(i - giua) < Math.abs(cat - giua)) cat = i;
  return [s.slice(0, cat), s.slice(cat + 1)];
}

function OTo({ mau }: { mau: string }) {
  return <g fill={mau}><path d="M18 62 V52 Q18 48 22 47 L30 38 H64 L74 47 H80 Q84 48 84 52 V62 Z" /><circle cx="32" cy="64" r="7" /><circle cx="70" cy="64" r="7" /></g>;
}
function XeTai({ mau }: { mau: string }) {
  return <g fill={mau}><rect x="16" y="36" width="46" height="26" rx="2" /><path d="M64 44 H75 L84 54 V62 H64 Z" /><circle cx="30" cy="65" r="7" /><circle cx="72" cy="65" r="7" /></g>;
}

function KyHieu({ k, mau = DEN, so, chu, nen }: { k?: string; mau?: string; so?: string; chu?: string; nen: 'tron' | 'tam-giac' | 'vuong' | 'phu' }) {
  const net = { stroke: mau, strokeWidth: 6, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (k) {
    // ── phương tiện, người ──
    case 'xe-may': case 'xe-gan-may':
      return <g fill={mau}><circle cx="32" cy="62" r="9" fill="none" stroke={mau} strokeWidth="5" /><circle cx="68" cy="62" r="9" fill="none" stroke={mau} strokeWidth="5" /><path d="M32 62 L44 46 H58 L68 62" {...net} strokeWidth={5} /><path d="M44 46 L40 38 H50" {...net} strokeWidth={5} /><path d="M58 46 L62 36 H70" {...net} strokeWidth={5} />{k === 'xe-gan-may' && <rect x="46" y="50" width="10" height="8" rx="2" />}</g>;
    case 'xe-dap':
      return <g><circle cx="30" cy="62" r="11" {...net} strokeWidth={4.5} /><circle cx="70" cy="62" r="11" {...net} strokeWidth={4.5} /><path d="M30 62 L44 40 H60 L70 62 M44 40 L52 62 L60 40 M40 34 H50 M58 34 L62 34" {...net} strokeWidth={4.5} /></g>;
    case 'nguoi-di-bo':
      return <g><circle cx="52" cy="24" r="7" fill={mau} /><path d="M50 34 L44 56 L36 76 M44 56 L56 76 M48 40 L36 50 M50 40 L62 48" {...net} /></g>;
    case 'o-to':
      return <OTo mau={mau} />;
    case 'o-to-tai':
      return <XeTai mau={mau} />;
    case 'o-to-xe-may':
      return <g><g transform="translate(15 2) scale(.7)"><OTo mau={mau} /></g><g transform="translate(15 30) scale(.7)"><KyHieu k="xe-may" mau={mau} nen={nen} /></g></g>;
    case 'xe-day':
      return <g><circle cx="28" cy="32" r="6" fill={mau} /><path d="M28 40 L32 58 L24 78 M32 58 L40 76 M30 46 L46 52" {...net} strokeWidth={5} /><rect x="48" y="44" width="30" height="18" rx="2" fill={mau} /><circle cx="63" cy="68" r="6" fill={mau} /></g>;
    case 'cam-vuot': // hai ô tô cạnh nhau, chiếc bên trái màu đỏ (khi là biển "hết" thì cả hai cùng màu xám)
      return <g><path d="M22 66 V50 L28 40 H42 L46 50 V66 Z" fill={mau === XAM ? XAM : DO} /><path d="M54 66 V50 L60 40 H74 L78 50 V66 Z" fill={mau} /><circle cx="28" cy="66" r="4" fill={mau === XAM ? XAM : DEN} /><circle cx="40" cy="66" r="4" fill={mau === XAM ? XAM : DEN} /><circle cx="60" cy="66" r="4" fill={mau === XAM ? XAM : DEN} /><circle cx="72" cy="66" r="4" fill={mau === XAM ? XAM : DEN} /></g>;
    case 'xe-do':
      return <g transform="translate(10 8) scale(.8)"><OTo mau={mau} /></g>;
    case 'xe-buyt':
      return <g><rect x="16" y="30" width="68" height="36" rx="5" fill={mau} />{[22, 38, 54, 70].map((x) => <rect key={x} x={x} y="36" width="10" height="12" rx="1" fill={XANH} />)}<circle cx="30" cy="68" r="6" fill={mau} /><circle cx="70" cy="68" r="6" fill={mau} /></g>;
    case 'xe-lan':
      return <g><text x="32" y="66" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="44" fill={mau}>P</text><circle cx="66" cy="30" r="5" fill={mau} /><path d="M66 38 V54 H78 L82 66 M66 46 H76" {...net} strokeWidth={4.5} /><circle cx="64" cy="64" r="10" {...net} strokeWidth={4} /></g>;
    // ── mũi tên, hướng đi ──
    case 'thang':
      return <path d="M50 80 V30 M38 42 L50 30 L62 42" {...net} strokeWidth={8} />;
    case 're-trai':
      return <path d="M60 78 V48 Q60 38 50 38 H30 M38 28 L28 38 L38 48" {...net} strokeWidth={7} />;
    case 're-phai':
      return <path d="M40 78 V48 Q40 38 50 38 H70 M62 28 L72 38 L62 48" {...net} strokeWidth={7} />;
    case 're-hai-ben':
      return <path d="M50 80 V52 Q50 42 40 42 H28 M36 34 L28 42 L36 50 M50 52 Q50 42 60 42 H72 M64 34 L72 42 L64 50" {...net} strokeWidth={7} />;
    case 'quay-dau':
      return <path d="M62 78 V44 Q62 28 47 28 Q32 28 32 44 V62 M22 54 L32 66 L42 54" {...net} strokeWidth={7} />;
    case 're-trai-quay-dau':
      return <path d="M62 80 V38 Q62 24 50 24 Q38 24 38 36 V42 M31 36 L38 44 L45 36 M62 62 H32 M40 54 L32 62 L40 70" {...net} strokeWidth={6} />;
    case 'duong-hep': {
      const len = mau === TRANG ? TRANG : DO, xuong = mau === TRANG ? DO : DEN;
      return <g><path d="M36 80 V30 M27 40 L36 28 L45 40" stroke={len} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M64 22 V72 M55 62 L64 74 L73 62" stroke={xuong} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;
    }
    case 'vong-xuyen':
      return <g><circle cx="50" cy={nen === 'tam-giac' ? 62 : 50} r={nen === 'tam-giac' ? 13 : 20} {...net} strokeWidth={nen === 'tam-giac' ? 5 : 7} strokeDasharray={nen === 'tam-giac' ? '18 7' : '28 9'} />{(nen === 'tam-giac' ? [[50, 49, 0], [61, 69, 120], [39, 69, 240]] : [[50, 30, 0], [67, 60, 120], [33, 60, 240]]).map(([x, y, g]) => <path key={g} d={`M${x - 5} ${y - 5} L${x + 4} ${y} L${x - 5} ${y + 5} Z`} fill={mau} transform={`rotate(${g + 0} ${x} ${y})`} />)}</g>;
    case 'hai-chieu':
      return <g><path d="M40 80 V44 M32 54 L40 42 L48 54" {...net} strokeWidth={5} /><path d="M60 40 V76 M52 66 L60 78 L68 66" {...net} strokeWidth={5} /></g>;
    case 'mui-ten':
      return <path d="M22 50 H76 M64 39 L77 50 L64 61" {...net} strokeWidth={6} />;
    case 'pham-vi':
      return <g><path d="M18 42 H82 M28 34 L18 42 L28 50 M72 34 L82 42 L72 50" {...net} strokeWidth={4} /><Chu chu={chu} mau={mau} y={66} rong={70} coToiDa={16} /></g>;
    case 'lan':
      return <g><path d="M26 32 V68 M74 32 V68" {...net} strokeWidth={3} /><path d="M50 32 V68" {...net} strokeWidth={3} strokeDasharray="6 5" /><path d="M62 36 V62 M56 54 L62 63 L68 54" {...net} strokeWidth={4} /></g>;
    case 'lan-huong':
      return <g><path d="M36 22 V82 M64 22 V82" stroke={mau} strokeWidth="2.5" strokeDasharray="7 6" /><path d="M26 76 V46 Q26 40 20 40 H16 M20 34 L14 40 L20 46" {...net} strokeWidth={4} /><path d="M50 76 V34 M44 42 L50 34 L56 42" {...net} strokeWidth={4} /><path d="M74 76 V46 Q74 40 80 40 H84 M80 34 L86 40 L80 46" {...net} strokeWidth={4} /></g>;
    case 'lan-khan-cap':
      return <g><path d="M26 18 V82" stroke={mau} strokeWidth="3" /><path d="M48 18 V82" stroke={mau} strokeWidth="3" strokeDasharray="8 6" /><path d="M64 18 V82" stroke={mau} strokeWidth="4" /><rect x="68" y="44" width="12" height="20" rx="3" fill={mau} /></g>;
    case 'huong-uu-tien':
      return <g><path d="M50 30 V50 M24 50 H50" {...net} strokeWidth={3} /><path d="M50 70 V50 H78" {...net} strokeWidth={8} strokeLinecap="butt" /></g>;
    case 'huong-re':
      return <g>{[26, 46, 66].map((x) => <path key={x} d={`M${x} 36 L${x + 12} 50 L${x} 64`} stroke={TRANG} strokeWidth="7" fill="none" strokeLinejoin="round" />)}</g>;
    // ── chữ, số ──
    case 'so':
      return <text x="50" y={nen === 'tam-giac' ? 72 : 62} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize={(so ?? '').length > 3 ? 24 : 34} fill={mau}>{so}</text>;
    case 'chu':
      if (nen === 'tam-giac') return <Chu chu={chu} mau={mau} y={72} rong={40} coToiDa={13} />;
      if (nen === 'phu') return <Chu chu={chu} mau={mau} y={55} rong={80} coToiDa={18} />;
      return <Chu chu={chu} mau={mau} y={nen === 'vuong' ? 66 : 55} rong={nen === 'vuong' ? 70 : 62} coToiDa={nen === 'vuong' ? 52 : 34} />;
    case 'chieu-cao':
      return <g><path d="M38 18 H62 L50 28 Z M38 82 H62 L50 72 Z" fill={mau} /><text x="50" y="58" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="22" fill={mau}>{so}</text></g>;
    case 'cu-ly':
      return <g fill={mau}><rect x="22" y="28" width="20" height="14" rx="2" /><rect x="58" y="28" width="20" height="14" rx="2" /><path d="M32 48 H68 M38 43 L31 48 L38 53 M62 43 L69 48 L62 53" stroke={mau} strokeWidth="3" fill="none" /><text x="50" y="74" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="20">{so}</text></g>;
    case 'coi':
      return <g fill={mau}><path d="M24 42 H38 L66 28 V72 L38 58 H24 Z" /><path d="M72 40 Q78 50 72 60" {...net} strokeWidth={4} /></g>;
    case 'cham-than':
      return <g fill={mau}><rect x="45" y="38" width="10" height="28" rx="4" /><circle cx="50" cy="76" r="5.5" /></g>;
    // ── địa hình, mặt đường ──
    case 'cua-trai':
      return <path d="M60 80 V58 Q60 40 44 36 L40 35 M48 26 L38 35 L48 44" {...net} strokeWidth={6} transform="translate(0 6)" />;
    case 'cua-phai':
      return <path d="M40 80 V58 Q40 40 56 36 L60 35 M52 26 L62 35 L52 44" {...net} strokeWidth={6} transform="translate(0 6)" />;
    case 'nhieu-cua':
      return <path d="M44 82 V74 Q44 66 52 63 Q60 60 60 53 Q60 46 52 43 L48 42 M54 35 L46 42 L54 49" {...net} strokeWidth={5} />;
    case 'nga-tu':
      return <path d="M50 36 V82 M28 62 H72" {...net} strokeWidth={8} strokeLinecap="butt" />;
    case 'duong-nhanh':
      return <path d="M50 36 V82 M50 60 H70" {...net} strokeWidth={9} strokeLinecap="butt" />;
    case 'thu-hep':
      return <path d="M32 82 Q38 70 42 62 V40 M68 82 Q62 70 58 62 V40" {...net} strokeWidth={5} />;
    case 'cau-hep':
      return <path d="M36 40 Q44 61 36 82 M64 40 Q56 61 64 82" {...net} strokeWidth={5} />;
    case 'doc-xuong':
      return <g><path d="M26 56 L74 80 H26 Z" fill={mau} /><text x="40" y="52" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="11" fill={mau}>10%</text></g>;
    case 'doc-len':
      return <g><path d="M26 80 L74 56 V80 Z" fill={mau} /><text x="60" y="52" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="11" fill={mau}>10%</text></g>;
    case 'loi-lom':
      return <path d="M22 78 Q29 64 36 78 Q43 64 50 78 Q57 64 64 78 Q71 64 78 78" {...net} strokeWidth={5} />;
    case 'go':
      return <path d="M22 74 H36 Q50 50 64 74 H78" {...net} strokeWidth={6} />;
    case 'duong-tron':
      return <g><path d="M36 50 V42 L41 36 H59 L64 42 V50 Z" fill={mau} /><path d="M38 58 Q30 66 40 72 Q50 78 40 84 M62 58 Q70 66 60 72 Q50 78 60 84" {...net} strokeWidth={4} /></g>;
    case 'duong-doi':
      return <g><path d="M36 82 V44 M64 82 V44" {...net} strokeWidth={5} /><rect x="46" y="58" width="8" height="24" rx="3" fill={mau} /></g>;
    case 'ham':
      return <path d="M28 82 V62 Q28 42 50 42 Q72 42 72 62 V82 M40 82 V66 Q40 56 50 56 Q60 56 60 66 V82" {...net} strokeWidth={5} />;
    case 'da-lo':
      return <g fill={mau}><path d="M26 82 V40 L36 46 L38 82 Z" /><circle cx="50" cy="54" r="5" /><circle cx="58" cy="66" r="4" /><circle cx="66" cy="77" r="5" /></g>;
    case 'gia-suc':
      return <g fill={mau}><rect x="28" y="52" width="36" height="16" rx="5" /><rect x="62" y="44" width="13" height="13" rx="3" /><path d="M64 44 L61 38 M73 44 L76 38" {...net} strokeWidth={3} /><path d="M33 66 V80 M41 66 V80 M53 66 V80 M60 66 V80" {...net} strokeWidth={4} /></g>;
    case 'un-tac':
      return <g fill={mau}>{[[24, 66], [42, 66], [60, 66], [33, 50], [51, 50]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="15" height="11" rx="2" />)}</g>;
    case 'tai-nan':
      return <g fill={mau}><rect x="26" y="60" width="22" height="13" rx="3" transform="rotate(-20 37 66)" /><rect x="52" y="60" width="22" height="13" rx="3" transform="rotate(20 63 66)" /><path d="M50 40 L53 50 L60 46 L55 54" {...net} strokeWidth={3} /></g>;
    case 'chuong-ngai':
      return <g><rect x="30" y="68" width="26" height="10" fill={mau} /><path d="M66 82 V60 Q66 48 54 46 L46 45 M52 38 L44 45 L52 52" {...net} strokeWidth={5} /></g>;
    // ── đường sắt, đèn, công trường, trẻ em ──
    case 'den':
      return <g><rect x="40" y="34" width="20" height="46" rx="5" fill={DEN} /><circle cx="50" cy="44" r="5" fill="#E02424" /><circle cx="50" cy="57" r="5" fill="#F5C400" /><circle cx="50" cy="70" r="5" fill="#16A34A" /></g>;
    case 'rao-chan':
      return <g fill={mau}><rect x="26" y="50" width="48" height="6" /><rect x="26" y="62" width="48" height="6" /><rect x="30" y="44" width="5" height="34" /><rect x="65" y="44" width="5" height="34" /></g>;
    case 'tau-hoa':
      return <g fill={mau}><rect x="26" y="50" width="34" height="22" rx="2" /><rect x="52" y="40" width="18" height="32" rx="2" /><rect x="30" y="42" width="6" height="10" /><circle cx="34" cy="76" r="5" /><circle cx="50" cy="76" r="5" /><circle cx="64" cy="76" r="5" /></g>;
    case 'tre-em':
      return <g><circle cx="38" cy="38" r="5.5" fill={mau} /><circle cx="62" cy="44" r="5" fill={mau} /><path d="M38 46 V62 L32 78 M38 62 L44 78 M38 50 L48 56 M62 52 V66 L57 80 M62 66 L67 80 M48 56 L62 56" {...net} strokeWidth={5} /></g>;
    case 'cong-truong':
      return <g><circle cx="44" cy="38" r="5.5" fill={mau} /><path d="M44 46 L48 62 L40 80 M48 62 L58 78 M46 50 L62 58 L66 74" {...net} strokeWidth={5} /><path d="M60 74 L74 74 L70 80 Z" fill={mau} /><path d="M24 80 Q30 70 36 80 Z" fill={mau} /></g>;
    // ── biển chỉ dẫn (trắng trên nền xanh) ──
    case 'benh-vien':
      return <g><rect x="22" y="22" width="56" height="56" rx="4" fill={TRANG} /><rect x="43" y="30" width="14" height="40" fill={DO} /><rect x="30" y="43" width="40" height="14" fill={DO} /></g>;
    case 'nguoi-qua-duong':
      return <g><path d="M50 14 L86 80 H14 Z" fill={TRANG} />{[30, 42, 54, 66].map((x) => <rect key={x} x={x - 4} y="70" width="7" height="6" fill={DEN} />)}<g transform="translate(18 22) scale(.62)"><KyHieu k="nguoi-di-bo" mau={DEN} nen={nen} /></g></g>;
    case 'cau-vuot':
      return <g><path d="M16 78 Q50 34 84 78" {...net} strokeWidth={6} /><g transform="translate(22 8) scale(.5)"><KyHieu k="nguoi-di-bo" mau={mau} nen={nen} /></g></g>;
    case 'ham-chui':
      return <g><path d="M14 34 H86" {...net} strokeWidth={4} /><path d="M24 34 V56 Q50 86 76 56 V34" {...net} strokeWidth={5} /><g transform="translate(25 30) scale(.5)"><KyHieu k="nguoi-di-bo" mau={mau} nen={nen} /></g></g>;
    case 'cho':
      return <g fill={mau}><path d="M18 46 L50 24 L82 46 Z" /><rect x="22" y="48" width="6" height="30" /><rect x="72" y="48" width="6" height="30" /><rect x="34" y="60" width="32" height="10" rx="2" /></g>;
    case 'duong-cut':
      return <g><rect x="44" y="36" width="12" height="46" fill={TRANG} /><rect x="24" y="22" width="52" height="14" fill={DO} /></g>;
    case 'xang':
      return <g fill={mau}><rect x="30" y="26" width="26" height="54" rx="3" /><rect x="35" y="32" width="16" height="12" fill={XANH} /><path d="M56 40 H64 Q70 40 70 46 V66 Q70 72 64 70" {...net} strokeWidth={4} /></g>;
    case 'nha':
      return <g fill={mau}><path d="M14 74 V52 L26 42 L38 52 V74 Z" /><path d="M40 74 V44 L52 34 L64 44 V74 Z" /><path d="M66 74 V54 L76 46 L86 54 V74 Z" /></g>;
    default:
      return null;
  }
}

export function HinhBienBao({ hinh, ma, size = 72 }: { hinh: HinhBien; ma: string; size?: number }) {
  const nhan = `Hình minh họa biển ${ma}`;
  const idCat = 'cat' + useId().replace(/:/g, '');
  const kh = { k: hinh.kyHieu, so: hinh.so, chu: hinh.chu };
  let noiDung;
  switch (hinh.kieu) {
    case 'nguoc-chieu':
      noiDung = <><circle cx="50" cy="50" r="46" fill={DO} /><rect x="18" y="42" width="64" height="16" rx="2" fill={TRANG} /></>;
      break;
    case 'cam-dung-do':
      noiDung = <><circle cx="50" cy="50" r="42" fill={XANH} stroke={DO} strokeWidth="9" /><line x1="22" y1="22" x2="78" y2="78" stroke={DO} strokeWidth="9" />{hinh.x && <line x1="78" y1="22" x2="22" y2="78" stroke={DO} strokeWidth="9" />}</>;
      break;
    case 'het-cam':
      noiDung = <><circle cx="50" cy="50" r="44" fill={TRANG} stroke={XAM} strokeWidth="2" />{[-24, -12, 0, 12, 24].map((d) => <line key={d} x1={20 + d} y1={80 + d} x2={80 + d} y2={20 + d} stroke={DEN} strokeWidth="3" clipPath={`url(#${idCat})`} />)}<clipPath id={idCat}><circle cx="50" cy="50" r="43" /></clipPath></>;
      break;
    case 'het': // hết một lệnh cấm: nền trắng, hình xám, vạch chéo đen
      noiDung = <><circle cx="50" cy="50" r="44" fill={TRANG} stroke={XAM} strokeWidth="2" /><KyHieu {...kh} mau={XAM} nen="tron" /><line x1="78" y1="22" x2="22" y2="78" stroke={DEN} strokeWidth="6" /></>;
      break;
    case 'nguy-hiem':
      noiDung = <><path d="M50 6 L96 88 H4 Z" fill={VANG} stroke={DO} strokeWidth="7" strokeLinejoin="round" /><KyHieu {...kh} nen="tam-giac" /></>;
      break;
    case 'hieu-lenh':
      noiDung = <><circle cx="50" cy="50" r="46" fill={XANH} />{hinh.kyHieu
        ? <KyHieu {...kh} mau={TRANG} nen="tron" />
        : <path d="M34 34 L64 64 M66 44 V66 H44" stroke={TRANG} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />}</>;
      break;
    case 'het-hieu-lenh':
      noiDung = <><circle cx="50" cy="50" r="46" fill={XANH} /><KyHieu {...kh} mau={TRANG} nen="tron" /><line x1="24" y1="76" x2="76" y2="24" stroke={DO} strokeWidth="7" /></>;
      break;
    case 'dung-lai':
      noiDung = <><path d="M31 4 H69 L96 31 V69 L69 96 H31 L4 69 V31 Z" fill={DO} stroke={TRANG} strokeWidth="3" /><text x="50" y="61" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="28" fill={TRANG}>STOP</text></>;
      break;
    case 'chi-dan':
      noiDung = <><rect x="5" y="5" width="90" height="90" rx="9" fill={XANH} /><rect x="9" y="9" width="82" height="82" rx="6" fill="none" stroke={TRANG} strokeWidth="2" /><KyHieu {...kh} mau={TRANG} nen="vuong" />{hinh.gachCheo && <line x1="86" y1="14" x2="14" y2="86" stroke={DO} strokeWidth="6" />}</>;
      break;
    case 'uu-tien':
      noiDung = <><rect x="18" y="18" width="64" height="64" fill={TRANG} stroke={XAM} strokeWidth="1.5" transform="rotate(45 50 50)" /><rect x="29" y="29" width="42" height="42" fill={VANG} transform="rotate(45 50 50)" />{hinh.gachCheo && <line x1="22" y1="78" x2="78" y2="22" stroke={DEN} strokeWidth="6" />}</>;
      break;
    case 'bien-phu':
      noiDung = hinh.kyHieu === 'huong-re'
        ? <><rect x="4" y="26" width="92" height="48" rx="4" fill={XANH} /><KyHieu {...kh} nen="phu" /></>
        : <><rect x="4" y="26" width="92" height="48" rx="4" fill={TRANG} stroke={DEN} strokeWidth="3" /><g transform={hinh.kyHieu === 'o-to-tai' ? 'translate(20 18) scale(.6)' : undefined}><KyHieu {...kh} mau={DEN} nen="phu" /></g></>;
      break;
    case 'tam-giac-nguoc':
      noiDung = <path d="M4 10 H96 L50 92 Z" fill={VANG} stroke={DO} strokeWidth="8" strokeLinejoin="round" />;
      break;
    default:
      noiDung = <><circle cx="50" cy="50" r="42" fill={TRANG} stroke={DO} strokeWidth="9" /><KyHieu {...kh} nen="tron" />{hinh.gachCheo && <line x1="22" y1="22" x2="78" y2="78" stroke={DO} strokeWidth="8" />}</>;
  }
  return <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={nhan}><title>{nhan}</title>{noiDung}</svg>;
}
