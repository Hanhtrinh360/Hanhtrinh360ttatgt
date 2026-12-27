/* Component Trang chủ & Cẩm nang – tên trong ngoặc là component Figma tương ứng */
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, type LucideIcon } from 'lucide-react';
import s from './camnang.module.css';
import { nhanMucPhat, tenNhomBien, tenNhomHanhVi, type BienBao, type HanhVi } from '../../data';
import { HinhBienBao } from './HinhBienBao';
import { IconChucNang, type LoaiChucNang } from './IconChucNang';
export { IconChucNang, SVG_CHUC_NANG, type LoaiChucNang } from './IconChucNang';

/** (Thẻ chức năng) – icon minh họa riêng cho từng chức năng chính */
/** to = mở màn khác; onClick = làm việc tại chỗ (ví dụ mở khung chat). */
export function TheChucNang({ to, onClick, loai, ten, moTa, nutXem = 'Bắt đầu' }: { to?: string; onClick?: () => void; loai: LoaiChucNang; ten: string; moTa: string; nutXem?: string }) {
  const kieu = { className: s.feature, style: { ['--nen-icon' as string]: NEN_ICON[loai] } };
  const noiDung = (
    <>
      <span className={s.featureIcon}><IconChucNang loai={loai} /></span>
      <span><span className={s.featureName}>{ten}</span><span className={s.featureDesc}>{moTa}</span></span>
      <span className={s.featureGo}>{nutXem}<ArrowRight size={14} /></span>
    </>
  );
  return to ? <Link to={to} {...kieu}>{noiDung}</Link> : <button type="button" onClick={onClick} {...kieu}>{noiDung}</button>;
}
const NEN_ICON: Record<LoaiChucNang, string> = { 'luyen-tap': '#FFF1B8', 'thi-dau': '#E3E8F4', 'cam-nang': '#DCE6FF', 'tro-ly': '#FFE9B8' };

/** Màu theo nhóm biển: vạch màu bên trái thẻ và nền ô hình. */
export const MAU_NHOM_BIEN: Record<BienBao['nhom'], { mau: string; nen: string }> = {
  P: { mau: '#D7261E', nen: '#FDEEEC' }, W: { mau: '#F5C400', nen: '#FFF6D1' }, R: { mau: '#1F5BD8', nen: '#E8EFFE' },
  I: { mau: '#2A6FDB', nen: '#E5F0FF' }, S: { mau: '#8A8F99', nen: '#F1F0EB' }
};
const bienMau = (nhom: BienBao['nhom']) => ({ ['--mau-nhom' as string]: MAU_NHOM_BIEN[nhom].mau, ['--nen-nhom' as string]: MAU_NHOM_BIEN[nhom].nen, ['--nen-o' as string]: MAU_NHOM_BIEN[nhom].nen });

/** (Ô nhóm biển báo) */
export function ONhomBien({ to, ten, mau, icon }: { to: string; ten: string; mau?: BienBao; icon?: ReactNode }) {
  return (
    <Link to={to} className={s.tile} style={mau ? bienMau(mau.nhom) : undefined}>
      {mau ? <span className={s.tileImg}><HinhBienBao hinh={mau.hinh} ma={mau.ma} size={38} /></span> : <span className={s.topicIcon} style={{ width: 40, height: 40 }}>{icon}</span>}
      <span className={s.tileName}>{ten}</span>
    </Link>
  );
}

/** (Thẻ biển báo) */
export function TheBienBao({ b }: { b: BienBao }) {
  return (
    <Link to={`/cam-nang/bien-bao/${encodeURIComponent(b.ma)}`} className={s.signCard} style={bienMau(b.nhom)}>
      <span className={s.signImg}><HinhBienBao hinh={b.hinh} ma={b.ma} size={56} /></span>
      <span className={s.signInfo}>
        <span className={s.signMeta}><span className={s.code}>{b.ma}</span><span className={s.group}>{tenNhomBien(b.nhom)}</span></span>
        <span className={s.signName}>{b.ten}</span>
        <span className={s.signDesc}>{b.yNghia}.</span>
      </span>
    </Link>
  );
}

/** (Ô chủ đề) – một ô trong lưới "Tra cứu theo chủ đề". */
export function OChuDe({ ten, icon: I, active, onClick }: { ten: string; icon: LucideIcon; active?: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`${s.topic} ${active ? s.topicActive : ''}`} aria-pressed={active} onClick={onClick}>
      <span className={s.topicIcon}><I size={22} /></span>
      <span className={s.topicName}>{ten}</span>
    </button>
  );
}

/** (Hàng hành vi) – một dòng trong khung danh sách hành vi vi phạm. */
export function HangHanhVi({ h, hienNhom }: { h: HanhVi; hienNhom?: boolean }) {
  const nhom = hienNhom ? tenNhomHanhVi(h.nhom) : undefined;
  return (
    <Link to={`/cam-nang/hanh-vi/${h.id}`} className={s.viol}>
      <span className={s.violInfo}>
        <span className={s.violName}>{h.ten}</span>
        <span className={s.violMeta}>
          <span className={`${s.fine} ${h.phat ? '' : s.fineCanhCao}`}>{nhanMucPhat(h)}</span>
          <span>{h.canCu}</span>
          {nhom && <span className={s.violGroup}>{nhom}</span>}
        </span>
      </span>
      <ChevronRight size={16} className={s.violChevron} aria-hidden />
    </Link>
  );
}

/** Khung chứa các (Hàng hành vi). */
export const DanhSachHanhVi = ({ ds, hienNhom }: { ds: HanhVi[]; hienNhom?: boolean }) => (
  <div className={s.violList}>{ds.map((h) => <HangHanhVi key={h.id} h={h} hienNhom={hienNhom} />)}</div>
);

export { HinhBienBao };
export const camNangStyles = s;
