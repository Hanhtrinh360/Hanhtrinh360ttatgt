/* Component phòng thi – thiết kế mới (Figma: mục "Phòng thi · thiết kế mới"; component Figma:
   "Ô đáp án · phòng thi", "Chip người chơi", "Hàng xếp hạng · phòng thi"). Tên trong ngoặc là tên trong Figma. */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import QRCode from 'qrcode';
import { BookOpen, CircleCheck, CircleX, Copy, GraduationCap, Info, KeyRound, Plus, Shuffle, type LucideIcon } from 'lucide-react';
import s from './san.module.css';
import { TabPhanDoan, cx } from '../ui';
import { Header } from '../layout/Header';
import { CHU_CAI, asset, cauHoiMeta, type CauHoi, type ChuCai } from '../../data';
import { hienMaPhong } from '../../logic/phong';
import { dinhDangDiem } from '../../logic/tinhDiem';
import { BO_DE, type BoDe } from '../../logic/chonCauHoi';

const MAU_AV = ['#F5C400', '#7DB3FF', '#5EE08F', '#FF8A7A', '#C7A6FF', '#FFB35C'];

/** Hai chữ viết tắt: "Nguyễn Minh Khôi" → "MK", "Linh" → "LI". */
export function vietTat(ten: string) {
  const tu = ten.trim().split(/\s+/).filter(Boolean);
  if (!tu.length) return '?';
  if (tu.length === 1) return tu[0].slice(0, 2).toUpperCase();
  return (tu[tu.length - 2][0] + tu[tu.length - 1][0]).toUpperCase();
}
/** Màu cố định theo id người chơi (mỗi người một màu, không đổi giữa các màn). */
export function mauTheoId(id: string) {
  let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return MAU_AV[h % MAU_AV.length];
}

/** Nền sân khấu tối của phòng thi: header tối + họa tiết trống đồng mờ. */
export function SanKhau({ children, rong, header = true }: { children: ReactNode; rong?: boolean; header?: boolean }) {
  return (
    <div className={s.san}>
      <img className={s.hoaTiet} src={asset('images/brand/hoa-tiet-trong-dong.png')} alt="" />
      {header && <Header toi />}
      <main className={cx(s.noiDung, rong && s.noiDungRong)}>{children}</main>
    </div>
  );
}

export function NhanTrangThai({ children }: { children: ReactNode }) { return <span className={s.nhanTrangThai}>{children}</span>; }

/** (Vé mã phòng) – mã 6 số + QR mở thẳng phòng. gon = bản nhỏ cho học sinh. */
export function VeMaPhong({ ma, gon }: { ma: string; gon?: boolean }) {
  const [svg, setSvg] = useState('');
  const [daChep, setDaChep] = useState(false);
  useEffect(() => {
    if (gon) return;
    const url = `${window.location.origin}${window.location.pathname}#/vao-phong/${ma}`;
    QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#1A1F2B', light: '#FFFFFF' } }).then(setSvg).catch(() => setSvg(''));
  }, [ma, gon]);
  const chep = () => { navigator.clipboard?.writeText(ma).then(() => { setDaChep(true); setTimeout(() => setDaChep(false), 1500); }).catch(() => undefined); };
  if (gon) return <div className={cx(s.ve, s.veGon)}><span className={s.veNhan}>MÃ PHÒNG</span><span className={s.veMa}>{hienMaPhong(ma)}</span></div>;
  return (
    <div className={s.ve}>
      <div className={s.veChu}>
        <span className={s.veNhan}>MÃ PHÒNG</span>
        <button className={s.veMa} onClick={chep} aria-label={`Sao chép mã phòng ${ma}`}>{hienMaPhong(ma)}<Copy size={18} /></button>
        <span className={s.veGoiY}>{daChep ? 'Đã sao chép mã phòng.' : 'Quét mã QR hoặc nhập mã ở Trang chủ để vào phòng.'}</span>
      </div>
      {svg && <div className={s.qr} role="img" aria-label={`Mã QR vào phòng ${ma}`} dangerouslySetInnerHTML={{ __html: svg }} />}
    </div>
  );
}

export function AnhDaiDien({ id, ten, className }: { id: string; ten: string; className?: string }) {
  return <span className={cx(s.av, className)} style={{ background: mauTheoId(id) }} aria-hidden>{vietTat(ten)}</span>;
}

export interface NguoiTrongPhong { id: string; ten: string; vaoLuc: number }
/** (Chip người chơi) – danh sách người đã vào; người vào trong 6 giây gần nhất có nhãn "mới vào". */
export function DanhSachChip({ ds, toiId, bayGio, boQua, toiDa = 60 }: { ds: NguoiTrongPhong[]; toiId?: string; bayGio: number; boQua?: string; toiDa?: number }) {
  const sx = useMemo(() => [...ds].filter((n) => n.id !== boQua).sort((a, b) => b.vaoLuc - a.vaoLuc), [ds, boQua]);
  const hien = sx.slice(0, toiDa);
  return (
    <div className={s.chips} aria-live="polite">
      {hien.map((n) => (
        <span key={n.id} className={cx(s.chip, bayGio - n.vaoLuc < 6000 && s.chipMoi, n.id === toiId && s.chipToi)}>
          <AnhDaiDien id={n.id} ten={n.ten} /><span className={s.chipTen}>{n.ten}{n.id === toiId ? ' (em)' : ''}</span>
        </span>
      ))}
      {sx.length > hien.length && <span className={cx(s.chip, s.chipThem)}>+{sx.length - hien.length} bạn</span>}
    </div>
  );
}

export function ChamCho() { return <span className={s.cham} aria-hidden><i /><i /><i /></span>; }

/** (Đồng hồ 20 giây) dạng vòng tròn. */
export function DongHoVong({ conLai, tong }: { conLai: number; tong: number }) {
  const R = 33, C = 2 * Math.PI * R;
  const ti = Math.max(0, Math.min(1, conLai / tong));
  const gap = conLai <= 5;
  return (
    <div className={cx(s.vong, gap && s.vongGap)} role="timer" aria-label={`Còn ${Math.ceil(conLai)} giây`}>
      <svg viewBox="0 0 76 76"><circle cx="38" cy="38" r={R} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="7" />
        <circle className={s.vongChay} cx="38" cy="38" r={R} fill="none" stroke={gap ? '#FF6B5C' : '#F5C400'} strokeWidth="7" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - ti)} /></svg>
      <div className={s.vongSo}><b>{Math.max(0, Math.ceil(conLai))}</b><span>giây</span></div>
    </div>
  );
}
export function VongKetQua({ dung }: { dung: boolean }) {
  return (
    <div className={cx(s.vong, s.vongKetQua)} aria-hidden>
      <svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="33" fill={dung ? 'rgba(22,163,74,.2)' : 'rgba(220,38,38,.18)'} stroke={dung ? '#5EE08F' : '#FF8A7A'} strokeWidth="7" />
        {dung ? <path d="M25 39l9 9 17-19" fill="none" stroke="#5EE08F" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          : <path d="M28 28l20 20M48 28L28 48" fill="none" stroke="#FF8A7A" strokeWidth="7" strokeLinecap="round" />}</svg>
    </div>
  );
}

export type ONho = 'dung' | 'sai' | 'hienTai' | 'chua';
export function TienDo({ ds }: { ds: ONho[] }) {
  return <div className={s.tienDo} aria-hidden>{ds.map((t, i) => <i key={i} className={t !== 'chua' ? s[t] : undefined} />)}</div>;
}

/** Thẻ câu hỏi nền trắng (có hình nếu câu hỏi có hình). */
export function CauHoiPhong({ cau }: { cau: CauHoi }) {
  return (
    <div className={s.cauHoi} key={cau.so}>
      {cau.hinh && <img className={s.cauHoiAnh} src={asset(cau.hinh)} alt="Hình minh họa nhận diện mũ bảo hiểm A, B, C, D" />}
      <p className={s.cauHoiChu}>{cau.cauHoi}</p>
      {cau.hinh && <p className={s.chuThich}>{cauHoiMeta.hinhMuBaoHiemChuThich}</p>}
    </div>
  );
}

/** (Ô đáp án · phòng thi) – Trạng thái: Mặc định / Đã chọn / Đúng / Sai / Mờ. */
export function DapAnPhong({ cau, chon, hienKetQua, onChon, khoa }: { cau: CauHoi; chon: ChuCai | null; hienKetQua: boolean; onChon: (c: ChuCai) => void; khoa: boolean }) {
  return (
    <div className={s.dapAn} role="radiogroup" aria-label="Các phương án" key={cau.so}>
      {CHU_CAI.map((c) => {
        const tt = hienKetQua ? (c === cau.dapAn ? 'oDung' : c === chon ? 'oSai' : 'oMo') : c === chon ? 'daChon' : '';
        return (
          <button key={c} type="button" role="radio" aria-checked={chon === c} disabled={khoa || hienKetQua} onClick={() => onChon(c)} className={cx(s.o, tt && s[tt])}>
            <span className={s.chuCai}>{c}</span>
            <span className={s.oChu}>{cau.phuongAn[c]}</span>
            {tt === 'oDung' && <CircleCheck className={s.oIcon} size={24} color="#5EE08F" aria-label="Đáp án đúng" />}
            {tt === 'oSai' && <CircleX className={s.oIcon} size={24} color="#FF8A7A" aria-label="Em chọn sai" />}
          </button>
        );
      })}
    </div>
  );
}

export function ThanhDaTraLoi({ trai, so, tong }: { trai: string; so: number; tong: number }) {
  return (
    <div className={s.daTraLoi}>
      <span>{trai}</span>
      <span className={s.thanh}><i style={{ width: `${tong ? (so / tong) * 100 : 0}%` }} /></span>
      <span>{so}/{tong} đã trả lời</span>
    </div>
  );
}

/** Điểm vừa cộng sau mỗi câu. */
export function DiemCong({ diem, giay, dung, hetGio }: { diem: number; giay?: number; dung: boolean; hetGio: boolean }) {
  if (!dung) return (
    <div className={cx(s.cong, s.khongCong)} role="status">
      <span className={s.congSo}>+0</span>
      <span className={s.congChu}><b>{hetGio ? 'Hết giờ' : 'Chưa chính xác'}</b>{hetGio ? 'Em chưa chọn đáp án ở câu này.' : 'Câu sai không bị trừ điểm.'}</span>
    </div>
  );
  const tocDo = Math.max(0, diem - 70);
  return (
    <div className={s.cong} role="status">
      <span className={s.congSo}>+{diem}</span>
      <span className={s.congChu}><b>Đúng ở giây thứ {(giay ?? 0).toLocaleString('vi-VN')}</b>70 điểm đúng + {tocDo} điểm tốc độ</span>
    </div>
  );
}

export function GiaiThichToi({ cau }: { cau: CauHoi }) {
  return <p className={s.giaiThich}><b>Đáp án đúng: {cau.dapAn}.</b> {cau.giaiThich}</p>;
}

export interface DongXepHang { id: string; ten: string; tongDiem: number; hang: number; thayDoi?: number }
/** (Hàng xếp hạng · phòng thi) – thayDoi > 0: lên hạng, < 0: xuống hạng. */
export function HangXepHang({ n, toiId }: { n: DongXepHang; toiId?: string }) {
  const td = n.thayDoi ?? 0;
  return (
    <div className={cx(s.hang, n.id === toiId && s.hangToi)}>
      <span className={s.hangSo}>{n.hang}</span>
      <AnhDaiDien id={n.id} ten={n.ten} />
      <span className={s.hangTen}>{n.ten}{n.id === toiId ? ' (em)' : ''}</span>
      <span className={s.hangDiem}>{dinhDangDiem(n.tongDiem)}</span>
      <span className={cx(s.hangDoi, td > 0 && s.len, td < 0 && s.xuong)}>{td > 0 ? `▲${td}` : td < 0 ? `▼${-td}` : ''}</span>
    </div>
  );
}

/** Bục vinh danh 1–2–3. */
export function BucVinhDanh({ top }: { top: DongXepHang[] }) {
  const thuTu = [top[1], top[0], top[2]];
  return (
    <div className={s.bucVinhDanh} aria-label="Ba người đứng đầu">
      {thuTu.map((n, i) => n ? (
        <div key={n.id} className={cx(s.cot, s['cot' + n.hang])}>
          {n.hang === 1 && <svg className={s.vuongMien} width="28" height="20" viewBox="0 0 28 20" aria-hidden><path d="M2 18L4 5l6 6 4-9 4 9 6-6 2 13z" fill="#F5C400" /></svg>}
          <AnhDaiDien id={n.id} ten={n.ten} />
          <span className={s.cotTen} title={n.ten}>{n.ten}</span>
          <span className={s.cotDiem}>{dinhDangDiem(n.tongDiem)} điểm</span>
          <div className={s.khoi}>{n.hang}</div>
        </div>
      ) : <div key={'trong' + i} className={s.cot} />)}
    </div>
  );
}

/** Pháo giấy rơi một lần khi vào màn kết quả. */
export function PhaoGiay() {
  const ds = useMemo(() => Array.from({ length: 36 }, (_, i) => ({
    left: (i * 37) % 100, mau: MAU_AV[i % MAU_AV.length], tre: (i % 12) * .18, lau: 2.6 + (i % 5) * .5, xoay: (i * 47) % 180
  })), []);
  return <div className={s.phaoGiay} aria-hidden>{ds.map((p, i) => <i key={i} style={{ left: `${p.left}%`, background: p.mau, animationDelay: `${p.tre}s`, animationDuration: `${p.lau}s`, transform: `rotate(${p.xoay}deg)` }} />)}</div>;
}

export function ThongBaoToi({ children }: { children: ReactNode }) { return <div className={s.thongBao} role="note"><Info size={15} /><div>{children}</div></div>; }

/** Thẻ mở đầu nền tối cho màn sáng (Tạo phòng, Vào phòng). */
export function TheMoDau({ kicker, tieuDe, moTa, thongSo }: { kicker: string; tieuDe: string; moTa: string; thongSo?: [string, string][] }) {
  return (
    <section className={s.moDau}>
      <img className={s.moDauHoaTiet} src={asset('images/brand/hoa-tiet-trong-dong.png')} alt="" />
      <span className={s.kicker}>{kicker}</span>
      <h1>{tieuDe}</h1>
      <p className={s.phu}>{moTa}</p>
      {thongSo && <div className={s.thongSo}>{thongSo.map(([b, t]) => <span key={t}><b>{b}</b>{t}</span>)}</div>}
    </section>
  );
}

const ICON_BO_DE: Record<BoDe, LucideIcon> = { THCS: BookOpen, THPT: GraduationCap, TAT_CA: Shuffle };

/** (Thẻ chọn bộ đề) – ba lựa chọn: Bộ THCS, Bộ THPT, Ngẫu nhiên. Dùng chung cho Luyện tập và Tạo phòng. */
export function ChonBoDe({ value, onChange }: { value: BoDe; onChange: (b: BoDe) => void }) {
  return (
    <div className="stack" role="radiogroup" aria-label="Bộ câu hỏi" style={{ gap: 10 }}>
      {(Object.keys(BO_DE) as BoDe[]).map((b) => {
        const I = ICON_BO_DE[b];
        return (
          <button key={b} type="button" role="radio" aria-checked={value === b} className={cx(s.boDe, value === b && s.boDeOn)} onClick={() => onChange(b)}>
            <span className={s.boDeIc}><I size={20} /></span>
            <span className={s.boDeChu}><b>{BO_DE[b].ten}</b></span>
            <span className={s.radio} />
          </button>
        );
      })}
    </div>
  );
}

/** Tab đầu mục Thi đấu trực tuyến: Tạo phòng | Nhập mã phòng. */
export function TabThiDau({ dang }: { dang: 'tao' | 'vao' }) {
  return <TabPhanDoan ds={[
    { to: '/vao-phong', nhan: 'Nhập mã phòng', icon: <KeyRound size={16} />, active: dang === 'vao' },
    { to: '/tao-phong', nhan: 'Tạo phòng', icon: <Plus size={16} />, active: dang === 'tao' }
  ]} />;
}

/** Ô nhập mã phòng 6 số (một ô nhập thật phủ lên 6 ô hiển thị). */
export function OMaPhong({ value, onChange, id = 'ma-phong' }: { value: string; onChange: (v: string) => void; id?: string }) {
  const so = value.replace(/\D/g, '').slice(0, 6);
  const [dangNhap, setDangNhap] = useState(false);
  return (
    <div className="stack-sm">
      <label htmlFor={id} className={s.otpNhan}>Mã phòng</label>
      <div className={s.otp}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} style={{ display: 'contents' }}>
            {i === 3 && <span className={s.otpCach} />}
            <span className={cx(s.otpO, so[i] && s.co, dangNhap && i === Math.min(so.length, 5) && !so[i] && s.dang)}>{so[i] ?? ''}</span>
          </span>
        ))}
        <input id={id} className={s.otpInput} inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={so}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))} onFocus={() => setDangNhap(true)} onBlur={() => setDangNhap(false)} aria-label="Mã phòng 6 số" />
        <span className={s.otpVien} />
      </div>
    </div>
  );
}

export const sanStyles = s;
