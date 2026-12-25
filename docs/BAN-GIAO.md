# Bàn giao

## Những gì được bàn giao

| Phần | Ở đâu |
| --- | --- |
| Mã nguồn web | Thư mục này (`atgt-web/`) |
| Thiết kế, component, prototype | File Figma `oacwDRll6JHJ36fgo7FYjp`: trang **Page 1** (màn hình + prototype) và **Components** (38 + 6 component, biến màu, biến kích thước, 25 kiểu chữ) |
| Nội dung | `content/*.json` – xem docs/NOI-DUNG.md |
| Ảnh | `public/images/` |
| Bản nháp cẩm nang biển báo | Tài liệu "Cẩm nang biển báo giao thông (bản nháp)" trên Claude |

## Bên nhận cần làm trước khi đưa lên mạng

1. **Tạo Firebase** theo docs/FIREBASE.md (miễn phí). Chưa có Firebase thì phòng thi chỉ chạy thử trên một trình duyệt.
2. **Xin ý kiến các tác giả** về việc công khai số điện thoại ở chân trang (`content/trang-web.json`).
3. **Duyệt cẩm nang biển báo**: nội dung là bản nháp theo QCVN 41:2024/BGTVT. Hình biển là hình vẽ minh họa, chưa đúng chuẩn. Đã có đủ 5 nhóm (105 biển chọn lọc); cần kiểm tra tên, ý nghĩa và phần lưu ý cho học sinh của từng biển. Lưu ý có bản dự thảo QCVN 41:2026/BXD; khi ban hành cần cập nhật.
4. **Rà cẩm nang hành vi**: mức phạt theo Nghị định 168/2024/NĐ-CP và Nghị định 238/2026/NĐ-CP, cập nhật ngày 25/12/2026. Khi có văn bản sửa đổi mới cần sửa `content/hanh-vi.json` (xem docs/NOI-DUNG.md).
5. **Tên miền** `atgt.hvcsnd.edu.vn`: cần bộ phận kỹ thuật của Học viện thêm bản ghi DNS.
6. **Câu 18** trong bộ câu hỏi có cách diễn đạt khác Luật Trật tự, an toàn giao thông đường bộ 2024. Nhà trường đã chọn giữ nguyên; nên rà lại khi cập nhật bộ đề.

## Kiểm tra đã làm

- `npm test`: 17 bài kiểm tra (tính điểm, chọn câu, không ra chung câu 30 và 49, trợ lý tra cứu, liên kết cẩm nang, dữ liệu và tìm kiếm hành vi, hình vẽ cho mọi biển báo).
- Chạy thử tự động trên khung iPhone 16: nhập thông tin, trang chủ, tự học 20 câu, kết quả, cẩm nang, trợ lý, tạo phòng; một phòng với 1 giáo viên + 2 học sinh đi hết 20 câu (có câu hết giờ). Không có lỗi.
- Chụp màn máy tính 1280px.

## Cách làm việc tiếp

- Sửa nội dung: chỉ sửa `content/`, không cần biết lập trình.
- Sửa giao diện: sửa component trong Figma trước, rồi sửa component cùng tên trong `src/components/` (bảng đối chiếu ở docs/CAU-TRUC.md). Màu và cỡ chữ đổi ở `src/styles/tokens.css`, giữ trùng tên biến Figma.
- Đổi cách tính điểm: `CAU_HINH` trong `src/logic/tinhDiem.ts`, rồi chạy `npm test`.
