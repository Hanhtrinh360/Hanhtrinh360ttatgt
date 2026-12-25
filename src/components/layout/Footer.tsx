import s from './layout.module.css';
import { trangWeb } from '../../data';
import { anThongTinDonVi } from '../../config/firebase';

/** Figma: Chân trang. Nội dung lấy từ content/trang-web.json. */
export function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.footerTop}><span /></div>
      <div className={s.footerBody}>
        <div>
          <div className={s.footerBar} />
          <div className={s.footerName}>{trangWeb.tenChanTrang}</div>
          {!anThongTinDonVi && <div className={s.footerUnit}>{trangWeb.donVi}</div>}
        </div>
        {!anThongTinDonVi && (
          <>
            <div>
              <div className={s.footerLabel}>Tên tác giả:</div>
              <div className={s.authors}>
                {trangWeb.tacGia.map((t) => <div className={s.author} key={t.ten}><span>{t.ten}</span><span>/ LH: {t.lienHe}</span></div>)}
              </div>
            </div>
            <div>
              <div className={s.footerLabel}>Địa chỉ:</div>
              <div className={s.footerAddr}>{trangWeb.diaChi}</div>
            </div>
          </>
        )}
      </div>
    </footer>
  );
}
