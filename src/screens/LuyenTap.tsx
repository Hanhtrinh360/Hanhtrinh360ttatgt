/* Màn: Phòng chờ luyện tập → Quiz tình huống – tự học (Figma "Quiz · Tự học · Chưa trả lời" và 9:19)
   Tự học: không tính giờ, mỗi câu đúng 100 điểm, có lời giải sau mỗi câu.
   Mỗi lần bấm Bắt đầu là một lượt mới: 20 câu chọn lại ngẫu nhiên. Nút Thoát phòng đưa về phòng chờ. */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, LogOut, Play, Shuffle, Star, Timer, Volume2 } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { DanhSachDapAn, TheCauHoi, TheGiaiThich, TrangThaiQuiz, quizStyles as qs, type TrangThaiO } from '../components/quiz';
import { AnhDaiDien, BIEU_TUONG_BO_DE, ChamCho, NhanTrangThai, SanKhau, TheBoDe, sanStyles as ss } from '../components/phong';
import { HopThoai, Nut, NutAmThanh, NutThoat } from '../components/ui';
import { moKhoaAmThanh, phatAmThanh } from '../logic/amThanh';
import { lienKetCamNang, timCauHoi, type ChuCai } from '../data';
import { useHoSo, luuTam } from '../logic/hoSo';
import { BO_DE, boDeTheoVaiTro, chonCauHoi, type BoDe } from '../logic/chonCauHoi';
import { CAU_HINH, chuoiDungHienTai, diemMotCau, type CauTraLoi } from '../logic/tinhDiem';
import s from './man.module.css';

export interface KetQuaTuHoc { boDe: BoDe; traLoi: CauTraLoi[]; luc: number }

export function LuyenTap() {
  const hoSo = useHoSo()!;
  const [boDe, setBoDe] = useState<BoDe>(boDeTheoVaiTro(hoSo.vaiTro));
  const [luot, setLuot] = useState(0); // 0 = đang ở phòng chờ; mỗi lần Bắt đầu là một lượt mới với bộ câu ngẫu nhiên mới
  const [dangChoi, setDangChoi] = useState(false);
  if (!dangChoi) return <PhongChoLuyenTap boDe={boDe} onDoiBo={setBoDe} onBatDau={() => { moKhoaAmThanh(); setLuot((l) => l + 1); setDangChoi(true); window.scrollTo(0, 0); }} />;
  return <ChoiTuHoc key={luot} boDe={boDe} onThoat={() => { setDangChoi(false); window.scrollTo(0, 0); }} />;
}

/** Phòng chờ luyện tập (Figma "Phòng chờ · Luyện tập"): xem luật, (giáo viên) chọn bộ, rồi Bắt đầu. */
function PhongChoLuyenTap({ boDe, onDoiBo, onBatDau }: { boDe: BoDe; onDoiBo: (b: BoDe) => void; onBatDau: () => void }) {
  const hoSo = useHoSo()!;
  const nav = useNavigate();
  const laGV = hoSo.vaiTro === 'GV';
  const phu = laGV ? `Giáo viên${hoSo.truong ? ` · ${hoSo.truong}` : ''}` : [hoSo.lop && `Lớp ${hoSo.lop}`, hoSo.truong].filter(Boolean).join(' · ');
  return (
    <SanKhau>
      <div className={ss.dau}>
        <NhanTrangThai>PHÒNG LUYỆN TẬP</NhanTrangThai>
        <h1 className={ss.tieuDe}>Sẵn sàng luyện tập?</h1>
        <p className={ss.phu}>Mỗi lượt gồm {CAU_HINH.SO_CAU_MOI_LUOT} câu hỏi chọn ngẫu nhiên. Thoát phòng rồi vào lại sẽ có bộ câu hỏi mới.</p>
      </div>
      <div className={ss.hai}>
        <div className={ss.dau} style={{ gap: 16 }}>
          <section className={ss.theEm}>
            <AnhDaiDien id={hoSo.hoTen} ten={hoSo.hoTen} className={ss.avLon} />
            <span className={ss.theEmTen}>{hoSo.hoTen}</span>
            {phu && <span className={ss.phu}>{phu}</span>}
            <span className={ss.theEmCho}><ChamCho />Chỉ có em trong phòng · không tính giờ</span>
          </section>
          <div className="stack" role="radiogroup" aria-label="Bộ câu hỏi" style={{ gap: 10 }}>
            {laGV
              ? (Object.keys(BO_DE) as BoDe[]).map((b) => <TheBoDe key={b} bieuTuong={BIEU_TUONG_BO_DE[b]} ten={BO_DE[b].ten} moTa={BO_DE[b].moTa} chon={boDe === b} onClick={() => onDoiBo(b)} />)
              : <TheBoDe bieuTuong={BIEU_TUONG_BO_DE[boDe]} ten={BO_DE[boDe].ten} moTa={`${BO_DE[boDe].moTa} · theo cấp học của em`} chon onClick={() => undefined} />}
          </div>
        </div>
        <section className={ss.khung}>
          <div className={ss.khungDau}><h2 className={ss.khungTieuDe}>Luật luyện tập</h2></div>
          <ul className={ss.luat}>
            <li><Shuffle size={18} /><span><b>{CAU_HINH.SO_CAU_MOI_LUOT} câu ngẫu nhiên</b>Thứ tự câu hỏi đổi mỗi lượt</span></li>
            <li><Timer size={18} /><span><b>Không tính giờ</b>Đọc kỹ tình huống rồi chọn đáp án</span></li>
            <li><Star size={18} /><span><b>100 điểm mỗi câu đúng</b>Xếp loại theo số câu đúng</span></li>
            <li><BookOpen size={18} /><span><b>Có lời giải ngay</b>Kèm liên kết tới cẩm nang biển báo, mức phạt</span></li>
            <li><Volume2 size={18} /><span><b>Âm thanh đúng / sai</b>Bật, tắt bằng nút loa khi đang làm bài</span></li>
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
  const ds = useMemo(() => chonCauHoi(boDe), [boDe]);
  const [index, setIndex] = useState(0);
  const [chon, setChon] = useState<ChuCai | null>(null);
  const [traLoi, setTraLoi] = useState<CauTraLoi[]>([]);
  const nav = useNavigate();
  const [hoiThoat, setHoiThoat] = useState(false);
  const cau = timCauHoi(ds[index])!;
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
      luuTam<KetQuaTuHoc>('ket-qua-tu-hoc', { boDe, traLoi, luc: Date.now() });
      nav('/ket-qua-ca-nhan');
      return;
    }
    setIndex(index + 1); setChon(null); window.scrollTo(0, 0);
  };

  return (
    <>
      <Header />
      <TrangThaiQuiz cau={index + 1} tong={ds.length} giayConLai={null} diem={diem} chuoi={chuoiDungHienTai(traLoi)} tienDo={tienDo}
        thanhTren={<><NutThoat nhan="Thoát phòng" onClick={() => (traLoi.length ? setHoiThoat(true) : onThoat())} /><span className={s.nhanLuot}>Luyện tập · {BO_DE[boDe].ten.split(' · ')[0]}</span><NutAmThanh /></>} />
      <HopThoai mo={hoiThoat} onHuy={() => setHoiThoat(false)} onXacNhan={onThoat} nguyHiem tieuDe="Thoát phòng luyện tập?"
        moTa={`Em đã làm ${traLoi.length}/${ds.length} câu. Kết quả lượt này sẽ không được lưu. Lần sau vào lại sẽ có ${ds.length} câu hỏi ngẫu nhiên mới.`} xacNhan="Thoát phòng" />
      <main className={qs.content}>
        <TheCauHoi cau={cau} nhan={`Câu ${cau.so} · Bộ ${cau.bo}`} />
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
