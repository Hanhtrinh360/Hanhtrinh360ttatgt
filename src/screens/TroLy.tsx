/* Trợ lý tra cứu dạng bong bóng chat (gắn một lần ở App.tsx nên giữ nguyên cuộc trò chuyện khi chuyển màn).
   Bong bóng → khung nhỏ → mở rộng thành một màn; màn lớn có nút Thu nhỏ và Tắt.
   Có địa chỉ máy chủ trong content/tro-ly-ai.json: AI trả lời theo các khoản luật tìm được trong content/van-ban (logic/troLyAI.ts, vanBan.ts); ngoài phạm vi thì từ chối.
   Chưa có, hoặc AI lỗi/hết lượt/nêu sai mức phạt: tra cứu thẳng trong cẩm nang (logic/traCuu.ts). */
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, Copy, Maximize2, MessageCircle, Minimize2, Minus, SendHorizontal, SquarePen, ThumbsDown, ThumbsUp, X } from 'lucide-react';
import s from '../components/troly/troly.module.css';
import { IconChucNang } from '../components/camnang';
import { asset } from '../data';
import { datCheDoChat, layCauCho, layCheDoChat, moChat, useKhungChat } from '../logic/khungChat';
import { chonTaiLieu, coAI, dungConSo, hoiAI, loiChao, NGOAI_PHAM_VI, type TinNhan } from '../logic/troLyAI';
import { taiLuat } from '../logic/vanBan';
import { GOI_Y, traCuu, type KetQuaTraCuu, type TaiLieu } from '../logic/traCuu';

/** chu = câu trả lời của AI; dang = AI đang viết; ban = AI lỗi hoặc hết lượt; không có chu = kết quả tra cứu cẩm nang (kq). */
type TinAI = { ai: true; kq: KetQuaTraCuu | null; id: number; chu?: string; dang?: boolean; ban?: boolean };
type Tin = { ai: false; text: string } | TinAI;

const TEN = coAI ? 'Trợ lý AI' : 'Trợ lý tra cứu';

const CHAO = coAI
  ? 'Xin chào! Mình là trợ lý AI về luật giao thông đường bộ. Mình trả lời theo các văn bản luật, nghị định có trên trang này. Bạn cứ hỏi tự nhiên nhé.'
  : 'Xin chào! Mình giúp em tra cứu nhanh về biển báo, mức phạt và cách đi đường an toàn. Bạn muốn tìm hiểu điều gì?';
const TRONG_DONG = 'images/brand/hoa-tiet-trong-dong.png';

/** Chỉ hiện ở Trang chủ và Cẩm nang. Ẩn ở phần chơi và thi: trợ lý tra được đáp án, và bong bóng che nút chính trên điện thoại. */
const manAn = (duong: string) => /^\/(thong-tin|luyen-tap|ket-qua-ca-nhan|tao-phong|vao-phong|phong)(\/|$)/.test(duong);

export function TroLy() {
  const { cheDo, cauCho } = useKhungChat();
  const nav = useNavigate();
  const loc = useLocation();
  const [ds, setDs] = useState<Tin[]>([]);
  const [nhap, setNhap] = useState('');
  const khungTin = useRef<HTMLDivElement>(null);
  const oNhap = useRef<HTMLInputElement>(null);
  const an = manAn(loc.pathname);
  const mo = cheDo !== 'dong' && !an;
  const lon = cheDo === 'lon' && !an;

  const huy = useRef<AbortController | null>(null);
  const taiLieuDaDung = useRef('');
  const dangViet = ds.some((t) => t.ai && t.dang);

  const hoi = (cau: string, taiLieu?: TaiLieu) => {
    const c = cau.trim(); if (!c || dangViet) return;
    const id = Date.now() + Math.random();
    setNhap('');
    const kq = taiLieu ? { chinh: taiLieu, lienQuan: [] } : traCuu(c);
    if (!coAI || taiLieu) { setDs((d) => [...d, { ai: false, text: c }, { ai: true, kq, id }]); return; }

    const lichSu: TinNhan[] = ds.map((t) => (t.ai ? { ai: true, chu: t.chu ?? (t.kq?.chinh ? `${t.kq.chinh.tieuDe}. ${t.kq.chinh.traLoi}` : '') } : { ai: false, chu: t.text })).filter((t) => t.chu);
    const cauTruoc = [...lichSu].reverse().find((t) => !t.ai)?.chu;
    const chao = loiChao(c);
    if (chao) { setDs((d) => [...d, { ai: false, text: c }, { ai: true, kq: null, id, chu: chao }]); return; }
    setDs((d) => [...d, { ai: false, text: c }, { ai: true, kq, id, chu: '', dang: true }]);
    const sua = (moi: Partial<TinAI>) => setDs((d) => d.map((t) => (t.ai && t.id === id ? { ...t, ...moi } : t)));
    const phien = new AbortController(); huy.current = phien;
    (async () => {
      const tl = await chonTaiLieu(c, cauTruoc);
      if (!tl.length) return sua({ chu: NGOAI_PHAM_VI, kq: null, dang: false });
      taiLieuDaDung.current = (taiLieuDaDung.current + '\n' + tl.map((t) => t.tieuDe + '\n' + t.noiDung).join('\n')).slice(-30000);
      const chu = await hoiAI(c, lichSu, tl, (x) => sua({ chu: x }), phien.signal);
      if (chu === NGOAI_PHAM_VI) sua({ chu, kq: null, dang: false });
      else sua(dungConSo(chu, taiLieuDaDung.current) ? { chu, dang: false } : { chu: undefined, dang: false });
    })().catch(() => sua({ chu: undefined, dang: false, ban: true }));
  };
  const taoMoi = () => { huy.current?.abort(); taiLieuDaDung.current = ''; setDs([]); };
  /** Rời màn lớn: bỏ mục lịch sử đã thêm khi mở rộng, để nút Quay lại của trình duyệt vẫn đúng. */
  const roiManLon = (sang: 'nho' | 'dong') => { datCheDoChat(sang); if ((loc.state as { chat?: boolean } | null)?.chat) nav(-1); };
  const thuNho = () => (lon ? roiManLon('nho') : datCheDoChat('dong'));

  // Câu hỏi gửi kèm khi mở (từ ô tìm kiếm ở Trang chủ, link #/tro-ly?q=…)
  useEffect(() => { if (!cauCho) return; const c = layCauCho(); if (c) hoi(c); }, [cauCho]);
  // Mở rộng = thêm một mục lịch sử: bấm Quay lại trên điện thoại thì thu nhỏ chứ không rời trang
  useEffect(() => { if (lon && !(loc.state as { chat?: boolean } | null)?.chat) nav(loc.pathname + loc.search, { state: { chat: true } }); }, [lon]);
  useEffect(() => {
    const quayLai = () => { if (layCheDoChat() === 'lon') datCheDoChat('nho'); };
    window.addEventListener('popstate', quayLai);
    return () => window.removeEventListener('popstate', quayLai);
  }, []);
  useEffect(() => { document.body.style.overflow = lon ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [lon]);
  // Máy tính: mở ra là gõ được ngay. Điện thoại: không tự bật bàn phím.
  useEffect(() => { if (mo && window.matchMedia('(hover: hover)').matches) oNhap.current?.focus(); }, [mo, lon]);
  // Giữ câu vừa hỏi ở đầu khung, câu trả lời hiện dần bên dưới. Người dùng tự cuộn thì thôi không cuộn theo nữa.
  const tuCuon = useRef(true);
  useEffect(() => { tuCuon.current = true; }, [ds.length, mo]);
  useEffect(() => {
    const k = khungTin.current; if (!k || !mo || !tuCuon.current) return;
    const cau = k.querySelectorAll<HTMLElement>('[data-hoi]');
    k.scrollTo({ top: cau.length ? cau[cau.length - 1].offsetTop - 12 : 0, behavior: coAI ? 'auto' : 'smooth' });
  }, [ds, mo]);
  // Mở khung chat thì tải sẵn văn bản luật để câu đầu trả lời nhanh
  useEffect(() => { if (coAI && mo) taiLuat().catch(() => {}); }, [mo]);
  const nguoiCuon = () => { tuCuon.current = false; };

  if (an) return null;
  if (!mo) return (
    <button className={s.bongBong} onClick={() => moChat('nho')} aria-label="Mở trợ lý tra cứu">
      <span className={s.bongBongIcon}>
        <span className={s.bongBongNen} style={{ display: 'block' }}><img src={asset(TRONG_DONG)} alt="" /></span>
        <span className={s.bongBongHuy}><MessageCircle size={14} strokeWidth={2.6} /></span>
      </span>
      <span className={s.bongBongNhan} aria-hidden>Hỏi trợ lý</span>
    </button>
  );

  const gio = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const moLink = (e: MouseEvent, to: string) => { e.preventDefault(); datCheDoChat('dong'); nav(to, { replace: lon }); };
  return (
    <section className={`${s.khung} ${lon ? s.khungLon : s.khungNho}`} role="dialog" aria-modal={lon} aria-label={TEN} onKeyDown={(e) => { if (e.key === 'Escape') thuNho(); }}>
      <div className={s.head}>
        <img className={s.headPattern} src={asset(TRONG_DONG)} alt="" />
        <span className={s.headAvatar}><img src={asset(TRONG_DONG)} alt="" /></span>
        <span className={s.headText}><span className={s.headName}>{TEN}</span><span className={s.headStatus}><span className={s.online} />{coAI ? 'Trả lời bằng AI' : 'Tra cứu trong cẩm nang'}</span></span>
        <span className={s.headNut}>
          <button type="button" className={s.newBtn} onClick={taoMoi} aria-label="Cuộc trò chuyện mới" title="Cuộc trò chuyện mới"><SquarePen size={17} /></button>
          {lon ? (
            <>
              <button type="button" className={s.newBtn} onClick={thuNho} aria-label="Thu nhỏ" title="Thu nhỏ"><Minimize2 size={17} /></button>
              <button type="button" className={s.newBtn} onClick={() => roiManLon('dong')} aria-label="Tắt" title="Tắt"><X size={18} /></button>
            </>
          ) : (
            <>
              <button type="button" className={s.newBtn} onClick={() => datCheDoChat('lon')} aria-label="Mở rộng" title="Mở rộng"><Maximize2 size={17} /></button>
              <button type="button" className={s.newBtn} onClick={thuNho} aria-label="Thu nhỏ" title="Thu nhỏ"><Minus size={18} /></button>
            </>
          )}
        </span>
      </div>
      <div className={s.cuon} ref={khungTin} onWheel={nguoiCuon} onTouchMove={nguoiCuon}>
        <div className={s.messages} aria-live="polite" aria-busy={dangViet}>
          <p className={s.date}>Hôm nay, {gio}</p>
          <div className={s.ai}>
            <span className={s.aiAvatar}><IconChucNang loai="tro-ly" size={30} /></span>
            <div className={s.bubble}>
              <p>{CHAO}</p>
              <div className={s.suggestions}>{GOI_Y.map((g) => <button key={g} className={s.suggestion} onClick={() => hoi(g)}><span>{g}</span><ChevronRight size={16} /></button>)}</div>
            </div>
          </div>
          {ds.map((t, i) => t.ai ? <TraLoi key={t.id} tin={t} hoi={hoi} moLink={moLink} /> : <div key={i} className={s.user} data-hoi><div className={s.userBubble}>{t.text}</div></div>)}
        </div>
      </div>
      <form className={s.composer} onSubmit={(e) => { e.preventDefault(); hoi(nhap); }}>
        <div className={s.composerInner}>
          <div className={s.inputRow}>
            <input ref={oNhap} className={s.input} value={nhap} onChange={(e) => setNhap(e.target.value)} placeholder="Nhập câu hỏi về an toàn giao thông…" aria-label="Câu hỏi" maxLength={200} />
            <button className={s.send} type="submit" aria-label="Gửi" disabled={dangViet}><SendHorizontal size={20} /></button>
          </div>
          <p className={s.note}>{coAI ? 'AI có thể sai, hãy đối chiếu văn bản gốc. Đừng gửi thông tin cá nhân.' : 'Thông tin chỉ mang tính tham khảo, vui lòng đối chiếu văn bản gốc.'}</p>
        </div>
      </form>
    </section>
  );
}

/** Link cũ #/tro-ly (và ?q=…): về Trang chủ rồi mở khung chat lớn. */
export function MoTroLyTuLink() {
  const nav = useNavigate();
  const loc = useLocation();
  useEffect(() => { const q = new URLSearchParams(loc.search).get('q') ?? undefined; nav('/trang-chu', { replace: true }); setTimeout(() => moChat('lon', q), 50); }, []);
  return null;
}

function TraLoi({ tin, hoi, moLink }: { tin: TinAI; hoi: (c: string, t?: TaiLieu) => void; moLink: (e: MouseEvent, to: string) => void }) {
  const [danhGia, setDanhGia] = useState<'tot' | 'chua' | null>(null);
  const { kq, chu, dang, ban } = tin;
  const c = kq?.chinh;
  const congCu = (noiDung: string) => (
    <div className={s.tools}>
      <button className={s.tool} onClick={() => navigator.clipboard?.writeText(noiDung)} aria-label="Sao chép"><Copy size={16} /></button>
      <button className={`${s.tool} ${danhGia === 'tot' ? s.toolOn : ''}`} onClick={() => setDanhGia('tot')} aria-label="Hữu ích"><ThumbsUp size={16} /></button>
      <button className={`${s.tool} ${danhGia === 'chua' ? s.toolOn : ''}`} onClick={() => setDanhGia('chua')} aria-label="Chưa hữu ích"><ThumbsDown size={16} /></button>
    </div>
  );
  if (chu !== undefined) return (
    <div className={s.ai}>
      <span className={s.aiAvatar}><IconChucNang loai="tro-ly" size={30} /></span>
      <div className={s.bubble}>
        {chu ? <p className={s.answerText}>{chu}</p> : <span className={s.dangViet} role="status" aria-label="Trợ lý đang trả lời"><i /><i /><i /></span>}
        {!dang && c?.duongDan && <Link className={s.sourceLink} to={c.duongDan} onClick={(e) => moLink(e, c.duongDan!)}>Xem chi tiết trong cẩm nang →</Link>}
        {!dang && congCu(chu)}
      </div>
    </div>
  );
  return (
    <div className={s.ai}>
      <span className={s.aiAvatar}><IconChucNang loai="tro-ly" size={30} /></span>
      <div className={s.bubble}>
        {c ? (
          <>
            <p className={s.answerTitle}>{c.tieuDe}</p>
            <p className={s.answerText}>{c.traLoi}</p>
            {c.duongDan && <Link className={s.sourceLink} to={c.duongDan} onClick={(e) => moLink(e, c.duongDan!)}>Xem chi tiết trong cẩm nang →</Link>}
            {congCu(`${c.tieuDe}\n${c.traLoi}`)}
          </>
        ) : (
          <p>{ban ? 'Trợ lý AI đang bận hoặc đã hết lượt hôm nay, và mình chưa tìm thấy nội dung này trong cẩm nang. Bạn thử lại sau nhé.' : 'Mình chưa tìm thấy nội dung này trong cẩm nang. Bạn thử hỏi cách khác nhé.'}</p>
        )}
        {kq && kq.lienQuan.length > 0 && (
          <div className={s.suggestions}>
            <span className="muted text-12">{c ? 'Có thể em muốn xem thêm:' : 'Nội dung gần nhất:'}</span>
            {kq.lienQuan.slice(0, 3).map((x) => <button key={x.id} className={s.suggestion} onClick={() => hoi(x.tieuDe, x)}><span>{x.tieuDe}</span><ChevronRight size={16} /></button>)}
          </div>
        )}
      </div>
    </div>
  );
}
