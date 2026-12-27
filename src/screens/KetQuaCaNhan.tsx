/* Màn: Kết quả · Cá nhân (Figma "Kết quả · Cá nhân") */
import { Navigate } from 'react-router-dom';
import { House, RotateCw } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { HangCauSai } from '../components/phong';
import { TheKetQua } from '../components/quiz';
import { KhoiNoiDung, NutLink, TieuDeMan } from '../components/ui';
import { asset, cauHoiMeta, lienKetCamNang, timCauHoi } from '../data';
import { docTam, useHoSo } from '../logic/hoSo';
import { dinhDangDiem, dinhDangThang10, tongKet } from '../logic/tinhDiem';
import type { KetQuaTuHoc } from './LuyenTap';

export function KetQuaCaNhan() {
  const kq = docTam<KetQuaTuHoc>('ket-qua-tu-hoc');
  const hoSo = useHoSo();
  if (!kq) return <Navigate to="/luyen-tap" replace />;
  const k = tongKet(kq.traLoi, 'tuhoc', kq.traLoi.length);
  const ten = [hoSo?.hoTen, hoSo?.lop && `Lớp ${hoSo.lop}`].filter(Boolean).join(' · ');
  return (
    <>
      <Header />
      <main className="page page--narrow" style={{ gap: 16 }}>
        <TieuDeMan nhan="LUYỆN TẬP CÁ NHÂN" tieuDe="Kết quả của em" moTa={ten || undefined} />
        <TheKetQua soCauDung={k.soCauDung} soCau={k.soCau} tongDiem={dinhDangDiem(k.tongDiem)} diemToiDa={dinhDangDiem(k.diemToiDa)} thang10={dinhDangThang10(k.diemThang10)} xepLoai={k.xepLoai} hinhNen={asset('images/brand/hoa-tiet-trong-dong.png')} />
        {k.cauSai.length > 0 ? (
          <section className="stack" style={{ gap: 10 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Câu cần xem lại ({k.cauSai.length})</h2>
            {kq.traLoi.map((c, i) => {
              if (c.dung) return null;
              const q = timCauHoi(c.soCau)!; const lk = lienKetCamNang(c.soCau);
              const chu = q.phuongAn[q.dapAn];
              return <HangCauSai key={c.soCau} so={i + 1} emChon={c.chon} dapAn={kq.dapAn?.[i] ?? q.dapAn} chuDapAn={chu.length > 1 ? chu : undefined} cauHoi={q.cauHoi} lienKet={lk ? { to: lk.duongDan, nhan: lk.ten } : null} />;
            })}
          </section>
        ) : <p className="muted">Em trả lời đúng tất cả các câu. Tuyệt vời!</p>}
        <KhoiNoiDung tieuDe="Thông điệp của nhà trường">{cauHoiMeta.thongDiepKetThuc}</KhoiNoiDung>
        <NutLink to="/luyen-tap" rong><RotateCw size={18} />Chơi lại</NutLink>
        <NutLink to="/trang-chu" kieu="vien" rong><House size={18} />Về trang chủ</NutLink>
      </main>
    </>
  );
}
