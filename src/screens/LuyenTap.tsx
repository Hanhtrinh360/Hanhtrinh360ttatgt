/* Màn: Phòng chờ luyện tập → Quiz tình huống – tự học (Figma "Quiz · Tự học · Chưa trả lời" và 9:19)
   Tự học: không tính giờ, mỗi câu đúng 100 điểm, có lời giải sau mỗi câu.
   Mỗi lần bấm Bắt đầu là một lượt mới: 20 câu chọn lại ngẫu nhiên. Nút Thoát phòng đưa về phòng chờ. */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, LogOut, Play, Shuffle, Timer } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { DanhSachDapAn, TheCauHoi, TheGiaiThich, TrangThaiQuiz, quizStyles as qs, type TrangThaiO } from '../components/quiz';
import { AnhDaiDien, ChonBoDe, NhanTrangThai, SanKhau, sanStyles as ss } from '../components/phong';
import { HopThoai, Nut, NutAmThanh, NutThoat } from '../components/ui';
import { moKhoaAmThanh, phatAmThanh } from '../logic/amThanh';
import { lienKetCamNang, type ChuCai } from '../data';
import { useHoSo, luuTam } from '../logic/hoSo';
import { boDeTheoVaiTro, chiaDeuDapAn, chonCauHoi, type BoDe } from '../logic/chonCauHoi';
import { chuoiDungHienTai, diemMotCau, type CauTraLoi } from '../logic/tinhDiem';
import s from './man.module.css';

/** dapAn: chữ cái đáp án đúng như đã hiện trong lượt đó (theo thứ tự câu). */
export interface KetQuaTuHoc { boDe: BoDe; traLoi: CauTraLoi[]; dapAn?: ChuCai[]; luc: number }

export function LuyenTap() {
  const hoSo = useHoSo()!;
  const [boDe, setBoDe] = useState<BoDe>(boDeTheoVaiTro(hoSo.vaiTro));
  const [luot, setLuot] = useState(0); // 0 = đang ở phòng chờ; mỗi lần Bắt đầu là một lượt mới với bộ câu ngẫu nhiên mới
  const [dangChoi, setDangChoi] = useState(false);
  if (!dangChoi) return <PhongChoLuyenTap boDe={boDe} onDoiBo={setBoDe} onBatDau={() => { moKhoaAmThanh(); setLuot((l) => l + 1); setDangChoi(true); window.scrollTo(0, 0); }} />;
  return <ChoiTuHoc key={luot} boDe={boDe} onThoat={() => { setDangChoi(false); window.scrollTo(0, 0); }} />;
}

/** Phòng chờ luyện tập (Figma "Phòng chờ · Luyện tập"): giới thiệu phòng, chọn bộ câu hỏi, rồi Bắt đầu. */
function PhongChoLuyenTap({ boDe, onDoiBo, onBatDau }: { boDe: BoDe; onDoiBo: (b: BoDe) => void; onBatDau: () => void }) {
  const hoSo = useHoSo()!;
  const nav = useNavigate();
  const phu = hoSo.vaiTro === 'GV' ? `Giáo viên${hoSo.truong ? ` · ${hoSo.truong}` : ''}` : [hoSo.lop && `Lớp ${hoSo.lop}`, hoSo.truong].filter(Boolean).join(' · ');
  return (
    <SanKhau>
      <div className={ss.dau}>
        <NhanTrangThai>PHÒNG LUYỆN TẬP</NhanTrangThai>
        <h1 className={ss.tieuDe}>Sẵn sàng luyện tập?</h1>
        <p className={ss.phu}>Chọn bộ câu hỏi em muốn luyện rồi bấm Bắt đầu.</p>
      </div>
      <div className={ss.hai}>
        <div className={ss.dau} style={{ gap: 16 }}>
          <section className={ss.theEm}>
            <AnhDaiDien id={hoSo.hoTen} ten={hoSo.hoTen} className={ss.avLon} />
            <span className={ss.theEmTen}>{hoSo.hoTen}</span>
            {phu && <span className={ss.phu}>{phu}</span>}
          </section>
          <ChonBoDe value={boDe} onChange={onDoiBo} />
        </div>
        <section className={ss.khung}>
          <div className={ss.khungDau}><h2 className={ss.khungTieuDe}>Giới thiệu phòng luyện tập</h2></div>
          <p className={ss.phu}>Đây là nơi em tự luyện cách xử lý các tình huống giao thông thường gặp: sang đường, đi xe đạp, đội mũ bảo hiểm, nhận biết biển báo.</p>
          <ul className={ss.luat}>
            <li><Timer size={18} /><span><b>Thoải mái thời gian</b>Không tính giờ, em cứ đọc kỹ rồi chọn đáp án</span></li>
            <li><BookOpen size={18} /><span><b>Học ngay từ câu sai</b>Mỗi câu có lời giải và liên kết tới cẩm nang</span></li>
            <li><Shuffle size={18} /><span><b>Mỗi lượt một khác</b>Câu hỏi được đổi ngẫu nhiên khi em vào lại</span></li>
          </ul>
        </section>
      </div>
      <div className={ss.hanhDong}>
        <button className={ss.nut} onClick={onBatDau}><Play size={18} fill="currentColor" />Bắt đầu luyện tập</button>
        <button className={ss.nutVien} onClick={() => nav('/trang-chu')}><LogOut size={18} />Thoát phòng</button>
      </div>
    </SanKhau>
  );
}

function ChoiTuHoc({ boDe, onThoat }: { boDe: BoDe; onThoat: () => void }) {
  const ds = useMemo(() => chiaDeuDapAn(chonCauHoi(boDe)), [boDe]); // câu đã xếp vị trí đáp án cho lượt này
  const [index, setIndex] = useState(0);
  const [chon, setChon] = useState<ChuCai | null>(null);
  const [traLoi, setTraLoi] = useState<CauTraLoi[]>([]);
  const nav = useNavigate();
  const [hoiThoat, setHoiThoat] = useState(false);
  const cau = ds[index];
  const daTraLoi = chon !== null;
  const diem = traLoi.reduce((t, x) => t + diemMotCau(x.dung, x.giayDaDung, x.giayCuaCau, 'tuhoc'), 0);
  const tienDo: TrangThaiO[] = ds.map((_, i) => (i < traLoi.length ? (traLoi[i].dung ? 'dung' : 'sai') : i === index ? 'hienTai' : 'chua'));
  const lk = lienKetCamNang(cau.so);

  const bamChon = (c: ChuCai) => {
    if (daTraLoi) return;
    setChon(c);
    phatAmThanh(c === cau.dapAn ? 'dung' : 'sai');
    setTraLoi((t) => [...t, { soCau: cau.so, chon: c, dung: c === cau.dapAn, giayDaDung: 0, giayCuaCau: 20 }]);
  };
  const tiep = () => {
    if (index + 1 >= ds.length) {
      luuTam<KetQuaTuHoc>('ket-qua-tu-hoc', { boDe, traLoi, dapAn: ds.map((c) => c.dapAn), luc: Date.now() });
      nav('/ket-qua-ca-nhan');
      return;
    }
    setIndex(index + 1); setChon(null); window.scrollTo(0, 0);
  };

  return (
    <>
      <Header />
      <TrangThaiQuiz cau={index + 1} giayConLai={null} diem={diem} chuoi={chuoiDungHienTai(traLoi)} tienDo={tienDo}
        thanhTren={<><NutThoat nhan="Thoát phòng" onClick={() => (traLoi.length ? setHoiThoat(true) : onThoat())} /><span className={s.nhanLuot}>Luyện tập</span><NutAmThanh /></>} />
      <HopThoai mo={hoiThoat} onHuy={() => setHoiThoat(false)} onXacNhan={onThoat} nguyHiem tieuDe="Thoát phòng luyện tập?"
        moTa="Em chưa làm xong lượt này nên kết quả sẽ không được lưu. Lần sau vào lại, câu hỏi sẽ được đổi ngẫu nhiên." xacNhan="Thoát phòng" />
      <main className={qs.content}>
        <TheCauHoi cau={cau} />
        <DanhSachDapAn cau={cau} chon={chon} hienKetQua={daTraLoi} onChon={bamChon} khoa={false} />
        {daTraLoi
          ? <TheGiaiThich cau={cau} chon={chon} diemCau={100} lienKet={lk ? { to: lk.duongDan, nhan: `Xem trong cẩm nang: ${lk.ten}` } : null} />
          : <p className={qs.hint}>Chế độ tự học không tính giờ. Đọc kỹ tình huống rồi chọn một đáp án.</p>}
      </main>
      {daTraLoi && (
        <div className={s.nextBar}><div className={s.nextBarInner}>
          <Nut rong onClick={tiep}>{index + 1 >= ds.length ? 'Xem kết quả' : 'Câu tiếp theo'}<ArrowRight size={18} /></Nut>
        </div></div>
      )}
    </>
  );
}
