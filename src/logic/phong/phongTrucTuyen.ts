/*
  PHÒNG THI TRỰC TUYẾN – nối với máy chủ phòng thi trên Cloudflare (worker/phong-thi.js).
  Địa chỉ máy chủ: content/phong-thi.json. Mỗi phòng một đường nối (WebSocket), tự nối lại khi mất mạng.
  Máy chủ giữ đồng hồ, tự chuyển câu và tính điểm; máy này chỉ gửi câu trả lời và hiện trạng thái.
*/
import cauHinh from '../../../content/phong-thi.json';
import type { DichVuPhong, NguoiChoi, Phong, TraLoiPhong } from './kieu';

export const diaChiPhongThi = (((import.meta.env.VITE_DIA_CHI_PHONG as string | undefined) ?? cauHinh.diaChi) || '').trim().replace(/\/+$/, '');
const LOI_MANG = 'Chưa kết nối được máy chủ phòng thi. Kiểm tra mạng rồi thử lại.';

/** Mỗi trình duyệt một id và một khóa bí mật, nhớ lại để tải lại trang vẫn là chính mình. */
let toiNho: { id: string; khoa: string } | null = null;
function toi() {
  if (toiNho) return toiNho;
  const ngauNhien = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');
  try {
    const cu = JSON.parse(localStorage.getItem('atgt-may') ?? 'null');
    if (cu?.id && cu?.khoa) return (toiNho = { id: String(cu.id), khoa: String(cu.khoa) });
  } catch { /* tạo mới */ }
  toiNho = { id: ngauNhien(), khoa: ngauNhien() };
  try { localStorage.setItem('atgt-may', JSON.stringify(toiNho)); } catch { /* chế độ riêng tư: chỉ nhớ trong lần mở này */ }
  return toiNho;
}

let lechGio = 0;

class DuongNoi {
  phong: Phong | null | undefined;
  nguoi: NguoiChoi[] | undefined;
  noi = false;
  private ws: WebSocket | null = null;
  private ngheP = new Set<(p: Phong | null) => void>();
  private ngheN = new Set<(ds: NguoiChoi[]) => void>();
  private ngheM = new Set<(noi: boolean) => void>();
  private choSanSang = new Set<{ ok: () => void; hong: (e: Error) => void }>();
  private choKq = new Map<number, (r: { ok: boolean; loi?: string }) => void>();
  private lan = 0;
  private soKq = 0;
  private henNoi = 0;
  private henDong = 0;
  private nhip = 0;
  private ngheLanCuoi = 0;
  private treTotNhat = Infinity;
  private dangGiu: { i: number; tl: TraLoiPhong } | null = null;
  private daDong = false;

  constructor(private ma: string, private xoa: () => void) {
    this.mo();
    window.addEventListener('online', this.thucDay);
    document.addEventListener('visibilitychange', this.thucDay);
  }

  /** Vừa có mạng lại hoặc vừa mở lại màn hình: kiểm tra đường nối ngay, không chờ. */
  private thucDay = () => {
    if (this.daDong || document.visibilityState === 'hidden') return;
    if (!this.ws) { clearTimeout(this.henNoi); this.lan = 0; this.mo(); }
    else if (this.noi) this.goNhip();
  };

  private mo() {
    if (this.daDong || this.ws) return;
    let ws: WebSocket;
    try { ws = new WebSocket(`${diaChiPhongThi.replace(/^http/, 'ws')}/phong/${this.ma}`); } catch { return this.dut(); }
    this.ws = ws;
    const quaLau = window.setTimeout(() => { if (!this.noi) this.bo(ws); }, 10000);
    ws.onopen = () => {
      ws.send(JSON.stringify({ t: 'chao', ...toi() }));
      this.treTotNhat = Infinity;
      for (let k = 0; k < 4; k++) window.setTimeout(() => this.gui({ t: 'gio', c: Date.now() }), k * 350);
    };
    ws.onmessage = (e) => { this.ngheLanCuoi = Date.now(); if (e.data !== 'pong' && ws === this.ws) { clearTimeout(quaLau); this.nhan(JSON.parse(e.data as string)); } };
    ws.onclose = () => { clearTimeout(quaLau); if (ws === this.ws) this.bo(ws); };
    ws.onerror = () => { /* onclose chạy ngay sau đó */ };
  }

  /** Bỏ đường nối hỏng và hẹn nối lại. */
  private bo(ws: WebSocket) {
    if (ws !== this.ws) return;
    this.ws = null; ws.onclose = null; ws.onmessage = null;
    try { ws.close(); } catch { /* đã đóng */ }
    this.dut();
  }

  private dut() {
    clearInterval(this.nhip); this.datMang(false);
    for (const f of this.choKq.values()) f({ ok: false, loi: LOI_MANG });
    this.choKq.clear();
    if (this.daDong || this.phong === null) return;
    this.lan++;
    if (this.lan >= 3) { for (const c of this.choSanSang) c.hong(new Error(LOI_MANG)); this.choSanSang.clear(); }
    clearTimeout(this.henNoi);
    // cộng thêm phần ngẫu nhiên để cả lớp không nối lại cùng một lúc
    this.henNoi = window.setTimeout(() => this.mo(), Math.min(8000, 400 * 2 ** (this.lan - 1)) + Math.random() * 400);
  }

  private datMang(noi: boolean) { this.noi = noi; this.ngheM.forEach((f) => f(noi)); }
  private goNhip() {
    const luc = Date.now(), ws = this.ws;
    try { ws?.send('ping'); } catch { /* xử lý bên dưới */ }
    window.setTimeout(() => { if (ws && ws === this.ws && this.ngheLanCuoi < luc) this.bo(ws); }, 6000);
  }

  private nhan(m: any) {
    switch (m.t) {
      case 'gio': {
        const nay = Date.now(), tre = nay - m.c;
        if (tre >= 0 && tre < this.treTotNhat) { this.treTotNhat = tre; lechGio = m.s - (m.c + nay) / 2; }
        return;
      }
      case 'tat': {
        this.lan = 0;
        if (this.treTotNhat === Infinity) lechGio = m.gio - Date.now();
        this.phong = m.phong; this.nguoi = m.nguoi;
        this.datMang(true); this.baoP(); this.baoN();
        clearInterval(this.nhip);
        if (m.phong) this.nhip = window.setInterval(() => this.goNhip(), 20000);
        for (const c of this.choSanSang) c.ok();
        this.choSanSang.clear();
        this.guiLai();
        return;
      }
      case 'phong': this.phong = m.phong; return this.baoP();
      case 'nguoi': this.nguoi = [...(this.nguoi ?? []).filter((n) => n.id !== m.n.id), m.n]; return this.baoN();
      case 'xoa': this.nguoi = (this.nguoi ?? []).filter((n) => n.id !== m.id); return this.baoN();
      case 'tl': return this.congTraLoi([m.id], m.i, m.tl);
      case 'bu': return this.congTraLoi(m.ids, m.i, { chon: null, giay: 20, dung: false, diem: 0 });
      case 'kq': this.choKq.get(m.k)?.({ ok: m.ok, loi: m.loi }); this.choKq.delete(m.k); return;
    }
  }

  private congTraLoi(ids: string[], i: number, tl: TraLoiPhong) {
    const co = new Set(ids);
    if (this.dangGiu && co.has(toi().id)) this.dangGiu = null;
    this.nguoi = (this.nguoi ?? []).map((n) => (!co.has(n.id) || n.traLoi[i] ? n : {
      ...n, traLoi: { ...n.traLoi, [i]: tl }, tongDiem: n.tongDiem + tl.diem, soCauDung: n.soCauDung + (tl.dung ? 1 : 0),
      tongThoiGian: Math.round((n.tongThoiGian + tl.giay) * 10) / 10
    }));
    this.baoN();
  }
  private baoP() { if (this.phong !== undefined) this.ngheP.forEach((f) => f(this.phong!)); }
  private baoN() { if (this.nguoi) this.ngheN.forEach((f) => f(this.nguoi!)); }

  gui(d: unknown): boolean {
    if (this.ws?.readyState !== 1) return false;
    this.ws.send(JSON.stringify(d));
    return true;
  }
  sanSang(): Promise<void> {
    if (this.noi) return Promise.resolve();
    return new Promise((ok, hong) => this.choSanSang.add({ ok, hong }));
  }
  hoi(d: object): Promise<{ ok: boolean; loi?: string }> {
    const k = ++this.soKq;
    return new Promise((xong) => {
      this.choKq.set(k, xong);
      window.setTimeout(() => { if (this.choKq.delete(k)) xong({ ok: false, loi: LOI_MANG }); }, 8000);
      if (!this.gui({ ...d, k })) { this.choKq.delete(k); xong({ ok: false, loi: LOI_MANG }); }
    });
  }

  traLoi(i: number, tl: TraLoiPhong) { this.dangGiu = { i, tl }; this.guiLai(); }
  /** Câu trả lời chưa được máy chủ ghi nhận (rớt mạng đúng lúc bấm) thì gửi lại khi nối được. */
  private guiLai() {
    const g = this.dangGiu;
    if (!g || !this.noi) return;
    const n = this.nguoi?.find((x) => x.id === toi().id);
    if (this.phong?.buoc !== 'cauHoi' || this.phong.index !== g.i || n?.traLoi[g.i]) { this.dangGiu = null; return; }
    this.gui({ t: 'tl', i: g.i, chon: g.tl.chon, giay: g.tl.giay, dung: g.tl.dung });
  }

  nghePhong(cb: (p: Phong | null) => void) { this.ngheP.add(cb); if (this.phong !== undefined) cb(this.phong); return this.thoi(this.ngheP, cb); }
  ngheNguoi(cb: (ds: NguoiChoi[]) => void) { this.ngheN.add(cb); if (this.nguoi) cb(this.nguoi); return this.thoi(this.ngheN, cb); }
  ngheMang(cb: (noi: boolean) => void) { this.ngheM.add(cb); if (this.noi) cb(true); return this.thoi(this.ngheM, cb); }
  private thoi<T>(ds: Set<T>, cb: T) { clearTimeout(this.henDong); return () => { ds.delete(cb); this.xetDong(); }; }
  /** Không còn màn nào dùng phòng này thì đóng sau ít giây (đủ để gửi nốt lệnh thoát và chuyển màn). */
  xetDong() {
    clearTimeout(this.henDong);
    if (this.ngheP.size + this.ngheN.size + this.ngheM.size === 0) this.henDong = window.setTimeout(() => this.dong(), 4000);
  }
  dong() {
    this.daDong = true;
    clearTimeout(this.henNoi); clearInterval(this.nhip); clearTimeout(this.henDong);
    window.removeEventListener('online', this.thucDay); document.removeEventListener('visibilitychange', this.thucDay);
    const ws = this.ws; this.ws = null;
    if (ws) { ws.onclose = null; ws.onmessage = null; ws.close(1000); }
    this.xoa();
  }
}

const cacPhong = new Map<string, DuongNoi>();
function layPhong(ma: string): DuongNoi {
  let d = cacPhong.get(ma);
  if (!d) { const moi: DuongNoi = new DuongNoi(ma, () => { if (cacPhong.get(ma) === moi) cacPhong.delete(ma); }); d = moi; cacPhong.set(ma, d); }
  return d;
}

export const phongTrucTuyen: DichVuPhong = {
  cheDo: 'trucTuyen',
  async layId() { return toi().id; },
  async taoPhong(input) {
    let r: Response;
    try { r = await fetch(`${diaChiPhongThi}/tao`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...input, ...toi() }) }); }
    catch { throw new Error(LOI_MANG); }
    const d = await r.json().catch(() => null) as { ma?: string } | null;
    if (r.ok && d?.ma) return d.ma;
    throw new Error(r.status === 429 && d ? 'Đang có quá nhiều phòng được tạo cùng lúc. Chờ một phút rồi thử lại.' : 'Máy chủ phòng thi đang bận. Vui lòng thử lại sau ít phút.');
  },
  async vaoPhong(ma, ten) {
    const d = layPhong(ma);
    try {
      await d.sanSang();
      if (!d.phong) { d.dong(); return { ok: false, loi: 'Không tìm thấy phòng. Kiểm tra lại mã 6 số.' }; }
      const r = await d.hoi({ t: 'vao', ten });
      return r.ok ? { ok: true } : { ok: false, loi: r.loi ?? LOI_MANG };
    } catch { return { ok: false, loi: LOI_MANG }; }
    finally { d.xetDong(); }
  },
  theoDoiPhong: (ma, cb) => layPhong(ma).nghePhong(cb),
  theoDoiNguoiChoi: (ma, cb) => layPhong(ma).ngheNguoi(cb),
  theoDoiMang: (ma, cb) => layPhong(ma).ngheMang(cb),
  async capNhatPhong(ma, thayDoi) { if (thayDoi.buoc) layPhong(ma).gui({ t: 'dk', buoc: thayDoi.buoc }); },
  async guiTraLoi(ma, index, tl) { if (tl.chon) layPhong(ma).traLoi(index, tl); },
  async roiPhong(ma) { layPhong(ma).gui({ t: 'roi' }); },
  bayGio: () => Date.now() + lechGio
};
