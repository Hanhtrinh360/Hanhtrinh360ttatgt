/* Màn: Trang chủ (Figma 3:19) */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { NutLink, ThanhTimKiem, ThongBao, TieuDeMuc } from '../components/ui';
import { IconChucNang, ONhomBien, TheChucNang } from '../components/camnang';
import { AnhDaiDien } from '../components/phong';
import { asset, bienBao, cauHoi, hanhVi } from '../data';
import { useHoSo } from '../logic/hoSo';
import s from './man.module.css';

export function TrangChu() {
  const hoSo = useHoSo();
  const nav = useNavigate();
  const [ma, setMa] = useState('');
  const [loiMa, setLoiMa] = useState<string>();
  const [tim, setTim] = useState('');
  const laGV = hoSo?.vaiTro === 'GV';
  const thamGia = () => {
    const m = ma.replace(/\D/g, '');
    if (m.length !== 6) { setLoiMa('Mã phòng gồm 6 chữ số.'); return; }
    nav(`/vao-phong/${m}`);
  };
  const mau = (ma: string) => bienBao.find((b) => b.ma === ma)!;
  return (
    <>
      <Header coTab />
      <main className="page page--gap-lg">
        <section className={s.hero} style={{ backgroundImage: `linear-gradient(180deg, rgba(15,30,61,0) 10%, rgba(15,30,61,.78) 55%, rgba(12,18,32,.96)), url(${asset('images/hero.jpg')})` }}>
          <span className={s.heroTag}>GIÁO DỤC PHÁP LUẬT GIAO THÔNG</span>
          <h1 className={s.heroTitle}>Chung tay vì an toàn giao thông</h1>
          <p className={s.heroText}>Tìm hiểu Luật Trật tự, an toàn giao thông đường bộ qua bộ câu hỏi tình huống và cẩm nang tra cứu.</p>
          <div className={s.heroStats}><span><b>{cauHoi.length}</b>câu hỏi</span><span><b>{bienBao.length}</b>biển báo</span><span><b>{hanhVi.length}</b>hành vi vi phạm</span></div>
          <div className={s.heroActions}><NutLink to="/luyen-tap">Tham gia trò chơi<ArrowRight size={16} /></NutLink><NutLink to="/cam-nang" kieu="trongSuot">Tra cứu cẩm nang</NutLink></div>
        </section>

        <section className="stack" style={{ gap: 14 }}>
          <TieuDeMuc tieuDe="Chức năng chính" moTa="Lựa chọn hình thức tìm hiểu phù hợp với em." />
          <div className="grid-2 grid-2--wide">
            <TheChucNang to="/luyen-tap" loai="luyen-tap" ten="Luyện tập cá nhân" moTa="Bộ 20 câu hỏi tình huống, có lời giải sau mỗi câu" nutXem="Luyện tập" />
            <TheChucNang to="/tao-phong" loai="thi-dau" ten="Thi đấu trực tuyến" moTa={laGV ? 'Tạo phòng thi cho cả lớp, xếp hạng theo điểm số' : 'Tự tạo phòng hoặc vào phòng bằng mã, thi đua cùng bạn bè'} nutXem="Tạo phòng" />
            <TheChucNang to="/cam-nang" loai="cam-nang" ten="Cẩm nang giao thông" moTa="Hệ thống biển báo và tra cứu hành vi vi phạm" nutXem="Tra cứu" />
            <TheChucNang to="/tro-ly" loai="tro-ly" ten="Trợ lý tra cứu" moTa="Hỏi nhanh, câu trả lời lấy từ cẩm nang và bộ câu hỏi, kèm nguồn" nutXem="Hỏi trợ lý" />
          </div>
        </section>

        <div className="split">
          <section className="stack" style={{ gap: 14 }}>
            <TieuDeMuc tieuDe="Phòng thi đấu trực tuyến" />
            <div className={s.roomCard}>
              <img className={s.roomPattern} src={asset('images/brand/hoa-tiet-trong-dong.png')} alt="" />
              <div className={s.roomHead}><IconChucNang loai="thi-dau" size={44} /><div><b>{laGV ? 'Tạo phòng cho cả lớp' : 'Thi cùng bạn bè'}</b><span>{laGV ? 'Chọn bộ câu hỏi, chiếu mã phòng hoặc mã QR lên màn hình.' : 'Tự tạo phòng rồi gửi mã cho bạn, hoặc nhập mã 6 số để vào phòng.'}</span></div></div>
              {hoSo && !laGV && <span className={s.roomName}><AnhDaiDien id={hoSo.hoTen} ten={hoSo.hoTen} />Em sẽ thi với tên <b>{hoSo.hoTen}</b></span>}
              <NutLink to="/tao-phong" rong><Plus size={18} />Tạo phòng mới</NutLink>
              <div className={s.roomOr}>hoặc tham gia bằng mã phòng</div>
              <form className={s.roomJoin} onSubmit={(e) => { e.preventDefault(); thamGia(); }}>
                <label className="sr-only" htmlFor="ma-phong-trang-chu">Mã phòng</label>
                <input id="ma-phong-trang-chu" className={s.roomInput} inputMode="numeric" placeholder="Mã phòng (6 số)" value={ma} onChange={(e) => { setMa(e.target.value.replace(/\D/g, '').slice(0, 6)); setLoiMa(undefined); }} maxLength={6} />
                <button className={s.roomBtn} type="submit">Tham gia<ArrowRight size={16} /></button>
              </form>
              {loiMa && <span className={s.roomErr} role="alert">{loiMa}</span>}
            </div>
          </section>

          <section className="stack" style={{ gap: 14 }}>
            <TieuDeMuc tieuDe="Cẩm nang giao thông" moTa="Tra cứu biển báo và quy định xử phạt hành vi vi phạm." />
            <div className={s.guideCard}>
              <ThanhTimKiem value={tim} onChange={setTim} goiY="Nhập điều cần tra cứu…" nutGui onSubmit={() => nav(`/tro-ly?q=${encodeURIComponent(tim)}`)} />
              <div className="grid-4">
                <ONhomBien to="/cam-nang/bien-bao?nhom=P" ten="Biển báo cấm" mau={mau('P.102')} />
                <ONhomBien to="/cam-nang/bien-bao?nhom=W" ten="Biển báo nguy hiểm" mau={mau('W.224')} />
                <ONhomBien to="/cam-nang/bien-bao?nhom=R" ten="Biển hiệu lệnh" mau={mau('R.301a')} />
                <ONhomBien to="/cam-nang/bien-bao?nhom=I" ten="Biển chỉ dẫn" mau={mau('I.408')} />
              </div>
            </div>
            {!hoSo && <ThongBao>Em chưa nhập thông tin cá nhân. Vào <a href="#/thong-tin"><b>Thông tin cá nhân</b></a> để chơi và vào phòng thi.</ThongBao>}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
