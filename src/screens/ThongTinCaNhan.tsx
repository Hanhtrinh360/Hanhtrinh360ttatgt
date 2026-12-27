/* Màn: Thông tin cá nhân · HS THCS / HS THPT / Giáo viên (Figma 54:19, 54:139, 54:259) */
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { ChipLuaChon, ChonVaiTro, Nut, ONhap, The } from '../components/ui';
import ui from '../components/ui/ui.module.css';
import { layHoSo, luuHoSo, TEN_VAI_TRO, type VaiTro } from '../logic/hoSo';
import { TheMoDau } from '../components/phong';

const PHUONG_TIEN = ['Đi bộ', 'Xe đạp', 'Xe điện', 'Xe buýt'];

export function ThongTinCaNhan() {
  const cu = layHoSo();
  const [vaiTro, setVaiTro] = useState<VaiTro>(cu?.vaiTro ?? 'THCS');
  const [hoTen, setHoTen] = useState(cu?.hoTen ?? '');
  const [truong, setTruong] = useState(cu?.truong ?? '');
  const [lop, setLop] = useState(cu?.lop ?? '');
  const [phuongTien, setPhuongTien] = useState<string | null>(cu?.phuongTien ?? null);
  const [daBam, setDaBam] = useState(false);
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
        <Nut rong onClick={tiepTuc}>Tiếp tục<ArrowRight size={18} /></Nut>
        <p className="muted text-12">Thông tin chỉ lưu trên máy này để hiện tên khi chơi và vào phòng thi. Có thể đổi lại bất cứ lúc nào trong menu.</p>
      </main>
    </>
  );
}
