/* Component Kết quả cá nhân và dùng chung – tên trong ngoặc là component Figma.
   Component phòng thi (thiết kế mới) nằm trong ./san.tsx. */
import { Link } from 'react-router-dom';
import s from './phong.module.css';

/** (Hàng câu sai) */
export function HangCauSai({ so, emChon, dapAn, cauHoi, lienKet }: { so: number; emChon: string | null; dapAn: string; cauHoi: string; lienKet: { to: string; nhan: string } | null }) {
  return (
    <div className={s.wrong}>
      <div className={s.wrongTop}><span className={s.wrongNo}>Câu {so}</span><span className={s.wrongAns}>{emChon ? `Em chọn ${emChon}` : 'Hết giờ'} · Đáp án đúng: {dapAn}</span></div>
      <p className={s.wrongQ}>{cauHoi}</p>
      {lienKet && <Link to={lienKet.to} className={s.wrongLink}>Xem trong cẩm nang: {lienKet.nhan} →</Link>}
    </div>
  );
}
export const phongStyles = s;
export * from './san';
