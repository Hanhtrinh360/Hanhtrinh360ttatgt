/* Component Kết quả cá nhân và dùng chung – tên trong ngoặc là component Figma.
   Component phòng thi (thiết kế mới) nằm trong ./san.tsx. */
import { Link } from 'react-router-dom';
import s from './phong.module.css';

/** (Hàng câu sai) */
/** so = thứ tự câu trong lượt (không phải số câu trong bộ của trường). */
export function HangCauSai({ so, emChon, dapAn, chuDapAn, cauHoi, lienKet }: { so: number; emChon: string | null; dapAn: string; chuDapAn?: string; cauHoi: string; lienKet: { to: string; nhan: string } | null }) {
  return (
    <div className={s.wrong}>
      <div className={s.wrongTop}><span className={s.wrongNo}>Câu {so}</span><span className={s.wrongAns}>{emChon ? `Em chọn ${emChon}` : 'Hết giờ'} · Đáp án đúng: {dapAn}</span></div>
      <p className={s.wrongQ}>{cauHoi}</p>
      {chuDapAn && <p className={s.wrongDung}>{chuDapAn}</p>}
      {lienKet && <Link to={lienKet.to} className={s.wrongLink}>Xem trong cẩm nang: {lienKet.nhan} →</Link>}
    </div>
  );
}
export const phongStyles = s;
export * from './san';
