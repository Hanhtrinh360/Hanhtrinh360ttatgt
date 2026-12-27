import { describe, expect, it } from 'vitest';
import { diemMotCau, tongKet, xepHang } from './tinhDiem';
import { cauCuaPhong, chiaDeuDapAn, chonCauHoi } from './chonCauHoi';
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
