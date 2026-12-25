import { coFirebase } from '../../config/firebase';
import { phongThu } from './phongThu';
import { phongFirebase } from './phongFirebase';
import type { DichVuPhong } from './kieu';

/** Dịch vụ phòng thi đang dùng: Firebase nếu đã cấu hình, nếu không thì chế độ thử. */
export const dichVuPhong: DichVuPhong = coFirebase ? phongFirebase : phongThu;
export * from './kieu';
