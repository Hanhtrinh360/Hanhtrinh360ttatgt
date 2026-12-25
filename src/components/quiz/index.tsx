/* Component màn chơi quiz – tên trong ngoặc là component Figma tương ứng */
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, CircleX, Flame, RotateCw, Star, Timer, Users } from 'lucide-react';
import s from './quiz.module.css';
import { CHU_CAI, asset, cauHoiMeta, type CauHoi, type ChuCai } from '../../data';
import { cx } from '../ui';
import { dinhDangDiem } from '../../logic/tinhDiem';

export type TrangThaiO = 'dung' | 'sai' | 'hienTai' | 'chua';

/** (Đồng hồ đếm ngược, Ô điểm, Thanh tiến độ) */
export function TrangThaiQuiz({ cau, tong, giayConLai, diem, chuoi, tienDo, nhanPhai, thanhTren }: { cau: number; tong: number; giayConLai: number | null; diem: number; chuoi: number; tienDo: TrangThaiO[]; nhanPhai?: string; thanhTren?: ReactNode }) {
  const mm = giayConLai === null ? '' : `00:${String(Math.max(0, Math.ceil(giayConLai))).padStart(2, '0')}`;
  return (
    <div className={s.status}>
      <div className={s.statusInner}>
        {thanhTren && <div className={s.statusTop}>{thanhTren}</div>}
        <div className={s.statusRow}>
          <div className={s.count}><span className={s.countLabel}>QUIZ TÌNH HUỐNG</span><span className={s.countValue}>Câu {cau} / {tong}</span></div>
          {chuoi >= 3 && <span className={cx(s.chip, s.streak)} title="Chuỗi câu đúng liên tiếp"><Flame size={15} />{chuoi}</span>}
          {giayConLai !== null && <span className={cx(s.chip, s.timer, giayConLai <= 5 && s.timerGap)} role="timer" aria-label={`Còn ${Math.ceil(giayConLai)} giây`}><Timer size={15} />{mm}</span>}
          {nhanPhai ? <span className={cx(s.chip, s.score)}><Users size={15} />{nhanPhai}</span> : <span className={cx(s.chip, s.score)}><Star size={15} />{dinhDangDiem(diem)} điểm</span>}
        </div>
        <div className={s.progress} aria-label={`Tiến độ: câu ${cau} trên ${tong}`}>
          {tienDo.map((t, i) => <span key={i} className={cx(s.step, t === 'dung' && s.stepDung, t === 'sai' && s.stepSai, t === 'hienTai' && s.stepHienTai)} />)}
        </div>
      </div>
    </div>
  );
}

/** (Thẻ câu hỏi) – có hình nếu câu hỏi có hình (câu 11, 12, 31 dùng hình mũ bảo hiểm của trường) */
export function TheCauHoi({ cau, nhan }: { cau: CauHoi; nhan: string }) {
  return (
    <div className={s.question}>
      {cau.hinh && <img className={s.questionImg} src={asset(cau.hinh)} alt="Hình minh họa nhận diện mũ bảo hiểm A, B, C, D" />}
      <div className={s.questionBody}>
        <span className={s.tag}>{nhan}</span>
        <p className={s.questionText}>{cau.cauHoi}</p>
      </div>
      {cau.hinh && <p className={s.caption}>{cauHoiMeta.hinhMuBaoHiemChuThich}</p>}
    </div>
  );
}

/** (Ô đáp án) – Trạng thái: Mặc định / Đã chọn / Đúng / Sai / Mờ */
export function DanhSachDapAn({ cau, chon, hienKetQua, onChon, khoa }: { cau: CauHoi; chon: ChuCai | null; hienKetQua: boolean; onChon: (c: ChuCai) => void; khoa: boolean }) {
  return (
    <div className={cx(s.answers, s.answersGrid)} role="radiogroup" aria-label="Các phương án">
      {CHU_CAI.map((c) => {
        const tt = hienKetQua ? (c === cau.dapAn ? 'dung' : c === chon ? 'sai' : 'mo') : c === chon ? 'daChon' : 'macDinh';
        return (
          <button key={c} type="button" role="radio" aria-checked={chon === c} disabled={khoa || hienKetQua} onClick={() => onChon(c)} className={cx(s.answer, tt !== 'macDinh' && s[tt])}>
            <span className={s.key}>{c}</span>
            <span className={s.answerText}>{cau.phuongAn[c]}</span>
            {tt === 'dung' && <CircleCheck className={s.answerIcon} size={22} aria-label="Đáp án đúng" />}
            {tt === 'sai' && <CircleX className={s.answerIcon} size={22} aria-label="Em chọn sai" />}
          </button>
        );
      })}
    </div>
  );
}

/** (Thẻ giải thích) – Kết quả: Đúng / Sai; có dòng tự chuyển câu khi thi trong phòng */
export function TheGiaiThich({ cau, chon, diemCau, tuChuyen, lienKet }: { cau: CauHoi; chon: ChuCai | null; diemCau?: number; tuChuyen?: string; lienKet?: { to: string; nhan: string } | null }) {
  const dung = chon === cau.dapAn;
  const tieuDe = dung ? `Chính xác!${diemCau !== undefined ? ` · +${diemCau} điểm` : ''}` : `${chon === null ? 'Hết giờ' : 'Chưa chính xác'} · Đáp án đúng: ${cau.dapAn}`;
  return (
    <div className={cx(s.feedback, !dung && s.feedbackLoiSai)} role="status">
      <p className={cx(s.feedbackTitle, dung ? s.feedbackDung : s.feedbackSai)}>{tieuDe}</p>
      <p className={s.feedbackText}>{cau.giaiThich}</p>
      {lienKet && <Link to={lienKet.to} className={s.autoNext}>{lienKet.nhan} →</Link>}
      {tuChuyen && <span className={s.autoNext}><RotateCw size={14} />{tuChuyen}</span>}
    </div>
  );
}
/** Thẻ kết quả tự học: vòng tròn số câu đúng, tổng điểm, xếp loại. */
export function TheKetQua({ soCauDung, soCau, tongDiem, diemToiDa, thang10, xepLoai, hinhNen }: { soCauDung: number; soCau: number; tongDiem: string; diemToiDa: string; thang10: string; xepLoai: string; hinhNen: string }) {
  const R = 48, C = 2 * Math.PI * R, ti = soCau ? soCauDung / soCau : 0;
  return (
    <section className={s.result}>
      <img className={s.resultPattern} src={hinhNen} alt="" />
      <div className={s.ring} role="img" aria-label={`Đúng ${soCauDung} trên ${soCau} câu`}>
        <svg viewBox="0 0 112 112"><circle cx="56" cy="56" r={R} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="10" />
          <circle className={s.ringArc} cx="56" cy="56" r={R} fill="none" stroke="#F5C400" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - ti)} style={{ ['--chu-vi' as string]: C }} /></svg>
        <div className={s.ringText}><b>{soCauDung}/{soCau}</b><span>câu đúng</span></div>
      </div>
      <div className={s.resultInfo}>
        <span className={s.resultLabel}>TỔNG ĐIỂM</span>
        <span className={s.resultScore}>{tongDiem} <small>/ {diemToiDa}</small></span>
        <span className={s.resultSub}>{thang10} điểm (thang 10)</span>
        <span className={s.resultGrade}>{xepLoai}</span>
      </div>
    </section>
  );
}
export const quizStyles = s;
