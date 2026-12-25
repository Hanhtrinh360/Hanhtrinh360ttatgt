/*
  Component giao diện dùng chung. Tên trong ngoặc là tên component tương ứng trong Figma (trang Components).
*/
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, GraduationCap, Info, LogOut, Mic, Presentation, Search, Volume2, VolumeX, type LucideIcon } from 'lucide-react';
import { useAmThanh } from '../../logic/amThanh';
import s from './ui.module.css';
import type { VaiTro } from '../../logic/hoSo';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

/** (Nút) Kiểu: chinh = vàng, vien = viền, toi = tối, trongSuot = trên nền ảnh */
export function Nut({ kieu = 'chinh', rong, className, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kieu?: 'chinh' | 'vien' | 'toi' | 'trongSuot'; rong?: boolean }) {
  return <button className={cx(s.btn, s[kieu], rong && s.full, className)} {...p}>{children}</button>;
}
export function NutLink({ to, kieu = 'chinh', rong, children }: { to: string; kieu?: 'chinh' | 'vien' | 'toi' | 'trongSuot'; rong?: boolean; children: ReactNode }) {
  return <Link to={to} className={cx(s.btn, s[kieu], rong && s.full)}>{children}</Link>;
}

/** (Ô nhập liệu / Ô tìm kiếm có nhãn) */
export function ONhap({ nhan, nhanPhu, loi, icon, ...p }: InputHTMLAttributes<HTMLInputElement> & { nhan: string; nhanPhu?: string; loi?: string; icon?: ReactNode }) {
  const id = p.id ?? 'o-' + nhan.replace(/\s+/g, '-');
  return (
    <div className={s.field}>
      <label className={s.label} htmlFor={id}>{nhan}{nhanPhu && <span className={s.labelPhu}>{nhanPhu}</span>}</label>
      <div className={cx(s.inputWrap, loi && s.inputWrapLoi)}>
        {icon && <span className={s.icon}>{icon}</span>}
        <input id={id} className={s.input} aria-invalid={Boolean(loi)} {...p} />
      </div>
      {loi && <span className={s.loi} role="alert">{loi}</span>}
    </div>
  );
}

/** (Thanh tìm kiếm) – có nút micro nếu trình duyệt hỗ trợ nhận giọng nói tiếng Việt */
export function ThanhTimKiem({ value, onChange, goiY, onSubmit, nutGui }: { value: string; onChange: (v: string) => void; goiY: string; onSubmit?: () => void; nutGui?: boolean }) {
  const [dangNghe, setDangNghe] = useState(false);
  const SR = typeof window !== 'undefined' ? ((window as unknown as Record<string, unknown>).SpeechRecognition ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition) as (new () => { lang: string; onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void; onend: () => void; start: () => void }) | undefined : undefined;
  const nghe = () => {
    if (!SR) return;
    const r = new SR(); r.lang = 'vi-VN';
    r.onresult = (e) => { onChange(e.results[0][0].transcript); };
    r.onend = () => setDangNghe(false);
    setDangNghe(true); r.start();
  };
  return (
    <form className={s.search} role="search" onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }}>
      <Search size={20} className={s.icon} aria-hidden />
      <input className={s.input} value={value} onChange={(e) => onChange(e.target.value)} placeholder={goiY} aria-label={goiY} />
      {SR && <button type="button" className={cx(s.iconBtn, dangNghe && s.dangNghe)} onClick={nghe} aria-label="Tìm bằng giọng nói"><Mic size={20} /></button>}
      {nutGui && <button type="submit" className={cx(s.iconBtn, s.iconBtnVang)} aria-label="Tìm"><Search size={18} /></button>}
    </form>
  );
}

const ICON_VAI_TRO: Record<VaiTro, typeof BookOpen> = { THCS: BookOpen, THPT: GraduationCap, GV: Presentation };
/** (Thẻ chọn đối tượng) */
/** (Thẻ chọn đối tượng) – nhóm nút chọn một, có biểu tượng. Dùng cho vai trò và loại phương tiện. */
export function ChonLoai<T extends string>({ ds, value, onChange, nhan }: { ds: { v: T; nhan: string; icon: LucideIcon }[]; value: T; onChange: (v: T) => void; nhan: string }) {
  return (
    <div className={s.roles} role="radiogroup" aria-label={nhan}>
      {ds.map(({ v, nhan: n, icon: I }) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} className={cx(s.role, value === v && s.roleActive)} onClick={() => onChange(v)}><I size={16} />{n}</button>
      ))}
    </div>
  );
}
export function ChonVaiTro({ value, onChange }: { value: VaiTro; onChange: (v: VaiTro) => void }) {
  const ds = (['THCS', 'THPT', 'GV'] as VaiTro[]).map((v) => ({ v, nhan: v === 'GV' ? 'Giáo viên' : `HS ${v}`, icon: ICON_VAI_TRO[v] }));
  return <ChonLoai ds={ds} value={value} onChange={onChange} nhan="Chọn đối tượng" />;
}

/** (Chip lựa chọn) */
export function ChipLuaChon({ ds, value, onChange }: { ds: string[]; value: string | null; onChange: (v: string | null) => void }) {
  return (
    <div className={s.chipsDeu}>
      {ds.map((x) => <button key={x} type="button" aria-pressed={value === x} className={cx(s.chipChon, value === x && s.chipChonActive)} onClick={() => onChange(value === x ? null : x)}>{x}</button>)}
    </div>
  );
}

/** (Chip lọc) */
export function ChipLoc<T extends string>({ ds, value, onChange }: { ds: { v: T; nhan: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className={s.chips} role="group" aria-label="Lọc">
      {ds.map((x) => <button key={x.v} type="button" aria-pressed={value === x.v} className={cx(s.chipLoc, value === x.v && s.chipLocActive)} onClick={() => onChange(x.v)}>{x.nhan}</button>)}
    </div>
  );
}

/** (Tab phân đoạn) */
export function TabPhanDoan({ ds }: { ds: { to: string; nhan: string; icon: ReactNode; active: boolean }[] }) {
  return (
    <nav className={s.segment}>
      {ds.map((x) => <Link key={x.to} to={x.to} className={cx(s.segmentItem, x.active && s.segmentActive)} aria-current={x.active ? 'page' : undefined}>{x.icon}{x.nhan}</Link>)}
    </nav>
  );
}

/** (Tiêu đề mục / Tiêu đề trang) */
export function TieuDeMuc({ tieuDe, moTa, cap = 2, id }: { tieuDe: string; moTa?: string; cap?: 1 | 2; id?: string }) {
  const H = cap === 1 ? 'h1' : 'h2';
  return <div className={s.sectionHead} id={id}><div className={s.bar} /><H className={cap === 1 ? s.h1 : s.h2}>{tieuDe}</H>{moTa && <p className={s.desc}>{moTa}</p>}</div>;
}

/** (Tiêu đề màn) – nhãn nhỏ + tiêu đề lớn + mô tả */
export function TieuDeMan({ nhan, tieuDe, moTa }: { nhan: string; tieuDe: string; moTa?: string }) {
  return <div className={s.screenTitle}><span className={s.eyebrow}>{nhan}</span><h1 className={s.bigTitle}>{tieuDe}</h1>{moTa && <p className={s.desc}>{moTa}</p>}</div>;
}

/** (Thông báo phạm vi) */
export function ThongBao({ children, xam }: { children: ReactNode; xam?: boolean }) {
  return <div className={cx(s.notice, xam && s.noticeXam)} role="note"><Info size={16} /><div>{children}</div></div>;
}

/** (Khối nội dung) */
export function KhoiNoiDung({ tieuDe, children, id }: { tieuDe: string; children: ReactNode; id?: string }) {
  return <section className={s.block} id={id}><h2 className={s.blockTitle}>{tieuDe}</h2><div className={s.blockBody}>{children}</div></section>;
}

export const LinkQuayLai = ({ to, children }: { to: string; children: ReactNode }) => <Link to={to} className={s.backLink}><ArrowLeft size={16} />{children}</Link>;
export const Nhan = ({ children }: { children: ReactNode }) => <span className={s.pill}>{children}</span>;
export const The = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cx(s.card, className)}>{children}</div>;

/** Cuộn lên đầu khi đổi màn */
export function useCuonLenDau(dep: unknown) {
  const r = useRef(dep);
  useEffect(() => { if (r.current !== dep) { window.scrollTo(0, 0); r.current = dep; } }, [dep]);
}
export { cx };

/** Hộp thoại xác nhận (ví dụ: thoát phòng). Bấm nền tối hoặc phím Esc để hủy. */
export function HopThoai({ mo, tieuDe, moTa, xacNhan, huy = 'Ở lại', onXacNhan, onHuy, nguyHiem }: { mo: boolean; tieuDe: string; moTa?: string; xacNhan: string; huy?: string; onXacNhan: () => void; onHuy: () => void; nguyHiem?: boolean }) {
  useEffect(() => {
    if (!mo) return;
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onHuy(); };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [mo, onHuy]);
  if (!mo) return null;
  return (
    <div className={s.dialogNen} onClick={onHuy}>
      <div className={s.dialog} role="alertdialog" aria-modal="true" aria-labelledby="hop-thoai-tieu-de" onClick={(e) => e.stopPropagation()}>
        <h2 id="hop-thoai-tieu-de" className={s.dialogTitle}>{tieuDe}</h2>
        {moTa && <p className={s.dialogText}>{moTa}</p>}
        <div className={s.dialogActions}>
          <button type="button" className={cx(s.btn, s.vien)} onClick={onHuy} autoFocus>{huy}</button>
          <button type="button" className={cx(s.btn, nguyHiem ? s.nguyHiem : s.chinh)} onClick={onXacNhan}>{xacNhan}</button>
        </div>
      </div>
    </div>
  );
}

/** Nút bật/tắt âm thanh đúng/sai. */
export function NutAmThanh({ className }: { className?: string }) {
  const [bat, dat] = useAmThanh();
  return <button type="button" className={cx(s.nutTron, className)} onClick={() => dat(!bat)} aria-pressed={bat} aria-label={bat ? 'Tắt âm thanh' : 'Bật âm thanh'} title={bat ? 'Tắt âm thanh' : 'Bật âm thanh'}>{bat ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>;
}

/** Nút thoát (dấu X) – dùng ở thanh trên cùng của màn luyện tập và phòng thi. */
export function NutThoat({ onClick, nhan = 'Thoát', className }: { onClick: () => void; nhan?: string; className?: string }) {
  return <button type="button" className={cx(s.nutThoat, className)} onClick={onClick}><LogOut size={16} />{nhan}</button>;
}
