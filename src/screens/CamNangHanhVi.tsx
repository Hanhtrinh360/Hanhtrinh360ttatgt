/* Màn: Cẩm nang – Tra cứu hành vi (Figma "Cẩm nang - Tra cứu hành vi", 31:234) và Chi tiết hành vi.
   Nội dung: content/hanh-vi.json – soạn từ Nghị định 168/2024/NĐ-CP (sửa đổi bởi NĐ 238/2026/NĐ-CP)
   và Luật Trật tự, an toàn giao thông đường bộ 2024 (sửa đổi bởi Luật 118/2025/QH15). */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Ambulance, Car, GitMerge, Gauge, HardHat, History, IdCard, LayoutGrid, Milestone, Motorbike, Search,
  Siren, Smartphone, SquareParking, TrafficCone, Truck, Wine, X, type LucideIcon
} from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { ChipLoc, ChonLoai, KhoiNoiDung, LinkQuayLai, Nut, ThanhTimKiem, ThongBao, TieuDeMuc } from '../components/ui';
import { DanhSachHanhVi, OChuDe, camNangStyles as cs } from '../components/camnang';
import {
  canCuDayDu, chuTimHanhViTach, hanhVi, hanhViMeta, nhanMucPhat, tenChuDe, tenDoiTuong, tenNhomHanhVi, timHanhVi,
  type DoiTuongHanhVi, type HanhVi
} from '../data';
import { coCum, coTu, tachTuDayDu, taoBoTu } from '../logic/traCuu';
import { TabCamNang } from './CamNangBienBao';

const ICON_DOI_TUONG: Record<DoiTuongHanhVi, LucideIcon> = { 'xe-may': Motorbike, 'o-to': Car, khac: LayoutGrid };
const ICON_CHU_DE: Record<string, LucideIcon> = {
  'tin-hieu': TrafficCone, 'giay-to': IdCard, 'dung-do': SquareParking, 'toc-do': Gauge, 'nong-do-con': Wine,
  'mu-bao-hiem': HardHat, 'lan-duong': Milestone, 'cho-nguoi': Truck, 'uu-tien-coi': Siren, 'nguy-hiem': Smartphone,
  'nhuong-duong': GitMerge, 'tai-nan': Ambulance
};
const DOI_TUONG = hanhViMeta.doiTuong.map((d) => ({ v: d.ma as DoiTuongHanhVi, nhan: d.ten, icon: ICON_DOI_TUONG[d.ma as DoiTuongHanhVi] }));
const NHOM_KHAC = [{ v: 'tat-ca', nhan: 'Tất cả' }, ...hanhViMeta.nhom.filter((n) => n.ma !== 'chu-xe').map((n) => ({ v: n.ma, nhan: n.ten }))];

const boTuHanhVi = new Map(hanhVi.map((h) => { const c = chuTimHanhViTach(h); return [h.id, { ten: taoBoTu(h.ten + ' ' + (h.tuKhoa ?? '')), chinh: taoBoTu(c.chinh), phu: taoBoTu(c.phu) }]; }));

/** Tìm hành vi theo từ khóa: xếp theo số từ khớp (tên và từ khóa riêng nặng hơn), ưu tiên loại phương tiện đang chọn. */
export function timHanhViTheoTu(q: string, doi: DoiTuongHanhVi): HanhVi[] {
  const tu = tachTuDayDu(q).filter((t) => t.tron !== 'xe');
  if (!tu.length) return [];
  const can = Math.max(1, Math.ceil(tu.length * 0.6));
  const cham = hanhVi
    .map((h) => {
      const b = boTuHanhVi.get(h.id)!;
      let khop = 0, khopPhu = 0, diem = 0;
      for (const t of tu) {
        const ten = coTu(b.ten, t), chinh = coTu(b.chinh, t), phu = coTu(b.phu, t);
        if (ten || chinh) khop++;
        if (ten || chinh || phu) khopPhu++;
        diem += (ten ? 3 : 0) + (chinh ? 2 : 0) + (phu ? 1 : 0);
      }
      for (let i = 0; i < tu.length - 1; i++) if (coCum(b.ten, tu[i], tu[i + 1]) || coCum(b.chinh, tu[i], tu[i + 1])) diem += 3;
      return { h, khop, khopPhu, diem: diem + (h.doiTuong === doi ? 4 : 0) + (h.phoBien ? 0.5 : 0) };
    });
  // Khớp ở tên, từ khóa, mô tả trước; không có thì mới tính cả quy định và từ khóa chủ đề.
  let kq = cham.filter((x) => x.khop >= can);
  if (!kq.length) kq = cham.filter((x) => x.khopPhu >= can);
  return kq.sort((a, b) => b.diem - a.diem).map((x) => x.h);
}

/* ── Lịch sử tra cứu: chỉ lưu trên trình duyệt này ── */
type MucLichSu = { loai: 'tim'; q: string } | { loai: 'xem'; id: string };
const KHOA_LS = 'atgt-lich-su-hanh-vi';
const nghe = new Set<() => void>();
let lsCache: string | null = null;
function docLs(): string { try { return localStorage.getItem(KHOA_LS) ?? '[]'; } catch { return lsCache ?? '[]'; } }
function ghiLichSu(m: MucLichSu) {
  const ds = (JSON.parse(docLs()) as MucLichSu[]).filter((x) => JSON.stringify(x) !== JSON.stringify(m));
  const moi = JSON.stringify([m, ...ds].slice(0, 8));
  lsCache = moi;
  try { localStorage.setItem(KHOA_LS, moi); } catch { /* trình duyệt chặn lưu trữ */ }
  nghe.forEach((f) => f());
}
function xoaLichSu() { lsCache = '[]'; try { localStorage.removeItem(KHOA_LS); } catch { /* bỏ qua */ } nghe.forEach((f) => f()); }
function useLichSu(): MucLichSu[] {
  const raw = useSyncExternalStore((f) => { nghe.add(f); return () => nghe.delete(f); }, docLs, () => '[]');
  return useMemo(() => { try { return JSON.parse(raw) as MucLichSu[]; } catch { return []; } }, [raw]);
}

export function CamNangHanhVi() {
  const [q, setQ] = useSearchParams();
  const doi = (q.get('doi') as DoiTuongHanhVi) || 'xe-may';
  const chuDe = q.get('chu-de');
  const nhom = q.get('nhom') || 'tat-ca';
  const daTim = q.get('q') ?? '';
  const [tim, setTim] = useState(daTim);
  const [moLichSu, setMoLichSu] = useState(false);
  const lichSu = useLichSu();
  const ketQuaRef = useRef<HTMLElement>(null);
  useEffect(() => setTim(daTim), [daTim]);

  const datTham = (thay: Record<string, string | null>) => {
    const moi = new URLSearchParams(q);
    for (const [k, v] of Object.entries(thay)) v ? moi.set(k, v) : moi.delete(k);
    setQ(moi, { replace: true });
  };
  const traCuu = (tu = tim) => {
    if (!tu.trim()) return;
    ghiLichSu({ loai: 'tim', q: tu.trim() });
    datTham({ q: tu.trim(), 'chu-de': null });
    setMoLichSu(false);
    setTimeout(() => ketQuaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  const dangTim = tim.trim().length >= 2;
  const { tieuDe, ds, hienNhom } = useMemo(() => {
    if (dangTim) {
      const kq = timHanhViTheoTu(tim, doi);
      return { tieuDe: kq.length ? `Kết quả cho “${tim.trim()}”` : `Không tìm thấy hành vi cho “${tim.trim()}”`, ds: kq.slice(0, 20), hienNhom: true };
    }
    const theoDoi = hanhVi.filter((h) => h.doiTuong === doi && (doi !== 'khac' || nhom === 'tat-ca' || h.nhom === nhom));
    if (chuDe) return { tieuDe: tenChuDe(chuDe), ds: theoDoi.filter((h) => h.chuDe === chuDe), hienNhom: doi === 'khac' };
    if (doi === 'khac' && nhom !== 'tat-ca') return { tieuDe: tenNhomHanhVi(nhom) ?? 'Hành vi', ds: theoDoi, hienNhom: false };
    return { tieuDe: 'Hành vi được tra cứu nhiều', ds: theoDoi.filter((h) => h.phoBien), hienNhom: doi === 'khac' };
  }, [dangTim, tim, doi, nhom, chuDe]);

  const chuDeCoDuLieu = hanhViMeta.chuDe.filter((c) => hanhVi.some((h) => h.doiTuong === doi && h.chuDe === c.ma && (doi !== 'khac' || nhom === 'tat-ca' || h.nhom === nhom)));
  const moTaDoi = hanhViMeta.doiTuong.find((d) => d.ma === doi)?.moTa.toLowerCase();

  return (
    <>
      <Header coTab />
      <main className="page">
        <h1 className="sr-only">Tra cứu hành vi vi phạm</h1>
        <TabCamNang dang="hanh-vi" />
        <ChonLoai ds={DOI_TUONG} value={doi} onChange={(v) => datTham({ doi: v, 'chu-de': null, nhom: null })} nhan="Loại phương tiện" />
        {doi === 'khac' && <ChipLoc ds={NHOM_KHAC} value={nhom} onChange={(v) => datTham({ nhom: v === 'tat-ca' ? null : v, 'chu-de': null })} />}
        <ThanhTimKiem value={tim} onChange={(v) => { setTim(v); if (!v) datTham({ q: null }); }} goiY="Nhập từ khóa hành vi vi phạm" onSubmit={() => traCuu()} />
        <div className={cs.searchActions}>
          <Nut onClick={() => (tim.trim() ? traCuu() : document.querySelector<HTMLInputElement>('input[aria-label="Nhập từ khóa hành vi vi phạm"]')?.focus())}><Search size={18} />Tra cứu vi phạm</Nut>
          <Nut kieu="vien" onClick={() => setMoLichSu((x) => !x)} aria-expanded={moLichSu}><History size={18} />Lịch sử</Nut>
        </div>
        {moLichSu && (
          <section className="stack-sm" aria-label="Lịch sử tra cứu">
            {lichSu.length ? (
              <>
                <div className={cs.history}>
                  {lichSu.map((m) => m.loai === 'tim'
                    ? <button key={'t' + m.q} type="button" className="chip-lich-su" onClick={() => { setTim(m.q); traCuu(m.q); }}><Search size={14} />{m.q}</button>
                    : timHanhVi(m.id) && <Link key={'x' + m.id} to={`/cam-nang/hanh-vi/${m.id}`} className="chip-lich-su"><History size={14} />{timHanhVi(m.id)!.ten}</Link>)}
                </div>
                <button type="button" className="link-nho" onClick={xoaLichSu}><X size={14} />Xóa lịch sử</button>
              </>
            ) : <p className="muted text-13">Chưa có lịch sử tra cứu trên máy này.</p>}
          </section>
        )}

        {!dangTim && (
          <section className="stack" style={{ gap: 12 }}>
            <TieuDeMuc tieuDe="Tra cứu theo chủ đề" />
            <div className={cs.topicGrid}>
              {chuDeCoDuLieu.map((c) => (
                <OChuDe key={c.ma} ten={c.ten} icon={ICON_CHU_DE[c.ma] ?? LayoutGrid} active={chuDe === c.ma}
                  onClick={() => { datTham({ 'chu-de': chuDe === c.ma ? null : c.ma }); setTimeout(() => ketQuaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }} />
              ))}
            </div>
          </section>
        )}

        <section className="stack" style={{ gap: 12, scrollMarginTop: 80 }} ref={ketQuaRef}>
          <TieuDeMuc tieuDe={tieuDe} moTa={chuDe && !dangTim ? `${ds.length} hành vi · ${tenDoiTuong(doi)}` : undefined} />
          {ds.length ? <DanhSachHanhVi ds={ds} hienNhom={hienNhom} />
            : <div className={cs.empty}>{dangTim ? 'Thử từ khóa khác, ví dụ: “đèn đỏ”, “mũ bảo hiểm”, “điện thoại”, “chưa đủ tuổi”.' : 'Chưa có hành vi trong mục này.'}</div>}
          {chuDe && !dangTim && <button type="button" className="link-nho" onClick={() => datTham({ 'chu-de': null })}><X size={14} />Bỏ chọn chủ đề</button>}
        </section>
        <p className="muted text-12">Mức phạt áp dụng cho {doi === 'khac' ? 'xe đạp, xe đạp điện, người đi bộ, người được chở và các hành vi khác' : moTaDoi} theo Nghị định 168/2024/NĐ-CP (sửa đổi bởi Nghị định 238/2026/NĐ-CP). {hanhViMeta.luuY}</p>
      </main>
      <Footer />
    </>
  );
}

export function ChiTietHanhVi() {
  const { id = '' } = useParams();
  const h = timHanhVi(id);
  useEffect(() => { if (h) ghiLichSu({ loai: 'xem', id: h.id }); }, [h]);
  if (!h) return <Navigate to="/cam-nang/hanh-vi" replace />;
  const cungChuDe = hanhVi.filter((x) => x.id !== h.id && x.doiTuong === h.doiTuong && x.chuDe === h.chuDe).slice(0, 4);
  const nhom = tenNhomHanhVi(h.nhom);
  const ve = `/cam-nang/hanh-vi?doi=${h.doiTuong}&chu-de=${h.chuDe}`;
  return (
    <>
      <Header coTab />
      <main className="page page--narrow">
        <TabCamNang dang="hanh-vi" />
        <LinkQuayLai to={ve}>{tenChuDe(h.chuDe)} · {tenDoiTuong(h.doiTuong)}</LinkQuayLai>
        <div className="stack-sm">
          <span style={{ color: 'var(--color-brand-gold)', fontWeight: 600, fontSize: 11, letterSpacing: '.08em' }}>
            {(nhom ?? tenDoiTuong(h.doiTuong)).toUpperCase()} · {tenChuDe(h.chuDe).toUpperCase()}
          </span>
          <h1 style={{ fontSize: 20, lineHeight: '26px', fontWeight: 700 }}>{h.ten}</h1>
        </div>
        <div className={cs.fineBig}>
          <span className={`${cs.fine} ${h.phat ? '' : cs.fineCanhCao}`}>{nhanMucPhat(h)}</span>
          {h.truDiem && <span className={cs.pointBadge}>Trừ {h.truDiem} điểm giấy phép lái xe</span>}
        </div>
        <p className={cs.cite}>Căn cứ: {canCuDayDu(h)}</p>
        <KhoiNoiDung tieuDe="Hành vi vi phạm">{h.noiDung}</KhoiNoiDung>
        {h.boSung && <KhoiNoiDung tieuDe="Hình thức xử phạt bổ sung, lưu ý">{h.boSung}.</KhoiNoiDung>}
        <KhoiNoiDung tieuDe="Luật quy định">{h.quyDinh}{'\n\n'}Theo {h.quyDinhCanCu}.</KhoiNoiDung>
        {cungChuDe.length > 0 && (
          <section className="stack" style={{ gap: 10 }}>
            <TieuDeMuc tieuDe="Hành vi cùng chủ đề" />
            <DanhSachHanhVi ds={cungChuDe} hienNhom={h.doiTuong === 'khac'} />
          </section>
        )}
        <ThongBao xam>{hanhViMeta.luuY} Cập nhật {hanhViMeta.capNhat}.</ThongBao>
      </main>
      <Footer />
    </>
  );
}
