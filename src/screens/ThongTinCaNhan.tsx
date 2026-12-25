/* Màn: Thông tin cá nhân · HS THCS / HS THPT / Giáo viên (Figma 54:19, 54:139, 54:259) */
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Mail, Search } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { ChipLuaChon, ChonVaiTro, Nut, ONhap, The, ThongBao } from '../components/ui';
import ui from '../components/ui/ui.module.css';
import { layHoSo, luuHoSo, TEN_VAI_TRO, type VaiTro } from '../logic/hoSo';
import { coFirebase } from '../config/firebase';
import { TheMoDau } from '../components/phong';
import { dangNhapGoogle, guiLinkDangNhapEmail } from '../logic/phong/phongFirebase';

const PHUONG_TIEN = ['Đi bộ', 'Xe đạp', 'Xe điện', 'Xe buýt'];

export function ThongTinCaNhan() {
  const cu = layHoSo();
  const [vaiTro, setVaiTro] = useState<VaiTro>(cu?.vaiTro ?? 'THCS');
  const [hoTen, setHoTen] = useState(cu?.hoTen ?? '');
  const [truong, setTruong] = useState(cu?.truong ?? '');
  const [lop, setLop] = useState(cu?.lop ?? '');
  const [phuongTien, setPhuongTien] = useState<string | null>(cu?.phuongTien ?? null);
  const [daBam, setDaBam] = useState(false);
  const [email, setEmail] = useState('');
  const [trangThai, setTrangThai] = useState('');
  const nav = useNavigate();
  const [q] = useSearchParams();
  const tiep = q.get('tiep');
  const loiTen = daBam && hoTen.trim().length < 2 ? 'Vui lòng nhập họ và tên' : undefined;

  const luu = () => { luuHoSo({ vaiTro, hoTen: hoTen.trim(), truong: truong.trim(), lop: vaiTro === 'GV' ? '' : lop.trim(), phuongTien: vaiTro === 'GV' ? null : phuongTien }); };
  const tiepTuc = () => {
    setDaBam(true);
    if (hoTen.trim().length < 2) return;
    luu();
    nav(tiep && tiep !== '/thong-tin' ? tiep : vaiTro === 'GV' ? '/tao-phong' : '/trang-chu');
  };
  const dangNhap = async (cach: 'google' | 'email') => {
    setDaBam(true);
    if (hoTen.trim().length < 2) return;
    luu();
    if (!coFirebase) { nav('/tao-phong'); return; }
    try {
      if (cach === 'google') { await dangNhapGoogle(); nav('/tao-phong'); }
      else { if (!email.includes('@')) { setTrangThai('Nhập email trường cấp cho giáo viên.'); return; } await guiLinkDangNhapEmail(email); setTrangThai('Đã gửi đường link đăng nhập vào email. Mở email trên máy này để tiếp tục.'); }
    } catch { setTrangThai('Đăng nhập chưa thành công. Vui lòng thử lại.'); }
  };

  return (
    <>
      <Header />
      <main className="page page--narrow" style={{ gap: 16 }}>
        <TheMoDau kicker="CHÀO MỪNG EM" tieuDe="Bắt đầu Hành trình 360°" moTa="Chọn đối tượng và nhập tên để luyện tập, vào phòng thi và tra cứu cẩm nang giao thông." />
        <div className="stack-sm">
          <h2 className={ui.h2}>Chọn đối tượng</h2>
          <ChonVaiTro value={vaiTro} onChange={setVaiTro} />
        </div>
        <The className="stack" >
          <div style={{ padding: '16px 16px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="row"><h2 style={{ flex: 1, fontSize: 18, lineHeight: '23px', fontWeight: 700 }}>Thông tin cá nhân</h2><span className={ui.pill}>{TEN_VAI_TRO[vaiTro]}</span></div>
            <ONhap nhan="Họ và tên" placeholder="Nhập họ và tên" value={hoTen} onChange={(e) => setHoTen(e.target.value)} loi={loiTen} autoComplete="name" maxLength={40} />
            <ONhap nhan="Trường" placeholder="Gõ tên trường" value={truong} onChange={(e) => setTruong(e.target.value)} icon={<Search size={16} />} maxLength={80} />
            {vaiTro !== 'GV' && <ONhap nhan="Lớp" placeholder="Ví dụ: 8A1" value={lop} onChange={(e) => setLop(e.target.value)} maxLength={10} />}
            {vaiTro !== 'GV' && (
              <div className="stack-sm" style={{ gap: 6 }}>
                <span className={ui.label}>Phương tiện thường dùng <span className={ui.labelPhu}>Không bắt buộc</span></span>
                <ChipLuaChon ds={PHUONG_TIEN} value={phuongTien} onChange={setPhuongTien} />
              </div>
            )}
          </div>
        </The>
        {vaiTro === 'GV' ? (
          <div className={ui.card} style={{ padding: 16, background: 'linear-gradient(180deg, #FFFBEB, #FFF6D1)', borderColor: '#F2E3B0', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Đăng nhập giáo viên</h2>
            <p className="muted text-13">Đăng nhập để tạo phòng và lưu bộ đề cho lớp học.</p>
            <Nut rong onClick={() => dangNhap('google')}><GoogleIcon />Đăng nhập bằng Google</Nut>
            {coFirebase && <ONhap nhan="Email giáo viên" type="email" placeholder="ten@truong.edu.vn" value={email} onChange={(e) => setEmail(e.target.value)} />}
            <Nut rong kieu="vien" onClick={() => dangNhap('email')}><Mail size={18} />Đăng nhập bằng Email</Nut>
            {trangThai && <ThongBao>{trangThai}</ThongBao>}
          </div>
        ) : (
          <Nut rong onClick={tiepTuc}>Tiếp tục<ArrowRight size={18} /></Nut>
        )}
        <p className="muted text-12">Thông tin chỉ lưu trên máy này để hiện tên khi chơi và vào phòng thi. Có thể đổi lại bất cứ lúc nào trong menu.</p>
      </main>
    </>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
  );
}
