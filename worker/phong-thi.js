/*
  MÁY CHỦ PHÒNG THI – chạy trên Cloudflare Workers. Mỗi phòng là một "Durable Object" riêng, giữ trạng thái phòng
  và nối trực tiếp (WebSocket) với các máy trong phòng. Cài đặt: docs/PHONG-THI.md. Cấu hình: wrangler.jsonc.

  Máy chủ tự chuyển bước (20 giây mỗi câu, 3 giây hiện đáp án) nên chủ phòng tắt màn hình thì cả phòng vẫn thi tiếp.
  Dữ liệu phòng (tên hiển thị, câu trả lời, điểm) tự xóa sau khi thi xong 2 giờ.

  Máy → máy chủ: chao {id, khoa} · gio {c} · vao {ten, k} · tl {i, chon, giay, dung} · dk {buoc} · roi
  Máy chủ → máy: tat {phong, nguoi, gio} · phong {phong, gio} · nguoi {n} · xoa {id} · tl {id, i, tl} · bu {i, ids} · gio {c, s} · kq {k, ok, loi} · loi {ma}
*/
import { DurableObject } from 'cloudflare:workers';

/** Chỉ những trang web này được dùng máy chủ. Đổi tên miền thì sửa ở đây. */
const TRANG_DUOC_GOI = [
  /^https?:\/\/(www\.)?hanhtrinh360ttatgt\.ap\.vn$/,
  /^https:\/\/hanhtrinh360\.github\.io$/,
  /^http:\/\/localhost:\d+$/
];

/** Giữ giống src/logic/tinhDiem.ts (logic.test.ts kiểm tra hai bên khớp nhau). */
export const LUAT_CHOI = { GIAY_MOI_CAU: 20, GIAY_HIEN_DAP_AN: 3, DIEM_DUNG: 70, DIEM_TOC_DO: 30, SO_CAU: 20 };
const CHO_MANG = 700;            // ms chờ thêm sau khi hết giờ, cho câu trả lời gửi sát giờ kịp tới
const CHO_NOI_LAI = 6000;         // ms chờ người vừa rớt mạng (hoặc tải lại trang) quay lại trước khi bỏ qua họ
const TOI_DA_NGUOI = 300;        // số người tối đa một phòng
const GIO = 3600 * 1000;
const PHONG_CHO_TOI_DA = 6 * GIO, GIU_KET_QUA = 2 * GIO;

export const diemThi = (dung, giay) => (!dung || giay >= LUAT_CHOI.GIAY_MOI_CAU ? 0
  : Math.round(LUAT_CHOI.DIEM_DUNG + LUAT_CHOI.DIEM_TOC_DO * ((LUAT_CHOI.GIAY_MOI_CAU - Math.max(0, giay)) / LUAT_CHOI.GIAY_MOI_CAU)));

const chu = (x, dai) => (typeof x === 'string' ? x.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, dai) : '');
const laMa = (x) => typeof x === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(x);

/** Giới hạn số phòng tạo mới từ một địa chỉ mạng trong một phút. Để rộng vì cả trường có thể dùng chung một mạng. */
const daTao = new Map();
function taoQuaNhanh(ip) {
  const phut = Math.floor(Date.now() / 60000), d = daTao.get(ip);
  if (daTao.size > 2000) daTao.clear();
  if (!d || d.phut !== phut) { daTao.set(ip, { phut, so: 1 }); return false; }
  return ++d.so > 40;
}

export default {
  async fetch(yeuCau, moiTruong) {
    const url = new URL(yeuCau.url), goc = yeuCau.headers.get('Origin') ?? '';
    const duocGoi = TRANG_DUOC_GOI.some((m) => m.test(goc));
    const cors = { 'Access-Control-Allow-Origin': duocGoi ? goc : 'null', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
    const bao = (ma, d) => Response.json(d, { status: ma, headers: cors });
    if (yeuCau.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const vao = url.pathname.match(/^\/phong\/(\d{6})$/);
    if (vao && yeuCau.headers.get('Upgrade') === 'websocket') {
      if (!duocGoi) return bao(403, { loi: 'khong-duoc-phep' });
      return moiTruong.PHONG.get(moiTruong.PHONG.idFromName(vao[1])).fetch(yeuCau);
    }
    if (url.pathname === '/tao' && yeuCau.method === 'POST') {
      if (!duocGoi) return bao(403, { loi: 'khong-duoc-phep' });
      if (taoQuaNhanh(yeuCau.headers.get('CF-Connecting-IP') ?? '?')) return bao(429, { loi: 'qua-nhanh' });
      let t;
      try { const tho = await yeuCau.text(); if (tho.length > 4000) throw 0; t = JSON.parse(tho); } catch { return bao(400, { loi: 'sai-du-lieu' }); }
      const dsCau = Array.isArray(t.dsCau) ? t.dsCau.filter((x) => Number.isInteger(x) && x > 0 && x < 1000) : [];
      if (!laMa(t.id) || !laMa(t.khoa) || dsCau.length !== LUAT_CHOI.SO_CAU || new Set(dsCau).size !== dsCau.length || !['THCS', 'THPT', 'TAT_CA'].includes(t.boDe)) return bao(400, { loi: 'sai-du-lieu' });
      const thongTin = { ten: chu(t.ten, 60) || 'Phòng thi', tenChuPhong: chu(t.tenChuPhong, 40) || 'Chủ phòng', chuPhong: t.id, boDe: t.boDe, dsCau };
      for (let lan = 0; lan < 8; lan++) {
        const ma = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
        if (await moiTruong.PHONG.get(moiTruong.PHONG.idFromName(ma)).tao(ma, thongTin, t.khoa)) return bao(200, { ma });
      }
      return bao(503, { loi: 'thu-lai' });
    }
    if (yeuCau.method === 'GET') return new Response('Máy chủ phòng thi đang chạy.', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    return bao(404, { loi: 'khong-co' });
  }
};

export class PhongThi extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.phong = null; this.khoaChu = ''; this.nguoi = new Map(); this.roiLuc = new Map();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => {
      const m = await ctx.storage.get('phong');
      if (!m) return;
      this.phong = m.phong; this.khoaChu = m.khoaChu;
      for (const [, r] of await ctx.storage.list({ prefix: 'n:' })) this.nguoi.set(r.n.id, r);
    });
  }

  /** Tạo phòng mới. Trả false nếu mã đang được dùng. */
  async tao(ma, t, khoa) {
    if (this.phong) return false;
    const luc = Date.now();
    this.phong = { ma, ...t, buoc: 'cho', index: 0, batDauLuc: luc, taoLuc: luc };
    this.khoaChu = khoa;
    await this.luuPhong();
    await this.ctx.storage.setAlarm(luc + PHONG_CHO_TOI_DA);
    return true;
  }

  async fetch() {
    const [khach, chu] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(chu);
    return new Response(null, { status: 101, webSocket: khach });
  }

  luuPhong() { return this.ctx.storage.put('phong', { phong: this.phong, khoaChu: this.khoaChu }); }
  luuNguoi(r) { return this.ctx.storage.put('n:' + r.n.id, r); }
  gui(ws, d) { try { ws.send(JSON.stringify(d)); } catch { /* máy đã rời */ } }
  phat(d) { const s = JSON.stringify(d); for (const ws of this.ctx.getWebSockets()) if (ws.deserializeAttachment()?.id) { try { ws.send(s); } catch { /* máy đã rời */ } } }
  phatPhong() { this.phat({ t: 'phong', phong: this.phong, gio: Date.now() }); }
  dangNoi(tru) { const s = new Set(); for (const ws of this.ctx.getWebSockets()) if (ws !== tru) { const a = ws.deserializeAttachment(); if (a?.id) s.add(a.id); } return s; }

  async webSocketMessage(ws, tho) {
    if (typeof tho !== 'string' || tho.length > 2000) return;
    let m; try { m = JSON.parse(tho); } catch { return; }
    if (m?.t === 'gio') return this.gui(ws, { t: 'gio', c: m.c, s: Date.now() });
    if (m?.t === 'chao') return this.chao(ws, m);
    const a = ws.deserializeAttachment();
    if (!a?.id || !this.phong) return;
    if (m.t === 'vao') return this.vao(ws, a, m);
    if (m.t === 'tl') return this.traLoi(a.id, m);
    if (m.t === 'roi') return this.roi(a.id);
    if (m.t === 'dk' && a.id === this.phong.chuPhong) return this.dieuKhien(m.buoc);
  }

  chao(ws, m) {
    if (!laMa(m.id) || !laMa(m.khoa)) return ws.close(1008, 'sai');
    if (!this.phong) { this.gui(ws, { t: 'tat', phong: null, nguoi: [], gio: Date.now() }); return ws.close(1000, 'khong-co-phong'); }
    // id nào đã có chủ thì phải đúng khóa, để không ai mạo nhận người khác hoặc chủ phòng
    const khoaDung = m.id === this.phong.chuPhong ? this.khoaChu : this.nguoi.get(m.id)?.khoa;
    if (khoaDung && khoaDung !== m.khoa) { this.gui(ws, { t: 'loi', ma: 'sai-khoa' }); return ws.close(1008, 'sai-khoa'); }
    ws.serializeAttachment({ id: m.id, khoa: m.khoa });
    this.roiLuc.delete(m.id);
    this.gui(ws, { t: 'tat', phong: this.phong, nguoi: [...this.nguoi.values()].map((r) => r.n), gio: Date.now() });
  }

  async vao(ws, a, m) {
    const kq = (loi) => this.gui(ws, { t: 'kq', k: m.k, ok: !loi, loi });
    if (this.nguoi.has(a.id)) return kq();
    if (this.phong.buoc === 'dong') return kq('Phòng đã đóng.');
    if (this.phong.buoc !== 'cho') return kq('Phòng đã bắt đầu, không thể vào thêm.');
    if (this.nguoi.size >= TOI_DA_NGUOI) return kq('Phòng đã đủ người.');
    const ten = chu(m.ten, 40);
    if (ten.length < 2) return kq('Vui lòng nhập tên hiển thị.');
    const r = { khoa: a.khoa, n: { id: a.id, ten, vaoLuc: Date.now(), tongDiem: 0, soCauDung: 0, tongThoiGian: 0, traLoi: {} } };
    this.nguoi.set(a.id, r);
    this.phat({ t: 'nguoi', n: r.n });
    kq();
    await this.luuNguoi(r);
  }

  async roi(id) {
    if (this.phong.buoc !== 'cho' || !this.nguoi.delete(id)) return;
    this.phat({ t: 'xoa', id });
    await this.ctx.storage.delete('n:' + id);
  }

  ghiTraLoi(r, i, tl) {
    r.n.traLoi[i] = tl; r.n.tongDiem += tl.diem; r.n.soCauDung += tl.dung ? 1 : 0;
    r.n.tongThoiGian = Math.round((r.n.tongThoiGian + tl.giay) * 10) / 10;
  }

  async traLoi(id, m) {
    const p = this.phong, r = this.nguoi.get(id);
    if (!r || p.buoc !== 'cauHoi' || m.i !== p.index || r.n.traLoi[p.index] || !/^[A-D]$/.test(m.chon ?? '')) return;
    // Thời gian máy báo chỉ được sớm hơn giờ máy chủ tối đa 2 giây (bù độ trễ mạng); điểm do máy chủ tính.
    const troiQua = (Date.now() - p.batDauLuc) / 1000, bao = Number.isFinite(m.giay) ? m.giay : troiQua;
    const giay = Math.round(Math.min(LUAT_CHOI.GIAY_MOI_CAU, Math.max(0, troiQua - 2, Math.min(bao, troiQua))) * 10) / 10;
    const dung = m.dung === true, tl = { chon: m.chon, giay, dung, diem: diemThi(dung, giay) };
    this.ghiTraLoi(r, p.index, tl);
    this.phat({ t: 'tl', id, i: p.index, tl });
    const luu = this.luuNguoi(r);
    await this.xemDaXong();
    await luu;
  }

  /** Mọi người còn trong phòng đã trả lời thì hiện đáp án luôn, không chờ hết giờ. */
  async xemDaXong(tru) {
    const p = this.phong;
    if (p?.buoc !== 'cauHoi') return;
    const noi = this.dangNoi(tru), nay = Date.now();
    let coMat = 0, choDen = 0;
    for (const { n } of this.nguoi.values()) {
      if (noi.has(n.id)) coMat++;
      if (n.traLoi[p.index]) continue;
      if (noi.has(n.id)) return; // còn người đang nghĩ
      const han = (this.roiLuc.get(n.id) ?? 0) + CHO_NOI_LAI;
      if (han > nay) choDen = Math.max(choDen, han);
    }
    if (!coMat) return;
    if (choDen) await this.ctx.storage.setAlarm(Math.min(choDen + 20, this.hetGio()));
    else await this.hienDapAn();
  }
  hetGio() { return this.phong.batDauLuc + LUAT_CHOI.GIAY_MOI_CAU * 1000 + CHO_MANG; }

  async dieuKhien(buoc) {
    const p = this.phong;
    if (buoc === 'cauHoi' && p.buoc === 'cho' && this.nguoi.size) {
      // Bỏ những người đã thoát khỏi phòng chờ mà không quay lại
      const noi = this.dangNoi(), bo = [];
      for (const id of this.nguoi.keys()) if (!noi.has(id) && Date.now() - (this.roiLuc.get(id) ?? 0) > 15000) bo.push(id);
      if (bo.length < this.nguoi.size) for (const id of bo) { this.nguoi.delete(id); this.phat({ t: 'xoa', id }); await this.ctx.storage.delete('n:' + id); }
      return this.hoiCau(0);
    }
    if (buoc === 'dong' && p.buoc === 'cho') return this.ket('dong');
    if (buoc === 'dapAn' && p.buoc === 'cauHoi') return this.hienDapAn();
    if (buoc === 'ketThuc' && (p.buoc === 'cauHoi' || p.buoc === 'dapAn')) return this.ket('ketThuc');
  }

  async chuyen(thayDoi, hen) {
    Object.assign(this.phong, thayDoi, { batDauLuc: Date.now() });
    this.phatPhong();
    await Promise.all([this.luuPhong(), this.ctx.storage.setAlarm(this.phong.batDauLuc + hen)]);
  }
  hoiCau(index) { return this.chuyen({ buoc: 'cauHoi', index }, LUAT_CHOI.GIAY_MOI_CAU * 1000 + CHO_MANG); }
  ket(buoc) { return this.chuyen({ buoc }, GIU_KET_QUA); }
  async hienDapAn() {
    const i = this.phong.index, bu = [];
    for (const r of this.nguoi.values()) if (!r.n.traLoi[i]) { this.ghiTraLoi(r, i, { chon: null, giay: LUAT_CHOI.GIAY_MOI_CAU, dung: false, diem: 0 }); bu.push(r); }
    if (bu.length) this.phat({ t: 'bu', i, ids: bu.map((r) => r.n.id) });
    await this.chuyen({ buoc: 'dapAn' }, LUAT_CHOI.GIAY_HIEN_DAP_AN * 1000);
    await Promise.all(bu.map((r) => this.luuNguoi(r)));
  }

  /** Đồng hồ của phòng: hết giờ câu hỏi → đáp án → câu tiếp… → kết quả → xóa phòng. */
  async alarm() {
    const p = this.phong;
    if (p?.buoc === 'cauHoi') {
      if (this.hetGio() - Date.now() <= 50) return this.hienDapAn();
      await this.ctx.storage.setAlarm(this.hetGio());
      return this.xemDaXong(); // chuông sớm: hết thời gian chờ người rớt mạng
    }
    if (p?.buoc === 'dapAn') {
      const con = p.batDauLuc + LUAT_CHOI.GIAY_HIEN_DAP_AN * 1000 - Date.now();
      if (con > 50) return this.ctx.storage.setAlarm(Date.now() + con);
      return p.index + 1 >= p.dsCau.length ? this.ket('ketThuc') : this.hoiCau(p.index + 1);
    }
    this.phong = null; this.nguoi.clear();
    for (const ws of this.ctx.getWebSockets()) { try { ws.close(1000, 'het-han'); } catch { /* đã đóng */ } }
    await this.ctx.storage.deleteAll();
  }

  async webSocketClose(ws) {
    try { ws.close(); } catch { /* đã đóng */ }
    const id = ws.deserializeAttachment()?.id;
    if (id && !this.dangNoi(ws).has(id)) this.roiLuc.set(id, Date.now());
    await this.xemDaXong(ws);
  }
  webSocketError(ws) { return this.webSocketClose(ws); }
}
