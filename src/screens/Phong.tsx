/* Màn: Phòng chờ → Thi đấu → Kết quả (Figma, mục "Phòng thi · thiết kế mới": "Phòng chờ · Giáo viên · mới",
   "Phòng chờ · Học sinh · mới", "Thi đấu · Đang trả lời · mới", "Thi đấu · Hiện đáp án · mới", "Kết quả phòng thi · Vinh danh · mới").
   Hết 20 giây hoặc cả phòng đã trả lời → hiện đáp án 3 giây → câu tiếp. Trực tuyến: máy chủ trên Cloudflare tự chuyển bước; chế độ thử: tab của chủ phòng chuyển.
   Học sinh chủ phòng vừa điều khiển vừa thi (có tên trong danh sách người chơi); giáo viên chỉ điều khiển.
   Nút "Thoát phòng": người chơi rời phòng; chủ phòng thoát = đóng phòng (đang chờ) hoặc kết thúc sớm (đang thi).
   Cách tính điểm và luồng chơi không đổi so với bản trước (xem docs/CHAM-DIEM.md). */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { House, LogOut, Play, Plus, SkipForward, Users } from 'lucide-react';
import {
  AnhDaiDien, BucVinhDanh, CauHoiPhong, ChamCho, DanhSachChip, DapAnPhong, DiemCong, DongHoVong, GiaiThichToi, HangXepHang,
  NhanTrangThai, PhaoGiay, SanKhau, ThanhDaTraLoi, TienDo, VeMaPhong, VongKetQua, sanStyles as s, type DongXepHang, type ONho
} from '../components/phong';
import { HopThoai, NutAmThanh, cx } from '../components/ui';
import { moKhoaAmThanh, phatAmThanh } from '../logic/amThanh';
import type { ChuCai } from '../data';
import { dichVuPhong, hienMaPhong, type NguoiChoi, type Phong as P } from '../logic/phong';
import { BO_DE, cauCuaPhong } from '../logic/chonCauHoi';
import { CAU_HINH, diemMotCau, dinhDangDiem, xepHang, xepLoaiTheoSoCau } from '../logic/tinhDiem';

const G = CAU_HINH.GIAY_MOI_CAU, GH = CAU_HINH.GIAY_HIEN_DAP_AN;
const tenBo = (p: P) => BO_DE[p.boDe].ten;

export function Phong() {
  const { ma = '' } = useParams();
  const [phong, setPhong] = useState<P | null | undefined>(undefined);
  const [dsNguoi, setNguoi] = useState<NguoiChoi[] | null>(null);
  const nguoi = dsNguoi ?? [];
  const [toi, setToi] = useState<string>();
  const [, setTick] = useState(0);
  const daLam = useRef('');
  const nav = useNavigate();
  const [hoiThoat, setHoiThoat] = useState(false);
  const [matMang, setMatMang] = useState(false);

  useEffect(() => dichVuPhong.theoDoiPhong(ma, setPhong), [ma]);
  useEffect(() => dichVuPhong.theoDoiNguoiChoi(ma, setNguoi), [ma]);
  // Mất kết nối quá 2,5 giây mới báo, tránh nhấp nháy khi mạng chập chờn
  useEffect(() => {
    if (!dichVuPhong.theoDoiMang) return;
    let hen = window.setTimeout(() => setMatMang(true), 5000);
    const thoi = dichVuPhong.theoDoiMang(ma, (noi) => { clearTimeout(hen); if (noi) setMatMang(false); else hen = window.setTimeout(() => setMatMang(true), 2500); });
    return () => { clearTimeout(hen); thoi(); };
  }, [ma]);
  useEffect(() => { dichVuPhong.layId().then(setToi); }, []);
  useEffect(() => { const t = setInterval(() => setTick((x) => x + 1), 250); return () => clearInterval(t); }, []);

  const laChu = Boolean(phong && toi && toi === phong.chuPhong);
  const bayGio = dichVuPhong.bayGio();
  const giayTroiQua = phong ? (bayGio - phong.batDauLuc) / 1000 : 0;

  // Chế độ thử: tab của chủ phòng tự chuyển bước (trực tuyến thì máy chủ làm)
  useEffect(() => {
    if (dichVuPhong.cheDo !== 'thu' || !laChu || !phong) return;
    const khoa = `${phong.buoc}-${phong.index}`;
    if (daLam.current === khoa) return;
    if (phong.buoc === 'cauHoi') {
      const caPhongXong = nguoi.length > 0 && nguoi.every((n) => n.traLoi[phong.index]);
      if (giayTroiQua >= G || caPhongXong) { daLam.current = khoa; dichVuPhong.capNhatPhong(ma, { buoc: 'dapAn', batDauLuc: dichVuPhong.bayGio() }); }
    } else if (phong.buoc === 'dapAn' && giayTroiQua >= GH) {
      daLam.current = khoa;
      if (phong.index + 1 >= phong.dsCau.length) dichVuPhong.capNhatPhong(ma, { buoc: 'ketThuc' });
      else dichVuPhong.capNhatPhong(ma, { buoc: 'cauHoi', index: phong.index + 1, batDauLuc: dichVuPhong.bayGio() });
    }
  });

  if (phong === undefined) return <SanKhau><p className={s.phu}>{matMang ? 'Chưa kết nối được máy chủ phòng thi, đang thử lại…' : `Đang mở phòng ${hienMaPhong(ma)}…`}</p></SanKhau>;
  if (phong === null) return (
    <SanKhau>
      <div className={s.dau}><span className={s.kicker}>THI ĐẤU TRỰC TUYẾN</span><h1 className={s.tieuDe}>Không tìm thấy phòng</h1><p className={s.phu}>Phòng {hienMaPhong(ma)} không tồn tại hoặc đã bị xóa.</p></div>
      <Link to="/vao-phong" className={s.nut}>Nhập mã khác</Link>
    </SanKhau>
  );
  if (phong.buoc === 'dong') return (
    <SanKhau>
      <div className={s.dau}><span className={s.kicker}>THI ĐẤU TRỰC TUYẾN</span><h1 className={s.tieuDe}>Phòng đã đóng</h1><p className={s.phu}>Chủ phòng {phong.tenChuPhong} đã đóng phòng {hienMaPhong(ma)} trước khi bắt đầu.</p></div>
      <div className={s.hanhDong}><Link to="/trang-chu" className={s.nut}><House size={18} />Về trang chủ</Link><Link to="/tao-phong" className={s.nutVien}><Plus size={18} />Tạo phòng mới</Link></div>
    </SanKhau>
  );
  const toiTrongPhong = nguoi.find((n) => n.id === toi);
  const choi = Boolean(toiTrongPhong);
  // Chưa vào phòng (mở link trực tiếp): chuyển sang màn nhập tên
  if (toi && dsNguoi !== null && !laChu && !toiTrongPhong && phong.buoc === 'cho') return <Navigate to={`/vao-phong/${ma}`} replace />;

  const dangThi = phong.buoc === 'cauHoi' || phong.buoc === 'dapAn';
  const thoat = async () => {
    setHoiThoat(false);
    try {
      if (laChu) await dichVuPhong.capNhatPhong(ma, { buoc: phong.buoc === 'cho' ? 'dong' : 'ketThuc' });
      else if (phong.buoc === 'cho') await dichVuPhong.roiPhong(ma);
    } catch { /* mất mạng: vẫn cho thoát */ }
    nav('/trang-chu');
  };
  const hopThoai = (
    <HopThoai mo={hoiThoat} onHuy={() => setHoiThoat(false)} onXacNhan={thoat} nguyHiem
      tieuDe={laChu ? (dangThi ? 'Kết thúc phòng thi?' : 'Đóng phòng?') : 'Thoát phòng?'}
      moTa={laChu
        ? (dangThi ? 'Em là chủ phòng. Thoát lúc này sẽ kết thúc buổi thi cho cả phòng và hiện bảng xếp hạng theo điểm hiện tại.' : 'Phòng sẽ đóng, mọi người trong phòng sẽ được báo phòng đã đóng.')
        : (dangThi ? 'Em sẽ không trả lời được các câu còn lại. Điểm đã có vẫn được giữ trên bảng xếp hạng.' : 'Tên em sẽ được xóa khỏi danh sách người chơi.')}
      xacNhan={laChu ? (dangThi ? 'Kết thúc' : 'Đóng phòng') : 'Thoát phòng'} />
  );
  const baoMang = matMang && <div className={s.matMang} role="status">Mất kết nối, đang nối lại…</div>;
  const moThoat = () => setHoiThoat(true);

  if (phong.buoc === 'cho') return <>{hopThoai}{baoMang}<PhongCho phong={phong} nguoi={nguoi} toi={toi} laChu={laChu} choi={choi} bayGio={bayGio} onThoat={moThoat} /></>;
  if (phong.buoc === 'ketThuc') return <KetQuaPhong phong={phong} nguoi={nguoi} toi={toi} laChu={laChu} choi={choi} />;
  return <>{hopThoai}{baoMang}<QuizPhong phong={phong} nguoi={nguoi} toi={toi} laChu={laChu} choi={choi} giay={giayTroiQua} onThoat={moThoat} /></>;
}

function PhongCho({ phong, nguoi, toi, laChu, choi, bayGio, onThoat }: { phong: P; nguoi: NguoiChoi[]; toi?: string; laChu: boolean; choi: boolean; bayGio: number; onThoat: () => void }) {
  const batDau = () => dichVuPhong.capNhatPhong(phong.ma, { buoc: 'cauHoi', index: 0, batDauLuc: dichVuPhong.bayGio() });
  const moTa = `${tenBo(phong)} · ${G} giây mỗi câu`;
  const toiNguoi = nguoi.find((n) => n.id === toi);
  const soBan = nguoi.filter((n) => n.id !== toi).length; // số người chơi khác chủ phòng

  if (!laChu) return (
    <SanKhau>
      <div className={s.dau}><NhanTrangThai>EM ĐÃ VÀO PHÒNG</NhanTrangThai><h1 className={s.tieuDe}>{phong.ten}</h1><p className={s.phu}>{moTa}</p></div>
      <div className={s.hai}>
        <div className={s.dau} style={{ gap: 16 }}>
          <section className={s.theEm}>
            <AnhDaiDien id={toi ?? ''} ten={toiNguoi?.ten ?? '?'} className={s.avLon} />
            <span className={s.theEmTen}>{toiNguoi?.ten}</span>
            <span className={s.theEmCho}><ChamCho />Đang chờ {phong.tenChuPhong} bắt đầu</span>
            <span className={s.phu} style={{ fontSize: 12 }}>Giữ nguyên màn hình này, đừng tải lại trang.</span>
          </section>
          <VeMaPhong ma={phong.ma} gon />
        </div>
        <section className={s.khung}>
          <div className={s.khungDau}><h2 className={s.khungTieuDe}>Cùng thi với em</h2><span className={s.soDem}>{nguoi.length}</span></div>
          {nguoi.length > 1 ? <DanhSachChip ds={nguoi} toiId={toi} bayGio={bayGio} boQua={toi} /> : <p className={s.trong}>Chưa có bạn nào khác vào phòng.</p>}
        </section>
      </div>
      <div className={s.hanhDong}><button className={s.nutVien} onClick={onThoat}><LogOut size={18} />Thoát phòng</button></div>
    </SanKhau>
  );

  return (
    <SanKhau rong>
      <div className={s.dau}><NhanTrangThai>ĐANG MỞ PHÒNG</NhanTrangThai><h1 className={s.tieuDe}>{phong.ten}</h1><p className={s.phu}>{moTa}</p></div>
      <div className={s.hai}>
        <div className={s.dau} style={{ gap: 16 }}>
          <VeMaPhong ma={phong.ma} />
        </div>
        <div className={s.dau} style={{ gap: 16 }}>
          <section className={s.khung}>
            <div className={s.khungDau}><h2 className={s.khungTieuDe}>Người chơi đã vào</h2><span className={s.soDem}>{nguoi.length}</span></div>
            {nguoi.length > 0 && <DanhSachChip ds={nguoi} toiId={toi} bayGio={bayGio} />}
            {soBan === 0 && <p className={s.trong}>{choi ? 'Chưa có bạn nào vào phòng. Gửi mã 6 số hoặc mã QR cho bạn bè, các bạn nhập ở Trang chủ.' : 'Chưa có ai vào phòng. Học sinh nhập mã phòng ở Trang chủ hoặc quét mã QR.'}</p>}
            <span className={s.cho}><ChamCho />{choi ? 'Đang chờ các bạn vào phòng' : 'Đang chờ thêm học sinh vào phòng'}</span>
          </section>
          <div className={s.hanhDong}>
            <button className={s.nut} onClick={() => { moKhoaAmThanh(); batDau(); }} disabled={soBan === 0}><Play size={18} fill="currentColor" />Bắt đầu thi</button>
            <p className={s.ghiChu}>{soBan ? `${soBan} ${choi ? 'bạn' : 'học sinh'} đã sẵn sàng · có thể bắt đầu bất cứ lúc nào` : `Nút Bắt đầu mở khi có ít nhất một ${choi ? 'bạn' : 'học sinh'} vào phòng.`}</p>
            <button className={s.nutVien} onClick={onThoat}><LogOut size={18} />Đóng phòng</button>
          </div>
        </div>
      </div>
    </SanKhau>
  );
}

/** Xếp hạng trước và sau câu đang hiện để tính lên/xuống hạng. */
function xepHangCoThayDoi(nguoi: NguoiChoi[], index: number): DongXepHang[] {
  const sau = xepHang(nguoi);
  const truoc = xepHang(nguoi.map((n) => {
    const t = n.traLoi[index];
    return { ...n, tongDiem: n.tongDiem - (t?.diem ?? 0), tongThoiGian: n.tongThoiGian - (t ? Math.min(t.giay, G) : 0) };
  }));
  const hangTruoc = new Map(truoc.map((n) => [n.id, n.hang]));
  return sau.map((n) => ({ id: n.id, ten: n.ten, tongDiem: n.tongDiem, hang: n.hang, thayDoi: index > 0 ? (hangTruoc.get(n.id) ?? n.hang) - n.hang : 0 }));
}

function QuizPhong({ phong, nguoi, toi, laChu, choi, giay, onThoat }: { phong: P; nguoi: NguoiChoi[]; toi?: string; laChu: boolean; choi: boolean; giay: number; onThoat: () => void }) {
  const dsCau = useMemo(() => cauCuaPhong(phong.ma, phong.dsCau), [phong.ma]); // dsCau không đổi trong suốt một phòng
  const cau = dsCau[phong.index];
  const toiNguoi = nguoi.find((n) => n.id === toi);
  const tlToi = toiNguoi?.traLoi[phong.index];
  const [chonTam, setChonTam] = useState<{ i: number; c: ChuCai } | null>(null);
  const chon = (tlToi?.chon as ChuCai | null | undefined) ?? (chonTam?.i === phong.index ? chonTam.c : null);
  const hienDapAn = phong.buoc === 'dapAn';
  const daGuiHetGio = useRef(-1);
  const daPhat = useRef(-1);

  // Hết giờ mà chưa chọn: ghi nhận 0 điểm (để tính tổng thời gian)
  useEffect(() => {
    if (choi && hienDapAn && toiNguoi && !tlToi && daGuiHetGio.current !== phong.index) {
      daGuiHetGio.current = phong.index;
      dichVuPhong.guiTraLoi(phong.ma, phong.index, { chon: null, giay: G, dung: false, diem: 0 });
    }
  }, [hienDapAn, toiNguoi, tlToi, choi, phong.index, phong.ma]);

  // Âm thanh đúng/sai khi hiện đáp án (chỉ người chơi)
  useEffect(() => {
    if (!choi || !hienDapAn || daPhat.current === phong.index) return;
    daPhat.current = phong.index;
    phatAmThanh(tlToi?.dung ? 'dung' : 'sai');
  }, [choi, hienDapAn, tlToi, phong.index]);

  const bamChon = (c: ChuCai) => {
    if (!choi || tlToi || hienDapAn || chonTam?.i === phong.index) return;
    moKhoaAmThanh();
    const g = Math.min(G, Math.max(0, Math.round(giay * 10) / 10));
    const dung = c === cau.dapAn;
    setChonTam({ i: phong.index, c });
    dichVuPhong.guiTraLoi(phong.ma, phong.index, { chon: c, giay: g, dung, diem: diemMotCau(dung, g, G, 'thi') });
  };
  const tienDo: ONho[] = phong.dsCau.map((_, i) => {
    if (i === phong.index && !hienDapAn) return 'hienTai';
    const t = toiNguoi?.traLoi[i];
    if (!choi) return i < phong.index || (i === phong.index && hienDapAn) ? 'dung' : 'chua';
    return t ? (t.dung ? 'dung' : 'sai') : i < phong.index ? 'sai' : 'chua';
  });
  const soDaTraLoi = nguoi.filter((n) => n.traLoi[phong.index]).length;
  const soDung = nguoi.filter((n) => n.traLoi[phong.index]?.dung).length;
  const conLai = hienDapAn ? 0 : Math.max(0, G - giay);
  const cuoi = phong.index + 1 >= phong.dsCau.length;
  const diemHien = (toiNguoi?.tongDiem ?? 0) - (!hienDapAn && tlToi ? tlToi.diem : 0);
  const bang = useMemo(() => (hienDapAn ? xepHangCoThayDoi(nguoi, phong.index) : []), [hienDapAn, nguoi, phong.index]);
  const top = bang.slice(0, choi ? 3 : 5);
  const cuaToi = bang.find((n) => n.id === toi);
  const dungCauNay = Boolean(tlToi?.dung);

  return (
    <SanKhau header={false}>
      <div className={s.thanhTren} style={{ padding: '4px 0 0' }}>
        <button className={s.ma} onClick={() => navigator.clipboard?.writeText(phong.ma)} aria-label={`Sao chép mã phòng ${phong.ma}`}>PHÒNG <b>{hienMaPhong(phong.ma)}</b></button>
        <span className={s.gian} />
        <span className={s.ma}><Users size={14} />{nguoi.length}</span>
        {choi && <span className={s.diemTong} aria-label={`${diemHien} điểm`}>★ <span key={diemHien} className={hienDapAn ? s.diemNay : undefined}>{dinhDangDiem(diemHien)}</span></span>}
        {choi && <NutAmThanh className={s.nutTronToi} />}
        <button className={s.nutThoatToi} onClick={onThoat} aria-label={laChu ? 'Kết thúc phòng thi' : 'Thoát phòng'}><LogOut size={15} /><span>Thoát</span></button>
      </div>

      <div className={s.giaiDoan}>
        <div className={s.soCau}>
          <span className={s.kicker}>{hienDapAn ? `ĐÁP ÁN CÂU ${phong.index + 1}` : 'THI ĐẤU TRỰC TUYẾN'}</span>
          {hienDapAn && choi ? <b>{dungCauNay ? 'Chính xác!' : tlToi?.chon ? 'Chưa đúng rồi' : 'Hết giờ!'}</b>
            : <b>Câu {phong.index + 1}</b>}
        </div>
        {hienDapAn ? (choi ? <VongKetQua dung={dungCauNay} /> : <VongKetQua dung />) : <DongHoVong conLai={conLai} tong={G} />}
      </div>
      <TienDo ds={tienDo} />

      {hienDapAn && choi && tlToi && <DiemCong diem={tlToi.diem} giay={tlToi.giay} dung={tlToi.dung} hetGio={!tlToi.chon} />}
      <CauHoiPhong cau={cau} />
      <DapAnPhong cau={cau} chon={choi ? chon : null} hienKetQua={hienDapAn} onChon={bamChon} khoa={!choi || Boolean(chon)} />

      {!hienDapAn && (!choi
        ? <><ThanhDaTraLoi trai="Học sinh đang trả lời" so={soDaTraLoi} tong={nguoi.length} />
          <button className={s.nutVien} onClick={() => dichVuPhong.capNhatPhong(phong.ma, { buoc: 'dapAn', batDauLuc: dichVuPhong.bayGio() })}><SkipForward size={18} />Hiện đáp án ngay</button></>
        : <ThanhDaTraLoi trai={chon ? `Đã ghi nhận đáp án ${chon}` : 'Chọn một đáp án'} so={soDaTraLoi} tong={nguoi.length} />)}

      {hienDapAn && <>
        <section className={s.khung} style={{ gap: 8 }}><GiaiThichToi cau={cau} /></section>
        <section className={s.khung} style={{ gap: 8, padding: 12 }}>
          <div className={s.khungDau}><h2 className={s.khungTieuDeNho}>Xếp hạng sau câu {phong.index + 1}</h2><span className={s.chuPhuNho}>{soDung}/{nguoi.length} trả lời đúng</span></div>
          <div className={s.ds}>
            {top.map((n) => <HangXepHang key={n.id} n={n} toiId={toi} />)}
            {cuaToi && cuaToi.hang > top.length && <HangXepHang n={cuaToi} toiId={toi} />}
          </div>
        </section>
        <p className={s.ghiChu} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><ChamCho />{cuoi ? 'Sắp có kết quả chung cuộc…' : `Câu ${phong.index + 2} bắt đầu sau ${GH} giây`}</p>
      </>}
    </SanKhau>
  );
}

function KetQuaPhong({ phong, nguoi, toi, laChu, choi }: { phong: P; nguoi: NguoiChoi[]; toi?: string; laChu: boolean; choi: boolean }) {
  const bang = xepHang(nguoi);
  const dong: DongXepHang[] = bang.map((n) => ({ id: n.id, ten: n.ten, tongDiem: n.tongDiem, hang: n.hang }));
  const cuaToi = bang.find((n) => n.id === toi);
  const conLai = choi ? dong.slice(3, 10) : dong.slice(3);
  return (
    <SanKhau>
      <PhaoGiay />
      <div className={cx(s.dau, s.dauGiua)}>
        <span className={s.kicker}>TỔNG KẾT BUỔI THI</span>
        <h1 className={s.tieuDe}>Bảng vinh danh</h1>
        <p className={s.phu}>Phòng {hienMaPhong(phong.ma)} · {nguoi.length} người chơi</p>
      </div>
      {dong.length ? <BucVinhDanh top={dong.slice(0, 3)} /> : <p className={s.trong}>Phòng không có người chơi.</p>}
      {cuaToi && choi && (
        <section className={s.cuaEm}>
          <span className={s.cuaEmHang}>{cuaToi.hang}<small>/{bang.length}</small></span>
          <span className={s.cuaEmChu}><b>{cuaToi.ten} (em)</b>{dinhDangDiem(cuaToi.tongDiem)} điểm · đúng {cuaToi.soCauDung}/{phong.dsCau.length} câu<span className={s.xepLoai}>{xepLoaiTheoSoCau(cuaToi.soCauDung, phong.dsCau.length)}</span></span>
        </section>
      )}
      {(conLai.length > 0 || (cuaToi && cuaToi.hang > 3 + conLai.length)) && (
        <div className={s.ds}>
          {conLai.map((n) => <HangXepHang key={n.id} n={n} toiId={toi} />)}
          {cuaToi && cuaToi.hang > 3 + conLai.length && <HangXepHang n={dong[cuaToi.hang - 1]} toiId={toi} />}
        </div>
      )}
      <div className={s.hanhDong}>
        <Link to="/trang-chu" className={s.nut}><House size={18} />Về trang chủ</Link>
        <Link to="/tao-phong" className={s.nutVien}><Plus size={18} />{laChu ? 'Tạo phòng mới' : 'Tự tạo phòng thi'}</Link>
      </div>
    </SanKhau>
  );
}
