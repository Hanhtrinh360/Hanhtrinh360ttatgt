/*
  BẢN ĐỒ MÀN HÌNH (khớp với các màn trong Figma, Page 1):
    /thong-tin                  Thông tin cá nhân (HS THCS / HS THPT / Giáo viên)
    /trang-chu                  Trang chủ
    /luyen-tap                  Quiz tình huống – tự học
    /ket-qua-ca-nhan            Kết quả · Cá nhân
    /tao-phong                  Giáo viên · Tạo phòng
    /vao-phong/:ma?             Học sinh nhập mã / quét QR để vào phòng
    /phong/:ma                  Phòng chờ → Quiz phòng thi → Kết quả (tự chuyển theo trạng thái phòng)
    /cam-nang/bien-bao(/:ma)    Cẩm nang tra cứu biển báo, chi tiết biển
    /cam-nang/hanh-vi(/:id)     Cẩm nang tra cứu hành vi vi phạm và mức phạt, chi tiết hành vi
    /tro-ly                     Link cũ: về Trang chủ rồi mở khung chat
  Trợ lý tra cứu là bong bóng chat <TroLy /> hiện ở Trang chủ và Cẩm nang (danh sách màn ẩn: manAn trong TroLy.tsx).
*/
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useHoSo } from './logic/hoSo';
import { ThongTinCaNhan } from './screens/ThongTinCaNhan';
import { TrangChu } from './screens/TrangChu';
import { LuyenTap } from './screens/LuyenTap';
import { KetQuaCaNhan } from './screens/KetQuaCaNhan';
import { TaoPhong } from './screens/TaoPhong';
import { VaoPhong } from './screens/VaoPhong';
import { Phong } from './screens/Phong';
import { CamNangBienBao, ChiTietBienBao } from './screens/CamNangBienBao';
import { CamNangHanhVi, ChiTietHanhVi } from './screens/CamNangHanhVi';
import { MoTroLyTuLink, TroLy } from './screens/TroLy';

function CanHoSo({ children }: { children: JSX.Element }) {
  const hoSo = useHoSo();
  const loc = useLocation();
  if (!hoSo) return <Navigate to={`/thong-tin?tiep=${encodeURIComponent(loc.pathname)}`} replace />;
  return children;
}

export function App() {
  const loc = useLocation();
  const hoSo = useHoSo();
  useEffect(() => {
    if (!loc.hash) window.scrollTo(0, 0);
    else document.getElementById(loc.hash.slice(1))?.scrollIntoView();
  }, [loc.pathname, loc.hash]);
  return (
    <>
    <Routes>
      <Route path="/" element={<Navigate to={hoSo ? '/trang-chu' : '/thong-tin'} replace />} />
      <Route path="/thong-tin" element={<ThongTinCaNhan />} />
      <Route path="/trang-chu" element={<TrangChu />} />
      <Route path="/luyen-tap" element={<CanHoSo><LuyenTap /></CanHoSo>} />
      <Route path="/ket-qua-ca-nhan" element={<KetQuaCaNhan />} />
      <Route path="/tao-phong" element={<CanHoSo><TaoPhong /></CanHoSo>} />
      <Route path="/vao-phong/:ma?" element={<VaoPhong />} />
      <Route path="/phong/:ma" element={<Phong />} />
      <Route path="/cam-nang" element={<Navigate to="/cam-nang/bien-bao" replace />} />
      <Route path="/cam-nang/bien-bao" element={<CamNangBienBao />} />
      <Route path="/cam-nang/bien-bao/:ma" element={<ChiTietBienBao />} />
      <Route path="/cam-nang/hanh-vi" element={<CamNangHanhVi />} />
      <Route path="/cam-nang/hanh-vi/:id" element={<ChiTietHanhVi />} />
      <Route path="/cam-nang/tinh-huong/*" element={<Navigate to="/cam-nang/bien-bao" replace />} />
      <Route path="/tro-ly" element={<MoTroLyTuLink />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <TroLy />
    </>
  );
}
