/* Màn: Học sinh · Vào phòng (Figma "Học sinh · Vào phòng · mới") – nhập mã 6 số hoặc mở link từ mã QR (/vao-phong/:ma) */
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Plus, ScanLine, UserRound } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { OMaPhong, TheMoDau, sanStyles as s } from '../components/phong';
import { Nut, NutLink, ONhap, ThongBao } from '../components/ui';
import { useHoSo } from '../logic/hoSo';
import { dichVuPhong } from '../logic/phong';

export function VaoPhong() {
  const { ma: maUrl } = useParams();
  const hoSo = useHoSo();
  const nav = useNavigate();
  const [ma, setMa] = useState((maUrl ?? '').replace(/\D/g, '').slice(0, 6));
  const [ten, setTen] = useState(hoSo?.hoTen ?? '');
  const [loi, setLoi] = useState('');
  const [dang, setDang] = useState(false);
  const vao = async () => {
    if (ma.length !== 6) return setLoi('Mã phòng gồm 6 chữ số.');
    if (ten.trim().length < 2) return setLoi('Vui lòng nhập tên hiển thị.');
    setDang(true); setLoi('');
    const r = await dichVuPhong.vaoPhong(ma, ten.trim()).catch(() => ({ ok: false as const, loi: 'Không kết nối được. Kiểm tra mạng rồi thử lại.' }));
    if (!r.ok) { setLoi(r.loi); setDang(false); return; }
    nav(`/phong/${ma}`);
  };
  return (
    <>
      <Header />
      <main className="page page--narrow" style={{ gap: 16 }}>
        <TheMoDau kicker="THI ĐẤU TRỰC TUYẾN" tieuDe="Vào phòng thi" moTa="Nhập mã 6 số của chủ phòng (giáo viên hoặc bạn em), hoặc quét mã QR trên màn hình của chủ phòng." />
        <form className="stack" style={{ gap: 16 }} onSubmit={(e) => { e.preventDefault(); vao(); }}>
          <ONhap nhan="Tên hiển thị" value={ten} onChange={(e) => setTen(e.target.value)} placeholder="Họ tên hoặc biệt danh" icon={<UserRound size={18} />} maxLength={40} />
          <OMaPhong value={ma} onChange={setMa} />
          {!maUrl && <>
            <div className={s.hoac}>hoặc</div>
            <div className={s.quet}><span className={s.quetIc}><ScanLine size={22} /></span><span><b>Quét mã QR bằng camera</b>Mở camera điện thoại, hướng vào mã QR trên màn hình chủ phòng là vào thẳng phòng.</span></div>
          </>}
          {loi && <ThongBao>{loi}</ThongBao>}
          <Nut rong type="submit" disabled={dang}>{dang ? 'Đang vào phòng…' : 'Vào phòng'}<ArrowRight size={18} /></Nut>
        </form>
        {hoSo && <NutLink to="/tao-phong" kieu="vien" rong><Plus size={18} />Hoặc tự tạo phòng thi</NutLink>}
      </main>
    </>
  );
}
