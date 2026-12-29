import { diaChiPhongThi, phongTrucTuyen } from './phongTrucTuyen';
import { phongThu } from './phongThu';
import type { DichVuPhong } from './kieu';

/** Dịch vụ phòng thi đang dùng: máy chủ Cloudflare nếu có địa chỉ trong content/phong-thi.json, nếu không thì chế độ thử. */
export const dichVuPhong: DichVuPhong = diaChiPhongThi ? phongTrucTuyen : phongThu;
export * from './kieu';
