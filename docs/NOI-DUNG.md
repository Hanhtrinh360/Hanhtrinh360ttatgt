# Sửa nội dung

Mọi nội dung nằm trong thư mục `content/` (file JSON). Sửa xong, chạy `npm test` để kiểm tra, rồi `npm run build` (hoặc `npm run deploy`).

Lưu ý khi sửa JSON: giữ nguyên dấu ngoặc kép `"`, dấu phẩy giữa các mục, và lưu file với mã UTF-8.

## Câu hỏi – `content/cau-hoi.json`

Mỗi câu có dạng:

```json
{
 "so": 1,
 "cauHoi": "Khi đi bộ muốn sang đường, em nên làm gì?",
 "phuongAn": { "A": "…", "B": "…", "C": "…", "D": "…" },
 "dapAn": "B",
 "giaiThich": "Dừng, quan sát các hướng; …",
 "nhomTuoi": "12–15",
 "bo": "THCS",
 "hinh": null
}
```

- `bo`: `THCS` (câu dành cho HS THCS) hoặc `THPT`. Bộ THCS hiện có đúng 20 câu (1–20), mỗi lượt dùng cả 20 câu, thứ tự ngẫu nhiên. Bộ THPT có 30 câu, mỗi lượt lấy ngẫu nhiên 20.
- `hinh`: đường dẫn ảnh trong `public/` (ví dụ `/images/quiz/mu-bao-hiem.png`), hoặc `null`.
- Nội dung hiện tại là **nguyên văn bộ câu hỏi của nhà trường**. File này giữ thứ tự A–D gốc; màn Luyện tập và Phòng thi xếp lại vị trí lúc hiển thị (xem CHAM-DIEM.md). Cờ `khongDaoDapAn` hiện không dùng.
- Câu gần như trùng ý không ra chung một lượt: sửa danh sách `CAP_TRUNG_Y` trong `src/logic/chonCauHoi.ts` (hiện có cặp 30 và 49).

## Cẩm nang biển báo – `content/bien-bao.json` (BẢN NHÁP)

- Nội dung soạn theo QCVN 41:2024/BGTVT, **chưa được nhà trường duyệt**. Hiện có 105 biển thường gặp với học sinh: 29 biển cấm (P, DP), 32 biển nguy hiểm (W), 17 biển hiệu lệnh (R), 18 biển chỉ dẫn (I), 9 biển phụ (S). Đây là phần chọn lọc, không phải toàn bộ biển trong Quy chuẩn; danh mục đầy đủ ở Điều 22, 28, 32, 36, 41 của QCVN 41:2024/BGTVT. Thêm biển: thêm một mục vào `bienBao`, phần `hinh.kieu` là khung biển (`cam`, `het`, `nguy-hiem`, `hieu-lenh`, `het-hieu-lenh`, `dung-lai`, `chi-dan`, `uu-tien`, `bien-phu`…), `hinh.kyHieu` là hình vẽ bên trong (xem danh sách trong `src/components/camnang/HinhBienBao.tsx`). Bài kiểm tra `HinhBienBao.test.tsx` báo lỗi nếu ký hiệu chưa có hình.
- Mỗi biển gồm: `ma`, `nhom` (`P` cấm, `W` nguy hiểm, `R` hiệu lệnh, `I` chỉ dẫn, `S` biển phụ), `ten`, `nhanBiet`, `yNghia`, `luuY`, `hinh`.
- `hinh` mô tả hình vẽ minh họa (vẽ tự động bằng SVG). Khi có ảnh biển chuẩn, thêm ảnh vào `public/images/bien-bao/` và sửa `src/components/camnang/HinhBienBao.tsx` để hiện ảnh đó thay cho hình vẽ.
- Khi nhà trường duyệt xong, sửa `meta.trangThai` để bỏ chữ "BẢN NHÁP".

## Cẩm nang tra cứu hành vi – `content/hanh-vi.json`

- Soạn từ **Nghị định 168/2024/NĐ-CP** (mức phạt), đã cập nhật phần sửa đổi của **Nghị định 238/2026/NĐ-CP** (hiệu lực 15/8/2026), và **Luật Trật tự, an toàn giao thông đường bộ 2024** (phần "Luật quy định"), đã cập nhật Luật 118/2025/QH15. Mức phạt từng hành vi đã đối chiếu lại với bản Nghị định do nhà trường gửi.
- Mỗi hành vi gồm:
  - `id` (không đổi sau khi đưa lên mạng, vì lịch sử tra cứu và đường dẫn dùng nó), `doiTuong` (`xe-may`, `o-to`, `khac`), `nhom` (với `khac`: `xe-dap`, `di-bo`, `nguoi-ngoi-sau`, `moi-nguoi`; chủ xe: `chu-xe`), `chuDe` (một trong 12 mã ở `meta.chuDe`);
  - `ten` (tên ngắn trong danh sách), `noiDung` (hành vi theo Nghị định), `phat` (`tu`, `den`, tính bằng đồng) hoặc `hinhThuc` ("Phạt cảnh cáo", "Tịch thu phương tiện"), `boSung`, `truDiem`;
  - `canCu` (ví dụ "Điều 7, khoản 7, điểm c"), `quyDinh` và `quyDinhCanCu` (điều luật bị vi phạm), `phoBien: true` để hiện ở mục "Hành vi được tra cứu nhiều", `tuKhoa` (cách học sinh hay hỏi, giúp tìm kiếm).
- `meta.capNhat`: ngày rà soát gần nhất, hiện ở cuối trang chi tiết.
- **Khi Nhà nước sửa mức phạt**: sửa `phat`, `canCu`, cập nhật `meta.canCuPhat`, `meta.capNhat`, rồi chạy `npm test`.

## Nối câu hỏi với cẩm nang – `content/lien-ket-cam-nang.json`

Quyết định nút "Xem trong cẩm nang" (sau mỗi câu tự học và ở màn Kết quả) dẫn tới đâu:

- `bienBao`: `"39": "P.102"` – câu 39 dẫn tới biển P.102.
- `hanhVi`: `"24": "xm-dien-thoai"` – câu 24 dẫn tới hành vi có `id` là `xm-dien-thoai` trong `content/hanh-vi.json`.

Câu nằm ở cả hai thì ưu tiên biển báo. Câu không có trong danh sách thì không hiện nút (hiện 10 câu: 4, 16, 29, 30, 35, 36, 37, 38, 48, 49). `npm test` báo lỗi nếu liên kết trỏ tới mục không có thật.

## Thông tin trang – `content/trang-web.json`

Tên dự án, khẩu hiệu, đơn vị, logo, danh sách tác giả và số liên hệ, địa chỉ. **Cần xác nhận các tác giả đồng ý công khai số điện thoại** trước khi đưa lên mạng.

## Trợ lý tra cứu

Trợ lý là bong bóng chat ở góc dưới bên phải. Bật AI: điền địa chỉ máy chủ vào `content/tro-ly-ai.json` (xem docs/TRO-LY-AI.md). Trợ lý tự tìm trong câu hỏi, biển báo và hành vi, không cần sửa riêng. Câu hỏi có chữ "phạt" sẽ ưu tiên cẩm nang hành vi. Muốn đổi 4 câu gợi ý, sửa `GOI_Y` trong `src/logic/traCuu.ts`. Muốn trợ lý hiểu thêm cách nói, thêm vào `DONG_NGHIA` trong cùng file.
