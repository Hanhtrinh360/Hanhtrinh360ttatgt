import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, House, Gamepad2, BookOpen, Bot, UserRound, Users } from 'lucide-react';
import s from './layout.module.css';
import { asset, trangWeb } from '../../data';
import { anThongTinDonVi } from '../../config/firebase';
import { TEN_VAI_TRO, useHoSo } from '../../logic/hoSo';

export const MUC_DIEU_HUONG = [
  { to: '/trang-chu', nhan: 'Trang chủ', icon: House },
  { to: '/luyen-tap', nhan: 'Trò chơi', icon: Gamepad2 },
  { to: '/cam-nang', nhan: 'Cẩm nang', icon: BookOpen },
  { to: '/tro-ly', nhan: 'Trợ lý AI', icon: Bot }
];

/** Figma: Tab điều hướng (Trạng thái = Đang chọn / Mặc định) */
export function TabDieuHuong({ className }: { className?: string }) {
  return (
    <nav className={className ?? s.tabs} aria-label="Điều hướng chính">
      {MUC_DIEU_HUONG.map((m) => (
        <NavLink key={m.to} to={m.to} className={({ isActive }) => `${s.tab} ${isActive ? s.tabActive : ''}`}>
          <m.icon className={s.tabIcon} size={18} strokeWidth={2.2} aria-hidden /><span className={s.tabText}>{m.nhan}</span>
        </NavLink>
      ))}
    </nav>
  );
}

/** Figma: Header trang – logo, Hành trình 360°, nút menu. coTab = hiện thanh tab dưới header (điện thoại); toi = bản nền tối dùng trong phòng thi. */
export function Header({ coTab = false, toi = false }: { coTab?: boolean; toi?: boolean }) {
  const [mo, setMo] = useState(false);
  const hoSo = useHoSo();
  return (
    <>
      <div className={s.accent} />
      <header className={`${s.header} ${toi ? s.headerToi : ''}`}>
        {!toi && <img className={s.pattern} src={asset('images/brand/hoa-tiet-trong-dong.png')} alt="" />}
        <Link to="/trang-chu" className={s.brand} aria-label="Về trang chủ">
          {anThongTinDonVi
            ? <span className={s.logoTam} aria-hidden><BookOpen size={20} /></span>
            : <img className={s.logo} src={asset(trangWeb.logo)} alt={`Logo ${trangWeb.donVi}`} />}
          <span className={s.divider} />
          <span className={s.wordmark}>
            <span className={s.title}><span className={s.titleText}>{trangWeb.tenDuAn}</span><span className={s.badge360}>{trangWeb.huyHieu}</span></span>
            <span className={s.tagline}>{trangWeb.khauHieu}</span>
          </span>
        </Link>
        <TabDieuHuong className={s.desktopNav} />
        <button className={s.menuBtn} onClick={() => setMo(true)} aria-label="Mở menu"><Menu size={20} /></button>
      </header>
      {coTab && <TabDieuHuong />}
      {mo && (
        <div className={s.sheetBackdrop} onClick={() => setMo(false)}>
          <div className={s.sheet} role="dialog" aria-label="Menu" onClick={(e) => e.stopPropagation()}>
            <div className={s.sheetHead}><span className={s.sheetTitle}>Menu</span><button className={s.menuBtn} onClick={() => setMo(false)} aria-label="Đóng menu"><X size={20} /></button></div>
            {MUC_DIEU_HUONG.map((m) => <Link key={m.to} to={m.to} className={s.sheetLink} onClick={() => setMo(false)}><m.icon size={18} />{m.nhan}</Link>)}
            {hoSo?.vaiTro === 'GV' && <Link to="/tao-phong" className={s.sheetLink} onClick={() => setMo(false)}><Users size={18} />Tạo phòng thi</Link>}
            <Link to="/thong-tin" className={s.sheetLink} onClick={() => setMo(false)}><UserRound size={18} />Đổi thông tin cá nhân</Link>
            {hoSo && <div className={s.sheetUser}><b>{hoSo.hoTen}</b><br /><span className="muted">{TEN_VAI_TRO[hoSo.vaiTro]}{hoSo.lop ? ` · Lớp ${hoSo.lop}` : ''}{hoSo.truong ? ` · ${hoSo.truong}` : ''}</span></div>}
          </div>
        </div>
      )}
    </>
  );
}
