/* Màn: Trợ lý tra cứu (Figma 29:19). Không dùng AI: tìm trong tài liệu của nhà trường và cẩm nang hành vi (Nghị định 168), trả lời kèm nguồn. */
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Copy, FileText, SendHorizontal, SquarePen, ThumbsDown, ThumbsUp } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { ThongBao } from '../components/ui';
import s from '../components/troly/troly.module.css';
import { IconChucNang } from '../components/camnang';
import { asset } from '../data';
import { GOI_Y, traCuu, type KetQuaTraCuu, type TaiLieu } from '../logic/traCuu';

type Tin = { ai: false; text: string } | { ai: true; kq: KetQuaTraCuu | null; id: number };

const CHAO = 'Xin chào! Mình giúp em tra cứu nhanh trong cẩm nang biển báo, hành vi vi phạm và bộ 50 câu hỏi của nhà trường. Em muốn tìm hiểu điều gì?';

export function TroLy() {
  const [q] = useSearchParams();
  const [ds, setDs] = useState<Tin[]>([]);
  const [nhap, setNhap] = useState('');
  const cuoi = useRef<HTMLDivElement>(null);
  const daChay = useRef(false);
  const hoi = (cau: string, taiLieu?: TaiLieu) => {
    const c = cau.trim(); if (!c) return;
    const kq = taiLieu ? { chinh: taiLieu, lienQuan: [] } : traCuu(c);
    setDs((d) => [...d, { ai: false, text: c }, { ai: true, kq, id: Date.now() + Math.random() }]);
    setNhap('');
  };
  useEffect(() => { const c = q.get('q'); if (c && !daChay.current) { daChay.current = true; hoi(c); } }, [q]);
  useEffect(() => { cuoi.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [ds]);
  const gio = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  return (
    <>
      <Header coTab />
      <div className={s.wrap}>
        <div className={s.head}>
          <img className={s.headPattern} src={asset('images/brand/hoa-tiet-trong-dong.png')} alt="" />
          <IconChucNang loai="tro-ly" size={46} />
          <span className={s.headText}><span className={s.headName}>Trợ lý tra cứu giao thông</span><span className={s.headStatus}><span className={s.online} />Tra cứu trong cẩm nang của web</span></span>
          <button className={s.newBtn} onClick={() => setDs([])} aria-label="Cuộc trò chuyện mới"><SquarePen size={18} /></button>
        </div>
        <div className={s.messages} aria-live="polite">
          <ThongBao>Trợ lý chỉ trả lời trong phạm vi cẩm nang và bộ câu hỏi trên web. Câu trả lời trích nguyên văn, kèm nguồn.</ThongBao>
          <p className={s.date}>Hôm nay, {gio}</p>
          <div className={s.ai}>
            <span className={s.aiAvatar}><IconChucNang loai="tro-ly" size={30} /></span>
            <div className={s.bubble}>
              <p>{CHAO}</p>
              <div className={s.suggestions}>{GOI_Y.map((g) => <button key={g} className={s.suggestion} onClick={() => hoi(g)}><span>{g}</span><ChevronRight size={16} /></button>)}</div>
            </div>
          </div>
          {ds.map((t, i) => t.ai ? <TraLoi key={t.id} kq={t.kq} hoi={hoi} /> : <div key={i} className={s.user}><div className={s.userBubble}>{t.text}</div></div>)}
          <div ref={cuoi} />
        </div>
        <form className={s.composer} onSubmit={(e) => { e.preventDefault(); hoi(nhap); }}>
          <div className={s.composerInner}>
            <div className={s.inputRow}>
              <input className={s.input} value={nhap} onChange={(e) => setNhap(e.target.value)} placeholder="Nhập câu hỏi về an toàn giao thông…" aria-label="Câu hỏi" maxLength={200} />
              <button className={s.send} type="submit" aria-label="Gửi"><SendHorizontal size={20} /></button>
            </div>
            <p className={s.note}>Thông tin chỉ mang tính tham khảo, vui lòng đối chiếu văn bản gốc.</p>
          </div>
        </form>
      </div>
    </>
  );
}

function TraLoi({ kq, hoi }: { kq: KetQuaTraCuu | null; hoi: (c: string, t?: TaiLieu) => void }) {
  const [danhGia, setDanhGia] = useState<'tot' | 'chua' | null>(null);
  const c = kq?.chinh;
  return (
    <div className={s.ai}>
      <span className={s.aiAvatar}><IconChucNang loai="tro-ly" size={30} /></span>
      <div className={s.bubble}>
        {c ? (
          <>
            <p className={s.answerTitle}>{c.tieuDe}</p>
            <p className={s.answerText}>{c.traLoi}</p>
            <div className={s.source}><FileText size={16} /><span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}><span className={s.sourceLabel}>NGUỒN</span><span className={s.sourceText}>{c.nguon}</span></span>{c.duongDan && <Link className={s.sourceLink} to={c.duongDan}>Mở</Link>}</div>
            <div className={s.tools}>
              <button className={s.tool} onClick={() => navigator.clipboard?.writeText(`${c.tieuDe}\n${c.traLoi}\n(${c.nguon})`)} aria-label="Sao chép"><Copy size={16} /></button>
              <button className={`${s.tool} ${danhGia === 'tot' ? s.toolOn : ''}`} onClick={() => setDanhGia('tot')} aria-label="Hữu ích"><ThumbsUp size={16} /></button>
              <button className={`${s.tool} ${danhGia === 'chua' ? s.toolOn : ''}`} onClick={() => setDanhGia('chua')} aria-label="Chưa hữu ích"><ThumbsDown size={16} /></button>
            </div>
          </>
        ) : (
          <p>Mình chưa tìm thấy nội dung này trong cẩm nang và bộ câu hỏi. Em thử hỏi cách khác, hoặc hỏi thầy cô nhé.</p>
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
