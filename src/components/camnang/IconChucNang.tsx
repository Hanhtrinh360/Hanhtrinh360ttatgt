/* Bộ icon 4 chức năng chính (Figma: component "Icon chức năng").
   Mỗi icon là một ô vuông bo góc có nền chuyển màu và hình vẽ hai lớp màu. Chuỗi SVG dùng chung cho web và Figma.
   Riêng Trợ lý dùng hình trống đồng tròn (nút nổi ở góc màn hình thì có dáng bong bóng chat). */
import { MessageCircle } from 'lucide-react';
import { asset } from '../../data';
import s from './camnang.module.css';

export type LoaiChucNang = 'luyen-tap' | 'thi-dau' | 'cam-nang' | 'tro-ly';

export const SVG_CHUC_NANG: Record<Exclude<LoaiChucNang, 'tro-ly'>, string> = {
  'luyen-tap': `<svg width="56" height="56" viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gcn-lt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#F5B800"/></linearGradient></defs><rect width="56" height="56" rx="16" fill="url(#gcn-lt)"/><rect x="14" y="13" width="23" height="31" rx="4" fill="#FFFFFF"/><rect x="20.5" y="10" width="10" height="6" rx="2" fill="#1A1F2B"/><path d="M19 23h13M19 28h13M19 33h8" stroke="#D9AE00" stroke-width="2.2" stroke-linecap="round"/><circle cx="37.5" cy="37.5" r="8.5" fill="#1A1F2B"/><path d="M33.8 37.6l2.5 2.5 4.8-5" stroke="#F5C400" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  'thi-dau': `<svg width="56" height="56" viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gcn-td" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2E4475"/><stop offset="1" stop-color="#141A28"/></linearGradient></defs><rect width="56" height="56" rx="16" fill="url(#gcn-td)"/><path d="M20 14h16v8.5a8 8 0 01-16 0z" fill="#F5C400"/><path d="M20 16.5h-3.5a4.5 4.5 0 004 6.5M36 16.5h3.5a4.5 4.5 0 01-4 6.5" stroke="#F5C400" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="26" y="30" width="4" height="6" fill="#E9B200"/><rect x="19.5" y="36" width="17" height="5.5" rx="2" fill="#FFD83D"/><path d="M28 17.6l1.25 2.5 2.75.4-2 1.95.47 2.75L28 23.9l-2.47 1.3.47-2.75-2-1.95 2.75-.4z" fill="#1A1F2B"/><circle cx="14" cy="13" r="1.8" fill="#7DB3FF"/><circle cx="43" cy="40" r="1.8" fill="#5EE08F"/><circle cx="44" cy="12" r="1.2" fill="#FF8A7A"/></svg>`,
  'cam-nang': `<svg width="56" height="56" viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gcn-cn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5B8FF9"/><stop offset="1" stop-color="#1F5BD8"/></linearGradient></defs><rect width="56" height="56" rx="16" fill="url(#gcn-cn)"/><path d="M11 18.5c5.5-2.3 11-2.1 17 1v21.5c-6-3.1-11.5-3.3-17-1z" fill="#FFFFFF"/><path d="M45 18.5c-5.5-2.3-11-2.1-17 1v21.5c6-3.1 11.5-3.3 17-1z" fill="#DCE6FF"/><path d="M19.5 23.5l5 8.8h-10z" fill="#F5C400" stroke="#D7261E" stroke-width="1.7" stroke-linejoin="round"/><path d="M32 25h8M32 29.5h8M32 34h5.5" stroke="#1F5BD8" stroke-width="2.1" stroke-linecap="round"/></svg>`
};

export function IconChucNang({ loai, size = 56 }: { loai: LoaiChucNang; size?: number }) {
  if (loai === 'tro-ly') return (
    <span aria-hidden className={s.iconTroLy} style={{ width: size, height: size }}>
      <span className={s.iconTroLyNen}><img src={asset('images/brand/hoa-tiet-trong-dong.png')} alt="" /></span>
      {size >= 44 && <span className={s.iconTroLyHuy}><MessageCircle size={Math.round(size * 0.2)} strokeWidth={2.6} /></span>}
    </span>
  );
  return <span aria-hidden style={{ width: size, height: size, display: 'inline-block', flexShrink: 0, lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: SVG_CHUC_NANG[loai].replace('width="56" height="56"', `width="${size}" height="${size}"`) }} />;
}
