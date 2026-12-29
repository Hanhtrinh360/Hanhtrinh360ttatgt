import { describe, expect, it } from 'vitest';
import { CAU_HINH, diemMotCau, tongKet, xepHang } from './tinhDiem';
import { cauCuaPhong, chiaDeuDapAn, chonCauHoi } from './chonCauHoi';
import { anThongTin, boNhacNguon, chonTaiLieu, chuanDiaChi, dungConSo, giuLai, gonChu, loiChao, NGOAI_PHAM_VI } from './troLyAI';
import { taiLuat, timLuat } from './vanBan';
import { traCuu } from './traCuu';
import { cauHoi, hanhVi, hanhViMeta, lienKetCamNang, nhanMucPhat } from '../data';
import { timHanhViTheoTu } from '../screens/CamNangHanhVi';

describe('tính điểm', () => {
  it('ví dụ đã thống nhất với câu 30 giây', () => {
    expect(diemMotCau(true, 3, 30)).toBe(97);
    expect(diemMotCau(true, 15, 30)).toBe(85);
    expect(diemMotCau(true, 29, 30)).toBe(71);
    expect(diemMotCau(false, 5, 30)).toBe(0);
    expect(diemMotCau(true, 30, 30)).toBe(0);
  });
  it('câu 20 giây và chế độ tự học', () => {
    expect(diemMotCau(true, 0, 20)).toBe(100);
    expect(diemMotCau(true, 10, 20)).toBe(85);
    expect(diemMotCau(true, 19, 20, 'tuhoc')).toBe(100);
  });
  it('tổng kết 18/20', () => {
    const ds = Array.from({ length: 20 }, (_, i) => ({ soCau: i + 1, chon: 'A', dung: i !== 4 && i !== 9, giayDaDung: 10, giayCuaCau: 20 }));
    const k = tongKet(ds, 'tuhoc');
    expect(k.tongDiem).toBe(1800);
    expect(k.diemThang10).toBe(9);
    expect(k.xepLoai).toBe('Người tham gia giao thông gương mẫu');
    expect(k.cauSai.map((c) => c.soCau)).toEqual([5, 10]);
  });
  it('xếp hạng: bằng điểm thì nhanh hơn đứng trên', () => {
    const r = xepHang([{ ten: 'A', tongDiem: 1500, tongThoiGian: 200 }, { ten: 'B', tongDiem: 1600, tongThoiGian: 300 }, { ten: 'C', tongDiem: 1500, tongThoiGian: 150 }]);
    expect(r.map((x) => x.ten).join('')).toBe('BCA');
  });
});

describe('dữ liệu và chọn câu hỏi', () => {
  it('đủ 50 câu, mỗi câu 4 phương án và có đáp án', () => {
    expect(cauHoi).toHaveLength(50);
    for (const c of cauHoi) { expect(Object.keys(c.phuongAn)).toEqual(['A', 'B', 'C', 'D']); expect(c.giaiThich.length).toBeGreaterThan(5); }
  });
  it('THCS = đủ câu 1–20, thứ tự ngẫu nhiên', () => {
    const a = chonCauHoi('THCS');
    expect([...a].sort((x, y) => x - y)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    const khac = Array.from({ length: 5 }, () => chonCauHoi('THCS').join()).some((x) => x !== a.join());
    expect(khac).toBe(true);
  });
  it('THPT = 20 câu trong 21–50, không có cả 30 và 49', () => {
    for (let k = 0; k < 200; k++) {
      const ds = chonCauHoi('THPT');
      expect(ds).toHaveLength(20);
      expect(ds.every((s) => s >= 21 && s <= 50)).toBe(true);
      expect(ds.includes(30) && ds.includes(49)).toBe(false);
    }
  });
  it('cả 50 câu = 20 câu không trùng', () => { const ds = chonCauHoi('TAT_CA'); expect(new Set(ds).size).toBe(20); });
  it('luyện tập: đáp án đúng chia đều A/B/C/D, chữ của phương án không đổi', () => {
    for (const bo of ['THCS', 'THPT', 'TAT_CA'] as const) for (let k = 0; k < 200; k++) {
      const ds = chiaDeuDapAn(chonCauHoi(bo));
      const dem = { A: 0, B: 0, C: 0, D: 0 };
      for (const c of ds) {
        const goc = cauHoi.find((x) => x.so === c.so)!;
        dem[c.dapAn]++;
        expect(c.phuongAn[c.dapAn]).toBe(goc.phuongAn[goc.dapAn]);
        expect(Object.values(c.phuongAn).sort()).toEqual(Object.values(goc.phuongAn).sort());
        if (goc.hinh) expect(c.phuongAn).toEqual(goc.phuongAn);
      }
      expect(dem).toEqual({ A: 5, B: 5, C: 5, D: 5 });
    }
  });
  it('phòng thi: chia đều A/B/C/D, mọi máy cùng mã phòng thấy giống nhau', () => {
    const chuoi = new Set<string>();
    for (let k = 0; k < 200; k++) {
      const ma = String(100000 + k * 4321), ds = chonCauHoi('THPT');
      const may1 = cauCuaPhong(ma, ds), may2 = cauCuaPhong(ma, [...ds]);
      expect(may1).toEqual(may2);
      const dem = { A: 0, B: 0, C: 0, D: 0 };
      may1.forEach((c) => { dem[c.dapAn]++; });
      expect(dem).toEqual({ A: 5, B: 5, C: 5, D: 5 });
      chuoi.add(may1.map((c) => c.dapAn).join(''));
    }
    expect(chuoi.size).toBeGreaterThan(190);
  });
  it('liên kết cẩm nang trỏ tới mục có thật', () => {
    const ds = cauHoi.map((c) => lienKetCamNang(c.so)).filter(Boolean);
    expect(ds.length).toBeGreaterThanOrEqual(35);
    for (const lk of ds) expect(lk!.duongDan).toMatch(/^\/cam-nang\/(bien-bao|hanh-vi)\//);
    expect(lienKetCamNang(39)?.duongDan).toBe('/cam-nang/bien-bao/P.102');
  });
});

describe('trợ lý tra cứu', () => {
  it('tìm đúng chủ đề', () => {
    expect(traCuu('Trời mưa đường trơn nên làm gì?').chinh?.id).toMatch(/^cau-(7|41)$/);
    expect(traCuu('Bao nhiêu tuổi được đi xe gắn máy?').chinh?.id).toMatch(/^cau-2[12]$/);
    expect(traCuu('Biển P.102 nghĩa là gì?').chinh?.id).toBe('bb-P.102');
    expect(traCuu('Biển đường dành cho người đi bộ').chinh?.id).toBe('bb-R.305');
    expect(traCuu('Biển nơi đỗ xe').chinh?.id).toBe('bb-I.408');
    expect(traCuu('Biển phụ ghi 6h - 8h nghĩa là gì').chinh?.id).toBe('bb-S.508a');
    expect(traCuu('Thấy người bị nạn phải làm gì?').chinh?.id).toMatch(/^cau-(9|28|46)$/);
    expect(traCuu('đang lái xe có điện thoại gọi đến').chinh?.id).toMatch(/^(hv-xm-dien-thoai|cau-24)$/);
  });
  it('câu ngoài phạm vi thì không trả lời bừa', () => {
    expect(traCuu('Cuối tuần này Hà Nội có mưa không?').chinh).toBeNull();
    expect(traCuu('giá xăng hôm nay').chinh).toBeNull();
    expect(traCuu('Messi đá cho đội nào').chinh).toBeNull();
  });
});

describe('cẩm nang tra cứu hành vi', () => {
  it('dữ liệu hợp lệ', () => {
    const chuDe = new Set(hanhViMeta.chuDe.map((c) => c.ma));
    const ids = new Set<string>();
    for (const h of hanhVi) {
      expect(ids.has(h.id)).toBe(false); ids.add(h.id);
      expect(chuDe.has(h.chuDe)).toBe(true);
      expect(h.phat || h.hinhThuc).toBeTruthy();
      if (h.phat) expect(h.phat.tu).toBeLessThanOrEqual(h.phat.den);
      expect(h.canCu).toMatch(/^Điều \d+/);
      expect(h.quyDinh.length).toBeGreaterThan(10);
    }
    expect(hanhVi.filter((h) => h.doiTuong === 'xe-may' && h.phoBien).length).toBeGreaterThanOrEqual(3);
  });
  it('mức phạt theo thiết kế', () => {
    const den = hanhVi.find((h) => h.id === 'xm-den-tin-hieu')!;
    expect(nhanMucPhat(den)).toBe('4.000.000 – 6.000.000 đ');
    expect(den.canCu).toBe('Điều 7, khoản 7, điểm c');
    expect(nhanMucPhat(hanhVi.find((h) => h.id === 'xm-mu')!)).toBe('400.000 – 600.000 đ');
  });
  it('tìm kiếm có dấu không nhầm "đỏ" với "độ"', () => {
    expect(timHanhViTheoTu('đèn đỏ', 'xe-may')[0].id).toBe('xm-den-tin-hieu');
    expect(timHanhViTheoTu('den do', 'o-to')[0].doiTuong).toBe('o-to');
    expect(timHanhViTheoTu('chưa đủ tuổi', 'xe-may')[0].id).toBe('xm-duoi-14-16');
  });
  it('trợ lý trả lời mức phạt', () => {
    expect(traCuu('Vượt đèn đỏ bằng xe máy bị phạt bao nhiêu?').chinh?.id).toBe('hv-xm-den-tin-hieu');
    expect(traCuu('đi xe đạp vượt đèn đỏ').chinh?.id).toBe('hv-xd-den-do');
    expect(traCuu('15 tuổi đi xe máy có bị phạt không').chinh?.id).toBe('hv-xm-duoi-14-16');
    expect(traCuu('uống rượu lái ô tô').chinh?.id).toMatch(/^hv-ot-con-/);
  });
});

describe('trợ lý AI', () => {
  it('chưa điền địa chỉ thì tắt AI; địa chỉ được sửa cho gọn', () => {
    expect(chuanDiaChi('')).toBe('');
    expect(chuanDiaChi(' tro-ly.abc.workers.dev/ ')).toBe('https://tro-ly.abc.workers.dev');
  });
  const ma = async (c: string, truoc?: string) => (await chonTaiLieu(c, truoc)).map((t) => t.tieuDe).join(' | ');
  it('tìm đúng khoản luật trong văn bản', async () => {
    const cm = await taiLuat();
    const dung: [string, string][] = [
      ['Vượt đèn đỏ bằng xe máy phạt bao nhiêu', '168/2024/NĐ-CP-7-7'], ['ô tô vượt đèn đỏ bị phạt bao nhiêu', '168/2024/NĐ-CP-6-9'],
      ['không có bằng lái xe máy bị phạt bao nhiêu', '168/2024/NĐ-CP-18-'], ['giấy phép lái xe có bao nhiêu điểm', '36/2024/QH15-58-1'],
      ['bao nhiêu tuổi được lái xe gắn máy', '36/2024/QH15-59-1'], ['xe ưu tiên gồm những xe nào', '36/2024/QH15-27-'],
      ['hành lang an toàn đường bộ là gì', '35/2024/QH15-'], ['khoản 7 điều 7 nghị định 168', '168/2024/NĐ-CP-7-7'], ['trời mưa đường trơn nên làm gì', '36/2024/QH15-12-3'],
      ['đổ rác ra đường bị phạt bao nhiêu', '336/2025/NĐ-CP-5-2'], ['tự ý đào đường vỉa hè phạt bao nhiêu', '336/2025/NĐ-CP-9-5'], ['taxi không bật đồng hồ tính tiền bị phạt bao nhiêu', '336/2025/NĐ-CP-11-2'], ['cho thuê xe tự lái cho người không có giấy phép lái xe', '336/2025/NĐ-CP-15-3'],
      ['xe chở học sinh phải sơn màu gì', '151/2024/NĐ-CP-30-1'], ['xe đưa đón học sinh phải sơn màu gì', '151/2024/NĐ-CP-30-1'], ['xe buýt trường học màu gì', '151/2024/NĐ-CP-30-1'], ['học sinh tiểu học được học gì về an toàn giao thông', '151/2024/NĐ-CP-4-2'], ['nhà trường có trách nhiệm gì khi học sinh đi xe gắn máy', '151/2024/NĐ-CP-6-4'], ['người nước ngoài lái xe du lịch vào Việt Nam cần giấy tờ gì', '151/2024/NĐ-CP-'], ['điều 25a nghị định 151', '151/2024/NĐ-CP-25a-']
    ];
    for (const [c, id] of dung) expect(timLuat(cm, c).some((x) => x.id.startsWith(id)), c).toBe(true);
    const den = timLuat(cm, 'Vượt đèn đỏ bằng xe máy phạt bao nhiêu')[0];
    expect(den.noiDung).toMatch(/4\.000\.000 đồng đến 6\.000\.000 đồng/); expect(den.noiDung).toContain('Bị trừ 4 điểm');
  });
  it('dùng văn bản đã gộp sửa đổi 2025, 2026', async () => {
    const cm = await taiLuat();
    const co = (c: string, id: string, chu: RegExp) => { const x = timLuat(cm, c).find((t) => t.id.startsWith(id)); expect(x?.noiDung ?? '', c).toMatch(chu); };
    co('không dùng ghế trẻ em trên ô tô bị phạt thế nào', '168/2024/NĐ-CP-6-1a', /Phạt cảnh cáo/);
    co('chở trẻ em trên ô tô cần gì', '36/2024/QH15-10-3', /trừ xe ô tô kinh doanh vận tải hành khách/);
    co('xe ghép thu tiền chở khách bị phạt bao nhiêu', '168/2024/NĐ-CP-20-8a', /12\.000\.000 đồng.*Bị trừ 6 điểm/s);
    co('lái xe liên tục tối đa mấy giờ', '36/2024/QH15-64-1', /04 giờ/);
    const ds = [...new Set(cm.dv.map((d) => d.vb.soHieu))]; expect(ds.sort()).toEqual(['151/2024/NĐ-CP', '168/2024/NĐ-CP', '336/2025/NĐ-CP', '35/2024/QH15', '36/2024/QH15']);
    const id = cm.dv.map((d) => [d.vb.soHieu, d.dieu, d.khoan, d.diem].join('-')); expect(new Set(id).size).toBe(id.length); // không điều khoản nào bị lặp
  });
  it('nồng độ cồn mức cao nhất có kèm thời hạn tước giấy phép lái xe', async () => {
    const t = (await chonTaiLieu('uống bia lái xe máy phạt bao nhiêu')).map((x) => x.noiDung).join('\n');
    expect(t).toMatch(/vượt quá 80 miligam.*\[Bị tước quyền sử dụng giấy phép lái xe từ 22 đến 24 tháng\]/);
    expect(gonChu('Chào bạn, mức phạt là')).toBe('Mức phạt là');
  });

  it('không nhắc "tài liệu bạn đưa" trong câu trả lời', () => {
    const cap: [string, string][] = [
      ['Dựa trên tài liệu bạn cung cấp, mức phạt là 400.000 đồng.', 'Mức phạt là 400.000 đồng.'],
      ['Dựa vào các tài liệu mà bạn đã đưa cho mình thì mức phạt là 400.000 đồng.', 'Mức phạt là 400.000 đồng.'],
      ['Theo thông tin được cung cấp: bạn phải đủ 16 tuổi.', 'Bạn phải đủ 16 tuổi.'],
      ['Căn cứ vào các quy định trong tài liệu bạn gửi, xe phải sơn màu vàng.', 'Xe phải sơn màu vàng.'],
      ['Phải đủ 16 tuổi. Theo tài liệu, xe mô tô cần đủ 18 tuổi.', 'Phải đủ 16 tuổi. Xe mô tô cần đủ 18 tuổi.'],
      ['Tài liệu bạn cung cấp không nêu mức phạt cho xe đạp.', 'Mình chưa có thông tin về mức phạt cho xe đạp.'],
      ['Bạn không cần bằng lái (theo Cẩm nang [1]).', 'Bạn không cần bằng lái.'],
      ['Trừ 4 điểm (Nghị định 168/2024/NĐ-CP, Điều 7, khoản 7, điểm c; Cẩm nang: Không chấp hành hiệu lệnh (Xe mô tô)).', 'Trừ 4 điểm (Nghị định 168/2024/NĐ-CP, Điều 7, khoản 7, điểm c).']
    ];
    for (const [a, b] of cap) expect(gonChu(a)).toBe(b);
    for (const c of [NGOAI_PHAM_VI, loiChao('bạn là ai')!, loiChao('chào bạn')!]) expect(c).not.toMatch(/tài liệu|văn bản|trên trang này/);
    // Chữ "tài liệu", "thông tin" trong câu luật vẫn giữ nguyên.
    for (const c of ['Sử dụng giấy tờ, tài liệu giả bị phạt tiền.', 'Theo quy định tại Điều 7, mức phạt là 400.000 đồng.', 'Người gây tai nạn phải cung cấp thông tin cho công an.', 'Theo Nghị định 168/2024/NĐ-CP, bạn bị trừ 4 điểm.', 'Theo quy định xe mô tô được đưa vào bến.', 'Trong trường hợp này, bạn phải gọi 115.']) expect(boNhacNguon(c)).toBe(c);
    expect(giuLai('Mức phạt là 400.000 đồng. Dựa trên tài liệu bạn')).toBe('Mức phạt là 400.000 đồng.');
  });
  it('hỏi có cần bằng lái thì gửi kèm quy định về hạng giấy phép', async () => {
    for (const c of ['xe máy điện có cần bằng lái không', 'xe 50cc có cần giấy phép lái xe không', 'đi xe máy cần bằng gì']) expect((await chonTaiLieu(c))[0].noiDung, c).toMatch(/PHẢI có giấy phép lái xe hạng A1/);
    expect((await chonTaiLieu('vượt đèn đỏ bằng xe máy phạt bao nhiêu'))[0].tieuDe).toMatch(/hành vi VI PHẠM/);
  });

  it('câu ngoài phạm vi thì không gửi cho AI', async () => {
    for (const c of ['cách nấu phở bò', 'Messi đá cho đội nào', 'viết code python', 'giải phương trình bậc hai', 'iphone giá bao nhiêu', 'Tổng thống Mỹ là ai', 'kể chuyện cười đi'])
      expect(await chonTaiLieu(c), c).toEqual([]);
    for (const c of ['Messi đá cho đội nào', 'cách nấu phở bò']) expect(await chonTaiLieu(c, 'Vượt đèn đỏ bằng xe máy bị phạt bao nhiêu?')).toEqual([]);
    expect((await chonTaiLieu('trừ mấy điểm?', 'Vượt đèn đỏ bằng xe máy bị phạt bao nhiêu?'))[0].noiDung).toContain('trừ 4 điểm');
  });
  it('câu hỏi nối tiếp lấy đúng loại xe; hỏi biển báo có cẩm nang; không gửi bộ câu hỏi của trường', async () => {
    expect(await ma('còn ô tô thì sao?', 'Vượt đèn đỏ bằng xe máy bị phạt bao nhiêu?')).toMatch(/Điều 6, khoản 9/);
    expect(await ma('Biển P.102 nghĩa là gì?')).toContain('P.102');
    expect((await chonTaiLieu('Vượt đèn đỏ bằng xe máy phạt bao nhiêu')).length).toBeLessThanOrEqual(6);
  });
  it('lời chào và khẩn cấp trả lời sẵn', () => {
    expect(loiChao('Chào bạn!')).toMatch(/luật giao thông/); expect(loiChao('mình đang bị tai nạn')).toContain('115');
    expect(loiChao('tai nạn giao thông thì phải làm gì')).toBeNull(); expect(loiChao('chào hỏi csgt thế nào')).toBeNull();
  });
  it('phát hiện mức phạt AI tự bịa', () => {
    const tl = 'Mức phạt: 4.000.000 – 6.000.000 đồng, trừ 4 điểm giấy phép lái xe.';
    expect(dungConSo('Em bị phạt từ 4.000.000 đến 6.000.000 đồng và trừ 4 điểm.', tl)).toBe(true);
    expect(dungConSo('Phạt từ 4 đến 6 triệu đồng.', tl)).toBe(true);
    expect(dungConSo('Phạt 800.000 đồng.', tl)).toBe(false);
    expect(dungConSo('Phạt 5 triệu đồng.', tl)).toBe(false);
    expect(dungConSo('Bị trừ 6 điểm.', tl)).toBe(false);
    expect(dungConSo('Theo khoản 7 Điều 7.', 'Điều 7, khoản 7')).toBe(true);
    expect(dungConSo('Theo Điều 9 luật này.', 'Điều 7, khoản 7')).toBe(false);
    expect(dungConSo('Em gọi 115 và đi chậm dưới 40 km/h nhé.', tl)).toBe(true);
  });
  it('ẩn số điện thoại, email; giữ nguyên số tiền và mã biển', () => {
    expect(anThongTin('gọi 0912 345 678 hoặc a.b@gmail.com')).toBe('gọi [đã ẩn] hoặc [đã ẩn]');
    expect(anThongTin('P.102 phạt 4.000.000 đồng, 168/2024')).toBe('P.102 phạt 4.000.000 đồng, 168/2024');
  });
  it('bỏ ký hiệu Markdown', () => { expect(gonChu('## A\n**b**\n* c')).toBe('A\nb\n• c'); });
});

describe('máy chủ phòng thi', () => {
  it('dùng cùng luật chơi và cách tính điểm với web', async () => {
    const ma = (await import('../../worker/phong-thi.js?raw')).default as string;
    const so = (ten: string) => Number(ma.match(new RegExp(`${ten}: (\\d+)`))![1]);
    expect([so('GIAY_MOI_CAU'), so('GIAY_HIEN_DAP_AN'), so('DIEM_DUNG'), so('DIEM_TOC_DO'), so('SO_CAU')])
      .toEqual([CAU_HINH.GIAY_MOI_CAU, CAU_HINH.GIAY_HIEN_DAP_AN, CAU_HINH.DIEM_DUNG, CAU_HINH.DIEM_TOC_DO, CAU_HINH.SO_CAU_MOI_LUOT]);
  });
});
