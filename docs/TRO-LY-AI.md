# Bật Trợ lý AI

Trợ lý AI chạy trên Cloudflare Workers AI. Web tìm các khoản luật liên quan trong `content/van-ban/`, gửi kèm câu hỏi tới một máy chủ nhỏ, máy chủ hỏi AI rồi trả lời từng chữ. Không có khóa bí mật nào nằm trên web hay GitHub.

Tên nút trên Cloudflare đôi khi thay đổi, hãy chọn nút có nghĩa gần nhất.

## Bước 1. Tạo máy chủ

1. Đăng ký tài khoản ở dash.cloudflare.com, xác nhận email. Dùng gói Free, không mua gì.
2. Vào **Workers & Pages** → **Create application** → tạo một Worker trống (mẫu **Hello World**). Đặt tên `tro-ly-ai` → **Deploy**.
   Không chọn mẫu "LLM Chat App": mẫu đó tạo thêm một trang chat công khai.
3. Mở Worker vừa tạo → **Edit code**. Xóa hết code có sẵn, dán toàn bộ nội dung file `worker/tro-ly-ai.js` → **Deploy**.

## Bước 2. Gắn AI

1. Trong Worker, vào mục **Bindings** (có thể nằm trong **Settings**) → **Add** → chọn **Workers AI**.
2. Ô **Variable name** gõ đúng hai chữ in hoa: `AI` → lưu hoặc **Deploy**.
3. Mở địa chỉ dạng `https://tro-ly-ai.<tên của bạn>.workers.dev`. Hiện "Máy chủ Trợ lý AI đang chạy" là được. Hiện "CHƯA gắn Workers AI" thì làm lại bước này.

## Bước 3. Nối vào web

Trên GitHub, mở `content/tro-ly-ai.json` → bút chì → dán địa chỉ vào giữa hai dấu ngoặc kép sau `"diaChi":` → **Commit changes**. Đợi vài phút, tên trong khung chat đổi thành "Trợ lý AI".

Tắt AI: xóa địa chỉ đó đi, trợ lý quay về tra cứu cẩm nang.

## Chi phí

Gói Free có 10.000 Neuron mỗi ngày, tính lại lúc 7 giờ sáng giờ Việt Nam. Ước tính đủ khoảng 250–300 câu hỏi mỗi ngày, xem số thật ở trang Workers AI trên Cloudflare. Hết lượt thì trợ lý tự tra cứu trong cẩm nang, không bị trừ tiền. Cần nhiều hơn mới phải lên gói trả phí.

## AI trả lời dựa vào đâu

| Nguồn | File |
| --- | --- |
| Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15 (89 Điều) | `content/van-ban/luat-36-2024.json` |
| Luật Đường bộ 35/2024/QH15 (85 Điều, Điều 83 đã bãi bỏ) | `content/van-ban/luat-35-2024.json` |
| Nghị định 168/2024/NĐ-CP (55 Điều) | `content/van-ban/nghi-dinh-168-2024.json` |
| Nghị định 336/2025/NĐ-CP, xử phạt trong hoạt động đường bộ (28 Điều) | `content/van-ban/nghi-dinh-336-2025.json` |
| Nghị định 151/2024/NĐ-CP, chi tiết Luật Trật tự, an toàn giao thông đường bộ (39 Điều) | `content/van-ban/nghi-dinh-151-2024.json` |
| Cẩm nang hành vi và biển báo của trang | `content/hanh-vi.json`, `content/bien-bao.json` |

- Ba nghị định được nhận dạng chữ từ bản scan. Số tiền phạt của Nghị định 168 đã đối chiếu với cẩm nang; chữ có thể còn sót lỗi dấu. Phụ lục và biểu mẫu không được nạp.
- Đã gộp phần sửa đổi: Luật 118/2025/QH15 (hiệu lực 01/7/2026) vào hai luật, Nghị định 238/2026/NĐ-CP (hiệu lực 15/8/2026) vào Nghị định 168, Nghị định 184/2025/NĐ-CP (Điều 27) và 236/2026/NĐ-CP (hiệu lực 01/7/2026) vào Nghị định 151. Các văn bản sửa đổi không để thành file riêng để khỏi lặp.
- Nghị định 151, Điều 7: tên điều và khoản 2 sau sửa đổi được ghép lại từ bản tóm tắt Nghị định 184, cần đối chiếu nguyên văn.
- Nghị định 319/2026/NĐ-CP (thiết bị giám sát hành trình) có hiệu lực từ 01/7/2027, chưa nạp. Đến ngày đó: bỏ Điều 27, 28, 29 của Nghị định 151 và thêm Nghị định 319.
- Chưa gộp: sửa đổi nhỏ của Luật 112/2025/QH15 và Luật 24/2026/QH16 trong Luật Đường bộ.
- Thêm văn bản mới: đặt file cùng cấu trúc vào `content/van-ban/`, không cần sửa code.
- Bộ 50 câu hỏi của trường không được gửi cho AI.

## Nghị định chưa có, nên bổ sung

Mỗi dòng là một văn bản, lấy bản hợp nhất nếu có để khỏi nạp thêm nghị định sửa đổi. Kiểm tra lại hiệu lực trước khi nạp (danh mục lập ngày 28/12/2026).

| Văn bản | Nội dung | Sửa đổi bởi |
| --- | --- | --- |
| Nghị định 94/2026/NĐ-CP | Đào tạo, sát hạch lái xe | |
| Nghị định 67/2023/NĐ-CP | Bảo hiểm bắt buộc của chủ xe | 220/2026 |
| Nghị định 158/2024/NĐ-CP | Vận tải đường bộ | 218/2026 (có bản hợp nhất 58/VBHN-BXD) |
| Nghị định 165/2024/NĐ-CP | Chi tiết Luật Đường bộ | 241/2026 (có bản hợp nhất 65/VBHN-BXD) |
| Nghị định 89/2026/NĐ-CP | Đăng kiểm, niên hạn xe | |
| Nghị định 119/2024/NĐ-CP | Thanh toán điện tử giao thông | |
| Nghị định 161/2024/NĐ-CP | Vận chuyển hàng hóa nguy hiểm | |
| Nghị định 279/2025/NĐ-CP | Quỹ giảm thiểu thiệt hại tai nạn giao thông | |

Nghị định 452/2026/NĐ-CP sửa 5 nghị định 119, 151, 161, 165 (năm 2024) và 94 (năm 2026), hiệu lực từ 15/02/2027: đến ngày đó cần cập nhật. Không nạp Nghị định 100/2019 (đã bãi bỏ) và 81/2026 (về đường sắt).

## Phạm vi trả lời

- Câu không khớp khoản luật nào: web báo ngoài phạm vi ngay, không hỏi AI, không tốn lượt.
- Câu có vẻ liên quan nhưng các khoản luật tìm được không trả lời được (ví dụ tuổi kết hôn): AI được lệnh từ chối, web hiện câu báo ngoài phạm vi.
- Mức phạt, điểm trừ hoặc số Điều không có trong khoản luật đã tìm: bỏ câu trả lời của AI, thay bằng nội dung cẩm nang.
- Đổi câu báo ngoài phạm vi: `NGOAI_PHAM_VI` trong `src/logic/troLyAI.ts`. Đổi quy tắc của AI: `VAI_TRO` trong `worker/tro-ly-ai.js`, rồi dán lại vào Cloudflare.

## An toàn và riêng tư

- Người đang gặp tai nạn hoặc có ý định làm hại bản thân được hướng dẫn gọi 115, 113, 114, 111.
- Số điện thoại và email được ẩn trước khi gửi. Máy chủ không lưu nội dung chat.
- Chỉ web của dự án gọi được máy chủ. Đổi tên miền thì sửa `TRANG_DUOC_GOI` trong `worker/tro-ly-ai.js`.
- Trợ lý ẩn khi người chơi luyện tập và thi.

AI vẫn có thể trả lời sai. Nên hỏi thử 20–30 câu trước khi giới thiệu rộng rãi.

## Vì sao không dùng Gemini

Điều khoản Gemini API không cho dùng trong trang web mà người dưới 18 tuổi có thể truy cập, kể cả khi trang dành cho mọi lứa tuổi. Mô hình đang dùng ở đây là Gemma, cũng do Google làm, chạy trên Cloudflare nên không vướng điều khoản đó.
