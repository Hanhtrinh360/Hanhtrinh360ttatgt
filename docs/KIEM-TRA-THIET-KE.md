# So sánh web với thiết kế Figma

Đã chụp từng màn web trên khung iPhone 16 (393×852) và máy tính (1280px), rồi đặt cạnh màn tương ứng trong Figma.

## Giống thiết kế

- Màu, bo góc, khoảng cách lấy từ biến Figma "ATGT · Màu" và "ATGT · Kích thước" (`src/styles/tokens.css`).
- Chữ dùng phông Inter với 9 cỡ đã gộp: 11, 12, 13, 14, 16, 18, 20, 26, 35.
- Header có họa tiết trống đồng, logo, thanh tab; chân trang tối; ô đáp án A–D với 5 trạng thái; thẻ giải thích; đồng hồ, ô điểm, thanh tiến độ 20 vạch.
- Bố cục và thứ tự các khối của từng màn theo Page 1.

## Khác thiết kế (có chủ đích)

| Chỗ | Thiết kế | Web | Lý do |
| --- | --- | --- | --- |
| Nội dung câu hỏi, cẩm nang | Chữ mẫu | Nguyên văn file của nhà trường | Thiết kế chỉ để tham khảo nội dung |
| Trợ lý AI | Chatbot AI | Bật được AI thật (docs/TRO-LY-AI.md); khi chưa bật thì tra cứu trong tài liệu. Không hiện nguồn | AI chỉ trả lời theo các văn bản luật đã nạp, ngoài phạm vi thì từ chối; câu trả lời có số tiền lạ bị thay bằng cẩm nang |
| Hình biển báo | Ảnh | Hình vẽ SVG minh họa | Chưa có bộ ảnh biển chuẩn. Phải thay trước khi dùng chính thức |
| Tra cứu theo chủ đề | 9 chủ đề | 12 chủ đề | Thêm: Điện thoại, lạng lách · Nhường đường, vượt xe · Khi xảy ra tai nạn. Figma đã thêm hàng thứ 4 |
| Tab Tự học | Có đồng hồ | Không tính giờ | Tự học tính 100 điểm/câu đúng, không cần giờ |
| Điểm ở màn phòng thi | Cộng ngay khi chọn | Chỉ cộng khi hiện đáp án | Để học sinh không đoán được đúng sai trước khi hết giờ |
| Vào phòng | Chỉ nhập mã | Nhập mã hoặc quét QR | Học sinh vào nhanh hơn trên điện thoại |
| Máy tính | Không có thiết kế | Tự co giãn (xem docs/CAU-TRUC.md) | Thiết kế chỉ có khung iPhone 16 |

## Còn chờ ở Figma

- Prototype có 2 luồng bắt đầu: "Luồng học sinh" và "Luồng giáo viên". Các tab cẩm nang (Biển báo · Tra cứu) đã nối đúng màn; hàng hành vi nối tới màn "Cẩm nang · Chi tiết hành vi".
- Component mới: "Hàng hành vi" (trang Components, mục Bổ sung cho màn mới).

## Phòng thi · thiết kế mới (25/12/2026)

Các màn phòng thi được vẽ lại theo tông vàng – tối (mục "Phòng thi · thiết kế mới" trên Page 1, component mới ở trang Components, mục "Phòng thi · thiết kế mới"). Prototype từ Trang chủ và màn Thông tin giáo viên đã nối sang các màn mới. Các màn phòng thi cũ (Phòng chờ · iPhone 16, Quiz tình huống, Kết quả · iPhone 16, Giáo viên · Tạo phòng, Phòng chờ · Học sinh, Quiz · Phòng thi · Hết giờ) vẫn giữ để đối chiếu, không còn nằm trong luồng prototype chính.

| Phần | Khác so với bản cũ |
| --- | --- |
| Nền | Xanh đen, họa tiết trống đồng mờ, header tối |
| Mã phòng | "Vé" vàng, mã to, bấm để sao chép, QR bên cạnh |
| Người chơi | Chip có chữ viết tắt nhiều màu; người vào trong 6 giây gần nhất có nhãn "mới vào" |
| Đồng hồ | Vòng tròn chạy ngược, chuyển đỏ ở 5 giây cuối |
| Hiện đáp án | Thêm điểm vừa cộng (70 + điểm tốc độ) và xếp hạng tạm thời có lên/xuống hạng, trong 3 giây hiện đáp án sẵn có – không đổi thời gian thi |
| Kết quả | Bục vinh danh 1–2–3, hạng của em kèm xếp loại, pháo giấy |
| Vào phòng | Ô mã 6 số tách từng chữ số |
| Chuyển động | Nhẹ, tắt khi thiết bị bật "giảm chuyển động" |

Cách tính điểm, số câu, thời gian, luồng chơi và nội dung câu hỏi giữ nguyên.

## Giao diện chung · làm mới (25/12/2026)

Các màn nền sáng giữ nền kem, thêm điểm nhấn tối đồng bộ với phòng thi. Đã cập nhật cả web và Figma.

| Phần | Thay đổi |
| --- | --- |
| Tab điều hướng | Icon + chữ in hoa; điện thoại: ô đang chọn nền vàng nhạt, vạch vàng phía dưới; máy tính: dạng viên thuốc, ô đang chọn nền tối. Component Figma "Tab điều hướng" có thuộc tính đổi biểu tượng |
| Icon chức năng | Bộ 4 icon minh họa (Luyện tập, Thi đấu, Cẩm nang, Trợ lý) – component Figma "Icon chức năng", cùng chuỗi SVG với web |
| Thẻ mở đầu | Thẻ nền tối có họa tiết trống đồng ở đầu Thông tin cá nhân, Cẩm nang biển báo, Cẩm nang hành vi, Luyện tập, Tạo phòng, Vào phòng – component Figma "Thẻ mở đầu" |
| Trang chủ | Ảnh mở đầu có số liệu; thẻ chức năng có icon mới và dòng "Bắt đầu →"; ô phòng thi nền tối; ô nhóm biển có nền màu theo nhóm |
| Thẻ, nút, ô nhập | Bo góc 16–20px, đổ bóng nhẹ, nút vàng có bóng sáng, viền vàng khi đang nhập |
| Biển báo | Vạch màu theo nhóm bên trái thẻ (đỏ, vàng, xanh, xám) |
| Kết quả cá nhân | "Thẻ kết quả tự học": vòng tròn số câu đúng, tổng điểm, xếp loại (thay Thẻ người chiến thắng + Huy hiệu xếp loại) |
| Trợ lý | Đầu khung nền tối, bong bóng có bóng, ô soạn câu hỏi mờ nền |
| Chuyển động | Khối hiện dần khi mở trang, thẻ nhấc nhẹ khi rê chuột; tắt khi thiết bị bật "giảm chuyển động" |


## Cập nhật 27/12/2026 (web và Figma)

- Bỏ đăng nhập giáo viên: màn Thông tin cá nhân · Giáo viên dùng nút "Tiếp tục" như học sinh.
- Bỏ mọi chỗ hiện số lượng câu hỏi, biển báo, hành vi. Bộ câu hỏi chỉ còn 3 tên: Bộ THCS, Bộ THPT, Ngẫu nhiên.
- Tab "Nhập mã phòng | Tạo phòng" ở mục Thi đấu trực tuyến.
- Nút thoát phòng và nút loa ở màn luyện tập, thi đấu.
- Màn mới trong Figma: "Phòng chờ · Luyện tập · mới", "Luyện tập · Hộp thoại thoát phòng".
- Bỏ tab "Trợ lý AI", thay bằng bong bóng chat hình trống đồng: thu nhỏ, mở ra, mở rộng thành một màn. Chỉ hiện ở Trang chủ và Cẩm nang; ẩn ở phần luyện tập và thi để không tra đáp án và không che nút chính.
