/* Màn: Tạo phòng (Figma "Giáo viên · Tạo phòng · mới").
   Ai cũng chọn được Bộ THCS / Bộ THPT / Ngẫu nhiên. Giáo viên chỉ điều khiển phòng; học sinh vừa làm chủ phòng vừa thi cùng các bạn. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { ChonBoDe, TabThiDau, TheMoDau } from '../components/phong';
import { Nut, ONhap, ThongBao } from '../components/ui';
import { useHoSo } from '../logic/hoSo';
import { boDeTheoVaiTro, chonCauHoi, type BoDe } from '../logic/chonCauHoi';
import { CAU_HINH } from '../logic/tinhDiem';
import { dichVuPhong } from '../logic/phong';

export function TaoPhong() {
  const hoSo = useHoSo()!;
  const nav = useNavigate();
  const [ten, setTen] = useState('');
  const laGV = hoSo.vaiTro === 'GV';
  const [boDe, setBoDe] = useState<BoDe>(laGV ? 'THCS' : boDeTheoVaiTro(hoSo.vaiTro));
  const [dangTao, setDangTao] = useState(false);
  const [loi, setLoi] = useState('');

  const tao = async () => {
    setDangTao(true); setLoi('');
    try {
      const ma = await dichVuPhong.taoPhong({ ten: ten.trim() || `Phòng của ${hoSo.hoTen}`, tenChuPhong: hoSo.hoTen, boDe, dsCau: chonCauHoi(boDe) });
      if (!laGV) await dichVuPhong.vaoPhong(ma, hoSo.hoTen); // học sinh chủ phòng thi cùng các bạn
      nav(`/phong/${ma}`);
    } catch (e) { setLoi(e instanceof Error ? e.message : 'Không tạo được phòng.'); setDangTao(false); }
  };

  return (
    <>
      <Header />
      <main className="page page--narrow" style={{ gap: 16 }}>
        <TabThiDau dang="tao" />
        <TheMoDau kicker="THI ĐẤU TRỰC TUYẾN" tieuDe="Tạo phòng thi"
          moTa={laGV ? 'Học sinh vào bằng mã 6 số hoặc quét QR. Xếp hạng theo điểm, bằng điểm thì ai nhanh hơn xếp trên.' : 'Em làm chủ phòng và thi cùng các bạn. Gửi mã 6 số hoặc QR cho bạn bè, đủ người thì bấm Bắt đầu.'}
          thongSo={[[`${CAU_HINH.GIAY_MOI_CAU} giây`, 'mỗi câu'], [String(CAU_HINH.DIEM_DUNG + CAU_HINH.DIEM_TOC_DO), 'điểm/câu']]} />
        <ONhap nhan="Tên phòng" placeholder={laGV ? 'Ví dụ: Lớp 8A1 – Tuần lễ ATGT' : 'Ví dụ: Nhóm bạn lớp 8A1'} value={ten} onChange={(e) => setTen(e.target.value)} maxLength={60} />
        <div className="stack" style={{ gap: 10 }}>
          <h2 style={{ fontSize: 14, fontWeight: 700 }}>Chọn bộ câu hỏi</h2>
          <ChonBoDe value={boDe} onChange={setBoDe} />
        </div>
        {loi && <ThongBao>{loi}</ThongBao>}
        <Nut rong onClick={tao} disabled={dangTao}>{dangTao ? 'Đang tạo phòng…' : 'Tạo phòng'}<ArrowRight size={18} /></Nut>
      </main>
    </>
  );
}
