/*
  PHÒNG THI – FIREBASE (thi thật trên nhiều máy).
  Cấu trúc Firestore:
    phong/{ma}                  – thông tin phòng (chỉ chủ phòng được sửa)
    phong/{ma}/nguoiChoi/{uid}  – mỗi người chơi một tài liệu (chỉ chính người đó được sửa)
  Không cần đăng nhập: mỗi máy tự có một id ẩn danh (Firebase Anonymous), dùng để biết ai là chủ phòng, ai là người chơi.
  Quyền truy cập: xem firestore.rules ở thư mục gốc.
*/
import type { FirebaseApp } from 'firebase/app';
import type { DichVuPhong, NguoiChoi, Phong, TraLoiPhong } from './kieu';
import { taoMaPhong } from './kieu';
import { cauHinhFirebase } from '../../config/firebase';

type FS = typeof import('firebase/firestore');
type AU = typeof import('firebase/auth');
let san: Promise<{ app: FirebaseApp; fs: FS; au: AU; db: ReturnType<FS['getFirestore']>; auth: ReturnType<AU['getAuth']> }> | null = null;
let lechGio = 0; // chênh lệch giữa giờ máy và giờ máy chủ

export function khoiTao() {
  san ??= (async () => {
    const [{ initializeApp }, fs, au] = await Promise.all([import('firebase/app'), import('firebase/firestore'), import('firebase/auth')]);
    const app = initializeApp(cauHinhFirebase!);
    const db = fs.getFirestore(app);
    const auth = au.getAuth(app);
    return { app, fs, au, db, auth };
  })();
  return san;
}

async function uid(): Promise<string> {
  const { au, auth } = await khoiTao();
  if (auth.currentUser) return auth.currentUser.uid;
  const r = await au.signInAnonymously(auth);
  return r.user.uid;
}

export const phongFirebase: DichVuPhong = {
  cheDo: 'firebase',
  layId: uid,
  async taoPhong({ ten, tenChuPhong, boDe, dsCau }) {
    const { fs, db } = await khoiTao();
    const chuPhong = await uid();
    for (let lan = 0; lan < 5; lan++) {
      const ma = taoMaPhong();
      const ref = fs.doc(db, 'phong', ma);
      const daCo = await fs.getDoc(ref);
      if (daCo.exists()) continue;
      await fs.setDoc(ref, { ma, ten, chuPhong, tenChuPhong, boDe, dsCau, buoc: 'cho', index: 0, batDauLuc: fs.serverTimestamp(), taoLuc: fs.serverTimestamp() });
      return ma;
    }
    throw new Error('Không tạo được mã phòng, vui lòng thử lại.');
  },
  async vaoPhong(ma, ten) {
    const { fs, db } = await khoiTao();
    const p = await fs.getDoc(fs.doc(db, 'phong', ma));
    if (!p.exists()) return { ok: false, loi: 'Không tìm thấy phòng. Kiểm tra lại mã 6 số.' };
    const id = await uid();
    const ref = fs.doc(db, 'phong', ma, 'nguoiChoi', id);
    const da = await fs.getDoc(ref);
    if (!da.exists()) {
      if (p.data().buoc !== 'cho') return { ok: false, loi: p.data().buoc === 'dong' ? 'Phòng đã đóng.' : 'Phòng đã bắt đầu, không thể vào thêm.' };
      await fs.setDoc(ref, { id, ten: ten.slice(0, 40), vaoLuc: fs.serverTimestamp(), tongDiem: 0, soCauDung: 0, tongThoiGian: 0, traLoi: {} });
    }
    return { ok: true };
  },
  theoDoiPhong(ma, cb) {
    let huy = () => {};
    khoiTao().then(({ fs, db }) => {
      huy = fs.onSnapshot(fs.doc(db, 'phong', ma), (s) => {
        if (!s.exists()) return cb(null);
        const d = s.data({ serverTimestamps: 'estimate' });
        const batDau = d.batDauLuc?.toMillis?.() ?? Date.now();
        cb({ ...(d as Phong), batDauLuc: batDau, taoLuc: d.taoLuc?.toMillis?.() ?? Date.now() });
      });
    });
    return () => huy();
  },
  theoDoiNguoiChoi(ma, cb) {
    let huy = () => {};
    khoiTao().then(({ fs, db }) => {
      huy = fs.onSnapshot(fs.collection(db, 'phong', ma, 'nguoiChoi'), (s) => {
        cb(s.docs.map((d) => { const x = d.data({ serverTimestamps: 'estimate' }); return { ...(x as NguoiChoi), vaoLuc: x.vaoLuc?.toMillis?.() ?? 0 }; }));
      });
    });
    return () => huy();
  },
  async capNhatPhong(ma, thayDoi) {
    const { fs, db } = await khoiTao();
    const { batDauLuc, ...khac } = thayDoi;
    await fs.updateDoc(fs.doc(db, 'phong', ma), { ...khac, ...(batDauLuc !== undefined ? { batDauLuc: fs.serverTimestamp() } : {}) });
  },
  async guiTraLoi(ma, index, tl: TraLoiPhong) {
    const { fs, db } = await khoiTao();
    const id = await uid();
    const ref = fs.doc(db, 'phong', ma, 'nguoiChoi', id);
    await fs.runTransaction(db, async (t) => {
      const s = await t.get(ref);
      if (!s.exists()) return;
      const n = s.data() as NguoiChoi;
      if (n.traLoi?.[index]) return;
      t.update(ref, {
        [`traLoi.${index}`]: tl,
        tongDiem: n.tongDiem + tl.diem,
        soCauDung: n.soCauDung + (tl.dung ? 1 : 0),
        tongThoiGian: Math.round((n.tongThoiGian + tl.giay) * 10) / 10
      });
    });
  },
  async roiPhong(ma) {
    const { fs, db } = await khoiTao();
    const p = await fs.getDoc(fs.doc(db, 'phong', ma));
    if (!p.exists() || p.data().buoc !== 'cho') return;
    await fs.deleteDoc(fs.doc(db, 'phong', ma, 'nguoiChoi', await uid()));
  },
  bayGio: () => Date.now() + lechGio
};
