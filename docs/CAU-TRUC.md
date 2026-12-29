# Cấu trúc dự án

```
atgt-web/
├─ README.md
├─ docs/                    tài liệu bàn giao
├─ content/                 NỘI DUNG – sửa ở đây, không cần sửa code
│  ├─ cau-hoi.json           50 câu hỏi của nhà trường (nguyên văn)
│  ├─ bien-bao.json          cẩm nang biển báo (BẢN NHÁP chờ duyệt)
│  ├─ hanh-vi.json           cẩm nang tra cứu hành vi: 134 hành vi, mức phạt, căn cứ
│  ├─ lien-ket-cam-nang.json câu hỏi ↔ mục cẩm nang (nút "Xem trong cẩm nang")
│  └─ trang-web.json         tên dự án, đơn vị, tác giả, địa chỉ (chân trang)
├─ public/images/           ảnh: logo, họa tiết header, ảnh hero, hình mũ bảo hiểm
├─ src/
│  ├─ styles/tokens.css      biến màu, bo góc, khoảng cách, 9 cỡ chữ (trùng biến Figma)
│  ├─ styles/base.css        kiểu nền, khung trang co giãn điện thoại / máy tính
│  ├─ components/            component dùng chung (xem bảng dưới)
│  ├─ screens/               các màn hình
│  ├─ logic/                 tính điểm, chọn câu hỏi, hồ sơ, trợ lý tra cứu, phòng thi, âm thanh (amThanh.ts)
│  ├─ data/index.ts          đọc nội dung từ content/
│  └─ config/firebase.ts     ẩn/hiện thông tin đơn vị
├─ worker/                  mã máy chủ Cloudflare: trợ lý AI, phòng thi
└─ wrangler.jsonc           cấu hình máy chủ phòng thi
```

## Component trong code ↔ component trong Figma (trang Components)

| Figma | Code | File |
| --- | --- | --- |
| Header trang | `Header` | components/layout/Header.tsx |
| Tab điều hướng | `TabDieuHuong` | components/layout/Header.tsx |
| Chân trang | `Footer` | components/layout/Footer.tsx |
| Nút (Chính / Viền / Tối / Vô hiệu) | `Nut`, `NutLink` | components/ui/index.tsx |
| Ô nhập liệu, Ô tìm kiếm có nhãn | `ONhap` | components/ui/index.tsx |
| Thanh tìm kiếm | `ThanhTimKiem` | components/ui/index.tsx |
| Thẻ chọn đối tượng | `ChonLoai` (chung), `ChonVaiTro` | components/ui/index.tsx |
| Chip lựa chọn | `ChipLuaChon` | components/ui/index.tsx |
| Chip lọc | `ChipLoc` | components/ui/index.tsx |
| Tab phân đoạn | `TabPhanDoan` | components/ui/index.tsx |
| Tiêu đề mục, Tiêu đề trang | `TieuDeMuc` | components/ui/index.tsx |
| Tiêu đề màn | `TieuDeMan` | components/ui/index.tsx |
| Thông báo phạm vi | `ThongBao` | components/ui/index.tsx |
| Khối nội dung | `KhoiNoiDung` | components/ui/index.tsx |
| Đồng hồ đếm ngược, Ô điểm, Ô tiến độ, Thanh tiến độ | `TrangThaiQuiz` | components/quiz/index.tsx |
| Thẻ câu hỏi | `TheCauHoi` | components/quiz/index.tsx |
| Ô đáp án (Mặc định / Đã chọn / Đúng / Sai / Mờ) | `DanhSachDapAn` | components/quiz/index.tsx |
| Thẻ giải thích | `TheGiaiThich` | components/quiz/index.tsx |
| Thẻ chức năng | `TheChucNang` | components/camnang/index.tsx |
| Ô nhóm biển báo | `ONhomBien` | components/camnang/index.tsx |
| Thẻ biển báo | `TheBienBao` | components/camnang/index.tsx |
| Ô chủ đề | `OChuDe` | components/camnang/index.tsx |
| Hàng hành vi | `HangHanhVi`, `DanhSachHanhVi` | components/camnang/index.tsx |
| Hình biển báo | `HinhBienBao` (vẽ SVG) | components/camnang/HinhBienBao.tsx |
| Thẻ kết quả tự học (vòng tròn số câu đúng, tổng điểm, xếp loại) | `TheKetQua` | components/quiz/index.tsx |
| Icon chức năng (Luyện tập / Thi đấu / Cẩm nang / Trợ lý) | `IconChucNang` (chuỗi SVG dùng chung với Figma) | components/camnang/IconChucNang.tsx |
| Hàng câu sai | `HangCauSai` | components/phong/index.tsx |
| **Phòng thi · thiết kế mới** (nền tối) | `SanKhau` (nền + header tối) | components/phong/san.tsx + san.module.css |
| Ô đáp án · phòng thi (Mặc định / Đã chọn / Đúng / Sai / Mờ) | `DapAnPhong` | components/phong/san.tsx |
| Chip người chơi (Mới vào = Không / Có) | `DanhSachChip`, `AnhDaiDien` | components/phong/san.tsx |
| Hàng xếp hạng · phòng thi (Của em = Không / Có) | `HangXepHang` | components/phong/san.tsx |
| Vé mã phòng, đồng hồ vòng tròn, điểm cộng, bục vinh danh, pháo giấy | `VeMaPhong`, `DongHoVong`, `DiemCong`, `BucVinhDanh`, `PhaoGiay` | components/phong/san.tsx |
| Thẻ mở đầu, thẻ chọn bộ đề mới, ô mã 6 số | `TheMoDau`, `ChonBoDe`, `TabThiDau`, `OMaPhong` | components/phong/san.tsx |
| Hộp thoại xác nhận (thoát phòng), nút loa bật/tắt âm thanh, nút Thoát | `HopThoai`, `NutAmThanh`, `NutThoat` | components/ui/index.tsx |
| Đầu khung trợ lý, Bong bóng, Gợi ý câu hỏi, Ô soạn câu hỏi | trong `TroLy` | screens/TroLy.tsx + components/troly/troly.module.css |

## Màn hình

| Màn (Figma, Page 1) | Đường dẫn | File |
| --- | --- | --- |
| Thông tin cá nhân · HS THCS / HS THPT / Giáo viên | `#/thong-tin` | screens/ThongTinCaNhan.tsx |
| Trang chủ | `#/trang-chu` | screens/TrangChu.tsx |
| Phòng chờ luyện tập → Quiz · Tự học (chưa trả lời / đã trả lời) | `#/luyen-tap` | screens/LuyenTap.tsx |
| Kết quả · Cá nhân | `#/ket-qua-ca-nhan` | screens/KetQuaCaNhan.tsx |
| Tạo phòng (giáo viên và học sinh) | `#/tao-phong` | screens/TaoPhong.tsx |
| Học sinh · Vào phòng · mới (nhập mã / mở từ QR) | `#/vao-phong/123456` | screens/VaoPhong.tsx |
| Phòng chờ · Giáo viên / Học sinh · mới, Thi đấu · Đang trả lời / Hiện đáp án · mới, Kết quả phòng thi · Vinh danh · mới | `#/phong/123456` | screens/Phong.tsx |
| Cẩm nang – Tra cứu biển báo, Chi tiết biển báo | `#/cam-nang/bien-bao`, `#/cam-nang/bien-bao/P.102` | screens/CamNangBienBao.tsx |
| Cẩm nang – Tra cứu hành vi, Chi tiết hành vi | `#/cam-nang/hanh-vi`, `#/cam-nang/hanh-vi/xm-den-tin-hieu` | screens/CamNangHanhVi.tsx |
| Bong bóng chat trợ lý (bong bóng · khung nhỏ · mở rộng) | hiện ở Trang chủ và Cẩm nang; `#/tro-ly` mở thẳng màn lớn | screens/TroLy.tsx, trạng thái ở logic/khungChat.ts, gọi AI ở logic/troLyAI.ts, tìm khoản luật ở logic/vanBan.ts (dữ liệu content/van-ban/), máy chủ AI ở worker/tro-ly-ai.js |

## Co giãn màn hình

- **Điện thoại** (thiết kế gốc iPhone 16, 393px): 1 cột, thanh tab dưới header.
- **Từ 1024px (máy tính)**: tab điều hướng chuyển lên header; thẻ chức năng 4 cột; đáp án quiz lưới 2×2; cẩm nang biển báo 2 cột; nội dung tối đa 1120px, nội dung đọc tối đa 760px.
