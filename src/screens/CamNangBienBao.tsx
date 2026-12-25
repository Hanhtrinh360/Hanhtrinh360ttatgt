/* Màn: Cẩm nang – Tra cứu biển báo (Figma 31:19) và Chi tiết biển báo (Figma "Cẩm nang · Chi tiết biển báo")
   Nội dung: content/bien-bao.json – BẢN NHÁP theo QCVN 41:2024/BGTVT, chờ nhà trường duyệt. */
import { useMemo, useState } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { Search, TriangleAlert } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { ChipLoc, KhoiNoiDung, LinkQuayLai, TabPhanDoan, ThanhTimKiem, ThongBao } from '../components/ui';
import { HinhBienBao, TheBienBao, MAU_NHOM_BIEN, camNangStyles as cs } from '../components/camnang';
import { bienBao, bienBaoMeta, tenNhomBien, timBienBao, type BienBao } from '../data';
import { chuanHoa } from '../logic/traCuu';

type Loc = 'tat-ca' | BienBao['nhom'];
const LOC: { v: Loc; nhan: string }[] = [
  { v: 'tat-ca', nhan: 'Tất cả' }, { v: 'P', nhan: 'Biển báo cấm' }, { v: 'W', nhan: 'Nguy hiểm' },
  { v: 'R', nhan: 'Hiệu lệnh' }, { v: 'I', nhan: 'Chỉ dẫn' }, { v: 'S', nhan: 'Biển phụ' }
];

export function TabCamNang({ dang }: { dang: 'bien-bao' | 'hanh-vi' }) {
  return <TabPhanDoan ds={[
    { to: '/cam-nang/bien-bao', nhan: 'Biển báo', icon: <TriangleAlert size={16} />, active: dang === 'bien-bao' },
    { to: '/cam-nang/hanh-vi', nhan: 'Tra cứu', icon: <Search size={16} />, active: dang === 'hanh-vi' }
  ]} />;
}

export function CamNangBienBao() {
  const [q, setQ] = useSearchParams();
  const loc = (q.get('nhom') as Loc) || 'tat-ca';
  const [tim, setTim] = useState('');
  const ds = useMemo(() => {
    const t = chuanHoa(tim);
    return bienBao.filter((b) => (loc === 'tat-ca' || b.nhom === loc) && (!t || chuanHoa(`${b.ma} ${b.ten} ${b.yNghia}`).includes(t)));
  }, [loc, tim]);
  const nhom = bienBaoMeta.nhom.find((n) => n.ma === loc);
  return (
    <>
      <Header coTab />
      <main className="page">
        <h1 className="sr-only">Tra cứu biển báo</h1>
        <TabCamNang dang="bien-bao" />
        <ThanhTimKiem value={tim} onChange={setTim} goiY="Nhập tên hoặc mã hiệu biển báo" />
        <ChipLoc ds={LOC} value={loc} onChange={(v) => setQ(v === 'tat-ca' ? {} : { nhom: v }, { replace: true })} />
        <ThongBao xam>Mẹo nhớ: {bienBaoMeta.meoNho}</ThongBao>
        {nhom && <p className="muted text-13"><b style={{ color: 'var(--color-text-primary)' }}>{nhom.ten}:</b> {nhom.hinhDang}. {nhom.yNghia} – {nhom.canLam.toLowerCase()}.</p>}
        <p className={cs.count}>Hiển thị <b>{ds.length} biển báo</b> {loc === 'tat-ca' ? 'thường gặp' : ''}</p>
        {ds.length ? <div className={`${cs.list} ${cs['list--2']}`}>{ds.map((b) => <TheBienBao key={b.ma} b={b} />)}</div>
          : <div className={cs.empty}>Không tìm thấy biển báo phù hợp.</div>}
      </main>
      <Footer />
    </>
  );
}

export function ChiTietBienBao() {
  const { ma = '' } = useParams();
  const b = timBienBao(decodeURIComponent(ma));
  if (!b) return <Navigate to="/cam-nang/bien-bao" replace />;
  return (
    <>
      <Header coTab />
      <main className="page page--narrow">
        <TabCamNang dang="bien-bao" />
        <LinkQuayLai to="/cam-nang/bien-bao">Tất cả biển báo</LinkQuayLai>
        <div className={cs.bigSign} style={{ ['--nen-nhom' as string]: MAU_NHOM_BIEN[b.nhom].nen }}><HinhBienBao hinh={b.hinh} ma={b.ma} size={144} /></div>
        <div className="stack-sm">
          <span style={{ color: 'var(--color-brand-gold)', fontWeight: 600, fontSize: 11, letterSpacing: '.08em' }}>{b.ma} · {tenNhomBien(b.nhom).toUpperCase()}</span>
          <h1 style={{ fontSize: 20, lineHeight: '26px', fontWeight: 700 }}>{b.ten}</h1>
        </div>
        <KhoiNoiDung tieuDe="Nhận biết">{b.nhanBiet}.</KhoiNoiDung>
        <KhoiNoiDung tieuDe="Ý nghĩa">{b.yNghia}.</KhoiNoiDung>
        <KhoiNoiDung tieuDe="Lưu ý cho học sinh">{b.luuY}.</KhoiNoiDung>
      </main>
      <Footer />
    </>
  );
}
