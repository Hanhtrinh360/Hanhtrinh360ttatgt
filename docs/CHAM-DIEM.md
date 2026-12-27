# Tính điểm, chọn câu hỏi, luồng phòng thi

Code: `src/logic/tinhDiem.ts`, `src/logic/chonCauHoi.ts`, `src/screens/Phong.tsx`. Đổi các con số trong `CAU_HINH`.

## Mỗi lượt 20 câu

| Bộ | 20 câu lấy từ |
| --- | --- |
| Bộ THCS | Đủ câu 1–20, thứ tự ngẫu nhiên |
| Bộ THPT | Ngẫu nhiên 20 trong câu 21–50, thứ tự ngẫu nhiên |
| Ngẫu nhiên | Ngẫu nhiên 20 trong cả hai bộ |

Ở Luyện tập và Tạo phòng, ai cũng chọn được cả 3 lựa chọn (mặc định theo cấp học). Trong phòng thi, cả phòng cùng 20 câu, cùng thứ tự. Trên web **cố ý không hiện số lượng câu hỏi** của từng bộ.

Nội dung câu hỏi và chữ của từng phương án giữ nguyên như nhà trường gửi. Trong **Luyện tập** và **Phòng thi**, vị trí A/B/C/D được xếp lại lúc hiển thị để mỗi lượt có đúng 5 câu đáp án A, 5 câu B, 5 câu C, 5 câu D (code: `chiaDeuDapAn` trong `src/logic/chonCauHoi.ts`). Câu 11, 12, 31 có đáp án là nhãn trên hình nên giữ nguyên vị trí. Luyện tập xếp ngẫu nhiên mỗi lượt; phòng thi xếp theo mã phòng (`cauCuaPhong`) nên mọi máy trong phòng thấy cùng thứ tự.
Câu 30 và câu 49 không bao giờ xuất hiện cùng một lượt.

## Luyện tập cá nhân

1. Bấm **Luyện tập cá nhân** hoặc **Tham gia trò chơi** → vào **Phòng chờ luyện tập** (giới thiệu phòng, chọn bộ câu hỏi).
2. Bấm **Bắt đầu luyện tập** → 20 câu chọn ngẫu nhiên.
3. **Thoát phòng** (góc trên) → hỏi lại cho chắc → quay về phòng chờ, kết quả lượt dở không lưu. Mỗi lần Bắt đầu lại là một bộ 20 câu mới.
4. Âm thanh ngắn khi chọn đúng/sai (tạo bằng Web Audio, không cần file). Nút loa để tắt/bật, lưu trên máy (`atgt-am-thanh`). Code: `src/logic/amThanh.ts`.

## Điểm (mỗi câu tối đa 100, tối đa 2.000 điểm)

- **Thi trong phòng:** đúng = 70 điểm + tối đa 30 điểm tốc độ. Sai hoặc hết giờ = 0 điểm, không trừ điểm.
  `Điểm câu = 70 + 30 × (thời gian còn lại ÷ 20 giây)`, làm tròn số nguyên.
- **Tự học:** đúng = 100 điểm, không tính giờ.
- **Thang 10:** số câu đúng ÷ số câu × 10.
- **Xếp loại (theo số câu đúng trên 20):** 18–20 "Người tham gia giao thông gương mẫu"; 14–17 "Vững kiến thức"; 10–13 "Cần ôn thêm"; dưới 10 "Hãy xem lại cẩm nang".
- **Bảng xếp hạng:** điểm cao trước. Bằng điểm thì ai có tổng thời gian trả lời ngắn hơn đứng trên.
- **Chuỗi đúng liên tiếp:** từ 3 câu trở lên hiện huy hiệu ngọn lửa, không cộng điểm.

## Luồng phòng thi

1. Giáo viên **hoặc học sinh THCS/THPT** tạo phòng → nhận mã 6 số và mã QR. Học sinh chủ phòng vừa điều khiển vừa thi cùng các bạn; giáo viên chỉ điều khiển.
2. Học sinh nhập mã ở Trang chủ hoặc quét QR, nhập tên hiển thị → vào Phòng chờ.
3. Chủ phòng bấm **Bắt đầu** (cần ít nhất 1 người chơi khác).
4. Mỗi câu 20 giây. Hết giờ, hoặc cả phòng đã trả lời, thì hiện đáp án 3 giây rồi tự sang câu tiếp. Giáo viên có nút "Hiện đáp án ngay". Người chơi nghe âm thanh đúng/sai khi hiện đáp án.
5. Hết 20 câu → Kết quả: người chiến thắng, Top 3 (học sinh), bảng đầy đủ (giáo viên).
6. **Thoát phòng:** người chơi thoát khi đang chờ thì tên bị xóa khỏi danh sách; đang thi thì giữ điểm đã có. Chủ phòng thoát khi đang chờ = đóng phòng (mọi người thấy "Phòng đã đóng"); đang thi = kết thúc sớm và hiện bảng xếp hạng.

Máy giáo viên điều khiển việc chuyển câu, nên giáo viên cần **giữ trang phòng thi mở** suốt buổi thi.

**Giới hạn đã biết:** điểm được tính trên máy học sinh rồi gửi lên. Quy tắc Firestore chặn sửa điểm của người khác và giới hạn tối đa 2.000 điểm, nhưng một học sinh rành kỹ thuật vẫn có thể gửi sai điểm của chính mình. Với thi đua trong lớp thì chấp nhận được. Nếu cần chấm chống gian lận, phải chuyển phần chấm điểm sang Cloud Functions (gói trả phí Blaze).
