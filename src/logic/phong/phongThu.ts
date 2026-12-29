/*
  PHÒNG THI – CHẾ ĐỘ THỬ (không cần máy chủ).
  Dữ liệu lưu trong localStorage và báo cho nhau qua BroadcastChannel,
  nên phòng chỉ hoạt động giữa các tab trên CÙNG một trình duyệt, cùng một máy.
  Dùng để duyệt giao diện và luồng chơi. Thi thật nhiều máy: đặt địa chỉ máy chủ (docs/PHONG-THI.md).
*/
import type { DichVuPhong, NguoiChoi, Phong, TraLoiPhong } from './kieu';
import { taoMaPhong } from './kieu';

const kenh: BroadcastChannel | null = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('atgt-phong') : null;
const ngheNoiBo = new Set<(ma: string) => void>();

function doc<T>(khoa: string): T | null { try { const s = localStorage.getItem(khoa); return s ? (JSON.parse(s) as T) : null; } catch { return null; } }
function ghi(khoa: string, v: unknown) { try { localStorage.setItem(khoa, JSON.stringify(v)); } catch { /* bỏ qua */ } }
const kPhong = (ma: string) => `atgt-phong-${ma}`;
const kNguoi = (ma: string) => `atgt-phong-${ma}-nguoi`;

function baoThayDoi(ma: string) { kenh?.postMessage(ma); ngheNoiBo.forEach((f) => f(ma)); }
function nghe(ma: string, f: () => void) {
  const onMsg = (e: MessageEvent) => { if (e.data === ma) f(); };
  const onStorage = (e: StorageEvent) => { if (e.key && e.key.startsWith(kPhong(ma))) f(); };
  const noiBo = (m: string) => { if (m === ma) f(); };
  kenh?.addEventListener('message', onMsg); window.addEventListener('storage', onStorage); ngheNoiBo.add(noiBo);
  return () => { kenh?.removeEventListener('message', onMsg); window.removeEventListener('storage', onStorage); ngheNoiBo.delete(noiBo); };
}

function idMay(): string {
  // mỗi tab một id (sessionStorage) để có thể thử nhiều người chơi trên một trình duyệt
  try {
    let id = sessionStorage.getItem('atgt-id');
    if (!id) { id = 'may-' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem('atgt-id', id); }
    return id;
  } catch { return 'may-tam'; }
}

export const phongThu: DichVuPhong = {
  cheDo: 'thu',
  async layId() { return idMay(); },
  async taoPhong({ ten, tenChuPhong, boDe, dsCau }) {
    let ma = taoMaPhong();
    while (doc(kPhong(ma))) ma = taoMaPhong();
    const p: Phong = { ma, ten, chuPhong: idMay(), tenChuPhong, boDe, dsCau, buoc: 'cho', index: 0, batDauLuc: Date.now(), taoLuc: Date.now() };
    ghi(kPhong(ma), p); ghi(kNguoi(ma), []); baoThayDoi(ma);
    return ma;
  },
  async vaoPhong(ma, ten) {
    const p = doc<Phong>(kPhong(ma));
    if (!p) return { ok: false, loi: 'Không tìm thấy phòng. Kiểm tra lại mã 6 số.' };
    const ds = doc<NguoiChoi[]>(kNguoi(ma)) ?? [];
    const id = idMay();
    if (!ds.find((n) => n.id === id)) {
      if (p.buoc !== 'cho') return { ok: false, loi: p.buoc === 'dong' ? 'Phòng đã đóng.' : 'Phòng đã bắt đầu, không thể vào thêm.' };
      ds.push({ id, ten, vaoLuc: Date.now(), tongDiem: 0, soCauDung: 0, tongThoiGian: 0, traLoi: {} });
      ghi(kNguoi(ma), ds); baoThayDoi(ma);
    }
    return { ok: true };
  },
  theoDoiPhong(ma, cb) { const f = () => cb(doc<Phong>(kPhong(ma))); f(); return nghe(ma, f); },
  theoDoiNguoiChoi(ma, cb) { const f = () => cb(doc<NguoiChoi[]>(kNguoi(ma)) ?? []); f(); return nghe(ma, f); },
  async capNhatPhong(ma, thayDoi) { const p = doc<Phong>(kPhong(ma)); if (!p) return; ghi(kPhong(ma), { ...p, ...thayDoi }); baoThayDoi(ma); },
  async guiTraLoi(ma, index, tl: TraLoiPhong) {
    const ds = doc<NguoiChoi[]>(kNguoi(ma)) ?? [];
    const n = ds.find((x) => x.id === idMay());
    if (!n || n.traLoi[index]) return;
    n.traLoi[index] = tl; n.tongDiem += tl.diem; n.soCauDung += tl.dung ? 1 : 0; n.tongThoiGian = Math.round((n.tongThoiGian + tl.giay) * 10) / 10;
    ghi(kNguoi(ma), ds); baoThayDoi(ma);
  },
  async roiPhong(ma) {
    const p = doc<Phong>(kPhong(ma));
    if (!p || p.buoc !== 'cho') return;
    const ds = (doc<NguoiChoi[]>(kNguoi(ma)) ?? []).filter((n) => n.id !== idMay());
    ghi(kNguoi(ma), ds); baoThayDoi(ma);
  },
  bayGio: () => Date.now()
};
